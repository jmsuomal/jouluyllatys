(() => {
  const landing = document.getElementById("landing");
  const giftBtn = document.getElementById("giftBtn");
  const stage = document.getElementById("stage");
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
      }, reduceMotion ? 1800 : 2400);
    }

    if (number === 3) {
      later(() => {
        contrast.classList.add("is-tropical");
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
    later(() => {
      landing.classList.add("is-leaving");
      later(() => {
        landing.hidden = true;
        playTrailer();
      }, reduceMotion ? 80 : 700);
    }, reduceMotion ? 80 : 650);
  }

  function replay() {
    playTrailer();
  }

  giftBtn.addEventListener("click", startFromGift);
  replayBtn.addEventListener("click", replay);
})();
