import http from "node:http";
import https from "node:https";
import { readFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { randomInt, randomUUID } from "node:crypto";
import { WebSocketServer } from "ws";
import QR from "qrcode";

const { PORT = 5173, KEY, CERT, BASE_URL, HOST = "0.0.0.0" } = process.env;
const ip =
  Object.values(networkInterfaces())
    .flat()
    .find((i) => i.family === "IPv4" && !i.internal)?.address || "localhost";
const base =
  (BASE_URL && new URL(BASE_URL).origin) ||
  `${KEY ? "https" : "http"}://${HOST === "127.0.0.1" ? HOST : ip}:${PORT}`;
function serve(req, res) {
  const path = req.url.split("?")[0];
  if (path === "/healthz")
    return res.writeHead(200, { "Content-Type": "text/plain" }).end("ok");
  const file = ["/", "/hp"].includes(path) ? "/index.html" : path;
  const font = {
    "/title.woff2": "lilita-one/files/lilita-one-latin-400-normal.woff2",
    "/body.woff2": "nunito/files/nunito-latin-800-normal.woff2",
  }[file];
  if (font) {
    res.setHeader("Content-Type", "font/woff2");
    res.end(readFileSync("node_modules/@fontsource/" + font));
    return;
  }
  if (!/^\/[a-z]+\.(html|css|js|png|svg|ico)$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = readFileSync("public" + file);
    res.setHeader(
      "Content-Type",
      {
        js: "text/javascript",
        css: "text/css",
        html: "text/html",
        png: "image/png",
        svg: "image/svg+xml",
        ico: "image/x-icon",
      }[file.split(".")[1]],
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}
const server = KEY
  ? https.createServer(
      { key: readFileSync(KEY), cert: readFileSync(CERT) },
      serve,
    )
  : http.createServer(serve);
const rooms = new Map();
const send = (s, m) => s?.readyState === 1 && s.send(JSON.stringify(m));
function closeRoom(r) {
  if (!r || !rooms.delete(r.code)) return;
  clearTimeout(r.timer);
  for (const s of [r.tv, r.hp]) {
    send(s, { type: "end" });
    s?.close();
  }
}
const ws = new WebSocketServer({ server, maxPayload: 65536 });
ws.on("connection", (s, req) => {
  let publicBase = base;
  if (req.headers.origin) {
    let origin;
    try {
      origin = new URL(req.headers.origin);
    } catch {
      return s.close();
    }
    if (
      !["http:", "https:"].includes(origin.protocol) ||
      origin.host !== req.headers.host
    )
      return s.close();
    // The container's bridge address is unreachable from a phone.
    if (!BASE_URL && process.env.NODE_ENV === "production")
      publicBase = origin.origin;
  }
  let room, role;
  s.on("message", async (raw) => {
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m.type !== "string") return;
    if (m.type === "ping") return send(s, { type: "pong", at: m.at });
    if (!room) {
      if (m.type === "tv") {
        let code;
        do {
          code = String(randomInt(100000, 1000000));
        } while (rooms.has(code));
        role = "tv";
        room = { code, tv: s, token: randomUUID() };
        rooms.set(code, room);
        room.timer = setTimeout(() => closeRoom(room), 300000);
        const url = publicBase + "/hp";
        send(s, {
          type: "room",
          code,
          url,
          qr: await QR.toDataURL(url + "?code=" + code, {
            margin: 2,
            width: 320,
          }),
        });
      } else if (m.type === "join") {
        const r = rooms.get(m.code);
        if (!r || r.hp || (r.used && m.token !== r.token))
          return send(s, {
            type: "error",
            text: r ? "Joran sedang dipakai" : "Kode tidak berlaku",
          });
        room = r;
        role = "hp";
        r.hp = s;
        r.used = true;
        clearTimeout(r.timer);
        send(s, { type: "joined", token: r.token });
        send(r.tv, { type: "connected" });
      }
      return;
    }
    if (role === "tv" && m.type === "end") return closeRoom(room);
    if (role === "tv" && m.type === "state") send(room.hp, m);
    if (role === "hp" && m.type === "action") send(room.tv, m);
  });
  s.on("close", () => {
    if (role === "tv") closeRoom(room);
    if (role === "hp" && rooms.has(room.code)) {
      room.hp = null;
      send(room.tv, { type: "lost" });
      room.timer = setTimeout(() => closeRoom(room), 60000);
    }
  });
});
server.listen(Number(PORT), HOST, () =>
  console.log("TV:", base, " HP:", base + "/hp"),
);
