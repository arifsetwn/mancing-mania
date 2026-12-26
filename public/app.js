import { scenery } from "./lake.js";
import { familyUI } from "./menu.js";
const stats = document.createElement("output");
stats.id = "stats";
stats.hidden = true;
document.body.append(stats);
let samples = [],
  frameStart = 0,
  frames = 0,
  minFPS = Infinity;
import { Game } from "./game.js";
import { draw } from "./scene.js";
const ui = Object.fromEntries(
  [...document.querySelectorAll("[id]")].map((e) => [e.id, e]),
);
const phone = location.pathname === "/hp",
  main = document.querySelector("main");
const game = new Game();

let socket,
  active = false,
  lost = false,
  state = {},
  latency,
  ctx,
  sound = false,
  lastCue = "",
  mode = "",
  beta,
  neutral,
  armed = false,
  holding = false,
  lastAngle,
  turn = 0,
  timeout,
  joinCode = new URLSearchParams(location.search).get("code");
const show = (el, on) => (el.hidden = !on);
const status = (text, ok = false) => {
  ui.status.textContent = text;
  ui.status.classList.toggle("ok", ok);
};
function send(m) {
  if (socket.readyState === 1) socket.send(JSON.stringify(m));
}
function action(name, value) {
  send({
    type: "action",
    name,
    value,
    at: performance.now(),
    version: state.version,
    mode,
  });
}
function publish() {
  const { saved, ...data } = game;
  send({
    ...data,
    type: "state",
    mode,
    album:
      game.stage === "result" || game.stage === "done" || game.stage === "setup"
        ? game.album
        : [],
  });
}
function connect() {
  socket = new WebSocket(location.origin.replace(/^http/, "ws"));
  socket.onopen = () => {
    if (!phone) send({ type: "tv" });
    else if (joinCode) join();
    else status("Menunggu kode");
  };
  socket.onmessage = (e) => {
    const m = JSON.parse(e.data);
    switch (m.type) {
      case "room":
        ui.qr.src = m.qr;
        ui.code.textContent = m.code;
        ui.url.href = m.url;
        ui.url.textContent = m.url.replace(/^https?:\/\//, "");
        show(main, true);
        status("Menunggu HP");
        break;
      case "joined":
        active = true;
        sessionStorage.setItem(joinCode, m.token);
        history.replaceState(null, "", "/hp?code=" + joinCode);
        show(ui.join, false);
        show(ui.buttons, true);
        ui.notice.textContent = "";
        status("Terhubung", true);
        break;
      case "connected":
        active = true;
        lost = false;
        show(main, false);
        show(ui.end, true);
        status("HP terhubung", true);
        publish();
        break;
      case "action":
        if (m.version !== game.version) return;
        if (m.name === "probe" && game.stage === "setup") {
          game.jump = performance.now();
          requestAnimationFrame(() => {
            draw(game, performance.now());
            send({ type: "state", probe: m.value });
          });
          return;
        }
        if (["ready", "resume"].includes(m.name)) mode = m.mode;
        game.act(m.name, m.value);
        if (m.at)
          requestAnimationFrame(() => send({ type: "state", ack: m.at }));
        publish();
        break;
      case "state":
        if (m.ack) {
          samples.push(performance.now() - m.ack);
          if (samples.length > 500) samples.shift();
          const sorted = [...samples].sort((a, b) => a - b);
          stats.hidden = false;
          stats.textContent =
            "P95 " +
            Math.round(sorted[Math.ceil(samples.length * 0.95) - 1]) +
            " ms";
          return;
        }
        if (m.probe) {
          ui.notice.textContent =
            "Respons HP–TV–HP " +
            Math.round(performance.now() - m.probe) +
            " ms";
          return;
        }
        if (m.version !== state.version) {
          stop();
          armed = false;
        }
        state = m;
        render(m);
        break;
      case "pong":
        latency = Math.round(performance.now() - m.at);
        if (active)
          status(
            (phone ? "Terhubung" : "HP terhubung") + " · " + latency + " ms",
            true,
          );
        break;
      case "lost":
        active = false;
        lost = true;
        game.act("pause");
        game.version++;
        status("HP terputus");
        ui.call.textContent = "Menunggu HP";
        ui.hint.textContent = "Sambungkan kembali dalam 60 detik";
        show(ui.meter, false);
        break;
      case "error":
        status("Belum terhubung");
        ui.notice.textContent = m.text;
        joinCode = null;
        show(ui.join, true);
        show(ui.buttons, false);
        show(ui.hud, false);
        break;
      case "end":
        if (phone) {
          sessionStorage.removeItem(joinCode);
          location.replace("/hp");
        } else location.reload();
    }
  };
  socket.onclose = () => {
    active = false;
    status("Menghubungkan ulang…");
    if (phone) {
      stop();
      setTimeout(connect, 1200);
    } else setTimeout(() => location.reload(), 1400);
  };
}
function join() {
  send({
    type: "join",
    code: joinCode,
    token: sessionStorage.getItem(joinCode),
  });
}
ui.join.onsubmit = (e) => {
  e.preventDefault();
  joinCode = ui.pin.value;
  join();
};
ui.end.onclick = () => send({ type: "end" });
ui.full.onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
ui.audio.onclick = () => {
  ctx ??= new AudioContext();
  ctx.resume();
  sound = !sound;
  ui.audio.textContent = sound ? "Suara aktif" : "Suara mati";
  ui.audio.ariaLabel = ui.audio.textContent;
  if (sound) tone(600);
};
function tone(freq) {
  if (!sound) return;
  const o = ctx.createOscillator(),
    gain = ctx.createGain();
  o.frequency.value = freq;
  gain.gain.value = 0.18;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
  o.connect(gain).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.34);
}
function render(g) {
  const s = g.stage,
    fight = s === "fight",
    danger = fight && g.tension >= 90,
    relax = g.struggle || g.tension >= 70;
  const motion = (phone ? mode : g.mode || mode) === "motion";
  const messages = {
    setup: [
      "Siap memancing?",
      "Genggam HP dengan mantap. Beri jarak dan gunakan gerakan kecil.",
    ],
    ready: [
      "Lempar kail",
      motion ? "Ayunkan ujung HP perlahan ke depan" : "Ketuk Lempar di HP",
    ],
    casting: ["Kail meluncur…", ""],
    wait: ["Tunggu sambaran", "Perhatikan pelampung"],
    bite: [
      "Angkat!",
      motion ? "Angkat ujung HP sedikit" : "Ketuk Kaitkan di HP",
    ],
    fight: [
      danger ? "⚠ Bahaya!" : relax ? "Kendurkan" : "Gulung",
      relax
        ? "Berhenti menggulung"
        : g.time % g.period >= g.calm - 0.5
          ? "Ikan akan meronta!"
          : "Putar atau tahan tombol",
    ],
    paused: ["Jeda", "Pilih Lanjutkan di HP"],
    count: [Math.ceil(3 - g.time), "Bersiap…"],
    result:
      g.result === "caught"
        ? ["Nila · " + g.weight + " g", "Rekor sesi " + g.record + " g"]
        : g.result === "broken"
          ? ["Senar putus", "Berhenti menggulung saat ikan meronta."]
          : ["Ikan lepas", "Kaitkan segera saat pelampung tenggelam."],
  };
  familyUI(g, phone, action, messages);
  show(ui.hud, true);
  [ui.call.textContent, ui.hint.textContent] = messages[s];
  show(ui.meter, fight);
  if (fight) {
    ui.numbers.textContent =
      g.distance.toFixed(1) + " m  ·  Tegangan " + Math.round(g.tension) + "%";
    ui.bar.style.width = g.tension + "%";
    ui.bar.style.background = danger
      ? "#ff533b"
      : relax
        ? "#ffcb44"
        : "#51e3b2";
  }
  const cue = danger ? "danger" : s;
  if (cue !== lastCue) {
    lastCue = cue;
    if (cue === "bite" || danger) {
      tone(danger ? 260 : 880);
      setTimeout(() => tone(danger ? 230 : 1100), 180);
      if (phone)
        navigator.vibrate?.(danger ? [150, 100, 150, 100, 150] : [80, 70, 80]);
    }
    if (s === "result")
      tone(
        g.result === "caught" ? (g.item >= 0 ? 240 + g.item * 80 : 1020) : 180,
      );
  }
  if (!phone) return;
  const labels = {
    ready: "Lempar",
    bite: "Kaitkan",
    paused: "Lanjutkan",
    result:
      g.play === "ember"
        ? g.bucket.length === 3
          ? "Lawan Raja Rawa"
          : !g.left
            ? "Lihat hasil"
            : "Lempar lagi"
        : "Lempar lagi",
  };
  const choose = s === "setup" || s === "paused";
  show(ui.test, s === "setup");
  show(ui.motion, choose);
  show(ui.touch, choose);
  ui.motion.textContent =
    s === "paused" ? "Atur ulang posisi & lanjutkan" : "Pakai gerakan";
  show(ui.primary, !!labels[s]);
  ui.primary.textContent = labels[s] || "";
  show(ui.hold, fight);
  show(ui.wheel, fight);
  show(ui.pause, ["ready", "casting", "wait", "bite", "fight"].includes(s));
  if (s === "paused" && !mode) show(ui.primary, false);
}
function start(touch, reason = "") {
  mode = touch ? "touch" : "motion";
  neutral = beta;
  armed = false;
  ui.notice.textContent = reason;
  action(state.stage === "paused" ? "resume" : "ready");
}
ui.test.onclick = () => action("probe", performance.now());
ui.touch.onclick = () => start(true);
ui.motion.onclick = async () => {
  const api = window.DeviceOrientationEvent;
  try {
    if (!isSecureContext || !api) throw Error();
    if (api.requestPermission && (await api.requestPermission()) !== "granted")
      throw Error();
    ui.notice.textContent = "Pegang HP pada posisi nyaman…";
    await new Promise((r) => setTimeout(r, 800));
    if (beta == null) throw Error();
    if (["setup", "paused"].includes(state.stage)) start(false);
  } catch {
    start(
      true,
      "Sensor tidak tersedia atau izin ditolak. Gunakan sentuhan. Gerakan memerlukan HTTPS.",
    );
  }
};
function orientation(e) {
  if (!Number.isFinite(e.beta)) return;
  beta = e.beta;
  if (mode !== "motion" || neutral == null || !active) return;
  const delta = beta - neutral;
  if (Math.abs(delta) < 8) armed = true;
  if (state.stage === "ready" && armed && delta < -15) {
    armed = false;
    action("cast");
  }
  if (state.stage === "bite" && delta < 7) armed = true;
  if (state.stage === "bite" && armed && delta > 14) {
    armed = false;
    action("hook");
  }
}
ui.primary.onclick = () =>
  action(
    { ready: "cast", bite: "hook", paused: "resume", result: "again" }[
      state.stage
    ],
  );
