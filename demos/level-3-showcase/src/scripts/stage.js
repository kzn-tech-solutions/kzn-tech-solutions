/* ==========================================================================
   Level 3 Showcase Demo — Fluid Wave Stage & Fallback Contract
   [REUSABLE] Keeps static copy first; respects reduced-motion & saveData.
   Palette: Deep slate-charcoal (#12171A) + teal (#08766E) & ivory waves
   with restrained brass/gold (#C49A55) accent cues.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const stage = document.querySelector("[data-showcase-stage]");
  if (!stage) return;

  const canvas = stage.querySelector(".showcase-canvas");
  const poster = stage.querySelector(".showcase-media");
  const toggleBtn = stage.querySelector("[data-stage-toggle]");
  const statusEl = document.querySelector("[data-stage-status]");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = Boolean(
    navigator.connection && navigator.connection.saveData,
  );

  if (poster instanceof HTMLImageElement) {
    poster.addEventListener("error", () => {
      poster.hidden = true;
    });
  }

  const ctx =
    canvas instanceof HTMLCanvasElement &&
    typeof canvas.getContext === "function"
      ? canvas.getContext("2d")
      : null;

  let rafId = null;
  let paused = false;
  let adapterMounted = false;
  let targetX = 0.65;
  let targetY = 0.42;
  let curX = targetX;
  let curY = targetY;
  let scrollMix = 0;

  const setMode = (mode, label) => {
    stage.dataset.stageMode = mode;
    if (statusEl) {
      statusEl.textContent = label;
      statusEl.dataset.mode = mode;
    }
    if (toggleBtn) {
      const live = mode === "live" && !paused;
      toggleBtn.setAttribute("aria-pressed", String(!live));
      toggleBtn.textContent = live ? "Pause motion" : "Resume motion";
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const canRun = () => Boolean(ctx) && !reducedMotion.matches && !saveData;

  const syncStageVars = () => {
    stage.style.setProperty("--bp-x", `${(curX * 100).toFixed(1)}%`);
    stage.style.setProperty("--bp-y", `${(curY * 100).toFixed(1)}%`);
  };

  const resize = () => {
    if (!canvas || !ctx) return;
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (now) => {
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth || stage.clientWidth;
    const h = canvas.clientHeight || stage.clientHeight;
    if (!w || !h) return;

    curX += (targetX - curX) * 0.045;
    curY += (targetY - curY) * 0.045;
    syncStageVars();

    const stageRect = stage.getBoundingClientRect();
    const targetScrollMix = Math.min(
      1,
      Math.max(0, -stageRect.top / Math.max(1, stageRect.height * 0.75)),
    );
    scrollMix += (targetScrollMix - scrollMix) * 0.07;

    ctx.clearRect(0, 0, w, h);

    // Soft teal/slate atmospheric wash steered by pointer
    const gx = curX * w;
    const gy = curY * h;
    const glow = ctx.createRadialGradient(
      gx,
      gy,
      16,
      gx,
      gy,
      Math.max(w, h) * 0.62,
    );
    glow.addColorStop(0, "rgba(8, 118, 110, 0.24)");
    glow.addColorStop(0.55, "rgba(8, 118, 110, 0.07)");
    glow.addColorStop(1, "rgba(18, 23, 26, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Layered fluid waves (no grid lines, restrained gold accent on one ribbon)
    const waves = 7;
    const t = now * 0.00038;
    for (let i = 0; i < waves; i += 1) {
      const ratio = i / (waves - 1);
      const baseY = h * (0.24 + ratio * 0.54) - scrollMix * h * 0.1;
      const amp = 20 + ratio * 34;
      const bend = (curY - 0.5) * (44 + ratio * 60);

      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const nx = x / w;
        const envelope = Math.sin(nx * Math.PI);
        const y =
          baseY +
          Math.sin(nx * 3.1 + t + i * 0.65) * amp * (0.3 + 0.7 * envelope) +
          Math.cos(nx * 1.7 - t * 0.7 + i * 0.4) * (amp * 0.32) +
          bend * Math.sin((nx - curX + 0.5) * Math.PI) * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const isAccentWave = i === 4;
      ctx.strokeStyle = isAccentWave
        ? "rgba(196, 154, 85, 0.26)"
        : i % 2 === 0
          ? `rgba(243, 240, 232, ${(0.1 + ratio * 0.16).toFixed(2)})`
          : `rgba(8, 118, 110, ${(0.22 + ratio * 0.22).toFixed(2)})`;
      ctx.lineWidth = isAccentWave ? 1.5 : 1.15;
      ctx.stroke();
    }
  };

  const loop = (now) => {
    if (paused || !canRun()) {
      rafId = null;
      return;
    }
    draw(now);
    rafId = requestAnimationFrame(loop);
  };

  const mountAdapterIfAvailable = () => {
    const adapter = window.ShowcaseStageAdapter;
    if (
      adapter &&
      typeof adapter.mount === "function" &&
      !reducedMotion.matches &&
      !saveData
    ) {
      if (!adapterMounted) {
        adapter.mount(stage, canvas);
        adapterMounted = true;
      }
      setMode("live", "Adapter");
      return true;
    }
    return false;
  };

  const start = () => {
    stopLoop();
    if (mountAdapterIfAvailable()) return;

    if (!canRun()) {
      paused = true;
      setMode("fallback", reducedMotion.matches ? "Reduced" : "Static");
      return;
    }

    paused = false;
    resize();
    draw(performance.now());
    setMode("live", "Live");
    rafId = requestAnimationFrame(loop);
  };

  stage.addEventListener("pointermove", (e) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (reducedMotion.matches) return;
      paused = !paused;

      if (paused) {
        stopLoop();
        if (
          adapterMounted &&
          window.ShowcaseStageAdapter &&
          typeof window.ShowcaseStageAdapter.pause === "function"
        ) {
          window.ShowcaseStageAdapter.pause(stage, canvas);
        }
        setMode("fallback", "Paused");
      } else if (adapterMounted) {
        if (
          window.ShowcaseStageAdapter &&
          typeof window.ShowcaseStageAdapter.resume === "function"
        ) {
          window.ShowcaseStageAdapter.resume(stage, canvas);
        }
        setMode("live", "Adapter");
      } else {
        start();
      }
    });
  }

  window.addEventListener("resize", () => {
    if (!paused && canRun() && !adapterMounted) {
      resize();
      draw(performance.now());
    }
  });

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && adapterMounted) {
      if (
        window.ShowcaseStageAdapter &&
        typeof window.ShowcaseStageAdapter.unmount === "function"
      ) {
        window.ShowcaseStageAdapter.unmount(stage, canvas);
      }
      adapterMounted = false;
    }
    start();
  });

  start();
});
