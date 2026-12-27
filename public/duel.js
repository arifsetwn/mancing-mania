import { fish, rollItem } from "./family.js";
import { Game } from "./game.js";
export const sides = ["● P1 · Kiri", "▲ P2 · Kanan"];
export function standings(rows) {
  const scores = [0, 1].map((i) => rows.filter((row) => row[i] != null).length);
  let diff = scores[0] - scores[1];
  if (!diff) {
    const delta = rows.reduce(
      (sum, [a, b]) => sum + (a != null && b != null ? b - a : 0),
      0,
    );
    if (Math.abs(delta) >= 0.5) diff = delta;
  }
  return {
    scores,
    winner:
      !scores[0] && !scores[1]
        ? "Belum ada tangkapan"
        : diff
          ? "P" + (diff > 0 ? 1 : 2) + " menang!"
          : "Seri!",
  };
}
export class Duel {
  constructor() {
    this.players = [new Game(), new Game()];
    this.online = [false, false];
    this.ready = [false, false];
    this.rows = [];
    this.phase = "setup";
    this.remaining = 45;
    this.clock = 0;
    this.players.forEach((g) => (g.play = "duel"));
  }
  transition(phase, clock = 0) {
    this.phase = phase;
    this.clock = clock;
    this.ready.fill(false);
    for (const g of this.players) {
      g.version++;
      g.speed = 0;
    }
  }
  connection(i, online) {
    this.online[i] = online;
    if (!online) this.pause();
  }
  pause() {
    if (this.phase === "setup" || this.phase === "done") {
      this.transition(this.phase);
      return;
    }
    if (this.phase === "between") {
      this.resumePhase = "between";
      this.savedClock = this.clock;
    } else if (this.phase === "playing") this.resumePhase = "playing";
    this.transition("paused");
  }
  round() {
    this.roundNumber = this.rows.length + 1;
    this.remaining = 45;
    this.times = [null, null];
    const item = rollItem();
    if (item === 0)
      this.sandalSide = this.sandalSide === "kiri" ? "kanan" : "kiri";
    const delay = 3 + Math.random() * 5;
    for (const g of this.players) {
      g.enter("ready");
      g.distance = 10;
      g.tension = 0;
      g.duelKind = this.order[this.rows.length];
      g.duelDelay = delay;
      g.duelItem = item;
      g.duelSide = this.sandalSide;
      g.result = null;
      g.lift = g.sway = 0;
    }
    this.resumePhase = "playing";
    this.transition("count", 3);
  }
  act(i, m) {
    const g = this.players[i];
    if (!this.online[i] || m.version !== g.version) return;
    if (m.name === "pause") {
      this.pause();
      return;
    }
    if (["setup", "paused", "done"].includes(this.phase)) {
      if (!["ready", "resume", "again"].includes(m.name)) return;
      g.mode = m.mode === "motion" ? "motion" : "touch";
      this.ready[i] = true;
      if (this.ready.every(Boolean) && this.online.every(Boolean)) {
        if (this.phase === "paused") {
          this.transition("count", 3);
          return;
        }
        this.rows = [];
        this.order = fish.map((_, i) => i);
        for (let n = this.order.length - 1; n > 0; n--) {
          const k = Math.floor(Math.random() * (n + 1));
          [this.order[n], this.order[k]] = [this.order[k], this.order[n]];
        }
        this.round();
      }
      return;
    }
    if (this.phase !== "playing" || g.stage === "result") return;
    if (
      m.name === "tilt" &&
      g.mode === "motion" &&
      Array.isArray(m.value) &&
      m.value.length === 2 &&
      m.value.every((x) => Number.isFinite(x) && Math.abs(x) <= 1)
    ) {
      [g.lift, g.sway] = m.value;
    } else if (["cast", "hook", "reel"].includes(m.name)) {
      g.act(m.name, m.value);
      if (m.name === "cast" && g.stage === "casting") g.delay = g.duelDelay;
    }
  }
  tick(dt) {
    if (this.phase === "between" || this.phase === "count") {
      this.clock = Math.max(0, this.clock - dt);
      if (this.clock < 1e-6) {
        if (this.phase === "count")
          this.transition(
            this.resumePhase,
            this.resumePhase === "between" ? this.savedClock : 0,
          );
        else if (this.rows.length === 3) this.transition("done");
        else this.round();
      }
      return;
    }
    if (this.phase !== "playing") return;
    dt = Math.min(dt, this.remaining);
    this.remaining = Math.max(0, this.remaining - dt);
    this.players.forEach((g, i) => {
      g.tick(dt);
      if (g.stage !== "result" && this.remaining < 1e-6) g.finish("timeout");
      if (
        g.stage === "result" &&
        g.result === "caught" &&
        this.times[i] === null
      )
        this.times[i] = 45 - this.remaining;
    });
    if (this.players.every((g) => g.stage === "result")) {
      this.rows.push(this.times);
      this.transition("between", 3);
    }
  }
  snapshot(i) {
    const g = this.players[i],
      phase = this.phase;
    const stage = ["playing", "between"].includes(phase) ? g.stage : phase;
    return {
      ...g,
      player: i,
      stage,
      phase,
      type: "state",
      time: phase === "count" ? 3 - this.clock : g.time,
      confirmed: this.ready[i],
      online: this.online,
      round: this.roundNumber || 1,
      remaining: Math.ceil(this.remaining),
      rows: this.rows,
      ...standings(this.rows),
    };
  }
}
