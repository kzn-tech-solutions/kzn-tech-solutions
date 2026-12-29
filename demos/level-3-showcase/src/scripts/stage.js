/* ==========================================================================
   Level 3 Showcase Demo — Pluggable Interactive Stage & Fallback Contract
   [REUSABLE] Keeps static poster/copy first; respects reduced-motion & saveData.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const stage = document.querySelector("[data-showcase-stage]");
  if (!stage) return;

  const poster = stage.querySelector(".showcase-media");
  const canvas = stage.querySelector(".showcase-canvas");
  const toggleBtn = stage.querySelector("[data-stage-toggle]");
  const statusEl = document.querySelector("[data-stage-status]");

  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const saveData = Boolean(
    navigator.connection && navigator.connection.saveData,
  );

  if (poster instanceof HTMLImageElement) {
    poster.addEventListener("error", () => {
      poster.hidden = true;
    });
  }

  let rafId = null;
  let paused = false;
  let time = 0;

  let targetX = 0.64;
  let targetY = 0.42;
  let pointerX = targetX;
  let pointerY = targetY;

  const setStatus = (mode, label) => {
    stage.dataset.stageMode = mode;
    if (statusEl) {
      statusEl.textContent = label;
      statusEl.dataset.mode = mode;
    }
    if (toggleBtn) {
      const isLive = mode === "live" && !paused;
      toggleBtn.setAttribute("aria-pressed", String(!isLive));
      toggleBtn.textContent = isLive ? "Pause motion" : "Resume motion";
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const canRun = () =>
    Boolean(canvas && canvas.getContext) &&
    !reducedMotionQuery.matches &&
    !saveData;

  const ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;

  const resize = () => {
    if (!canvas || !ctx) return;
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = () => {
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth || stage.clientWidth;
    const h = canvas.clientHeight || stage.clientHeight;
    if (!w || !h) return;

    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;

    const px = pointerX * w;
    const py = pointerY * h;
    const ox = (pointerX - 0.5) * 64;
    const oy = (pointerY - 0.5) * 42;

    ctx.clearRect(0, 0, w, h);

    // Ambient emerald focal wash tracking pointer
    const wash = ctx.createRadialGradient(
      px,
      py,
      14,
      px,
      py,
      Math.max(w, h) * 0.56,
    );
    wash.addColorStop(0, "rgba(34, 139, 94, 0.34)");
    wash.addColorStop(0.45, "rgba(20, 83, 45, 0.16)");
    wash.addColorStop(1, "rgba(17, 22, 21, 0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);

    // Vertical architectural perspective lines
    const spacing = 58;
    ctx.lineWidth = 1;
    for (let x = -spacing; x <= w + spacing; x += spacing) {
      const dist = (x - px) / w;
      const sway = Math.sin(time * 0.00075 + x * 0.012) * 4.5;
      const topX = x + ox * 0.28 + sway;
      const botX = x - ox * 0.45 - dist * 26;
      ctx.strokeStyle =
        Math.abs(x - px) < spacing * 1.65
          ? "rgba(248, 247, 244, 0.26)"
          : "rgba(248, 247, 244, 0.11)";
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(botX, h);
      ctx.stroke();
    }

    // Horizontal horizon planes
    const horizonY = h * 0.52 + oy * 0.35;
    for (let i = -4; i <= 4; i += 1) {
      const y = horizonY + i * 44 + Math.cos(time * 0.00065 + i * 0.7) * 5;
      ctx.strokeStyle =
        i === 0 ? "rgba(248, 247, 244, 0.28)" : "rgba(248, 247, 244, 0.11)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (pointerY - 0.5) * 18);
      ctx.stroke();
    }

    // Interactive reticle ring & crosshair
    const ringRadius = 46 + Math.sin(time * 0.002) * 4;
    ctx.strokeStyle = "rgba(248, 247, 244, 0.34)";
    ctx.beginPath();
    ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(248, 247, 244, 0.52)";
    ctx.beginPath();
    ctx.moveTo(px - 11, py);
    ctx.lineTo(px + 11, py);
    ctx.moveTo(px, py - 11);
    ctx.lineTo(px, py + 11);
    ctx.stroke();
  };

  const tick = (now) => {
    if (paused || !canRun()) return stopLoop();
    time = now;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const start = () => {
    stopLoop();
    if (!canRun()) {
      paused = true;
      setStatus("fallback", reducedMotionQuery.matches ? "Reduced" : "Static");
      return;
    }
    paused = false;
    resize();
    draw();
    setStatus("live", "Live");
    rafId = requestAnimationFrame(tick);
  };

  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.min(
      1,
      Math.max(0, (event.clientX - rect.left) / rect.width),
    );
    targetY = Math.min(
      1,
      Math.max(0, (event.clientY - rect.top) / rect.height),
    );
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (reducedMotionQuery.matches) return;
      paused = !paused;
      if (paused) {
        stopLoop();
        setStatus("fallback", "Paused");
      } else {
        start();
      }
    });
  }

  window.addEventListener("resize", () => {
    if (!paused && canRun()) {
      resize();
      draw();
    }
  });

  reducedMotionQuery.addEventListener("change", start);

  if (
    window.ShowcaseStageAdapter &&
    typeof window.ShowcaseStageAdapter.mount === "function" &&
    canRun()
  ) {
    window.ShowcaseStageAdapter.mount(stage, canvas);
    setStatus("live", "Adapter");
  } else {
    start();
  }
});
