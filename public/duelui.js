import { sides } from "./duel.js";
import { fish, items } from "./family.js";
export function instruction(g) {
  switch (g.stage) {
    case "setup":
      return g.confirmed ? "Siap!" : "Pilih kontrol";
    case "paused":
      return g.confirmed ? "Siap!" : "Jeda bersama";
    case "count":
      return Math.ceil(3 - g.time);
    case "ready":
      return "Lempar!";
    case "casting":
      return "Kail meluncur…";
    case "wait":
      return "Tunggu sambaran";
    case "bite":
      return "Angkat!";
    case "fight":
      return g.tension >= 90
        ? "⚠ Bahaya!"
        : g.struggle || g.tension >= 70
          ? "Kendurkan"
          : "Gulung";
    case "result":
      return {
        caught: (g.item >= 0 ? items[g.item][1] : fish[g.kind]) + " · +1",
        missed: g.item >= 0 ? "Benda lepas" : "Ikan lepas",
        broken: "Senar putus",
        timeout: "Waktu habis",
      }[g.result];
    case "done":
      return g.winner;
  }
}
export function duelTV(ui, states) {
  const g = states[0],
    lobby = g.phase === "setup";
  document.body.classList.toggle("dueling", !lobby);
  ui.duelBoard.hidden = lobby;
  ui.lobby.textContent = states
    .map(
      (p, i) =>
        sides[i] +
        " · " +
        (!p.online[i] ? "Menunggu" : p.confirmed ? "Siap" : "Terhubung"),
    )
    .join("   /   ");
  if (lobby) return;
  const done = g.phase === "done";
  ui.timer.textContent = done
    ? g.winner + " · " + g.scores.join(" – ")
    : g.phase === "paused"
      ? g.online.every(Boolean)
        ? "Jeda · Tekan Siap di kedua HP"
        : "HP terputus · Sambungkan kembali dalam 60 detik"
      : "Ronde " + g.round + "/3 · " + g.remaining + " dtk";
  ui.timer.classList.toggle("urgent", g.remaining <= 5 && !done);
  states.forEach((p, i) => {
    const panel = ui["lane" + i];
    panel.children[0].textContent = sides[i] + " · " + p.scores[i] + " poin";
    panel.children[1].textContent = done
      ? p.confirmed
        ? "Siap!"
        : "Main lagi?"
      : instruction(p);
    panel.children[2].textContent = done
      ? p.rows
          .map(
            (r, n) =>
              "R" +
              (n + 1) +
              " " +
              (r[i] == null ? "—" : r[i].toFixed(1) + " dtk"),
          )
          .join(" · ")
      : p.stage === "fight"
        ? p.distance.toFixed(1) + " m · Tegangan " + Math.round(p.tension) + "%"
        : p.stage === "ready"
          ? "Jarak 10 m"
          : p.stage === "result"
            ? p.badge ||
              p.prize ||
              (p.phase === "between" ? "Ronde selesai" : "Menunggu lawan")
            : "";
    const meter = panel.children[3];
    meter.hidden = p.stage !== "fight";
    meter.value = p.tension;
    meter.style.accentColor = p.tension >= 70 ? "#ff7545" : "#5be6bd";
  });
}
