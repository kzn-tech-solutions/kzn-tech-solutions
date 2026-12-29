/* ==========================================================================
   Level 3 Showcase Demo — Scope Enquiry Form & Honeypot Guard
   [REUSABLE] No hardcoded endpoint or secrets; set data-endpoint before launch.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const setStatus = (message, isError = false) => {
    statusEl.textContent = message;
    statusEl.classList.add("is-visible");
    statusEl.dataset.state = isError ? "error" : "info";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // 1. Silent honeypot guard (rejects automated bot fills)
    const honeypot = form.querySelector('input[name="website"]');
    if (honeypot && honeypot.value.trim() !== "") {
      return;
    }

    // 2. Basic native validation feedback
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      setStatus(
        "Please fill in your name, a valid email address, and a brief note.",
        true,
      );
      if (firstInvalid instanceof HTMLElement) {
        firstInvalid.focus();
      }
      return;
    }

    // 3. Demo mode (no live endpoint configured)
    const endpoint = (form.dataset.endpoint || "").trim();
    if (!endpoint) {
      setStatus(
        "Demo preview only: no live form endpoint is configured. Set data-endpoint before launch.",
      );
      form.reset();
      document
        .querySelectorAll("[data-scope-chip].is-selected")
        .forEach((chip) => {
          chip.classList.remove("is-selected");
        });
      return;
    }

    // 4. Live submission hook
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        setStatus(
          "Could not send your scope request right now. Please try again or reach out directly.",
          true,
        );
        return;
      }

      form.reset();
      document
        .querySelectorAll("[data-scope-chip].is-selected")
        .forEach((chip) => {
          chip.classList.remove("is-selected");
        });
      setStatus(
        "Scope request sent. We will respond during SAST business hours.",
      );
    } catch {
      setStatus(
        "Network error while sending your request. Please check your connection and try again.",
        true,
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
});
