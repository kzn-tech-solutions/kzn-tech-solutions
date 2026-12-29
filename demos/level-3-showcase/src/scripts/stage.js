/* [REUSABLE] Pluggable architectural stage with poster fallback & pause guard */
document.addEventListener("DOMContentLoaded", () => {
  const stage = document.querySelector("[data-showcase-stage]");
  if (!stage) return;

  const canvas = stage.querySelector(".showcase-canvas");
  const toggleBtn = stage.querySelector("[data-stage-toggle]");
  const statusEl = document.querySelector("[data-stage-status]");
  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const saveData = Boolean(
    navigator.connection && navigator.connection.saveData,
  );

  let rafId = null;
  let paused = false;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let time = 0;

  const setStatus = (mode, label) => {
    stage.dataset.stageMode = mode;
    if (statusEl) statusEl.textContent = label;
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
    ctx.clearRect(0, 0, w, h);

    const ox = (pointerX - 0.5) * 44;
    const oy = (pointerY - 0.5) * 28;
    const grad = ctx.createRadialGradient(
      w * pointerX,
      h * pointerY,
      20,
      w * 0.5,
      h * 0.5,
      w * 0.65,
    );
    grad.addColorStop(0, "rgba(20, 83, 45, 0.28)");
    grad.addColorStop(1, "rgba(17, 22, 21, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(248, 247, 244, 0.14)";
    ctx.lineWidth = 1;
    for (let x = -64; x <= w + 64; x += 64) {
      const shift = Math.sin(time * 0.0006 + x * 0.01) * 5 + ox * 0.35;
      ctx.beginPath();
      ctx.moveTo(x + shift, 0);
      ctx.lineTo(x - shift, h);
      ctx.stroke();
    }

    const horizonY = h * 0.54 + oy * 0.4;
    for (let i = -3; i <= 3; i += 1) {
      const y = horizonY + i * 38 + Math.cos(time * 0.0005 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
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
    pointerX = Math.min(
      1,
      Math.max(0, (event.clientX - rect.left) / rect.width),
    );
    pointerY = Math.min(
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
