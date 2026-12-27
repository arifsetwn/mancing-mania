import { fish, items, rods } from "./family.js";
const menu = document.createElement("div"),
  line = document.createElement("div");
menu.id = "menu";
line.id = "family";
document.querySelector("#buttons").append(menu);
document.querySelector("#hud").append(line);
let old = "";
export function familyUI(g, phone, action, messages) {
  const s = g.stage,
    training = g.play === "latihan",
    team = g.play === "ember",
    won = g.result === "caught",
    item = items[g.item],
    full = g.bucket.length === 3;
  const label = item
    ? item[1] + (g.item === 0 ? " " + g.side : "")
    : fish[g.kind];
  line.textContent = training
    ? "Latihan · Nila"
    : team
      ? "Ember " +
        g.bucket.length +
        "/3 · Sisa " +
        g.left +
        " lemparan · " +
        g.bucket.map((i) => fish[i]).join(", ")
      : "";
  if (s === "wait" && !training)
    messages.wait = item
      ? ["Tunggu sambaran", "?  Ada apa di kail?"]
      : ["Tunggu sambaran", "Tebak ikan!  " + fish.join(" · ")];
  if (s === "bite" && training)
    messages.bite[1] += " · " + Math.ceil(6 - g.time) + " detik";
  if (s === "fight" && item)
    messages.fight = ["Gulung", "Ada yang tersangkut!"];
  if (g.holdLesson && s === "fight")
    messages.fight = ["Kendurkan", "Lepaskan jari untuk lanjut"];
  if (s === "result") {
    if (won)
      messages.result = item
        ? [label, g.badge || item[2]]
        : [
            label + " · " + g.weight + " g",
            training
              ? "Latihan selesai!"
              : g.title + " · Rekor " + g.record + " g",
          ];
    else messages.result[1] = label + " · " + messages.result[1];
    if (g.badge && !item) line.textContent += " · " + g.badge;
    if (won && g.prize)
      line.textContent += (line.textContent ? " · " : "") + "🎁 " + g.prize;
    if (item && won) line.textContent = "Lempar lagi gratis";
    if (item && !won)
      messages.result = ["Benda lepas", label + " · Coba lagi!"];
  }
  messages.handoff = ["Giliran berikutnya", "Serahkan HP lalu tekan Siap"];
  messages.boss = [
    "Raja Rawa · " + g.direction + "!",
    "Pilih arah lompatan · " +
      (g.round + 1) +
      "/3 · " +
      Math.ceil(3 - g.time) +
      " dtk",
  ];
  messages.done = full
    ? [
        g.score >= 2 ? "Raja Rawa tertangkap!" : "Raja Rawa lolos",
        g.score + " dari 3 lompatan benar",
      ]
    : ["Ronde selesai", g.bucket.length + " jenis terkumpul"];
  if (!phone) return;
  const key = [g.version, g.pose, g.play, g.rod].join("/");
  if (old === key) return;
  old = key;
  menu.replaceChildren();
  const add = (text, name, v) => {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = () => action(name, v);
    menu.append(b);
  };
  if (s === "boss") for (const d of ["Kiri", "Kanan"]) add(d, "jump", d);
  if (s === "handoff") add("Siap", "next");
  if (training && ["ready", "casting", "wait", "bite", "fight"].includes(s))
    add("Lewati latihan", "skip");
  if (s === "result") {
    document.querySelector("#primary").textContent = team
      ? full
        ? "Lawan Raja Rawa"
        : !g.left
          ? "Lihat hasil"
          : "Lempar lagi"
      : "Lempar lagi";
    add("Ganti pemain", "pass");
    if (g.records.some(Boolean)) {
      const picker = document.createElement("select");
      picker.id = "rods";
      picker.ariaLabel = "Pilih joran";
      rods.forEach((r, i) =>
        picker.add(
          new Option((g.records[i] ? "" : "🔒 ") + r.name + " · " + fish[i], i),
        ),
      );
      for (const opt of picker.options) opt.disabled = !g.records[opt.index];
      picker.value = g.rod;
      picker.onchange = () => action("rod", Number(picker.value));
      menu.append(picker);
    }
    if (won && !item && !g.pose && !training)
      for (const p of ["😎", "🤩", "🥳"]) add("Jepret " + p, "pose", p);
  }
  if (["setup", "done", "result"].includes(s)) {
    add("Latihan", "latihan");
    add(team ? "Ulangi ember" : "Satu Keluarga, Satu Ember", "ember");
    if (team || training) add("Santai", "santai");
    if (g.album.length) {
      const album = document.createElement("details"),
        title = document.createElement("summary");
      title.textContent = "Album sesi (" + g.album.length + ")";
      album.append(title);
      for (const shot of g.album) {
        const row = document.createElement("div");
        row.className = "snapshot";
        row.textContent = "🎣 " + shot;
        album.append(row);
      }
      menu.append(album);
    }
  }
}
