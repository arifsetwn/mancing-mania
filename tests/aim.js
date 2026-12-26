import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const tv = await browser.newPage(),
    hp = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
  const base = process.env.TEST_URL || "http://localhost:5173";
  await tv.goto(base);
  await tv.waitForSelector("#qr", { timeout: 5000 });
  await hp.goto(base + "/hp?code=" + (await tv.textContent("#code")));
  await hp.click("#touch");
  await hp.press("#range", "End");
  await tv
    .locator("#hint")
    .filter({ hasText: "15 m" })
    .waitFor({ timeout: 4000 });
  await hp.screenshot({ path: "/tmp/aim.png" });
  await hp.press("#range", "Home");
  await tv.locator("#hint").filter({ hasText: "5 m" }).waitFor();
  await hp.click("#primary");
  await tv.locator("#call").filter({ hasText: "Tunggu" }).waitFor();
  await tv.waitForTimeout(900);
  await tv.screenshot({ path: "/tmp/school.png" });
  await hp.locator("#call").filter({ hasText: "Angkat" }).waitFor();
  await hp.click("#primary");
  await hp.locator("#numbers").filter({ hasText: "5.0 m" }).waitFor();
  console.log("5–15 m OK");
} finally {
  await browser.close();
}
