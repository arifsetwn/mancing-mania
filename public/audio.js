// Original pentatonic score and procedural effects. All timing uses the audio clock.
export function createAudio(phone, button) {
  let ctx,
    master,
    music,
    fx,
    noise,
    beat = 0,
    next = 0,
    enabled = false,
    mode = "all";
  let tvAudio = false;
  let stage = "",
    danger = false,
    struggle = false,
    reelAt = 0,
    round = -1,
    weather = "",
    previous = "";
  const now = () => ctx.currentTime;
  function note(hz, len, vol, delay = 0, type = "sine", end = hz, bus = fx) {
    const t = now() + delay,
      osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + len);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, len / 4));
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(env).connect(bus);
    osc.start(t);
    osc.stop(t + len + 0.01);
  }
  function air(freq, end, len, vol, delay = 0, bus = fx) {
    const t = now() + delay,
      src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      env = ctx.createGain();
    src.buffer = noise;
    filter.type = "bandpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(freq, t);
    filter.frequency.exponentialRampToValueAtTime(end, t + len);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(vol, t + len * 0.15);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filter).connect(env).connect(bus);
    src.start(t, Math.random());
    src.stop(t + len);
  }
  function splash(power = 1) {
    air(700, 5000, 0.24, 0.44 * power);
    air(2400, 250, 0.72, 0.35 * power, 0.06);
    for (let i = 0; i < 10; i++) {
      const pitch = 280 + Math.random() * 730;
      note(pitch, 0.11, 0.037 * power, i * 0.036, "sine", pitch * 1.85);
    }
  }
  function chime(notes, spacing = 0.13) {
    notes.forEach((hz, i) => {
      note(hz, 0.68, 0.13, i * spacing);
      note(hz * 2, 0.25, 0.035, i * spacing);
    });
  }
  const chords = [
    [146.83, 220, 369.99],
    [123.47, 185, 293.66],
    [98, 146.83, 246.94],
    [110, 164.81, 293.66],
    [146.83, 220, 329.63],
    [123.47, 185, 293.66],
    [98, 146.83, 220],
    [110, 164.81, 277.18],
  ];
  const melody = [
    587, 0, 740, 880, 0, 740, 0, 494, 440, 0, 494, 587, 0, 0, 0, 0, 587, 0, 494,
    0, 440, 370, 0, 330, 440, 0, 0, 494, 440, 0, 0, 0, 740, 0, 880, 988, 0, 880,
    740, 0, 587, 0, 494, 440, 0, 494, 0, 0, 370, 0, 440, 494, 587, 0, 0, 740,
    659, 0, 587, 0, 440, 0, 0, 0,
  ];
  function schedule() {
    if (!enabled || tvAudio || mode !== "all" || document.hidden) return;
    if (next < now()) next = now() + 0.03;
    while (next < now() + 0.18) {
      const chord = chords[Math.floor(beat / 8) % 8],
        delay = next - now(),
        pitch = melody[beat % 64];
      const root = chord[[0, 1, 2, 1, 0, 2, 1, 2][beat % 8]];
      note(root, 1.4, 0.075, delay, "triangle", root, music);
      note(root * 2, 0.55, 0.024, delay, "sine", root * 2, music);
      if (pitch) {
        note(pitch, 1.35, 0.075, delay, "sine", pitch, music);
        note(pitch * 2, 0.3, 0.018, delay, "sine", pitch * 2, music);
      }
      if (beat % 4 === 0) air(490, 1100, 1.95, 0.045, delay, music);
      if (document.querySelector("#weather")?.value === "4" && beat % 2 === 0)
        air(3800, 2900, 1.9, 0.09, delay, music);
      if (beat % 32 === 15 && weather !== "4" && weather !== "3") {
        note(1800, 0.18, 0.017, delay, "sine", 2900, music);
        note(2150, 0.22, 0.014, delay + 0.21, "sine", 1550, music);
      }
      beat++;
      next += 0.375;
    }
  }
  function volume() {
    const audible = enabled && !document.hidden && mode !== "off";
    master.gain.setTargetAtTime(audible ? 0.78 : 0, now(), 0.015);
    music.gain.setTargetAtTime(
      tvAudio || mode !== "all"
        ? 0
        : ["fight", "bite", "boss"].includes(stage)
          ? 0.55
          : stage === "paused"
            ? 0.12
            : 1.05,
      now(),
      0.055,
    );
  }
  function label() {
    button.textContent =
      mode === "off"
        ? "Aktifkan suara"
        : !enabled || ctx?.state !== "running"
          ? "Musik siap"
          : tvAudio || mode === "effects"
            ? "Efek saja"
            : "Musik aktif";
    button.dataset.active = String(
      enabled && ctx?.state === "running" && !document.hidden,
    );
    button.ariaLabel = button.textContent;
    button.title = phone
      ? "Aktifkan atau matikan efek"
      : "Musik dan efek → Efek saja → Senyap";
  }
  async function start() {
    try {
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        fx = ctx.createGain();
        music = ctx.createGain();
        fx.connect(master);
        music.connect(master);
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
        setInterval(schedule, 100);
        document.addEventListener("visibilitychange", () => {
          volume();
          label();
          if (!document.hidden && enabled && ctx.state !== "running")
            ctx.resume().catch(() => {});
        });
        ctx.onstatechange = () => {
          if (ctx.state === "running" && mode !== "off") {
            enabled = true;
            volume();
            schedule();
          }
          label();
        };
      }
      await ctx.resume();
      enabled = mode !== "off" && ctx.state === "running";
      volume();
      label();
      schedule();
    } catch {
      button.textContent = "Coba suara lagi";
    }
  }
  button.onclick = async () => {
    mode = !enabled ? "all" : !phone && mode === "all" ? "effects" : "off";

    if (mode === "off") {
      enabled = false;
      volume();
      label();
      return;
    }
    await start();
    if (enabled) chime([587, 880]);
  };
  // Browsers require a gesture on each screen. Never override an explicit mute.
  function unlock(e) {
    if (
      (!enabled || ctx?.state !== "running") &&
      mode !== "off" &&
      e.isTrusted &&
      e.target !== button
    )
      start();
  }
  for (const event of ["pointerdown", "touchend", "keydown", "click"])
    document.addEventListener(event, unlock, { passive: true });
  label();
  void start();
  return function update(g) {
    if (phone && tvAudio !== Boolean(g.tvAudio)) {
      tvAudio = Boolean(g.tvAudio);
      if (ctx) {
        volume();
        schedule();
      }
      label();
    }
    const s = g.stage,
      changed = stage !== s;
    weather = document.querySelector("#weather")?.value;
    if (changed) {
      previous = stage;
      stage = s;
      if (ctx) volume();
    }
    if (!enabled) return;
    if (changed && previous !== "count") {
      switch (s) {
        case "casting":
          air(330, 3400, 0.52, 0.38);
          break;
        case "wait":
          splash(0.85);
          break;
        case "bite":
          splash();
          chime([880, 1320], 0.14);
          break;
        case "fight":
          air(2700, 460, 0.17, 0.45);
          note(330, 0.22, 0.11, 0, "triangle", 760);
          break;
        case "result":
          if (g.result === "broken") {
            air(5900, 900, 0.12, 0.75);
            note(950, 0.35, 0.17, 0, "triangle", 105);
          } else if (g.result === "missed") chime([494, 370, 247]);
          else if (g.item >= 0) {
            note(210, 0.38, 0.19, 0, "triangle", 550);
            note(390, 0.45, 0.16, 0.21, "triangle", 110 + g.item * 24);
          } else {
            splash(0.5);
            chime([587, 740, 880, 1175, 1480], 0.115);
          }
          break;
        case "done":
          chime(
            g.score >= 2 && g.bucket.length === 3
              ? [440, 587, 740, 880, 1175]
              : [440, 330, 294],
          );
          break;
        case "handoff":
          chime([440, 587]);
          break;
      }
    }
    if (s === "boss" && (changed || round !== g.round))
      chime(g.direction === "Kiri" ? [587, 440] : [440, 587]);
    round = g.round;
    if (s === "fight" && g.speed > 0 && now() >= reelAt) {
      air(3300, 1400, 0.035, 0.21);
      note(480, 0.043, 0.043, 0, "triangle", 210);
      reelAt = now() + 0.063 / Math.max(0.25, g.speed);
    }
    if (g.struggle && !struggle) splash(0.58);
    if (s === "fight" && g.tension >= 90 && !danger) {
      note(330, 0.22, 0.16, 0, "triangle", 230);
      note(330, 0.22, 0.16, 0.22, "triangle", 230);
    }
    danger = s === "fight" && g.tension >= 90;
    struggle = g.struggle;
  };
}
