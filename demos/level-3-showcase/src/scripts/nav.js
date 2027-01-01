/* ==========================================================================
   Level 3 Showcase Demo — Navigation Drawer, Header State & Year Sync
   [REUSABLE] No hardcoded brand or endpoint logic.
   ========================================================================== */

(() => {
  const header =
    document.querySelector(".site-header-showcase") ||
    document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");

  const isMobile = () => window.matchMedia("(max-width: 900px)").matches;

  const setNavOpen = (open, restoreFocus = false) => {
    if (!toggle || !nav) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    if (!open && restoreFocus) {
      toggle.focus();
    }
  };

  if (toggle && nav) {
    setNavOpen(false);

    toggle.addEventListener("click", () => {
      const nextOpen = toggle.getAttribute("aria-expanded") !== "true";
      setNavOpen(nextOpen);
    });

    nav.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("a, button")) {
        setNavOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        toggle.getAttribute("aria-expanded") === "true"
      ) {
        setNavOpen(false, true);
      }
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!nav.classList.contains("is-open")) return;
      if (header && !header.contains(target)) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (!isMobile() && nav.classList.contains("is-open")) {
        setNavOpen(false);
      }
    });
  }

  /* Toggle compact pill state once scrolled past the top edge */
  if (header) {
    const syncScrollState = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    syncScrollState();
    window.addEventListener("scroll", syncScrollState, { passive: true });
  }

  /* Hydrate copyright year across [data-year] and #year slots */
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year], #year").forEach((el) => {
    el.textContent = year;
  });
})();
