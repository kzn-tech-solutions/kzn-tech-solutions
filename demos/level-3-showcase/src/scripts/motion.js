/* ==========================================================================
   Level 3 Showcase Demo — Scroll Reveals, Hairlines & Chapter Type-In
   [REUSABLE] Strict prefers-reduced-motion guard; never hides content permanently.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const revealTargets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!revealTargets.length) return;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("motion-ready");

  const typedTags = new WeakSet();
  const typeTag = (tagEl) => {
    if (!tagEl || typedTags.has(tagEl)) return;
    typedTags.add(tagEl);

    const fullText = (tagEl.dataset.tagText || tagEl.textContent || "").trim();
    if (!fullText) return;
    tagEl.dataset.tagText = fullText;
    tagEl.textContent = "";
    tagEl.classList.add("is-typing");

    let index = 0;
    const step = () => {
      index += 1;
      tagEl.textContent = fullText.slice(0, index);
      if (index < fullText.length) {
        window.setTimeout(step, 55);
      } else {
        window.setTimeout(() => tagEl.classList.remove("is-typing"), 420);
      }
    };
    window.setTimeout(step, 90);
  };

  const staggerRows = (container) => {
    const rows = Array.from(container.querySelectorAll(".row-item"));
    rows.forEach((row, i) => {
      row.style.opacity = "0";
      row.style.transform = "translateY(10px)";
      row.style.transition = `opacity 320ms var(--ease) ${i * 65}ms, transform 320ms var(--ease) ${i * 65}ms`;
      requestAnimationFrame(() => {
        row.style.opacity = "1";
        row.style.transform = "none";
      });
    });
  };

  const reveal = (el) => {
    if (el.classList.contains("is-visible")) return;
    el.classList.add("is-visible");

    const tag = el.querySelector(".chapter-tag");
    if (tag) typeTag(tag);

    if (el.querySelector(".row-item")) {
      staggerRows(el);
    }
  };

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
  );

  revealTargets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      reveal(el);
    } else {
      observer.observe(el);
    }
  });

  /* Safety fallback so fast programmatic jumps never leave a section hidden */
  window.setTimeout(() => {
    revealTargets.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.scrollY + window.innerHeight) {
          reveal(el);
        }
      }
    });
  }, 1400);
});
