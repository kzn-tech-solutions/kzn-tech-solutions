/* ==========================================================================
   Level 3 Showcase Demo — Drawer Enquiry Form & Honeypot Guard
   [REUSABLE] No hardcoded endpoint or secrets; set data-endpoint before launch.
   ========================================================================== */

(() => {
  const form =
    document.getElementById("drawer-contact-form") ||
    document.querySelector("[data-contact-form]") ||
    document.getElementById("contact-form");
  if (!(form instanceof HTMLFormElement)) return;

  const statusEl =
    form.querySelector(".form-status") ||
    document.getElementById("form-status");
  const submitBtn = form.querySelector('button[type="submit"]');

  const setStatus = (message, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.dataset.state = isError ? "error" : "ok";
    statusEl.classList.add("is-visible");
  };

  const resetChips = () => {
    document.querySelectorAll("[data-scope-chip]").forEach((chip) => {
      chip.classList.remove("is-selected");
      chip.setAttribute("aria-pressed", "false");
    });
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // 1. Silent honeypot guard (rejects automated fills)
    const honeypot =
      form.elements.namedItem("website") || form.elements.namedItem("_gotcha");
    if (honeypot instanceof HTMLInputElement && honeypot.value.trim() !== "") {
      return;
    }

    // 2. Native validation + accessible focus recovery
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      setStatus(
        "Please complete your name, a valid email address, and a brief note.",
        true,
      );
      if (firstInvalid instanceof HTMLElement) {
        firstInvalid.focus();
      }
      return;
    }

    // 3. Demo mode (no live endpoint wired yet)
    const endpoint = (form.dataset.endpoint || "").trim();
    if (!endpoint) {
      setStatus(
        "Demo preview only: no live form endpoint is configured. Set data-endpoint before launch.",
      );
      form.reset();
      resetChips();
      return;
    }

    // 4. JSON submission hook (no secrets in frontend code)
    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.website;
    delete payload._gotcha;

    const originalLabel =
      submitBtn instanceof HTMLButtonElement ? submitBtn.textContent : "";
    if (submitBtn instanceof HTMLButtonElement) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }

      form.reset();
      resetChips();
      setStatus("Message sent. We will respond during SAST business hours.");
    } catch {
      setStatus(
        "Could not send your message right now. Please try again or email directly.",
        true,
      );
    } finally {
      if (submitBtn instanceof HTMLButtonElement) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
})();
