import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const tv = await b.newPage(),
    hp = await b.newPage();
  const base = process.env.TEST_URL || "http://localhost:5173";
  await hp.addInitScript(() => {
    window.WebSocket = class extends WebSocket {
      constructor(...args) {
        super(...args);
        window.link = this;
      }
    };
  });
  await tv.addInitScript(() => (Math.random = () => 0.01));
  await tv.goto(base);
  await tv.waitForSelector("#qr");
  await hp.goto(base + "/hp?code=" + (await tv.textContent("#code")));
  const wait = (text) =>
    hp.locator("#call").filter({ hasText: text }).waitFor();
  async function drop() {
    await hp.evaluate(() => window.link.close());
    await hp.mouse.up();
    await wait("Jeda");
    console.log("paused");
    await hp.click("#primary");
  }
  await hp.click("#touch");
  await wait("Lempar");
  await hp.click("#primary");
  await wait("Angkat");
  await drop();
  await wait("Angkat");
  await hp.click("#primary");
  await wait("Gulung");
  await hp.hover("#hold");
  await hp.mouse.down();
  await wait("Bahaya");
  await drop();
  await hp.mouse.up();
  await hp.waitForTimeout(3500);
  console.log(await hp.innerText("body"));
  await wait("Kendurkan");
  assert.ok(parseFloat(await hp.textContent("#numbers")) < 6);
  console.log("Recovery bite and high tension OK");
} finally {
  await b.close();
}
