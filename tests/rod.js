import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const tv = await browser.newPage(),
    hp = await browser.newPage();
  await tv.addInitScript(() => {
    const orig = CanvasRenderingContext2D.prototype.moveTo;
    CanvasRenderingContext2D.prototype.moveTo = function (x, y) {
      if (this.canvas.id === "" && this.lineWidth === 2 && x > innerWidth * 0.4)
        window.tip = [x, y];
      return orig.call(this, x, y);
    };
  });
  const base = process.env.TEST_URL || "http://localhost:5173";
  await tv.goto(base);
  await tv.waitForSelector("#qr", { timeout: 5000 });
  await hp.goto(base + "/hp?code=" + (await tv.textContent("#code")));
  await hp.waitForSelector("#motion");
  const tilt = async (beta, gamma = 0) => {
    await hp.evaluate(
      ([beta, gamma]) =>
        window.dispatchEvent(
          new DeviceOrientationEvent("deviceorientation", { beta, gamma }),
        ),
      [beta, gamma],
    );
    await tv.waitForTimeout(350);
    return tv.evaluate(() => window.tip);
  };
  await tilt(45);
  await hp.click("#motion");
  await hp.waitForSelector("#range");
  const a = await tilt(45),
    b = await tilt(65, 25);
  console.log(a, b);
  assert.ok(b[0] > a[0] + 50 && b[1] < a[1] - 50);
  await tilt(45);
  await tilt(20);
  await tilt(45);
  await hp
    .locator("#call")
    .filter({ hasText: "Angkat" })
    .waitFor({ timeout: 11000 });
  await tilt(45);
  await tilt(68);
  await hp.waitForSelector("#hold");
  const down = await tilt(35),
    up = await tilt(67);
  assert.ok(up[1] < down[1] - 70);
  console.log("Rod, cast, hook and lift OK");
} finally {
  await browser.close();
}