ui.pause.onclick = () => action("pause");
function stop() {
  clearTimeout(timeout);
  if (holding || lastAngle != null) action("reel", 0);
  holding = false;
  lastAngle = null;
}
ui.hold.onpointerdown = (e) => {
  ui.hold.setPointerCapture(e.pointerId);
  holding = true;
  action("reel", 1);
};
setInterval(() => {
  if (holding) action("reel", 1);
}, 100);
function angle(e) {
  const b = ui.wheel.getBoundingClientRect();
  return Math.atan2(
    e.clientY - b.top - b.height / 2,
    e.clientX - b.left - b.width / 2,
  );
}
let lastMove;
ui.wheel.onpointerdown = (e) => {
  ui.wheel.setPointerCapture(e.pointerId);
  lastAngle = angle(e);
  lastMove = e.timeStamp;
};
ui.wheel.onpointermove = (e) => {
  if (lastAngle == null || !ui.wheel.hasPointerCapture(e.pointerId)) return;
  const a = angle(e),
    d = a - lastAngle;
  turn += Math.atan2(Math.sin(d), Math.cos(d));
  ui.knob.style.transform = "rotate(" + turn + "rad)";
  const speed =
    (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) * 1000) /
    (2 * Math.PI * Math.max(1, e.timeStamp - lastMove));
  action("reel", speed);
  lastAngle = a;
  lastMove = e.timeStamp;
  clearTimeout(timeout);
  timeout = setTimeout(() => action("reel", 0), 100);
};
for (const el of [ui.hold, ui.wheel])
  el.onlostpointercapture = el.onpointerup = el.onpointercancel = stop;
