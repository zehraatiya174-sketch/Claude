/* ==========================================================================
   Forever & Always — Interactions
   Modules:
     · config            — tweakable settings (target date, storage key)
     · helpers           — tiny shared utilities
     · theme             — light/dark toggle with persistence
     · nav               — scrolled state
     · reveal            — scroll-triggered + staggered entrance animations
     · parallax          — subtle scroll parallax on collage
     · particles         — floating hearts on a canvas (respects reduced motion)
     · countdown         — animated timer to a special date
     · messageWall       — client-side wishes (localStorage) with validation
     · confetti          — celebratory burst
     · musicPlayer       — Web Audio ambient loop, no external files
     · share             — Web Share API with clipboard fallback
   Everything is wrapped so it degrades gracefully if a node is missing.
   ========================================================================== */
(function () {
  "use strict";

  /* --- config ------------------------------------------------------------- */
  const CONFIG = {
    // Next birthday/anniversary. Auto-rolls to next year once it passes.
    targetMonth: 11, // 1–12  (December here — change to taste)
    targetDay: 25,
    storageKey: "forever-always-wishes",
    themeKey: "forever-always-theme",
  };

  /* --- helpers ------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);

  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    // force reflow so the transition runs even on rapid repeats
    void el.offsetWidth;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("is-visible");
      setTimeout(() => { el.hidden = true; }, 300);
    }, 2600);
  }

  /* --- theme -------------------------------------------------------------- */
  const theme = (() => {
    const toggle = $("#theme-toggle");
    const root = document.documentElement;

    function apply(mode) {
      root.setAttribute("data-theme", mode);
      if (toggle) toggle.setAttribute("aria-pressed", String(mode === "light"));
      const meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", mode === "light" ? "#ff69b4" : "#663399");
    }

    function init() {
      let saved;
      try { saved = localStorage.getItem(CONFIG.themeKey); } catch (_) {}
      const system = window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light" : "dark";
      apply(saved || system);

      if (toggle) {
        toggle.addEventListener("click", () => {
          const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
          apply(next);
          try { localStorage.setItem(CONFIG.themeKey, next); } catch (_) {}
        });
      }
    }
    return { init };
  })();

  /* --- nav scrolled state ------------------------------------------------- */
  function initNav() {
    const nav = $("#nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* --- reveal on scroll --------------------------------------------------- */
  function initReveal() {
    const items = $$("[data-reveal], [data-stagger]");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          // Stagger siblings inside the hero title
          if (el.hasAttribute("data-stagger")) {
            const group = $$("[data-stagger]", el.parentElement);
            const idx = group.indexOf(el);
            el.style.transitionDelay = `${idx * 0.12}s`;
          }
          el.classList.add("is-visible");
          obs.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* --- parallax ----------------------------------------------------------- */
  function initParallax() {
    const layers = $$("[data-parallax]");
    if (!layers.length || prefersReducedMotion) return;

    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      layers.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh; // -1..1
        const depth = parseFloat(el.dataset.parallax) || 0.08;
        // translate3d keeps the transform on the GPU compositor
        el.style.transform = `translate3d(0, ${(-progress * depth * 100).toFixed(2)}px, 0)`;
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* --- floating heart particles ------------------------------------------ */
  function initParticles() {
    const canvas = $("#particle-canvas");
    if (!canvas || prefersReducedMotion) return;
    const ctx = canvas.getContext("2d");
    let w, h, particles, raf;

    const COLORS = ["#ff69b4", "#ff7f50", "#fffdd0", "#c084fc"];
    const heartPath = (x, y, s) => {
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    };

    function resize() {
      w = canvas.width = window.innerWidth * devicePixelRatio;
      h = canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      const count = Math.min(46, Math.floor(window.innerWidth / 26));
      particles = Array.from({ length: count }, spawn);
    }
    function spawn() {
      const s = (8 + Math.random() * 18) * devicePixelRatio;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        s,
        vy: (0.15 + Math.random() * 0.4) * devicePixelRatio,
        vx: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.01,
        alpha: 0.15 + Math.random() * 0.35,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        sway: Math.random() * Math.PI * 2,
      };
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.sway += 0.01;
        p.x += p.vx + Math.sin(p.sway) * 0.3 * devicePixelRatio;
        p.y -= p.vy;
        p.rot += p.vr;
        if (p.y + p.s < 0) { Object.assign(p, spawn(), { y: h + p.s, x: Math.random() * w }); }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        heartPath(0, -p.s / 2, p.s);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize);
    frame();

    // pause when tab hidden to save cycles
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { cancelAnimationFrame(raf); }
      else { frame(); }
    });
  }

  /* --- countdown ---------------------------------------------------------- */
  function initCountdown() {
    const elDays = $("#cd-days"), elHours = $("#cd-hours"),
          elMins = $("#cd-mins"), elSecs = $("#cd-secs"),
          note = $("#countdown-note");
    if (!elDays) return;

    function nextTarget() {
      const now = new Date();
      let year = now.getFullYear();
      let target = new Date(year, CONFIG.targetMonth - 1, CONFIG.targetDay, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target = new Date(year + 1, CONFIG.targetMonth - 1, CONFIG.targetDay);
      }
      return target;
    }
    const target = nextTarget();
    if (note) {
      note.textContent = "Until " + target.toLocaleDateString(undefined, {
        weekday: "long", month: "long", day: "numeric", year: "numeric",
      });
    }

    const pad = (n) => String(n).padStart(2, "0");
    function set(el, value) {
      const v = pad(value);
      if (el.textContent !== v) {
        el.textContent = v;
        el.classList.remove("tick");
        void el.offsetWidth;
        el.classList.add("tick");
      }
    }

    function render() {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) {
        set(elDays, 0); set(elHours, 0); set(elMins, 0); set(elSecs, 0);
        if (note) note.textContent = "🎉 The day is here — Happy Birthday! 🎉";
        confetti.burst();
        clearInterval(timer);
        return;
      }
      const s = Math.floor(diff / 1000);
      set(elDays, Math.floor(s / 86400));
      set(elHours, Math.floor((s % 86400) / 3600));
      set(elMins, Math.floor((s % 3600) / 60));
      set(elSecs, s % 60);
    }
    render();
    const timer = setInterval(render, 1000);
  }

  /* --- message wall ------------------------------------------------------- */
  const messageWall = (() => {
    const form = $("#wall-form");
    const grid = $("#wall-grid");
    const empty = $("#wall-empty");
    const nameInput = $("#msg-name");
    const textInput = $("#msg-text");
    const counter = $("#msg-count");

    function load() {
      try {
        const raw = localStorage.getItem(CONFIG.storageKey);
        return raw ? JSON.parse(raw) : seed();
      } catch (_) { return seed(); }
    }
    function seed() {
      return [
        { id: 1, name: "Mom", message: "Happy birthday, sweetheart. So proud of the person you are. ❤", ts: Date.now() - 8.64e7 },
        { id: 2, name: "Jordan", message: "Another trip around the sun with the best human I know. Cheers! 🥂", ts: Date.now() - 3.6e6 },
      ];
    }
    function save(list) {
      try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(list)); } catch (_) {}
    }

    let wishes = load();

    function timeAgo(ts) {
      const s = Math.floor((Date.now() - ts) / 1000);
      if (s < 60) return "just now";
      if (s < 3600) return Math.floor(s / 60) + "m ago";
      if (s < 86400) return Math.floor(s / 3600) + "h ago";
      return Math.floor(s / 86400) + "d ago";
    }

    function render() {
      if (!grid) return;
      grid.innerHTML = "";
      if (!wishes.length) { if (empty) empty.hidden = false; return; }
      if (empty) empty.hidden = true;

      // newest first
      [...wishes].sort((a, b) => b.ts - a.ts).forEach((w) => {
        const card = document.createElement("article");
        card.className = "wall__card";
        card.innerHTML = `
          <p>${escapeHTML(w.message)}</p>
          <div class="wall__card-foot">
            <span class="wall__author">${escapeHTML(w.name)}</span>
            <span class="wall__time">${timeAgo(w.ts)}</span>
            <button class="wall__delete" aria-label="Remove wish from ${escapeHTML(w.name)}" data-id="${w.id}">×</button>
          </div>`;
        grid.appendChild(card);
      });
    }

    function validate() {
      let ok = true;
      const errName = $("#err-name"), errText = $("#err-text");
      if (!nameInput.value.trim()) {
        errName.textContent = "Please add your name."; nameInput.classList.add("is-invalid"); ok = false;
      } else { errName.textContent = ""; nameInput.classList.remove("is-invalid"); }

      if (textInput.value.trim().length < 2) {
        errText.textContent = "Your wish is a little too short."; textInput.classList.add("is-invalid"); ok = false;
      } else { errText.textContent = ""; textInput.classList.remove("is-invalid"); }
      return ok;
    }

    function init() {
      render();
      if (counter && textInput) {
        const sync = () => { counter.textContent = `${textInput.value.length} / 240`; };
        textInput.addEventListener("input", sync); sync();
      }

      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          if (!validate()) return;
          wishes.push({
            id: Date.now(),
            name: nameInput.value.trim().slice(0, 40),
            message: textInput.value.trim().slice(0, 240),
            ts: Date.now(),
          });
          save(wishes);
          render();
          form.reset();
          if (counter) counter.textContent = "0 / 240";
          confetti.burst({ count: 60 });
          toast("Your wish has been added 💌");
        });
      }

      if (grid) {
        grid.addEventListener("click", (e) => {
          const btn = e.target.closest(".wall__delete");
          if (!btn) return;
          const id = Number(btn.dataset.id);
          wishes = wishes.filter((w) => w.id !== id);
          save(wishes);
          render();
        });
      }
    }
    return { init };
  })();

  /* --- confetti ----------------------------------------------------------- */
  const confetti = (() => {
    const canvas = $("#confetti-canvas");
    const ctx = canvas ? canvas.getContext("2d") : null;
    let pieces = [], raf = null, w = 0, h = 0;
    const COLORS = ["#ff69b4", "#ff7f50", "#fffdd0", "#663399", "#c084fc", "#ffd1e8"];

    function size() {
      if (!canvas) return;
      w = canvas.width = window.innerWidth * devicePixelRatio;
      h = canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    }

    function burst(opts = {}) {
      if (!ctx || prefersReducedMotion) return;
      if (!w) size();
      const count = opts.count || 130;
      const cx = (opts.x ?? window.innerWidth / 2) * devicePixelRatio;
      const cy = (opts.y ?? window.innerHeight / 2.4) * devicePixelRatio;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (4 + Math.random() * 9) * devicePixelRatio;
        pieces.push({
          x: cx, y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4 * devicePixelRatio,
          g: 0.18 * devicePixelRatio,
          size: (5 + Math.random() * 7) * devicePixelRatio,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          life: 0, ttl: 90 + Math.random() * 50,
          shape: Math.random() < 0.5 ? "rect" : "circle",
        });
      }
      if (!raf) loop();
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);
      pieces = pieces.filter((p) => p.life < p.ttl && p.y < h + 40);
      for (const p of pieces) {
        p.life++;
        p.vy += p.g;
        p.vx *= 0.99;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        } else {
          ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (pieces.length) { raf = requestAnimationFrame(loop); }
      else { ctx.clearRect(0, 0, w, h); raf = null; }
    }

    if (canvas) { size(); window.addEventListener("resize", size); }
    return { burst };
  })();

  /* --- music player (Web Audio, no external files) ------------------------ */
  function initMusic() {
    const btn = $("#player-play");
    const player = $(".player");
    const vol = $("#player-vol");
    if (!btn || !player) return;

    let audioCtx = null, master = null, playing = false, loopTimer = null;
    // A gentle major-pentatonic phrase that loops.
    const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
    let step = 0;

    function ensureContext() {
      if (audioCtx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { toast("Audio isn't supported on this browser."); return; }
      audioCtx = new AC();
      master = audioCtx.createGain();
      master.gain.value = (vol ? vol.value : 55) / 100 * 0.5;
      master.connect(audioCtx.destination);
    }

    function playNote(freq) {
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      // soft attack/release envelope for a music-box feel
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.9, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      osc.connect(gain); gain.connect(master);
      osc.start(t); osc.stop(t + 1.5);

      // add a soft octave shimmer
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.type = "triangle"; osc2.frequency.value = freq * 2;
      gain2.gain.setValueAtTime(0, t);
      gain2.gain.linearRampToValueAtTime(0.18, t + 0.05);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc2.connect(gain2); gain2.connect(master);
      osc2.start(t); osc2.stop(t + 1.1);
    }

    function start() {
      ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") audioCtx.resume();
      playing = true;
      player.classList.add("is-playing");
      btn.setAttribute("aria-pressed", "true");
      const tick = () => { playNote(NOTES[step % NOTES.length]); step++; };
      tick();
      loopTimer = setInterval(tick, 620);
    }
    function stop() {
      playing = false;
      player.classList.remove("is-playing");
      btn.setAttribute("aria-pressed", "false");
      clearInterval(loopTimer);
    }

    btn.addEventListener("click", () => (playing ? stop() : start()));
    if (vol) {
      vol.addEventListener("input", () => {
        if (master) master.gain.value = (vol.value / 100) * 0.5;
      });
    }
    // be a good citizen: pause when the tab is hidden
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && playing) stop();
    });
  }

  /* --- share -------------------------------------------------------------- */
  function initShare() {
    const shareData = {
      title: "Forever & Always",
      text: "A little birthday surprise, made with love 💛",
      url: window.location.href,
    };
    async function doShare() {
      try {
        if (navigator.share) { await navigator.share(shareData); return; }
        await navigator.clipboard.writeText(shareData.url);
        toast("Link copied to your clipboard 🔗");
      } catch (_) { /* user cancelled — no-op */ }
    }
    $("#share-btn")?.addEventListener("click", doShare);
  }

  /* --- wire up celebrate buttons + year ----------------------------------- */
  function initCelebrate() {
    const fire = (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      confetti.burst({ x: rect.left + rect.width / 2, y: rect.top, count: 140 });
    };
    $("#confetti-btn")?.addEventListener("click", fire);
    $("#footer-confetti")?.addEventListener("click", fire);
    const y = $("#footer-year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* --- boot --------------------------------------------------------------- */
  function boot() {
    theme.init();
    initNav();
    initReveal();
    initParallax();
    initParticles();
    initCountdown();
    messageWall.init();
    initMusic();
    initShare();
    initCelebrate();
    // little welcome flourish
    if (!prefersReducedMotion) setTimeout(() => confetti.burst({ count: 90 }), 700);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
