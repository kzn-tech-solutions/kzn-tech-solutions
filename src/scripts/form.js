const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

function setStatus(message) {
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.classList.add("is-visible");
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Honeypot check: silently ignore automated submissions.
    const trap = form.elements.namedItem("_gotcha");
    if (trap instanceof HTMLInputElement && trap.value.trim() !== "") return;

    const endpoint = form.dataset.endpoint?.trim();
    if (!endpoint) {
      setStatus("Form endpoint is not configured yet.");
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn instanceof HTMLButtonElement) submitBtn.disabled = true;

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        setStatus(
          "Could not send your message. Please try again or use WhatsApp.",
        );
        return;
      }

      form.reset();
      setStatus("Message sent. We will respond during business hours.");
    } catch {
      setStatus("Network error. Please try again or use WhatsApp.");
    } finally {
      if (submitBtn instanceof HTMLButtonElement) submitBtn.disabled = false;
    }
  });
}
