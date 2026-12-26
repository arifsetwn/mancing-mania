import assert from "node:assert/strict";
import { once } from "node:events";
import WebSocket from "ws";
const base = new URL(process.env.TEST_URL || "http://localhost:5173").origin;
const expected = new URL(process.env.BASE_URL || base).origin;
for (const path of [
  "/healthz",
  "/",
  "/hp",
  "/lake.png",
  "/app.js",
  "/title.woff2",
]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.ok((await response.arrayBuffer()).byteLength);
}
async function open() {
  const ws = new WebSocket(base.replace(/^http/, "ws"), { origin: base });
  await once(ws, "open");
  return ws;
}
async function read(ws) {
  return JSON.parse((await once(ws, "message"))[0]);
}
const tv = await open(),
  hp = await open();
try {
  tv.send(JSON.stringify({ type: "tv" }));
  const room = await read(tv);
  assert.equal(room.url, expected + "/hp");
  assert.match(room.qr, /^data:image\/png;base64,/);
  const connected = read(tv);
  hp.send(JSON.stringify({ type: "join", code: room.code }));
  assert.equal((await read(hp)).type, "joined");
  assert.equal((await connected).type, "connected");
  hp.send(JSON.stringify({ type: "action", name: "cast" }));
  assert.equal((await read(tv)).name, "cast");
  tv.send(JSON.stringify({ type: "end" }));
  assert.equal((await read(hp)).type, "end");
  console.log("HTTP, assets, QR, WebSocket pairing and control OK");
} finally {
  tv.close();
  hp.close();
}
