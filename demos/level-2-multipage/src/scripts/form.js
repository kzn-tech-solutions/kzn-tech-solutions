/* [REUSABLE] Honeypot guard, validation & demo/endpoint submission hook */
(() => {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const setStatus = (message) => {
    statusEl.textContent = message;
    statusEl.classList.add("is-visible");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const trap = form.elements.namedItem("website");
    if (trap && trap.value.trim() !== "") return;

    const endpoint = (form.dataset.endpoint || "").trim();
    if (!endpoint) {
      setStatus(
        "Demo preview only: no live endpoint configured. Set data-endpoint before launch.",
      );
      form.reset();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        setStatus("Could not send enquiry. Please call or message directly.");
        return;
      }
      form.reset();
      setStatus("Enquiry sent. We will respond during business hours.");
    } catch {
      setStatus("Network error. Please call or message directly.");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();
