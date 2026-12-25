(() => {
  const landing = document.getElementById("landing");
  const giftBtn = document.getElementById("giftBtn");
  const stage = document.getElementById("stage");
  const muteBtn = document.getElementById("muteBtn");
  const replayBtn = document.getElementById("replayBtn");
  const scenes = [...document.querySelectorAll(".scene")];
  const contrast = document.querySelector(".scene-contrast");
  const reveal = document.querySelector(".scene-reveal");
  const giftScene = document.querySelector(".scene-gift");
  const dateScene = document.querySelector(".scene-date");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const timeline = [
    { scene: 1, duration: 4000 },
    { scene: 2, duration: 6500 },
    { scene: 3, duration: 5000 },
    { scene: 4, duration: 6000 },
    { scene: 5, duration: 6000 },
    { scene: 6, duration: 5000 },
  ];

  let timers = [];
  let muted = false;
  let audio = null;
  let playing = false;

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function later(fn, ms) {
    const id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function showScene(number) {
    scenes.forEach((scene) => {
      const active = Number(scene.dataset.scene) === number;
      scene.classList.toggle("is-active", active);
      scene.querySelectorAll(".fade-seq").forEach((el) => {
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "";
      });
    });

    contrast.classList.toggle("is-tropical", false);
    contrast.classList.add("is-winter");
    reveal.classList.remove("show-aerial");
    giftScene.classList.remove("show-room");
    dateScene.classList.remove("is-trip");

    if (number === 2) {
      later(() => {
        dateScene.classList.add("is-trip");
        whoosh(380);
      }, reduceMotion ? 1800 : 2400);
    }

    if (number === 3) {
      later(() => {
        contrast.classList.add("is-tropical");
        whoosh(420);
      }, reduceMotion ? 1800 : 2400);
    }

    if (number === 4) {
      later(() => {
        reveal.classList.add("show-aerial");
      }, reduceMotion ? 2800 : 3400);
    }

    if (number === 5) {
      later(() => {
        giftScene.classList.add("show-room");
      }, reduceMotion ? 1400 : 1600);
    }

    whoosh(number === 1 ? 180 : 260);
  }

  function playTrailer() {
    playing = true;
    clearTimers();
    stage.hidden = false;
    showScene(1);

    let elapsed = 0;
    timeline.forEach((step, index) => {
      elapsed += step.duration;
      if (index < timeline.length - 1) {
        later(() => showScene(timeline[index + 1].scene), elapsed);
      }
    });
  }

  function startFromGift() {
    if (playing || giftBtn.classList.contains("is-opening")) return;
    giftBtn.classList.add("is-opening");
    unlockAudio();
    later(() => {
      landing.classList.add("is-leaving");
      later(() => {
        landing.hidden = true;
        playTrailer();
      }, reduceMotion ? 80 : 700);
    }, reduceMotion ? 80 : 650);
  }

  function replay() {
    unlockAudio();
    playTrailer();
  }

  function setMuted(next) {
    muted = next;
    muteBtn.setAttribute("aria-pressed", String(muted));
    muteBtn.setAttribute("aria-label", muted ? "Ääni päälle" : "Ääni pois");
    muteBtn.textContent = muted ? "Ääni päälle" : "Ääni pois";
    if (audio) {
      audio.master.gain.setTargetAtTime(muted ? 0 : 0.16, audio.ctx.currentTime, 0.04);
    }
  }

  function unlockAudio() {
    if (audio) {
      if (audio.ctx.state === "suspended") audio.ctx.resume();
      return;
    }

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;

    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.16;
    master.connect(ctx.destination);

    const drone = ctx.createOscillator();
    const droneGain = ctx.createGain();
    drone.type = "sine";
    drone.frequency.value = 58;
    droneGain.gain.value = 0.35;
    drone.connect(droneGain);
    droneGain.connect(master);
    drone.start();

    const drone2 = ctx.createOscillator();
    const drone2Gain = ctx.createGain();
    drone2.type = "triangle";
    drone2.frequency.value = 87;
    drone2Gain.gain.value = 0.08;
    drone2.connect(drone2Gain);
    drone2Gain.connect(master);
    drone2.start();

    audio = { ctx, master };
    if (ctx.state === "suspended") ctx.resume();
  }

  function whoosh(durationMs) {
    if (!audio || muted) return;
    const { ctx, master } = audio;
    const bufferSize = Math.floor(ctx.sampleRate * (durationMs / 1000));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    const now = ctx.currentTime;
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    noise.start(now);
    noise.stop(now + durationMs / 1000 + 0.02);
  }

  giftBtn.addEventListener("click", startFromGift);
  replayBtn.addEventListener("click", replay);
  muteBtn.addEventListener("click", () => setMuted(!muted));
})();
