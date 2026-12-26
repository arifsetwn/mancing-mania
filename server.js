import http from "node:http";
import https from "node:https";
import { readFileSync, readdirSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { createHash, randomInt, randomUUID } from "node:crypto";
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
// One content version for the entire module graph, including relative imports.
const files = new Map(
  readdirSync("public")
    .sort()
    .filter((name) => /^[a-z]+\.(html|js|css|svg|png|ico)$/.test(name))
    .map((name) => [name, readFileSync("public/" + name)]),
);
for (const [name, font] of Object.entries({
  "title.woff2": "lilita-one/files/lilita-one-latin-400-normal.woff2",
  "body.woff2": "nunito/files/nunito-latin-800-normal.woff2",
}))
  files.set(name, readFileSync("node_modules/@fontsource/" + font));
const hash = createHash("sha256");
for (const [name, data] of files) hash.update(name).update(data);
const version = hash.digest("hex").slice(0, 16);
const prefix = "/assets/" + version + "/";
const html = files
  .get("index.html")
  .toString()
  .replaceAll('href="/', 'href="' + prefix)
  .replaceAll('src="/', 'src="' + prefix);
const types = {
  js: "text/javascript",
  css: "text/css",
  html: "text/html",
  png: "image/png",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  woff2: "font/woff2",
};
function serve(req, res) {
  const path = req.url.split("?")[0];
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Game-Version", version);
  if (path === "/healthz")
    return res.writeHead(200, { "Content-Type": "text/plain" }).end("ok");
  if (["/", "/hp", "/index.html"].includes(path))
    return res
      .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      .end(html);
  const versioned = path.startsWith(prefix);
  const file = path.slice(versioned ? prefix.length : 1);
  if (!files.has(file) || file === "index.html")
    return res.writeHead(404).end();
  if (versioned)
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.setHeader("Content-Type", types[file.split(".")[1]]);
  res.end(files.get(file));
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
  for (const slot of r.slots) clearTimeout(slot.timer);
  for (const s of [r.tv, ...r.slots.map((slot) => slot.hp)]) {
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
  let room, role, player;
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
        room = {
          code,
          tv: s,
          slots: Array.from({ length: m.duel === true ? 2 : 1 }, () => ({
            token: randomUUID(),
          })),
        };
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
        if (!r) return send(s, { type: "error", text: "Kode tidak berlaku" });
        player = m.token
          ? r.slots.findIndex((x) => x.token === m.token)
          : r.slots.findIndex((x) => !x.used);
        const slot = r.slots[player];
        if (!slot || slot.hp)
          return send(s, {
            type: "error",
            text:
              r.slots.length === 2
                ? "Duel sudah penuh"
                : "Joran sedang dipakai",
          });
        room = r;
        role = "hp";
        // A phone can disappear from Wi-Fi without sending a close frame.
        let alive = true;
        s.on("pong", () => {
          alive = true;
        });
        const heartbeat = setInterval(() => {
          if (!alive) return s.terminate();
          alive = false;
          if (s.readyState === 1) s.ping();
        }, 2000);
        s.once("close", () => clearInterval(heartbeat));
        slot.hp = s;
        slot.used = true;
        clearTimeout(slot.timer);
        if (r.slots.every((x) => x.used)) clearTimeout(r.timer);
        send(s, { type: "joined", token: slot.token, player });
        send(r.tv, { type: "connected", player });
      }
      return;
    }
    if (role === "tv" && m.type === "end") return closeRoom(room);
    if (role === "tv" && m.type === "state")
      send(room.slots[m.player ?? 0]?.hp, m);
    if (role === "hp" && m.type === "action") send(room.tv, { ...m, player });
  });
  s.on("close", () => {
    if (role === "tv") closeRoom(room);
    if (role === "hp" && rooms.has(room.code)) {
      const slot = room.slots[player];
      slot.hp = null;
      send(room.tv, { type: "lost", player });
      slot.timer = setTimeout(() => closeRoom(room), 60000);
    }
  });
});
server.listen(Number(PORT), HOST, () =>
  console.log("TV:", base, " HP:", base + "/hp"),
);
