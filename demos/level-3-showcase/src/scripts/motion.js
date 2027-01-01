/* ==========================================================================
   Level 3 Showcase Demo — Reveals, Chapter Progress, Process & Timeline
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const root = document.documentElement;

  /* 01. Progressive Scroll Reveals */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (revealEls.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      root.classList.add("motion-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -40px 0px" },
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* 02. Process Band Chapter Progress Bar */
  const processBand = document.querySelector(".process-band--full");
  if (processBand) {
    const updateChapterProgress = () => {
      const rect = processBand.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = rect.height + vh;
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / total));
      processBand.style.setProperty("--chapter-progress", progress.toFixed(3));
    };
    updateChapterProgress();
    window.addEventListener("scroll", updateChapterProgress, { passive: true });
    window.addEventListener("resize", updateChapterProgress);
  }

  /* 03. Interactive Process Stepper + Mini Wave Canvas */
  const stepper = document.querySelector("[data-process-stepper]");
  if (stepper) {
    const steps = Array.from(stepper.querySelectorAll("[data-process-step]"));
    const outputEl = stepper.querySelector("[data-process-output]");
    const captionEl = stepper.querySelector("[data-process-caption]");
    const canvas = stepper.querySelector("[data-process-canvas]");
    const ctx =
      canvas instanceof HTMLCanvasElement ? canvas.getContext("2d") : null;

    let activeIndex = Math.max(
      0,
      steps.findIndex((btn) => btn.classList.contains("is-active")),
    );
    let phase = 0;
    let rafId = 0;

    const drawWaves = () => {
      if (!ctx || !(canvas instanceof HTMLCanvasElement)) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const curves = [
        {
          amp: 14,
          freq: 0.014,
          y: h * 0.22,
          color: "rgba(217, 164, 65, 0.85)",
          speed: 1.0,
        },
        {
          amp: 20,
          freq: 0.011,
          y: h * 0.4,
          color: "rgba(20, 83, 45, 0.85)",
          speed: 0.78,
        },
        {
          amp: 26,
          freq: 0.016,
          y: h * 0.58,
          color: "rgba(243, 240, 232, 0.42)",
          speed: 1.25,
        },
        {
          amp: 18,
          freq: 0.013,
          y: h * 0.76,
          color: "rgba(20, 83, 45, 0.65)",
          speed: 0.92,
        },
      ];

      curves.forEach((curve, idx) => {
        const boost = idx === activeIndex ? 1.35 : 0.85;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const y =
            curve.y +
            Math.sin(x * curve.freq + phase * curve.speed + idx * 1.1) *
              curve.amp *
              boost;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = curve.color;
        ctx.lineWidth = idx === activeIndex ? 2.25 : 1.35;
        ctx.stroke();
      });
    };

    const tick = () => {
      phase += 0.008;
      drawWaves();
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const selectStep = (index) => {
      const clamped = ((index % steps.length) + steps.length) % steps.length;
      activeIndex = clamped;
      steps.forEach((btn, i) => {
        const selected = i === clamped;
        btn.classList.toggle("is-active", selected);
        btn.setAttribute("aria-selected", String(selected));
      });
      const current = steps[clamped];
      if (current) {
        if (outputEl && current.dataset.output) {
          outputEl.textContent = current.dataset.output;
        }
        if (captionEl && current.dataset.caption) {
          captionEl.textContent = current.dataset.caption;
        }
      }
      drawWaves();
    };

    steps.forEach((btn, i) => {
      btn.addEventListener("click", () => selectStep(i));
    });

    if (canvas) {
      canvas.addEventListener("click", () => selectStep(activeIndex + 1));
    }

    selectStep(activeIndex);
    if (!prefersReduced && ctx) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", drawWaves);
    window.addEventListener("beforeunload", () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }

  /* 04. Interactive Timeline Rows */
  const timeline = document.querySelector("[data-timeline]");
  if (timeline) {
    const rows = Array.from(timeline.querySelectorAll("[data-timeline-item]"));
    const detailEl = timeline.querySelector("[data-timeline-detail]");

    rows.forEach((row) => {
      row.addEventListener("click", () => {
        rows.forEach((item) => {
          const active = item === row;
          item.classList.toggle("is-selected", active);
          item.setAttribute("aria-pressed", String(active));
        });
        if (detailEl && row.dataset.detail) {
          detailEl.textContent = row.dataset.detail;
        }
      });
    });
  }

  /* 05. Slide-Over Contact Drawer & Scope Chips */
  const drawerBackdrop = document.getElementById("contact-drawer");
  const openTriggers = Array.from(
    document.querySelectorAll("[data-open-drawer]"),
  );
  const closeTriggers = Array.from(
    document.querySelectorAll("[data-close-drawer]"),
  );
  const chips = Array.from(document.querySelectorAll("[data-scope-chip]"));
  const briefInput = document.getElementById("drawer-brief");
  let lastTrigger = null;

  const setDrawerOpen = (open, triggerEl = null) => {
    if (!drawerBackdrop) return;
    if (open) {
      lastTrigger =
        triggerEl instanceof HTMLElement ? triggerEl : document.activeElement;
      drawerBackdrop.hidden = false;
      drawerBackdrop.setAttribute("aria-hidden", "false");
      const firstFocusable = drawerBackdrop.querySelector(
        "button, input, textarea",
      );
      if (firstFocusable instanceof HTMLElement) {
        firstFocusable.focus();
      }
    } else {
      drawerBackdrop.hidden = true;
      drawerBackdrop.setAttribute("aria-hidden", "true");
      if (lastTrigger && lastTrigger.isConnected) {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }
  };

  openTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const prefill = btn.getAttribute("data-prefill-scope");
      if (
        prefill &&
        briefInput instanceof HTMLTextAreaElement &&
        !briefInput.value.trim()
      ) {
        briefInput.value = `${prefill}: `;
      }
      setDrawerOpen(true, btn);
    });
  });

  closeTriggers.forEach((btn) => {
    btn.addEventListener("click", () => setDrawerOpen(false));
  });

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener("click", (event) => {
      if (event.target === drawerBackdrop) {
        setDrawerOpen(false);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawerBackdrop && !drawerBackdrop.hidden) {
      setDrawerOpen(false);
    }
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const next = chip.getAttribute("aria-pressed") !== "true";
      chip.setAttribute("aria-pressed", String(next));
      chip.classList.toggle("is-selected", next);

      if (briefInput instanceof HTMLTextAreaElement) {
        const selected = chips
          .filter((c) => c.getAttribute("aria-pressed") === "true")
          .map((c) => c.dataset.scopeChip)
          .filter(Boolean);
        if (selected.length > 0) {
          const prefix = `Scope: ${selected.join(", ")}. `;
          if (!briefInput.value.startsWith("Scope:")) {
            briefInput.value = `${prefix}${briefInput.value}`.trim();
          } else {
            briefInput.value = briefInput.value.replace(
              /^Scope:[^.]*\.\s*/,
              prefix,
            );
          }
        }
      }
    });
  });
})();
