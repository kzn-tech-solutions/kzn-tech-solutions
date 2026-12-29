/* [REUSABLE] Honeypot guard, validation & demo/endpoint submission hook */
(() => {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const showStatus = (message) => {
    statusEl.textContent = message;
    statusEl.classList.add("is-visible");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const hp = form.querySelector('input[name="website"]');
    if (hp && hp.value.trim() !== "") return;

    const name = form.elements.namedItem("name")?.value.trim() || "";
    const email = form.elements.namedItem("email")?.value.trim() || "";
    const message = form.elements.namedItem("message")?.value.trim() || "";

    if (!name || !email || !message) {
      showStatus(
        "Please complete your name, email or phone, and project details.",
      );
      return;
    }

    const endpoint = (form.dataset.endpoint || "").trim();
    if (!endpoint) {
      showStatus(
        "Demo preview only: no live endpoint is wired. In production, set data-endpoint to your server handler.",
      );
      form.reset();
      return;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error("Request failed");
      showStatus("Enquiry sent. We will reply during business hours.");
      form.reset();
    } catch {
      showStatus(
        "Could not send enquiry right now. Please call or message directly.",
      );
    }
  });
})();
