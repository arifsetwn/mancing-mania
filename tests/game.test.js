import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../public/game.js";
function hooked() {
  const g = new Game();
  g.act("ready");
  g.act("cast");
  g.act("cast");
  g.kind = 0;
  g.calm = 5;
  g.period = 6;
  g.tick(1);
  g.act("hook");
  assert.equal(g.stage, "wait");
  g.tick(g.delay + 0.05);
  g.act("hook");
  assert.equal(g.stage, "fight");
  return g;
}
for (const fps of [30, 60, 120]) {
  for (const safe of [true, false]) {
    test(fps + " fps " + (safe ? "catch" : "break"), () => {
      const g = hooked();
      for (let i = 0; i < fps * 30 && g.stage === "fight"; i++) {
        g.act("reel", safe && (g.struggle || g.tension >= 70) ? 0 : 1);
        g.tick(1 / fps);
      }
      assert.equal(g.result, safe ? "caught" : "broken");
      g.act("again");
      assert.equal(g.stage, "ready");
    });
  }
}
test("pause freezes fish, stops reel and resumes after countdown", () => {
  const g = hooked();
  g.act("reel", 1);
  g.tick(0.2);
  g.act("pause");
  const d = g.distance;
  g.tick(10);
  g.act("resume");
  g.tick(2.9);
  assert.equal(g.stage, "count");
  g.tick(0.2);
  assert.equal(g.stage, "fight");
  assert.equal(g.distance, d);
});
test("release resets timer and simultaneous landing wins", () => {
  const g = hooked();
  g.tension = 100;
  for (let i = 0; i < 10; i++) {
    g.act("reel", 1);
    g.tick(0.1);
  }
  g.act("reel", 0);
  g.tick(0.1);
  assert.equal(g.limit, 0);
  g.distance = 1.5;
  g.tension = 100;
  for (let i = 0; i < 15; i++) {
    g.act("reel", 1);
    g.tick(0.1);
  }
  assert.equal(g.result, "caught");
});
test("cast distance is bounded and locked until next throw", () => {
  for (const meters of [5, 10, 15]) {
    const g = new Game();
    g.act("ready");
    g.act("aim", meters);
    for (const invalid of [-1, 16, 5.2, null]) g.act("aim", invalid);
    g.act("cast");
    g.act("aim", 9);
    g.tick(g.delay + 1);
    g.act("hook");
    assert.equal(g.distance, meters);
    g.finish("broken");
    g.act("again");
    assert.equal(g.castMeters, meters);
  }
});
