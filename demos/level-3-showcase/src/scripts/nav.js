/* ==========================================================================
   Level 3 Showcase Demo — Navigation, Chapters, Tabs & Blueprint Controls
   [REUSABLE] No hardcoded brand or endpoint logic.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  const header = document.querySelector(".site-header");

  const setNavOpen = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  if (toggle && nav) {
    setNavOpen(false);

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setNavOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open") || !header) return;
      if (!header.contains(event.target)) setNavOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) {
        setNavOpen(false);
      }
    });
  }

  /* Active chapter indicator for sticky chapter index bars */
  const chapterLinks = Array.from(
    document.querySelectorAll(".chapter-list a[href^='#']"),
  );
  if (chapterLinks.length && "IntersectionObserver" in window) {
    const sections = chapterLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const setCurrent = (id) => {
      chapterLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setCurrent(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 },
    );

    sections.forEach((section) => observer.observe(section));
  }

  /* Accessible [role="tab"] switcher + sliding indicator */
  const tabList = document.querySelector('[role="tablist"]');
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const indicator = tabList ? tabList.querySelector(".tab-indicator") : null;

  const syncIndicator = (tab) => {
    if (!tabList || !indicator || !tab || window.innerWidth <= 900) return;
    const listRect = tabList.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${tabRect.left - listRect.left - 4.8}px)`;
  };

  const activateTab = (tab, animatePanel = true) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(
        item.getAttribute("aria-controls") || "",
      );
      if (panel) {
        panel.hidden = !selected;
        if (selected && animatePanel) {
          panel.classList.remove("is-entering");
          void panel.offsetWidth;
          panel.classList.add("is-entering");
        }
      }
    });
    syncIndicator(tab);
  };

  if (tabs.length) {
    const initial =
      tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
    requestAnimationFrame(() => syncIndicator(initial));

    window.addEventListener("resize", () => {
      const current =
        tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
      syncIndicator(current);
    });

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const nextIndex =
          event.key === "ArrowRight"
            ? (index + 1) % tabs.length
            : (index - 1 + tabs.length) % tabs.length;
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex]);
      });
    });
  }

  /* Blueprint inspector presets, photo/schematic toggle & pointer wash */
  const blueprint = document.querySelector("[data-blueprint]");
  if (blueprint) {
    const canvas = blueprint.querySelector(".blueprint-canvas");
    const presetBtns = Array.from(blueprint.querySelectorAll("[data-preset]"));
    const modeBtns = Array.from(
      blueprint.querySelectorAll("[data-blueprint-mode-btn]"),
    );
    const titleEl = blueprint.querySelector("[data-blueprint-title]");
    const badgeEl = blueprint.querySelector("[data-blueprint-badge]");
    const imgEl = blueprint.querySelector("[data-blueprint-img]");

    if (imgEl instanceof HTMLImageElement) {
      imgEl.addEventListener("error", () => {
        imgEl.hidden = true;
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        presetBtns.forEach((item) =>
          item.classList.toggle("is-active", item === btn),
        );
        if (titleEl && btn.dataset.title)
          titleEl.textContent = btn.dataset.title;
        if (badgeEl && btn.dataset.badge)
          badgeEl.textContent = btn.dataset.badge;
        ["deliverable", "motion", "pricing"].forEach((key) => {
          const target = blueprint.querySelector(`[data-spec="${key}"]`);
          if (target && btn.dataset[key]) target.textContent = btn.dataset[key];
        });
      });
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.blueprintModeBtn || "poster";
        blueprint.dataset.blueprintMode = mode;
        modeBtns.forEach((item) => {
          item.setAttribute("aria-pressed", String(item === btn));
          item.classList.toggle("is-active", item === btn);
        });
      });
    });

    if (canvas) {
      canvas.addEventListener("pointermove", (event) => {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.min(
          100,
          Math.max(0, ((event.clientX - rect.left) / rect.width) * 100),
        );
        const y = Math.min(
          100,
          Math.max(0, ((event.clientY - rect.top) / rect.height) * 100),
        );
        canvas.style.setProperty("--bp-x", `${x.toFixed(1)}%`);
        canvas.style.setProperty("--bp-y", `${y.toFixed(1)}%`);
      });
    }
  }

  /* Scope chips -> prefill project brief */
  const chips = Array.from(document.querySelectorAll("[data-scope-chip]"));
  const briefField = document.getElementById("client-brief");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.toggle("is-selected");
      if (!briefField) return;
      const selected = chips
        .filter((c) => c.classList.contains("is-selected"))
        .map((c) => c.dataset.scopeChip);
      briefField.value = selected.length
        ? `Requested scope: ${selected.join(", ")}. `
        : "";
    });
  });

  /* Unified [data-year] and #year hydration */
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = year;
  });
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = year;
  }
});
