export const fish = ["Nila", "Mujair", "Gabus"];
export const items = [
  ["🩴", "Sandal jepit", "Yang sebelah masih berenang."],
  ["🥾", "Sepatu bocor", "Pantas berat. Isinya satu danau!"],
  ["🐥", "Bebek karet", "Kwek! Kwek! STRIKE!"],
  ["🩳", "Kolor polkadot", "Siapa yang pulang pakai sarung?"],
  ["🍲", "Panci penyok", "Makan malam tinggal cari ikannya."],
  ["🦱", "Wig kribo", "Gaya baru, gratis!"],
  ["📺", "Remote TV", "Pantes dari tadi dicari!"],
  ["☂️", "Payung terbalik", "Hujan lokal. Satu orang saja."],
];
export function cast(g) {
  g.item = -1;
  g.pose = "";
  g.badge = "";
  g.title = "";
  g.peak = 0;
  g.holdLesson = false;
  g.learned = false;
  if (g.play === "ember") g.left--;
  else if (g.play === "santai" && g.eligible) {
    if (g.cool) g.cool--;
    else if (Math.random() < 0.1) {
      g.item = Math.floor(Math.random() * 8);
      g.cool = 2;
      if (!g.item)
        g.side =
          g.sandal === "kiri"
            ? "kanan"
            : g.sandal === "kanan"
              ? "kiri"
              : Math.random() < 0.5
                ? "kiri"
                : "kanan";
    }
  }
  g.kind =
    g.duelKind ?? (g.play === "latihan" ? 0 : Math.floor(Math.random() * 3));
  g.calm = [5, 4, 3][g.kind];
  g.period = [6, 5.5, 5][g.kind];
}
export function reward(g) {
  if (g.item >= 0) {
    if (!g.item && !g.pair) {
      if (g.sandal) {
        g.pair = true;
        g.badge = "Akhirnya Bisa Pulang!";
      } else g.sandal = g.side;
    }
    return;
  }
  g.weight = Math.round(300 + Math.random() * 1200);
  if (g.play === "latihan") return;
  g.eligible = true;
  g.record = g.records[g.kind] = Math.max(g.weight, g.records[g.kind]);
  g.title =
    g.peak >= 100
      ? "Nyaris Putus!"
      : g.fast
        ? "Si Kilat"
        : g.peak < 70
          ? "Tangan Dingin"
          : "Bintang Rawa";
  if (g.play === "ember") {
    if (!g.bucket.includes(g.kind)) g.bucket.push(g.kind);
    else if (!g.bonus) {
      g.bonus = true;
      g.left++;
      g.badge = "Bonus satu lemparan";
    }
  }
}
export function familyAction(g, name, v) {
  const s = g.stage;
  if (
    ["setup", "result", "ready", "done"].includes(s) &&
    ["ember", "latihan", "santai"].includes(name)
  ) {
    g.play = name;
    g.bucket = [];
    g.bonus = false;
    g.left = 6;
    g.tension = 0;
    g.distance = g.castMeters;
    g.enter(s === "setup" ? "setup" : "ready");
    return true;
  }
  if (g.play === "latihan" && name === "skip") {
    g.play = "santai";
    g.enter("ready");
    return true;
  }
  if (s === "result") {
    if (
      name === "pose" &&
      ["😎", "🤩", "🥳"].includes(v) &&
      !g.pose &&
      g.result === "caught" &&
      g.item < 0
    ) {
      g.pose = v;
      g.album.push(v + " " + fish[g.kind] + " " + g.weight + " g");
    }
    if (name === "pass") {
      g.enter("handoff");
      return true;
    }
    if (name === "again" && g.play === "latihan") g.play = "santai";
  }
  if (
    (s === "result" && name === "again") ||
    (s === "handoff" && name === "next")
  ) {
    if (g.play === "ember" && g.bucket.length === 3) {
      g.score = 0;
      g.round = 0;
      g.direction = Math.random() < 0.5 ? "Kiri" : "Kanan";
      g.enter("boss");
    } else if (g.play === "ember" && !g.left) g.enter("done");
    else {
      g.distance = g.castMeters;
      g.tension = 0;
      g.enter("ready");
    }
    return true;
  }
  if (s === "boss" && name === "jump") {
    if (v === g.direction) g.score++;
    g.round++;
    g.direction = Math.random() < 0.5 ? "Kiri" : "Kanan";
    g.enter(g.round === 3 ? "done" : "boss");
    return true;
  }
  return false;
}
