import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const tv = await browser.newPage();
  await tv.goto(process.env.TEST_URL || "http://localhost:5173");
  await tv.waitForSelector("#qr");
  const images = await tv.evaluate(async () => {
    const base = document.querySelector("script[type=module]").src;
    const { draw } = await import(new URL("scene.js", base));
    const { fish } = await import(new URL("family.js", base));
    const canvas = document.querySelector("canvas:not(#landscape)");
    const sheet = document.createElement("canvas");
    sheet.width = 900;
    sheet.height = 380;
    const pen = sheet.getContext("2d");
    pen.fillStyle = "#075979";
    pen.fillRect(0, 0, 900, 380);
    return {
      fish: fish.map((name, kind) => {
        for (const stage of ["wait", "bite", "fight", "result"]) {
          draw(
            {
              stage,
              kind,
              item: -1,
              castMeters: 10,
              distance: 6,
              delay: 6,
              time: 1,
              tension: 45,
              result: "caught",
            },
            1200,
            false,
          );
        }
        const x = (kind % 3) * 300,
          y = Math.floor(kind / 3) * 190;
        pen.drawImage(
          canvas,
          canvas.width / 2 - 320,
          canvas.height * 0.59 - 180,
          640,
          360,
          x,
          y,
          300,
          169,
        );
        pen.fillStyle = "white";
        pen.font = "bold 16px sans-serif";
        pen.fillText(name, x + 118, y + 181);
        return name;
      }),
      sheet: sheet.toDataURL(),
    };
  });
  assert.equal(images.fish.length, 6);
  const { writeFileSync } = await import("node:fs");
  writeFileSync(
    "/tmp/mania-fish.png",
    Buffer.from(images.sheet.split(",")[1], "base64"),
  );
  console.log(images.fish);
} finally {
  await browser.close();
}
