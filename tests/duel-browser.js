import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const base = process.env.TEST_URL || "http://localhost:5173";
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const [a, b, c] = await Promise.all(
    [1, 2, 3].map(() =>
      browser.newPage({ viewport: { width: 390, height: 844 } }),
    ),
  );
  const errors = [];
  for (const p of [tv, a, b, c]) {
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
  }
  await tv.addInitScript(() => {
    localStorage.setItem("graphics", "lite");
    Math.random = () => 0.75;
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    window.framesDrawn = 0;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      if (!this.canvas.id) window.framesDrawn++;
      return clear.apply(this, args);
    };
  });
  await tv.goto(base);
  await tv.click("#players button:nth-child(2)");
  await tv.waitForURL("**/?duel=1");
  await tv.waitForSelector("#qr");
  const url = base + "/hp?code=" + (await tv.textContent("#code"));
  for (const p of [a, b]) {
    await p.goto(url);
    await p.click("#touch");
  }
  await c.goto(url);
  await c.locator("#notice").filter({ hasText: "penuh" }).waitFor();
  const stage = (p, name) =>
    p.locator("#call").filter({ hasText: name }).waitFor();
  await stage(a, "Lempar");
  await a.click("#primary");
  await stage(a, "Tunggu");
  await stage(b, "Lempar");
  await b.click("#primary");
  await tv.screenshot({ path: "/tmp/duel-tv.png" });
  await stage(a, "Angkat");
  await a.click("#primary");
  await stage(b, "Angkat");
  await b.click("#primary");
  await Promise.all(
    [a, b].map(async (p) => {
      await p.hover("#hold");
      await p.mouse.down();
    }),
  );
  const fps = await tv.evaluate(async () => {
    const t = performance.now(),
      n = window.framesDrawn;
    await new Promise((r) => setTimeout(r, 2500));
    return ((window.framesDrawn - n) * 1000) / (performance.now() - t);
  });
  console.log("Dual fight FPS", fps);
  await tv.screenshot({ path: "/tmp/duel-fight.png" });
  await a.mouse.up();
  await b.mouse.up();
  await b.reload();
  await stage(a, "Jeda");
  await stage(b, "Jeda");
  await b.click("#touch");
  await a.click("#primary");
  await a.waitForSelector("#hold");
  await b.waitForSelector("#hold");
  assert.match(await b.textContent("#status"), /P2/);
  await tv.click("#end");
  await a.waitForSelector("#pin");
  await b.waitForSelector("#pin");
  assert.deepEqual(errors, []);
  console.log("Duel recovery and end OK");
} finally {
  await browser.close();
}
