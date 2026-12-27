import { chromium } from "playwright";
import assert from "node:assert/strict";
const auto = process.env.AUTOPLAY === "1";
const browser = await chromium.launch({
  channel: "chrome",
  args: [
    "--autoplay-policy=" +
      (auto ? "no-user-gesture-required" : "document-user-activation-required"),
  ],
});
try {
  const page = await browser.newPage(),
    hp = await browser.newPage();
  const base = process.env.TEST_URL || "http://localhost:5173";
  const errors = [];
  for (const p of [page, hp]) {
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const set = AudioParam.prototype.setValueAtTime;
      window.bass = [];
      AudioParam.prototype.setValueAtTime = function (v, t) {
        if (v >= 49 && v < 80) window.bass.push(t);
        return set.call(this, v, t);
      };
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (dest, ...args) {
        if (
          !window.fx &&
          this instanceof GainNode &&
          dest instanceof GainNode
        ) {
          const meter = this.context.createAnalyser();
          connect.call(this, meter);
          window.fx = () => {
            const samples = new Float32Array(meter.fftSize);
            meter.getFloatTimeDomainData(samples);
            return Math.max(...samples.map(Math.abs));
          };
        }
        if (dest === this.context.destination) {
          const analyser = this.context.createAnalyser();
          connect.call(this, analyser);
          window.level = () => {
            const data = new Float32Array(analyser.fftSize);
            analyser.getFloatTimeDomainData(data);
            return Math.max(...data.map(Math.abs));
          };
        }
        return connect.call(this, dest, ...args);
      };
    });
  }
  await page.goto(base);
  await page.waitForSelector("#qr", { timeout: 5000 });
  if (auto) {
    await page.waitForFunction(() => window.level?.() > 0.003, null, {
      timeout: 4000,
    });
    console.log("Autoplay before interaction OK");
  }
  await hp.goto(base + "/hp?code=" + (await page.textContent("#code")));
  await hp.click("#touch");
  await hp.waitForSelector("#range");
  if (!auto)
    for (const delay of [1400, 24000]) {
      await hp.waitForTimeout(delay);
      await hp.waitForFunction(() => window.level() > 0.004, null, {
        timeout: 1500,
      });
    }
  if (!auto) {
    console.log("Phone music through loop OK");
    await page.click("#still");
  }
  await page.waitForTimeout(1350);
  const level = async (p) => p.evaluate(() => window.level());
  assert.ok((await level(page)) > 0.001);
  assert.ok((await level(hp)) > 0.001);
  for (const p of [page, hp])
    assert.equal(await p.textContent("#audio"), "Bisukan");
  console.log("Music active on both screens by default");
  await hp.click("#primary");
  for (const p of [page, hp])
    await p.waitForFunction(() => window.fx?.() > 0.003, null, {
      timeout: 2000,
    });
  console.log("Cast effects on both screens OK");
  await page.click("#audio");
  await page.waitForTimeout(1100);
  assert.ok((await level(page)) < 0.001);
  await hp.locator("#call").filter({ hasText: "Angkat" }).waitFor();
  await hp.waitForFunction(() => window.fx() > 0.01, null, { timeout: 900 });
  assert.ok((await level(page)) < 0.001);
  await hp.waitForFunction(() => window.bass.length >= 2, null, {
    timeout: 1600,
  });
  await hp.click("#audio");
  await hp.waitForTimeout(450);
  assert.ok((await level(hp)) < 0.001);
  assert.ok(
    await hp.evaluate(
      () => Math.abs(window.bass[1] - window.bass[0] - 60 / 128 / 2) < 0.01,
    ),
  );
  await hp.click("#audio");
  await hp.waitForFunction(() => window.level() > 0.005);
  assert.deepEqual(errors, []);
  console.log("Bite, independent mute OK");
} finally {
  await browser.close();
}