if (phone) {
  document.body.classList.add("phone");
  show(ui.controller, true);
  window.addEventListener("deviceorientation", orientation);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      action("pause");
    }
  });
} else {
  const updateLake = scenery();
  let prev = performance.now(),
    sent = 0;
  function frame(t) {
    updateLake(t, game);
    if (active && !lost) {
      if (game.stage === "fight") {
        if (!frameStart) frameStart = t;
        frames++;
        if (t - frameStart >= 1000) {
          minFPS = Math.min(
            minFPS,
            Math.round((frames * 1000) / (t - frameStart)),
          );
          stats.hidden = false;
          stats.textContent = "Min " + minFPS + " fps";
          frames = 0;
          frameStart = t;
        }
      } else {
        frameStart = 0;
        frames = 0;
      }
      game.tick(Math.min(0.2, (t - prev) / 1000));
      draw(game, t);
      if (t - sent >= 50) {
        render(game);
        publish();
        sent = t;
      }
    }
    prev = t;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
connect();
setInterval(() => send({ type: "ping", at: performance.now() }), 2000);
function motionLabel() {
  ui.still.textContent =
    localStorage.getItem("still") === "1" ? "Gerak penuh" : "Kurangi gerak";
}
motionLabel();
ui.still.onclick = () => {
  localStorage.setItem(
    "still",
    localStorage.getItem("still") === "1" ? "0" : "1",
  );
  motionLabel();
};
