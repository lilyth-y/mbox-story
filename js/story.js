(function () {
  const slideEls = Array.from(document.querySelectorAll(".slide"));
  const SLIDES = slideEls.map((el) => ({
    id: el.getAttribute("data-slide"),
    tone: el.getAttribute("data-tone") || "saffron",
  }));

  const CLIP = {
    src: "media/reel.mp4",
    label: "실제 AE 납품 샘플입니다. 생성 영상이 아닙니다.",
  };

  const els = {
    gate: document.getElementById("gate"),
    start: document.getElementById("btn-start"),
    clock: document.getElementById("clock"),
    state: document.getElementById("run-state"),
    rail: document.getElementById("rail"),
    reel: document.getElementById("reel"),
    clipLabel: document.getElementById("clip-label"),
    clipTime: document.getElementById("clip-time"),
    hint: document.getElementById("hint"),
  };

  SLIDES.forEach((s, n) => {
    const tick = document.createElement("span");
    tick.dataset.tone = s.tone;
    tick.innerHTML = "<i></i>";
    tick.title = (n + 1) + " · " + s.id;
    tick.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!started) return;
      showSlide(n);
    });
    els.rail.appendChild(tick);
  });
  const railBits = Array.from(els.rail.querySelectorAll("span"));

  let started = false;
  let idx = 0;
  let videoArmed = false;

  function fmt(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function hashIndex() {
    const n = parseInt(String(location.hash || "").replace("#", ""), 10);
    if (!Number.isFinite(n) || n < 1) return 0;
    return Math.min(SLIDES.length - 1, n - 1);
  }

  function showSlide(i) {
    idx = Math.max(0, Math.min(SLIDES.length - 1, i));
    slideEls.forEach((el, n) => el.classList.toggle("is-on", n === idx));
    railBits.forEach((bit, n) => {
      bit.classList.toggle("is-on", n === idx);
      bit.classList.toggle("is-done", n < idx);
      bit.style.setProperty("--fill", n <= idx ? "100%" : "0%");
    });
    if (els.clock) els.clock.textContent = idx + 1 + " / " + SLIDES.length;
    if (started && location.hash !== "#" + (idx + 1)) {
      history.replaceState(null, "", "#" + (idx + 1));
    }
    if (SLIDES[idx].id === "video") startReel();
    else stopReel();
  }

  function startReel() {
    if (!els.reel) return;
    videoArmed = true;
    if (els.clipLabel) els.clipLabel.textContent = CLIP.label;
    els.reel.src = CLIP.src;
    els.reel.currentTime = 0;
    const p = els.reel.play();
    if (p && p.catch) p.catch(function () {});
  }

  function stopReel() {
    videoArmed = false;
    if (!els.reel) return;
    try {
      els.reel.pause();
      els.reel.removeAttribute("src");
      els.reel.load();
    } catch (e) {}
  }

  function next() {
    if (idx < SLIDES.length - 1) showSlide(idx + 1);
  }

  function prev() {
    if (idx > 0) showSlide(idx - 1);
  }

  function toggleVideoPause() {
    if (!els.reel || SLIDES[idx].id !== "video") return;
    if (els.reel.paused) {
      const p = els.reel.play();
      if (p && p.catch) p.catch(function () {});
    } else {
      els.reel.pause();
    }
  }

  function toggleNotes() {
    document.body.classList.toggle("show-notes");
    if (els.state) {
      els.state.textContent = document.body.classList.contains("show-notes")
        ? "메모 켜짐"
        : "브랜드 스토리";
    }
  }

  function loop() {
    if (videoArmed && els.reel && els.reel.duration && els.clipTime) {
      const left = Math.max(0, els.reel.duration - els.reel.currentTime);
      els.clipTime.textContent = fmt(left);
    }
    requestAnimationFrame(loop);
  }

  function start() {
    if (els.gate) els.gate.classList.add("is-off");
    started = true;
    showSlide(hashIndex());
  }

  if (els.start) els.start.addEventListener("click", start);

  if (els.reel) {
    els.reel.addEventListener("click", function (ev) {
      ev.stopPropagation();
      toggleVideoPause();
    });
  }

  document.addEventListener("click", function (ev) {
    if (!started) return;
    if (ev.target.closest(".chrome, .rail, .gate, .hint, video, button, a")) return;
    next();
  });

  window.addEventListener("hashchange", function () {
    if (!started) return;
    showSlide(hashIndex());
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "f" || ev.key === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      else document.exitFullscreen().catch(function () {});
      return;
    }
    if (ev.key === "n" || ev.key === "N") {
      if (!started) return;
      ev.preventDefault();
      toggleNotes();
      return;
    }
    if (ev.key === "p" || ev.key === "P") {
      if (ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      window.print();
      return;
    }
    if (!started) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        start();
      }
      return;
    }
    if (ev.key === " " || ev.key === "Spacebar") {
      ev.preventDefault();
      toggleVideoPause();
    } else if (ev.key === "ArrowRight" || ev.key === "PageDown" || ev.key === "Enter") {
      ev.preventDefault();
      next();
    } else if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
      ev.preventDefault();
      prev();
    }
  });

  requestAnimationFrame(loop);
})();
