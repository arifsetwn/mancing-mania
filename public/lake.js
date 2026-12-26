import { waterY } from "./game.js";
// Illustration coordinates. Keep the shoreline and the fishing platform fixed.
const W = 540,
  H = 304,
  TAU = Math.PI * 2;
const sky = new Path2D(
  "M0 0H540V62L527 70 516 69 504 83 488 89 462 71 431 57 402 47 387 49 367 58 336 69 305 79 273 73 249 65 235 68 209 80 181 91 153 96 131 98 93 104 59 105 38 109 0 106Z",
);
const plants = [
  new Path2D(
    "M-5 189L8 196 16 202 43 198 41 216 80 225 99 238 126 251 138 274 178 278 155 310H-5Z",
  ),
  new Path2D(
    "M545 193L527 203 501 222 469 224 464 232 443 245 420 251 415 271 379 266 357 286 374 310H545Z",
  ),
];
const lake = new Path2D("M0 127H441V140H540V304H0Z");
const colors = ["#ffcc81", "#c8f7ff", "#ff8149", "#071948", "#405376"];
const names = ["Pagi", "Siang", "Senja", "Malam", "Hujan", "Otomatis"];
const rand = (i) => (((Math.sin(i * 78.233) * 43758.5453) % 1) + 1) % 1;
const { sin, cos, PI } = Math;
export function scenery() {
  const canvas = document.createElement("canvas");
  canvas.id = "landscape";
  document.querySelector("canvas").before(canvas);
  const c = canvas.getContext("2d", { alpha: false });
  const img = new Image();
  img.src = new URL("./lake.png", import.meta.url).href;
  const select = document.createElement("select");
  select.id = "weather";
  select.ariaLabel = "Suasana danau";
  names.forEach((name, i) => select.add(new Option(name, i)));
  select.value = localStorage.getItem("weather") || "1";
  document.querySelector("#still").before(select);
  let last = -1,
    elapsed = 0,
    dirty = true,
    prior = "",
    event = 0,
    cache = "";
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  select.onchange = () => {
    localStorage.setItem("weather", select.value);
    dirty = true;
  };
  function clip(region, draw) {
    c.save();
    c.clip(region);
    draw();
    c.restore();
  }
  function haze(x, y, rx, ry, color, opacity) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "transparent");
    c.fillStyle = grad;
    c.globalAlpha = opacity;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function ripple(x, y, u, r) {
    c.beginPath();
    c.ellipse(x, y, r * u, r * u * 0.2, 0, 0, TAU);
    c.strokeStyle = "rgba(222,255,255," + 0.9 * (1 - u) + ")";
    c.lineWidth = 0.55;
    c.stroke();
  }
  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function lighting(index, amount, t, lite) {
    if (!amount) return;
    c.save();
    c.globalAlpha = amount * [0.24, 0.05, 0.46, 0.79, 0.56][index];
    c.fillStyle = colors[index];
    c.fillRect(0, 0, W, H);
    if (index === 2 || index === 0) {
      haze(index === 2 ? 320 : 500, 86, 180, 112, "#ffdb7d", amount * 0.64);
    }
    if (index === 3) {
      c.globalAlpha = amount;
      dot(315, 31, 10, "#fffae3");
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = amount * (0.6 + 0.4 * sin(t * 2 + i));
        dot(
          rand(i) * 540,
          rand(i + 80) * 60,
          0.25 + rand(i + 4) * 0.48,
          "white",
        );
      }
      for (let i = 0; i < 19; i++) {
        let x = rand(i + 2) * 144 + sin(t + i) * 8;
        if (i % 2) x = W - x;
        haze(
          x,
          217 + rand(i) * 80 + cos(t + i) * 7,
          3,
          3,
          "#fff747",
          amount * (0.6 + 0.4 * sin(3 * t + i)),
        );
      }
    }
    if (index === 4) {
      c.globalAlpha = amount * 0.55;
      c.beginPath();
      for (let i = 0; i < (lite ? 65 : 245); i++) {
        const y = ((rand(i) * 330 + t * 230) % 330) - 12,
          x = (rand(i + 52) * 560 - y * 0.24 + 560) % 560;
        c.moveTo(x, y);
        c.lineTo(x - 2.5, y + 10);
      }
      c.strokeStyle = "#dafaff";
      c.lineWidth = 0.5;
      c.stroke();
      for (let i = 0; i < (lite ? 18 : 95); i++)
        ripple(
          45 + rand(i) * 450,
          135 + rand(i + 6) * 130,
          (t * 1.8 + rand(i + 25)) % 1,
          7,
        );
    }
    c.restore();
  }
  return function update(now, g, lite) {
    if (!img.naturalWidth || !img.complete) return;
    const reduced = media.matches || localStorage.getItem("still") === "1";
    const size = innerWidth + "-" + innerHeight + "-" + reduced + "-" + lite;
    if (cache !== size) {
      cache = size;
      dirty = true;
    }
    if (!dirty && (reduced || now - last < 1000 / (lite ? 8 : 30) - 1)) return;
    if (!reduced && last >= 0) elapsed += Math.min(0.3, (now - last) / 1000);
    last = now;
    dirty = false;
    const t = elapsed;
    if (prior !== g.stage) {
      prior = g.stage;
      event = t;
    }
    const age = t - event;
    const ratio = Math.min(
      1,
      (lite ? 800 : 1600) / innerWidth,
      (lite ? 480 : 1080) / innerHeight,
    );
    const width = Math.round(innerWidth * ratio),
      height = Math.round(innerHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const zoom = Math.max(width / W, height / H);
    c.setTransform(
      zoom,
      0,
      0,
      zoom,
      (width - W * zoom) / 2,
      (height - H * zoom) / 2,
    );
    c.drawImage(img, 0, 0, W, H);
    if (!lite) {
      // Overscan the clouds so no gaps appear along the ridge.
      clip(sky, () => {
        c.drawImage(img, -22 + 18 * sin(t * 0.105), -3, 580, 344);
        for (let i = 0; i < 5; i++)
          haze(
            ((t * 5 + i * 161) % 790) - 125,
            34 + i * 11,
            95,
            6,
            "#fffceb",
            0.3,
          );
      });
      for (let i = 0; i < 4; i++) {
        const x = ((t * 6 + i * 163) % 790) - 125;
        haze(x, 91 + sin(i * 2) * 10, 108, 28, "#173776", 0.32);
        haze(x + 43, 109 + sin(t * 0.25 + i) * 4, 110, 10, "#eeffff", 0.63);
      }
      haze(512, 12, 107, 117, "#fff4b5", 0.48 + 0.18 * sin(t * 0.94));
    }
    // Perspective increases the wavelength and displacement toward the viewer.
    clip(lake, () => {
      if (!lite)
        for (let j = 0; j < 145; j++) {
          const depth = j / 145,
            y = 126 + 178 * depth;
          const dx =
            (0.33 + depth * 2.25) *
            (sin(j * 0.77 + t * 2.1) + 0.6 * sin(j * 0.26 - t * 1.47));
          const dy = (0.23 + depth * 0.8) * sin(j * 0.52 + t * 1.85);
          c.drawImage(
            img,
            0,
            ((y + dy) * img.height) / H,
            img.width,
            (1.45 * img.height) / H,
            dx,
            y,
            W,
            1.45,
          );
        }
      // The small canoe rocks independently of the water.
      c.drawImage(
        img,
        (394 * img.width) / W,
        (128 * img.height) / H,
        (42 * img.width) / W,
        (21 * img.height) / H,
        394 + sin(t * 0.66) * 0.9,
        128 + sin(t * 1.7) * 0.48,
        42,
        21,
      );
      for (let i = 0; i < (lite ? 28 : 118); i++) {
        const x = i < 40 ? 500 + rand(i) * 34 - 17 : rand(i) * W;
        const y = 137 + rand(i + 180) * 143;
        const a = Math.max(0, sin(t * (2 + rand(i) * 2) + i * 4)) ** 5;
        c.fillStyle = "rgba(255,253,217," + a + ")";
        c.fillRect(x + sin(t + i), y, 2 + rand(i) * 7, 0.68);
        if (i % 6 === 0) c.fillRect(x + 2, y - 3, 0.6, 6);
      }
      for (let i = 0; i < 10; i++)
        ripple(
          50 + rand(i + 17) * 430,
          150 + rand(i + 32) * 111,
          (t * 0.42 + rand(i)) % 1,
          13 + i,
        );
      const targetY = H / 2 + ((waterY(g.castMeters) - 0.5) * height) / zoom;
      if (g.stage === "wait" || g.stage === "bite") {
        if (g.stage === "wait" && g.delay - g.time < 1.55) {
          for (let i = 0; i < 8; i++) {
            const phase = (age * 1.4 + i * 0.331) % 1;
            const x = 270 + sin(i * 3) * 18;
            const y = targetY + 15 - phase * 18;
            dot(x, y, phase * 2, "#cafbff88");
            dot(x - 0.5, y - 0.5, phase * 0.8, "white");
          }
        }
        const u = age * (g.stage === "bite" ? 1.8 : 1.1);
        if (u < 1)
          for (let i = 0; i < 3; i++) ripple(270, targetY, u, 26 + 15 * i);
      }
    });
    if (!lite)
      for (let i = 0; i < 2; i++) {
        c.save();
        c.translate(i * W, H);
        c.rotate(0.012 * sin(t * 1.5 + i * 2));
        c.translate(-i * W, -H + sin(t * 2 + i) * 1.2);
        clip(plants[i], () => c.drawImage(img, -1, -1, W + 2, H + 2));
        c.restore();
      }
    // A dragonfly skims the flowers, dipping and hovering between passes.
    const flight = t % 17;
    if (flight < 8 && select.value !== "4") {
      c.save();
      c.translate(
        -26 + flight * 26 + sin(3 * t) * 13,
        201 + 13 * sin(t * 2) - sin((flight * PI) / 8) * 29,
      );
      c.globalAlpha = Math.min(1, 8 - flight);
      c.rotate(0.15 * sin(t * 4));
      c.fillStyle = "#083b59";
      c.fillRect(-14, -0.8, 16, 1.6);
      c.fillStyle = "#17dfd4";
      c.fillRect(-12, -0.8, 12, 0.7);
      dot(2, 0, 2, "#13283d");
      for (const sign of [-1, 1]) {
        c.save();
        c.rotate(sign * (0.74 + 0.46 * sin(t * 31)));
        c.beginPath();
        c.ellipse(-6, 0, 7, 1.7, 0, 0, TAU);
        c.fillStyle = "#c6ffffc9";
        c.fill();
        c.restore();
      }
      c.restore();
    }
    const leaf = t % 14;
    if (leaf < 9) {
      const x = 456 + 19 * sin(Math.min(leaf, 4) * 3) - leaf * 8;
      c.save();
      c.translate(x, leaf < 4 ? 83 + 33 * leaf : 215 + sin(t * 3));
      c.rotate(leaf < 4 ? sin(leaf * 4) : 0.12);
      c.globalAlpha = Math.min(1, leaf, 9 - leaf);
      c.fillStyle = "#d2d83d";
      c.beginPath();
      c.ellipse(0, 0, 5, leaf < 4 ? 2.4 : 1.3, 0, 0, TAU);
      c.fill();
      c.restore();
      if (leaf >= 4 && leaf < 5) ripple(424 + 19 * sin(12), 215, leaf - 4, 16);
    }
    // Compact silhouettes with independently phased wing beats.
    for (let i = 0; i < 6; i++) {
      const x = ((t * 17 + 120) % 710) - 60 - i * 11,
        y = 32 + sin(t * 0.7 + i * 0.3) * 5 + Math.abs(i - 2) * 5;
      const flap = 3 * sin(t * 8 + i);
      c.beginPath();
      c.moveTo(x - 5, y + flap);
      c.quadraticCurveTo(x - 2, y - 2, x, y + 1);
      c.quadraticCurveTo(x + 2, y - 2, x + 5, y + flap);
      c.strokeStyle = "#183857";
      c.lineWidth = 0.9;
      c.stroke();
    }
    const mode = Number(select.value);
    if (mode === 5) {
      const cycle = (t / 60) % 4,
        from = Math.floor(cycle),
        mix = cycle - from;
      lighting(from, 1 - mix, t, lite);
      lighting((from + 1) % 4, mix, t, lite);
    } else lighting(mode, 1, t, lite);
  };
}
