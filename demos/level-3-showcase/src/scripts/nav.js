/* [REUSABLE] Drawer, chapter sync, ARIA tabs, blueprint inspector & scope chips */
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");

  const setNavOpen = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    toggle.textContent = open ? "Close" : "Menu";
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      setNavOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest("a"))
        setNavOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (
        e.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setNavOpen(false);
        toggle.focus();
      }
    });
  }

  const chapterLinks = Array.from(
    document.querySelectorAll(".chapter-list a[href^='#']"),
  );
  if (chapterLinks.length && "IntersectionObserver" in window) {
    const sections = chapterLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visible[0]) return;
        chapterLinks.forEach((a) => {
          if (a.getAttribute("href") === `#${visible[0].target.id}`)
            a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.05 },
    );
    sections.forEach((s) => observer.observe(s));
  }

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  if (tabs.length) {
    const activateTab = (tab) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(
          item.getAttribute("aria-controls") || "",
        );
        if (panel) panel.hidden = !selected;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next =
          e.key === "ArrowRight"
            ? (i + 1) % tabs.length
            : (i - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        activateTab(tabs[next]);
      });
    });
  }

  const blueprint = document.querySelector("[data-blueprint]");
  if (blueprint) {
    const presetBtns = Array.from(blueprint.querySelectorAll("[data-preset]"));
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
  }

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

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
});
