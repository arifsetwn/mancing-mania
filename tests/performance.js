import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const hp = await browser.newPage();
  const base = process.env.TEST_URL || "http://localhost:5173";
  const session = await tv.context().newCDPSession(tv);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await tv.addInitScript(() => {
    Object.defineProperty(navigator, "deviceMemory", { value: 2 });
    Math.random = () => 0.85;
    const p = CanvasRenderingContext2D.prototype;
    for (const method of ["clearRect", "drawImage"]) {
      const fn = p[method];
      p[method] = function (...args) {
        if (window.measure) {
          if (method === "drawImage" && this.canvas.id === "landscape")
            window.measure.images++;
          if (method === "clearRect" && !this.canvas.id)
            window.measure.frames.push(performance.now());
        }
        return fn.apply(this, args);
      };
    }
  });
  await tv.goto(base);
  await tv.waitForSelector("#qr", { timeout: 5000 });
  await hp.goto(base + "/hp?code=" + (await tv.textContent("#code")));
  await hp.click("#touch");
  await hp.click("#primary");
  await hp.locator("#call").filter({ hasText: "Tunggu" }).waitFor();
  async function sample(stage) {
    console.log(
      stage,
      await tv.evaluate(async () => {
        window.measure = { frames: [], images: 0 };
        const start = performance.now();
        await new Promise((r) => setTimeout(r, 3600));
        const { frames, images } = window.measure;
        window.measure = null;
        const times = frames
          .slice(1)
          .map((v, i) => v - frames[i])
          .sort((a, b) => a - b);
        return {
          fps: Math.round((frames.length * 1000) / (performance.now() - start)),
          p95ms: Math.round(times[Math.floor(times.length * 0.95)]),
          images,
          canvas: [...document.querySelectorAll("canvas")].map((c) => [
            c.width,
            c.height,
          ]),
        };
      }),
    );
  }
  await sample("wait");
  await hp.locator("#call").filter({ hasText: "Angkat" }).waitFor();
  await hp.click("#primary");
  await hp.waitForSelector("#hold");
  await hp.hover("#hold");
  await hp.mouse.down();
  await sample("fight");
  await hp.mouse.up();
} finally {
  await browser.close();
}
