import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage(),
    hp = await browser.newPage();
  const base = process.env.TEST_URL || "http://localhost:5173";
  const errors = [];
  for (const p of [page, hp]) {
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (dest, ...args) {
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
  await page.click("#audio");
  await page.waitForTimeout(1350);
  const level = async (p) => p.evaluate(() => window.level());
  assert.ok((await level(page)) > 0.001);
  console.log("Music OK");
  await page.click("#audio");
  await page.waitForTimeout(1300);
  assert.ok((await level(page)) < 0.001);
  await hp.goto(base + "/hp?code=" + (await page.textContent("#code")));
  await hp.click("#touch");
  await hp.waitForSelector("#range");
  await hp.click("#primary");
  for (const p of [page, hp])
    await p.waitForFunction(() => window.level?.() > 0.003, null, {
      timeout: 2000,
    });
  console.log("Cast effects on both screens OK");
  await page.click("#audio");
  await page.waitForTimeout(1100);
  assert.ok((await level(page)) < 0.001);
  await hp.locator("#call").filter({ hasText: "Angkat" }).waitFor();
  await hp.waitForFunction(() => window.level() > 0.01, null, { timeout: 900 });
  assert.ok((await level(page)) < 0.001);
  assert.deepEqual(errors, []);
  console.log("Bite, independent mute OK");
} finally {
  await browser.close();
}
