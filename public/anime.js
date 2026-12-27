// Local coordinates: mouth at (0,0), tail at (204,0).
const c = document.querySelector("canvas").getContext("2d");
const ink = "#062444",
  white = "#fffef4",
  tau = Math.PI * 2;
function path(d, fill, stroke = ink, width = 2) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(p);
  }
  return p;
}
function oval(x, y, a, b, color) {
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function star(x, y, r) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  path(
    "M0 -1 Q.08 -.1 .72 0 Q.08 .1 0 1 Q-.08 .1 -.72 0 Q-.08 -.1 0 -1",
    white,
    "#ffbd30",
    0.07,
  );
  c.restore();
}
// Profiles shared by the animated fish and cached underwater silhouettes.
export const profiles = {
  3: {
    body: "M0 -3 Q15 -25 55 -24 Q98 -24 158 -10 L161 10 Q80 19 47 24 Q14 26 0 6Z",
    tail: "M-5 -9 Q75 -40 62 1 Q58 33 -5 9Z",
    top: "M42 -19 Q69 -42 151 -13 L141 -4Z",
    bottom: "M66 11 Q87 36 151 10Z",
    feelers:
      "M9 1 Q-22 -15 -39 11 M8 4 Q-25 5 -22 30 M10 6 Q-3 22 26 35 M11 4 Q35 15 55 6",
  },
  4: {
    body: "M0 -3 Q40 -45 90 -30 L160 -9 L160 9 Q86 35 49 33 Q19 30 0 6Z",
    tail: "M-5 -7 L63 -46 L37 0 L60 42 L-5 7Z",
    top: "M51 -26 L75 -62 Q78 -36 98 -24Z",
    bottom: "M60 26 Q100 54 149 10Z",
    feelers: "M9 4 Q-2 13 -12 14 M10 7 Q10 18 22 20",
  },
  5: {
    body: "M0 -3 Q6 -35 33 -47 Q97 -79 151 -15 L158 13 Q122 59 70 55 Q17 52 0 6Z",
    tail: "M-8 -12 Q56 -51 53 -4 Q59 40 -7 15Z",
    top: "M48 -46 Q94 -83 154 -20 L114 -11Z",
    bottom: "M39 34 Q92 88 154 16Z",
    feelers: "M42 25 Q56 77 127 67 M46 27 Q89 64 153 57",
  },
};
const palette = [
  ["#105689", "#28baca", "#acfff3", "#ff673c"],
  ["#423b82", "#747ccd", "#d4eaff", "#ff9c43"],
  ["#2b4549", "#66915c", "#e3ed93", "#ad5c30"],
  ["#182941", "#485570", "#b6d8e4", "#5279a2"],
  ["#395484", "#95bde0", "#edfcff", "#ed7954"],
  ["#155c51", "#6ab767", "#fff2b2", "#f0ac3a"],
];
function fish(kind, t, jaw = 0, force = 1) {
  c.save();
  c.lineJoin = "round";
  const [dark, mid, light, fin] = palette[kind];
  const beat = Math.sin(t * 13) * force;
  const profile = profiles[kind];
  if (kind === 2) c.scale(1.17, 0.69);
  if (kind === 1) c.scale(0.92, 1.09);
  c.save();
  c.translate(145, 0);
  c.rotate(beat * 0.36);
  path(
    profile?.tail ??
      "M-8 -7 Q23 -14 54 -36 Q66 -18 60 0 Q65 15 52 33 Q19 17 -7 9Z",
    fin,
    ink,
    3,
  );
  if (!profile)
    path(
      "M0 -6 L54 -35 L30 -11 L56 -18 L24 -3 L55 -4 L20 3 L54 13 L30 10 L51 28 L0 7Z",
      dark,
      null,
    );
  c.restore();
  path(
    profile?.top ??
      "M37 -27 L43 -53 L51 -46 L60 -63 L67 -53 L78 -66 L86 -55 L97 -62 L102 -52 Q137 -53 158 -15 L119 -9Z",
    dark,
    ink,
    3,
  );
  if (!profile)
    for (let i = 0; i < 7; i++)
      path(
        "M" +
          (48 + i * 13) +
          " -35 l3 " +
          (-9 - Math.sin(i * 0.6) * 12) +
          " l6 17",
        fin,
        null,
      );
  path(profile?.bottom ?? "M75 26 Q107 69 153 18 L111 9Z", fin, ink, 3);
  c.save();
  const body = path(
    profile?.body ??
      "M0 -3 Q25 -39 73 -44 Q110 -49 149 -14 L162 -10 L161 11 Q144 12 122 30 Q50 69 0 6Z",
    mid,
    ink,
    4,
  );
  c.clip(body);
  path("M-4 5 Q44 -55 167 -5 V-80 H0Z", dark, null);
  path("M0 2 Q52 35 160 5 L160 60 H0Z", light, null);
  path("M-5 4 Q54 52 157 9 V60 H0Z", "#fff2ca", null);
  if (kind === 4) path("M18 0 Q78 -14 161 0 Q85 -2 20 9Z", dark, null);
  if (kind < 3)
    for (let i = 0; i < 6; i++) {
      const x = 48 + i * 19;
      path(
        kind === 2
          ? "M" + x + " -17 l16 11 -12 12 -13 -9 Z"
          : "M" + x + " -46 l15 1 -8 50 -3 -17 -4 6Z",
        dark,
        null,
      );
    }
  if (kind !== 3 && kind !== 4)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 3; j++) {
        const x = 52 + i * 8,
          y = -15 + j * 12 + (i % 2) * 5;
        path("M" + x + " " + y + " q8 4 0 8", null, "#d8fffa88", 1.25);
      }
  path("M21 -20 Q75 -56 126 -26 Q69 -43 21 -20", white, null);
  path("M39 -12 Q62 15 30 24 Q53 10 39 -12", ink, null);
  c.restore();
  c.save();
  c.translate(51, 6);
  c.rotate(0.18 * beat);
  path("M0 0 Q27 -15 54 10 Q46 27 25 21Z", fin);
  path("M5 0 L45 10 L16 7 L36 17", null, "#a03334", 1.5);
  c.restore();
  if (profile) {
    path(profile.feelers, null, ink, 3);
    path(profile.feelers, null, kind === 5 ? "#fede63" : "#aacfe2", 1);
  }
  oval(26, -11, 12, 12, ink);
  oval(26, -11, 10, 10, "#ffca44");
  oval(24, -12, 7.5, 8, ink);
  oval(21, -16, 3, 3, white);
  oval(28, -9, 1.5, 1.5, white);
  path(
    "M-1 -3 Q15 5 21 2 Q12 " + (10 + jaw * 12) + " 0 " + (5 + jaw * 13) + "Z",
    "#8d2141",
  );
  path(
    "M1 " + (4 + jaw * 13) + " Q12 " + (7 + jaw * 10) + " 20 3",
    null,
    "#ff9565",
    3,
  );
  c.restore();
}
function spray(x, y, phase, size) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  for (let i = 0; i < 28; i++) {
    const u = (phase + i * 0.347) % 1,
      side = i % 2 ? 1 : -1;
    const dx = side * (24 + u * (52 + i * 3)),
      dy = -4 * u * (1 - u) * (14 + i * 2.8);
    c.save();
    c.translate(dx, dy);
    c.rotate(side * (u - 0.5) * 2.8);
    c.globalAlpha = 1 - u * u;
    oval(0, 0, 2 + (i % 4), 5 + (i % 9), white);
    oval(0, 2, 1 + (i % 3), 3 + (i % 5), "#64eafa");
    c.restore();
  }
  c.restore();
}
export function strike(g, w, h, still) {
  const u = still ? 0.3 : g.time;
  const f = Math.min(1, u / 0.2),
    reach = (1 - f) ** 3;
  const s = Math.min(w / 760, h / 465);
  c.save();
  c.translate(w / 2, h * 0.61);
  c.scale(s, s);
  const width = w / s;
  const band = path("M-600 -53 L600 -151 V52 L-600 150Z", "#064571", ink, 12);
  c.clip(band);
  const water = c.createLinearGradient(0, -115, 0, 116);
  water.addColorStop(0, "#86ffff");
  water.addColorStop(0.35, "#029bbb");
  water.addColorStop(1, "#012d65");
  c.fillStyle = water;
  c.fillRect(-600, -160, 1200, 320);
  for (let i = -6; i < 7; i++) {
    const x = i * 90;
    path("M" + x + " -150 l42 0 -195 310 -22 0Z", "#ffffff21", null);
  }
  for (let i = 0; i < 42; i++) {
    const x = ((i * 137) % width) - width / 2,
      y = 135 - ((i * 43 + u * 57) % 270);
    oval(x, y, 3 + (i % 6), 3 + (i % 6), "#a9ffff77");
    oval(x - 1, y - 2, 2, 1, white);
  }
  for (let i = 0; i < 32; i++) {
    c.save();
    c.translate(-64, 0);
    c.rotate((i * tau) / 32);
    const r = 95 + ((i * 33 + u * 200) % 135);
    path("M" + r + " 0 L700 -9 L700 6Z", "#d0ffffa0", null);
    c.restore();
  }
  c.save();
  c.translate(-64, 0);
  path("M0 -180 V10 Q-9 35 -18 8", null, white, 3);
  oval(-5, 2, 12, 13, "#ff633d");
  oval(-9, -3, 5, 3, "#ffedac");
  c.translate(135 * reach - 7, 35 * reach);
  c.rotate(-0.09);
  c.scale(1.48, 1.48);
  fish(g.kind, still ? 0 : u, reach, 1);
  c.restore();
  if (f === 1) star(-75, -8, still ? 19 : 15 + 10 * Math.sin(10 * u));
  c.restore();
}
export function pull(g, x, y, h, w, still) {
  const t = still ? 0 : g.time,
    force = g.struggle ? 1.55 : 0.65;
  const s = Math.min(w / 820, h / 490) * (0.55 + 0.03 * (15 - g.distance));
  c.save();
  c.translate(x, y);
  oval(-85 * s, 22 * s, 110 * s, 16 * s, "#00295066");
  c.scale(-s, s);
  c.rotate(0.19 + 0.16 * force * Math.sin(t * 7));
  fish(g.kind, t, 0.3, force);
  c.restore();
  spray(x - 90 * s, y + 28 * s, t * (g.struggle ? 2 : 1), s * force);
}
export function landed(g, w, h, still) {
  const u = still ? 1 : g.time,
    t = still ? 0 : u;
  const lift = (1 - Math.min(1, u / 0.5)) ** 3;
  const s = Math.min(w / 590, h / 375);
  c.save();
  c.translate(w * 0.5, h * (0.59 + 0.26 * lift));
  c.scale(s, s);
  const glow = c.createRadialGradient(0, 0, 15, 0, 0, 176);
  glow.addColorStop(0, "#fff9ba");
  glow.addColorStop(0.6, "#ffcf4ee0");
  glow.addColorStop(1, "#ff990000");
  c.fillStyle = glow;
  c.fillRect(-180, -180, 360, 360);
  for (let i = 0; i < 28; i++) {
    c.save();
    c.rotate(t * 0.18 + (i * tau) / 28);
    path("M30 0 L" + (128 + (i % 4) * 17) + " -9 L112 4Z", "#ffffcd99", null);
    c.restore();
  }
  if (u < 0.5) spray(0, 48, u * 2, 1);
  c.save();
  c.rotate(0.15 + 0.6 * lift + 0.035 * Math.sin(t * 4));
  c.translate(-98, 0);
  fish(g.kind, t, 0, 0.45);
  c.restore();
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12;
    star(139 * Math.cos(a), 96 * Math.sin(a), 9 + 5 * Math.sin(t * 5 + i));
  }
  c.restore();
}

export function escapeFish(g, w, h) {
  const u = Math.min(1, g.time),
    s = Math.min(w / 1290, h / 700);
  const x = w * (0.62 - 0.28 * u),
    y = h * (0.8 - 0.82 * u * (1 - u));
  if (u < 1) {
    c.save();
    c.translate(x, y);
    c.rotate(0.9 - 1.8 * u);
    c.scale(s, s);
    c.translate(-96, 0);
    fish(g.kind, g.time, 0.6, 1.4);
    c.restore();
  }
  if (u < 0.4) spray(w * 0.62, h * 0.8, u * 2.5, s);
  if (u > 0.8) spray(w * 0.34, h * 0.8, (g.time - 0.8) * 2.5, s);
}
