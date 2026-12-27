import { waterY } from "./game.js";
import { profiles, strike, pull, landed, escapeFish } from "./anime.js";
import { items, rods } from "./family.js";
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
const rodMotion = [0, 1].map(() => ({ pitch: 0, roll: 0, lastFrame: 0 }));
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const shadows = [];
function silhouette(kind) {
  if (!shadows[kind]) {
    const sprite = document.createElement("canvas");
    sprite.width = 252;
    sprite.height = 166;
    const pen = sprite.getContext("2d");
    const profile = profiles[kind];
    if (profile) {
      pen.save();
      pen.translate(35, 83);
      pen.scale(0.96, 1);
      pen.fill(new Path2D(profile.body + profile.top + profile.bottom));
      pen.lineWidth = 4;
      pen.stroke(new Path2D(profile.feelers));
      pen.translate(145, 0);
      pen.fill(new Path2D(profile.tail));
      pen.restore();
    } else catchFish(126, 83, 1, 0, kind, pen);
    pen.globalCompositeOperation = "source-in";
    pen.fillStyle = "#001c28";
    pen.fillRect(0, 0, 252, 166);
    shadows[kind] = sprite;
  }
  return shadows[kind];
}
let lightweight = false;
export function draw(g, now, lite = lightweight) {
  lightweight = lite;
  const w = innerWidth,
    h = innerHeight,
    t = now / 1000;
  const ratio = Math.min(1, (lite ? 960 : 1920) / w, (lite ? 540 : 1080) / h);
  const width = Math.round(w * ratio),
    height = Math.round(h * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    c.setTransform(width / w, 0, 0, height / h, 0, 0);
  }
  c.clearRect(0, 0, w, h);
  if (Array.isArray(g)) {
    g.forEach((player, i) => {
      c.save();
      c.translate((i * w) / 2, 0);
      c.beginPath();
      c.rect(0, 0, w / 2, h);
      c.clip();
      paint(player, now, lite, w / 2, h, i);
      c.restore();
    });
    return;
  }
  paint(g, now, lite, w, h, 0);
}
function paint(g, now, lite, w, h, index) {
  const t = now / 1000;
  let { pitch, roll, lastFrame } = rodMotion[index];
  const still =
    motionPreference.matches || localStorage.getItem("still") === "1";
  const factor = 1 - Math.exp(-Math.min(100, now - lastFrame) / 85);
  lastFrame = now;
  const live =
    !still && ["ready", "casting", "wait", "bite", "fight"].includes(g.stage);
  pitch += ((live ? g.lift || 0 : 0) - pitch) * factor;
  roll += ((live ? g.sway || 0 : 0) - roll) * factor;
  if (still) pitch = roll = 0;
  Object.assign(rodMotion[index], { pitch, roll, lastFrame });
  const wave = still ? 0 : Math.sin(t * 5);
  function icon(str, x, y, size) {
    c.save();
    c.font = size + "px system-ui";
    c.textAlign = "center";
    c.fillText(str, x, y);
    c.restore();
  }
  if (g.stage === "result" && g.result === "broken" && !still && g.time < 1.2) {
    escapeFish(g, w, h);
    return;
  }
  if (g.stage === "boss") {
    icon("👑", w * 0.5, h * 0.47, 75);
    catchFish(w * 0.5, h * 0.62, h / 340, t);
    return;
  }
  if (g.stage === "ready") {
    const y = h * waterY(g.castMeters);
    c.save();
    c.setLineDash([9, 5]);
    c.strokeStyle = "#ffffffef";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(w / 2, y, 42, 12, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  if (g.stage === "wait") {
    const y = h * waterY(g.castMeters);
    if (g.item >= 0) icon("❓", w * 0.4, y + 25, 58);
    else {
      // Offset, depth, relative size and heading. The darkest silhouette approaches the bait.
      const time = still ? 0 : g.time;
      const progress = still ? 0 : Math.min(1, time / g.delay);
      const school = [
        [0.17 - 0.115 * progress, 0.045, 0.95, 1],
        [-0.31, 0.108, 0.57, -1],
        [-0.19, -0.045, 0.66, -1],
        [0.32, 0.125, 0.52, 1],
        [0.24, -0.06, 0.64, 1],
      ];
      school
        .slice(0, lite && g.play === "duel" ? 3 : 5)
        .forEach(([dx, dy, size, dir], i) => {
          c.save();
          c.translate(
            w * (0.5 + dx - (i ? dir * time * 0.013 : 0)),
            y + h * (dy + 0.012 * Math.sin(time * 0.72 + i)),
          );
          c.scale(dir, 1);

          c.globalAlpha =
            (i ? 0.28 : 0.54) * (still ? 1 : Math.min(1, time * 2.5));
          const scale = Math.min(h / 1260, w / 1840) * size;
          c.scale(scale, scale);
          c.drawImage(
            silhouette(g.kind),
            -126,
            -83 + 5 * Math.sin(time * 0.66),
          );
          c.restore();
        });
    }
  }
  if (g.stage === "result" && g.result === "caught") {
    if (g.item >= 0) {
      const x = g.badge ? w * (0.3 + 0.4 * Math.min(1, g.time / 2)) : w / 2;
      c.save();
      c.translate(x, h * 0.64 + wave * (5 + g.item));
      c.rotate(wave * 0.2);
      if (!g.item && g.side === "kanan") c.scale(-1, 1);
      icon(g.badge ? "🩴🩴" : items[g.item][0], 0, 0, h * 0.2);
      c.restore();
    } else {
      landed(g, w, h, still);
      if (!still && g.time < 0.5) return;
      if (g.pose) {
        icon("🎣" + g.pose, w * 0.28, h * 0.62, 78);
        icon(g.pose, w * 0.43, h * 0.59, 67);
      } else
        icon(
          {
            "Si Kilat": "⚡",
            "Tangan Dingin": "😎",
            "Bintang Rawa": "⭐",
            "Nyaris Putus!": "🪢",
          }[g.title] || "",
          w * 0.29,
          h * 0.51,
          54,
        );
    }
    return;
  }
  if (g.stage === "bite" && g.item < 0) {
    strike(g, w, h, still);
    return;
  }
  const fight = g.stage === "fight",
    bite = g.stage === "bite";
  const p =
    g.stage === "casting"
      ? g.time / 0.8
      : ["ready", "setup", "result"].includes(g.stage)
        ? 0
        : 1;
  const hooked = fight && g.item < 0;
  const x =
    w *
    (0.69 -
      0.19 * p +
      (hooked ? 0.09 : 0) +
      (fight && !still
        ? (g.struggle ? 0.065 : 0.025) * Math.sin(g.time * 3)
        : 0));
  const jump = g.jump ? Math.max(0, 1 - (now - g.jump) / 750) : 0;
  const y =
    -100 * Math.sin(Math.PI * jump) +
    h *
      (0.8 -
        (0.8 - waterY(g.castMeters)) * p -
        0.35 * Math.sin(p * Math.PI) +
        (fight ? (g.castMeters - g.distance) * 0.017 : 0)) +
    (still ? 0 : 4 * Math.sin(3 * t)) -
    (hooked && g.struggle && !still
      ? Math.abs(Math.sin(g.time * 6)) * h * 0.07
      : 0);
  const scale = Math.max(0.75, h / 820);
  function line(ax, ay, bx, by, width, color) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx, by);
    c.stroke();
  }
  const tug =
    hooked && !still
      ? Math.sin(g.time * 13) * (g.struggle ? 0.028 : g.speed * 0.008)
      : 0;
  const tipX = w * (0.72 - 0.09 * p + 0.125 * roll + 0.028 * pitch),
    tipY =
      h *
      (0.46 -
        0.19 * pitch +
        tug +
        (0.14 * g.tension) / 100 -
        0.21 * Math.sin(Math.PI * p));
  c.lineCap = "round";
  line(tipX, tipY, x, y, 2, "#ffffffcf");
  let a = w * 0.94,
    b = h * 1.05;
  const rod = rods[g.rod];
  const segments = lite ? 16 : 32;
  for (let i = 1; i <= segments; i++) {
    const u = i / segments,
      X = w * 0.94 * (1 - u) + tipX * u,
      Y =
        h * 1.05 * (1 - u) +
        tipY * u -
        h * (0.45 + (hooked ? g.tension * 0.002 : 0)) * u * (1 - u);
    const width = (21 - 18 * u) * scale;
    line(a, b, X, Y, width + 3, "#062039");
    line(
      a,
      b,
      X,
      Y,
      width,
      i % 6 === 0
        ? (rod?.band ?? "#ffb531")
        : i < 6
          ? "#965027"
          : (rod?.shaft ?? "#144163"),
    );
    line(a, b - 1, X, Y - 1, width * 0.2, "#ffffff75");
    a = X;
    b = Y;
  }
  if (hooked) {
    pull(g, x, y, h, w, still);
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (p === 0 || p === 1)
    for (let i = 0; i < 3; i++) {
      const r = (t * (bite || g.struggle ? 2 : 0.6) + i / 3) % 1;
      c.beginPath();
      c.ellipse(0, 0, 12 + r * 70, 4 + r * 14, 0, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,255,255," + (1 - r) + ")";
      c.lineWidth = 2;
      c.stroke();
    }
  if (!bite) {
    c.rotate(0.16 * Math.sin(t * 3));
    line(0, 0, 0, -52, 6, "#192846");
    line(0, -40, 0, -54, 4, "#ff452d");
    c.beginPath();
    c.ellipse(0, -14, 13, 18, 0, 0, Math.PI * 2);
    c.fillStyle = "#ff3c27";
    c.fill();
    c.strokeStyle = "#142e49";
    c.stroke();
    line(-10, -10, 10, -10, 8, "white");
  } else {
    c.font = "80px title";
    c.textAlign = "center";
    c.strokeStyle = "#092849";
    c.lineWidth = 9;
    c.strokeText("!", 0, -24);
    c.fillStyle = "#ffd524";
    c.fillText("!", 0, -24);
  }
  c.restore();
}

// Side view of a striped tilapia, drawn in local coordinates around its body.
function catchFish(x, y, scale, t, kind = 0, c = canvas.getContext("2d")) {
  c.save();
  if (kind === 2) {
    c.scale(1, 0.65);
    y /= 0.65;
    c.filter = c.filter === "none" ? "sepia(.9)" : c.filter;
  } else if (kind === 1) {
    c.scale(0.83, 1);
    x /= 0.83;
    c.filter = c.filter === "none" ? "hue-rotate(55deg)" : c.filter;
  }
  c.translate(x, y + 5 * Math.sin(t * 3));
  c.scale(scale, scale);
  c.rotate(-0.13);
  c.strokeStyle = "#082e48";
  c.lineWidth = 3;
  function shape(path, color) {
    const p = new Path2D(path);
    c.fillStyle = color;
    c.fill(p);
    c.stroke(p);
    return p;
  }
  const fin = "#df784a";
  shape(
    "M-52 -23 L-45 -56 L-36 -48 L-31 -59 L-23 -51 L-13 -60 L-9 -50 Q35 -57 67 -19 L42 -6 Z",
    fin,
  );
  shape("M-16 23 Q20 67 56 26 L40 14 Z", fin);
  shape("M47 -6 Q81 -28 100 -27 Q112 0 100 30 Q80 29 47 10 Z", fin);
  const gradient = c.createLinearGradient(0, -38, 0, 36);
  ["#114865", "#55a7aa", "#b3ddd1", "#ffdfa0"].forEach((color, i) =>
    gradient.addColorStop(i / 3, color),
  );
  const body = shape(
    "M-90 5 Q-50 -70 28 -30 L70 -9 L70 12 Q-14 74 -90 5 Z",
    gradient,
  );
  c.save();
  c.clip(body);
  c.fillStyle = "#09355660";
  for (let i = -30; i < 66; i += 16) {
    c.beginPath();
    c.moveTo(i, -45);
    c.lineTo(i + 11, -45);
    c.lineTo(i + 5, 18);
    c.fill();
  }
  c.restore();
  shape("M-36 4 Q-13 -2 1 23 Q-28 28 -36 4", "#f1a25c");
  c.beginPath();
  c.arc(-61, -6, 10, 0, 2 * Math.PI);
  c.fillStyle = "#ffdb72";
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(-63, -6, 6, 0, 2 * Math.PI);
  c.fillStyle = "#072a3d";
  c.fill();
  c.beginPath();
  c.arc(-65, -8, 2, 0, 2 * Math.PI);
  c.fillStyle = "white";
  c.fill();
  c.beginPath();
  c.moveTo(-85, 9);
  c.quadraticCurveTo(-75, 16, -67, 7);
  c.stroke();
  c.restore();
}
