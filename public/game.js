import { fish, cast, reward, familyAction } from "./family.js";
export const waterY = (meters) => 0.78 - 0.017 * meters;
export class Game {
  constructor() {
    Object.assign(this, {
      stage: "setup",
      castMeters: 10,
      play: "santai",
      bucket: [],
      album: [],
      records: fish.map(() => 0),
      item: -1,
      kind: 0,
      period: 6,
      calm: 5,
    });
    this.version = 0;
    this.record = 0;
    this.tension = 0;
    this.distance = this.castMeters;
  }
  enter(stage) {
    this.stage = stage;
    this.version++;
    this.time = 0;
    this.speed = 0;
    this.struggle = false;
  }
  finish(result) {
    this.result = result;
    if (result === "caught") {
      reward(this);
    }
    this.enter("result");
  }
  act(name, value) {
    if (
      name === "aim" &&
      this.stage === "ready" &&
      Number.isInteger(value) &&
      value >= 5 &&
      value <= 15
    ) {
      this.castMeters = this.distance = value;
      return;
    }
    if (familyAction(this, name, value)) return;
    const s = this.stage;
    if (name === "pause" && !["setup", "paused", "result"].includes(s)) {
      if (s !== "count")
        this.saved = { stage: s, time: this.time, struggle: this.struggle };
      this.enter("paused");
    } else if (s === "paused" && name === "resume") this.enter("count");
    else if (
      (s === "setup" && name === "ready") ||
      (s === "result" && name === "again")
    ) {
      this.tension = 0;
      this.distance = this.castMeters;
      this.enter("ready");
    } else if (s === "ready" && name === "cast") {
      cast(this);
      this.delay = 3 + 5 * Math.random();
      this.enter("casting");
    } else if (s === "bite" && name === "hook") {
      this.fast = this.time <= 0.8;
      this.distance = this.item >= 0 ? 3 : this.castMeters;
      this.tension = this.item >= 0 ? 0 : 25;
      this.limit = 0;
      this.enter("fight");
    } else if (s === "fight" && name === "reel" && Number.isFinite(value)) {
      if (!value && this.holdLesson) {
        this.holdLesson = false;
        this.learned = true;
      }
      this.speed = Math.max(0, Math.min(1, value));
      this.inputTime = this.time;
    }
  }
  tick(dt) {
    // Split frames to preserve the timing of short peaks and alternating pulls.
    while (dt > 1e-9) {
      const step = Math.min(dt, 1 / 120);
      dt -= step;
      const s = this.stage;
      if (s === "boss" && this.time >= 3) {
        this.act("jump", "");
        return;
      }
      if (this.holdLesson && s === "fight") {
        if (!this.speed) this.holdLesson = false;
        else return;
      }
      if (s === "fight") {
        if (this.time - this.inputTime > 0.4) this.speed = 0;
        const hard =
          this.item < 0 && (this.time + 1e-9) % this.period >= this.calm;
        this.distance = Math.max(
          0,
          this.distance - step * this.speed * (hard ? 0.25 : 1),
        );
        const rate = hard ? 44 * this.speed - 12 : 32 * this.speed - 24;
        this.tension = Math.min(100, Math.max(0, this.tension + step * rate));
        if (this.item >= 0) this.tension = 0;
        if (this.play === "latihan") {
          this.tension = Math.min(95, this.tension);
          if (!this.learned && this.speed > 0 && (hard || this.tension >= 70))
            this.holdLesson = true;
        }
        this.peak = Math.max(this.peak, this.tension);
        this.limit = this.tension >= 100 - 1e-8 ? this.limit + step : 0;
        if (this.distance < 1e-7) {
          this.distance = 0;
          this.finish("caught");
          return;
        }
        if (this.limit >= 1.5 - 1e-8) {
          this.finish("broken");
          return;
        }
      }
      this.time += step;
      if (s === "fight")
        this.struggle =
          this.item < 0 && (this.time + 1e-9) % this.period >= this.calm;
      if (s === "casting" && this.time >= 0.8) this.enter("wait");
      if (s === "wait" && this.time >= this.delay) this.enter("bite");
      if (s === "bite" && this.time >= (this.play === "latihan" ? 6 : 3))
        this.finish("missed");
      if (s === "count" && this.time >= 3) {
        this.enter(this.saved.stage);
        Object.assign(this, this.saved);
      }
    }
  }
}
