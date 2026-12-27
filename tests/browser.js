import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = process.env.TEST_URL || "http://localhost:5173";
const errors = [];
try {
  const tv = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const hp = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const other = await browser.newPage();
  for (const page of [tv, hp, other])
    page.on("pageerror", (e) => errors.push(e.message));
  const wait = (page, selector, text) =>
    page
      .locator(selector)
      .filter({ hasText: text })
      .waitFor({ timeout: 20000 });
  await tv.addInitScript(() => {
    Math.random = () => 0.01;
  });
  await tv.goto(base);
  await tv.waitForSelector("#qr");
  await tv.screenshot({ path: "/tmp/mancing-tv.png" });
  const code = await tv.textContent("#code");
  await hp.goto(base + "/hp?code=" + code);
  await hp.waitForSelector("#motion");
  await other.goto(base + "/hp");
  await other.fill("#pin", code);
  await other.click("#join button");
  await wait(other, "#notice", "dipakai");
  await hp.click("#test");
  await wait(hp, "#notice", "ms");
  await hp.click("#touch");
  const click = (id) => hp.click("#" + id);
  const stage = (text) => wait(hp, "#call", text);
  await stage("Lempar");
  await click("primary");
  await stage("Ikan lepas");
  console.log("pair, exclusive, missed OK");
  await click("primary");
  await stage("Lempar");
  await click("primary");
  await stage("Angkat");
  await tv.waitForTimeout(300);
  await tv.screenshot({ path: "/tmp/mancing-bite.png" });
  await click("primary");
  await stage("Gulung");
  await hp.screenshot({ path: "/tmp/mancing-hp.png" });
  await tv.screenshot({ path: "/tmp/mancing-play.png" });
  await hp.hover("#hold");
  await hp.mouse.down();
  await stage("Senar putus");
  await hp.mouse.up();
  console.log("broken OK");
  await click("primary");
  await stage("Lempar");
  await click("pause");
  await stage("Jeda");
  const tilt = (beta) =>
    hp.evaluate(
      (beta) =>
        window.dispatchEvent(
          new DeviceOrientationEvent("deviceorientation", { beta }),
        ),
      beta,
    );
  await tilt(45);
  await click("motion");
  await stage("Lempar");
  await tilt(45);
  await tilt(20);
  await stage("Tunggu");
  await stage("Angkat");
  await tv.waitForTimeout(300);
  await tv.screenshot({ path: "/tmp/mancing-bite.png" });
  await tilt(45);
  await tilt(68);
  await stage("Gulung");
  console.log("simulated motion OK");
  const wheel = await hp.locator("#wheel").boundingBox();
  for (const sign of [1, -1]) {
    const before = parseFloat(await hp.textContent("#numbers"));
    for (let k = 0; k <= 24; k++) {
      const angle = (sign * k * Math.PI) / 12;
      await hp.mouse.move(
        wheel.x + wheel.width / 2 + 65 * Math.cos(angle),
        wheel.y + wheel.height / 2 + 65 * Math.sin(angle),
      );
      if (!k) await hp.mouse.down();
      await hp.waitForTimeout(25);
    }
    await hp.mouse.up();
    await hp.waitForTimeout(120);
    assert.ok(parseFloat(await hp.textContent("#numbers")) < before);
  }
  console.log("both directions OK");
  for (let i = 0; i < 10; i++) {
    await hp.hover("#hold");
    await hp.mouse.down();
    await wait(hp, "#call", /Kendurkan|Nila/);
    await hp.mouse.up();
    if ((await hp.textContent("#call")).includes("Nila")) break;
    await hp.waitForTimeout(1150);
    await stage("Gulung");
  }
  await stage("Nila");
  await wait(tv, "#call", "Nila");
  await tv.screenshot({ path: "/tmp/mancing-catch.png" });
  await wait(hp, "#family", "Toska");
  assert.equal(await hp.inputValue("#rods"), "0");
  console.log("caught OK");
  console.log(await hp.textContent("#stats"), await tv.textContent("#stats"));
  await hp.getByText("Jepret 😎").click();
  await hp.waitForSelector("summary");
  await hp.getByText("Ganti pemain").click();
  await stage("Giliran");
  await hp.getByText("Siap", { exact: true }).click();
  await stage("Lempar");
  await tv.click("#end");
  await hp.waitForSelector("#pin");
  await other.click("#join button");
  await wait(other, "#notice", "tidak berlaku");
  await tv.waitForSelector("#qr");
  await other.fill("#pin", await tv.textContent("#code"));
  await other.click("#join button");
  await other.evaluate(() => {
    DeviceOrientationEvent.requestPermission = async () => "denied";
  });
  await other.click("#motion");
  await wait(other, "#notice", "ditolak");
  await wait(other, "#call", "Lempar");
  await other.click("#primary");
  await wait(tv, "#call", "Tunggu");
  console.log("manual pairing and denied permission fallback OK");
  assert.deepEqual(errors, []);
  console.log("end, old code OK");
} finally {
  await browser.close();
}
