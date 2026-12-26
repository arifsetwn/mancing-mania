import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const base = process.env.TEST_URL || "http://localhost:5173";
const tv = await fetch(base);
const hp = await fetch(base + "/hp");
const version = tv.headers.get("x-game-version");
assert.match(version, /^[a-f0-9]{16}$/);
const prefix = "/assets/" + version + "/";
const html = await tv.text();
assert.equal(html, await hp.text());
for (const r of [tv, hp])
  assert.match(r.headers.get("cache-control"), /no-store/);
const seen = new Set();
async function check(path) {
  assert.ok(path.startsWith(prefix), path);
  if (seen.has(path)) return;
  seen.add(path);
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("cache-control"), /immutable/);
  const bytes = Buffer.from(await response.arrayBuffer());
  if(path.endsWith(".woff2"))return assert.equal(bytes.toString("ascii",0,4),"wOF2");
  assert.ok(
    bytes.equals(
      readFileSync("public/" + path.split("?")[0].slice(prefix.length)),
    ),
    path,
  );
  if (/\.(js|css)$/.test(path))
    for (const [, file] of bytes
      .toString()
      .matchAll(/(?:from "|url\(|new URL\(")\.\/([a-z]+\.\w+)/g))
      await check(prefix + file);
}
for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g))
  await check(path);
assert.ok(
  seen.has(prefix + "audio.js") &&
    seen.has(prefix + "scene.js") &&
    seen.has(prefix + "lake.png"),
);
console.log(version, seen.size, "assets OK");
