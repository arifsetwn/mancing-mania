import { Duel, standings } from "../public/duel.js";
import assert from "node:assert/strict";
import test from "node:test";
const send = (d, i, name, value) =>
  d.act(i, { name, value, version: d.players[i].version });
function start() {
  const d = new Duel();
  for (const i of [0, 1]) {
    d.connection(i, true);
    send(d, i, "ready");
  }
  d.tick(3);
  return d;
}
test("three rounds, timeout, replay and shared fish", () => {
  const d = start(),
    seen = new Set();
  for (let n = 0; n < 3; n++) {
    send(d, 0, "cast");
    assert.equal(d.players[1].stage, "ready");
    send(d, 1, "cast");
    const [a, b] = d.players;
    assert.equal(a.kind, b.kind);
    assert.equal(a.delay, b.delay);
    seen.add(a.kind);
    d.tick(9);
    d.tick(5);
    assert.equal(d.rows.length, n + 1);
    d.tick(3);
    d.tick(3);
  }
  assert.equal(seen.size, 3);
  assert.equal(d.phase, "done");
  send(d, 0, "again");
  assert.equal(d.phase, "done");
  send(d, 1, "again");
  d.tick(3);
  assert.equal(d.rows.length, 0);
  d.tick(45);
  assert.equal(d.players[0].result, "timeout");
});
test("disconnect freezes both clocks and drops stale actions", () => {
  const d = start();
  send(d, 0, "cast");
  d.tick(d.players[0].delay + 1);
  const { remaining } = d,
    v = d.players[0].version;
  d.connection(0, false);
  d.connection(1, false);
  d.tick(30);
  for (const i of [1, 0]) {
    d.connection(i, true);
    send(d, i, "resume");
  }
  d.tick(3);
  assert.equal(d.remaining, remaining);
  d.act(0, { name: "hook", version: v });
  assert.equal(d.players[0].stage, "bite");
  send(d, 0, "hook");
  send(d, 0, "reel", 1);
  d.players[0].tension = 100;
  d.connection(1, false);
  d.tick(10);
  assert.equal(d.players[0].speed, 0);
  assert.equal(d.players[0].tension, 100);
});
test("score and time tie-break only compare mutual catches", () => {
  assert.equal(
    standings([
      [22, 25],
      [null, 10],
      [35, null],
    ]).winner,
    "P1 menang!",
  );
  assert.equal(standings([[12, 12.4]]).winner, "Seri!");
  assert.equal(standings([[null, null]]).winner, "Belum ada tangkapan");
  assert.equal(
    standings([
      [5, null],
      [null, 10],
    ]).winner,
    "Seri!",
  );
  assert.equal(standings([[null, 4]]).winner, "P2 menang!");
});
test("independent motion, reeling and scoring across three rounds", (t) => {
  t.mock.method(Math, "random", () => 0.8);
  const d = start();
  const [a, b] = d.players;
  a.mode = "motion";
  b.mode = "touch";
  send(d, 0, "tilt", [0.5, -0.2]);
  send(d, 1, "tilt", [0.8, 0.9]);
  assert.equal(a.lift, 0.5);
  assert.equal(b.lift, 0);
  for (let round = 0; round < 3; round++) {
    for (const i of [0, 1]) send(d, i, "cast");
    d.tick(a.delay + 1);
    for (const i of [0, 1]) send(d, i, "hook");
    for (let frame = 0; frame < 440 && d.phase === "playing"; frame++) {
      d.players.forEach((g, i) =>
        send(
          d,
          i,
          "reel",
          round === i ? 1 : Number(!g.struggle && g.tension < 70),
        ),
      );
      d.tick(0.1);
    }
    assert.equal(d.phase, "between");
    assert.equal(d.rows.length, round + 1);
    d.tick(3);
    d.tick(3);
  }
  assert.equal(d.phase, "done");
  assert.deepEqual(d.snapshot(0).scores, [2, 2]);
  assert.equal(d.snapshot(1).winner, "Seri!");
});
test("duel rolls once per round: 50% shared items, both players can score", (t) => {
  let roll = 0;
  t.mock.method(Math, "random", () => roll);
  let count = 0;
  for (let n = 0; n < 100; n++) {
    roll = n / 100;
    const d = start();
    const [a, b] = d.players;
    send(d, 0, "cast");
    roll = 1 - roll * 0.5 - 0.01;
    send(d, 1, "cast");
    assert.equal(a.item, b.item);
    assert.equal(a.side, b.side);
    assert.equal(a.item >= 0, n < 50);
    if (a.item < 0) continue;
    count++;
    d.tick(a.delay + 1);
    for (const i of [0, 1]) send(d, i, "hook");
    for (let j = 0; j < 30; j++) {
      for (const i of [0, 1]) send(d, i, "reel", 1);
      d.tick(0.1);
    }
    assert.deepEqual(d.snapshot(0).scores, [1, 1]);
    assert.equal(a.records.some(Boolean), false);
  }
  assert.equal(count, 50);
});
