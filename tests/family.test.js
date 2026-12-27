import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../public/game.js";
function start(play = "santai") {
  const g = new Game();
  g.act(play);
  g.act("ready");
  return g;
}
function bite(g) {
  g.act("cast");
  g.tick(0.85 + g.delay);
  assert.equal(g.stage, "bite");
}
test("tutorial 6 seconds, release, skip and replay", () => {
  const g = start("latihan");
  bite(g);
  g.tick(5);
  assert.equal(g.stage, "bite");
  g.act("hook");
  for (let i = 0; i < 60; i++) {
    g.act("reel", 1);
    g.tick(0.1);
  }
  assert.ok(g.holdLesson);
  g.act("reel", 0);
  g.tick(0.1);
  assert.ok(!g.holdLesson);
  for (let i = 0; i < 50; i++) {
    g.act("reel", 1);
    g.tick(0.1);
  }
  assert.equal(g.peak, 95);
  g.act("skip");
  assert.equal(g.play, "santai");
  g.act("latihan");
  bite(g);
  g.tick(6);
  assert.equal(g.result, "missed");
});
test("bucket, duplicate, turns, boss and restart", () => {
  const g = start("ember");
  for (const k of [0, 0, 0, 1, 2]) {
    bite(g);
    g.kind = k;
    g.finish("caught");
    g.act("pass");
    g.act("cast");
    assert.equal(g.stage, "handoff");
    g.act("next");
  }
  assert.equal(g.left, 2);
  assert.equal(g.stage, "boss");
  for (let i = 0; i < 3; i++) g.act("jump", g.direction);
  assert.equal(g.score, 3);
  assert.equal(g.stage, "done");
  g.act("ember");
  assert.equal(g.left, 6);
});
test("consecutive sandals, pair, record and pose", (t) => {
  t.mock.method(Math, "random", () => 0);
  const g = start();
  bite(g);
  g.finish("caught");
  g.act("pose", "😎");
  g.act("again");
  for (const item of [0, 0]) {
    bite(g);
    assert.equal(g.item, item);
    g.act("hook");
    if (item === 0) {
      for (let i = 0; i < 30; i++) {
        g.act("reel", 1);
        g.tick(0.1);
      }
      assert.equal(g.result, "caught");
    } else g.finish("caught");
    g.act("pass");
    g.act("next");
  }
  assert.ok(g.pair);
  assert.equal(g.side, "kanan");
  assert.equal(g.record, 300);
  assert.equal(g.album.length, 1);
  assert.equal(new Game().album.length, 0);
});
test("species cycles, records, title priority and pause", (t) => {
  let r = 0;
  t.mock.method(Math, "random", () => r);
  for (const k of [0, 1, 2, 3, 4, 5]) {
    r = (k + 0.5) / 6;
    const g = start();
    bite(g);
    g.act("pause");
    g.tick(7);
    g.act("resume");
    g.tick(3.01);
    g.act("hook");
    assert.equal(g.kind, k);
    g.tick([5, 4, 3, 2.5, 4.5, 5.5][k] + 0.02);
    assert.equal(g.struggle, true);
    g.tension = 100;
    g.limit = 1;
    g.act("pause");
    g.tick(5);
    assert.equal(g.limit, 1);
    g.act("resume");
    g.tick(3.02);
    g.peak = 100;
    g.finish("caught");
    assert.equal(g.title, "Nyaris Putus!");
    assert.ok(g.records[k]);
  }
});
test("40% item rolls after first fish in casual mode only", (t) => {
  let roll = 0;
  t.mock.method(Math, "random", () => roll);
  const g = start();
  bite(g);
  assert.equal(g.item, -1);
  g.finish("caught");
  for (const play of ["santai", "latihan", "ember", "duel"]) {
    let n = 0;
    for (let i = 0; i < 100; i++) {
      g.play = play;
      g.enter("ready");
      roll = i / 100;
      g.act("cast");
      if (g.item >= 0) n++;
    }
    assert.equal(n, play === "santai" ? 40 : 0);
  }
});
test("first species unlocks one rod, locked rods cannot be selected", () => {
  const g = start();
  for (const k of [0, 1, 2, 3, 4, 5]) {
    g.kind = k;
    g.item = -1;
    g.finish("caught");
    assert.equal(g.rod, k);
    assert.ok(g.prize);
    g.act("rod", 5);
    assert.equal(g.rod, k);
    g.act("again");
    g.act("cast");
    g.kind = k;
    g.item = -1;
    g.finish("caught");
    assert.equal(g.prize, "");
    g.act("rod", 0);
    assert.equal(g.rod, 0);
  }
  assert.equal(new Game().rod, undefined);
});
