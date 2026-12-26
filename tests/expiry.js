import WebSocket from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
const url = (process.env.TEST_URL || "http://localhost:5173").replace(
  /^http/,
  "ws",
);
async function open() {
  const s = new WebSocket(url);
  await once(s, "open");
  return s;
}
async function request(s, m) {
  s.send(JSON.stringify(m));
  return JSON.parse((await once(s, "message"))[0]);
}
const tv = await open();
const { code } = await request(tv, { type: "tv" });
const hp = await open();
assert.equal((await request(hp, { type: "join", code })).type, "joined");
const start = Date.now();
hp.close();
await once(tv, "close");
assert.ok(Date.now() - start >= 59900);
const retry = await open();
assert.equal((await request(retry, { type: "join", code })).type, "error");
retry.close();
console.log("Expired after", Date.now() - start, "ms");
