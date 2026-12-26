import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const tv = await b.newPage({ viewport: { width: 1100, height: 620 } });
  const errors = [];
  tv.on("pageerror", (e) => errors.push(e.message));
  await tv.goto(process.env.TEST_URL || "http://localhost:5173");
  await tv.waitForSelector("#qr");
  const frame = () =>
    tv.evaluate(() =>
      document.querySelector("#landscape").toDataURL("image/jpeg", 0.4),
    );
  const a = await frame();
  await tv.waitForTimeout(650);
  assert.ok(a !== (await frame()));
  await tv.screenshot({ path: "/tmp/lake-day.png" });
  for (const i of [0, 2, 3, 4, 5]) {
    await tv.selectOption("#weather", String(i));
    await tv.waitForTimeout(200);
    await tv.screenshot({ path: "/tmp/lake-" + i + ".png" });
  }
  await tv.selectOption("#quality", "lite");
  await tv.selectOption("#weather", "4");
  await tv.waitForTimeout(400);
  assert.equal(await tv.locator("#landscape").evaluate((c) => c.width), 800);
  await tv.selectOption("#quality", "full");
  await tv.waitForTimeout(200);
  assert.equal(await tv.locator("#landscape").evaluate((c) => c.width), 1100);
  await tv.click("#still");
  await tv.waitForTimeout(200);
  const still = await frame();
  await tv.waitForTimeout(450);
  assert.ok(still === (await frame()));
  assert.deepEqual(errors, []);
  console.log("Motion, weather, reduced motion OK");
} finally {
  await b.close();
}
