/* [REUSABLE] Honeypot guard & endpoint hook */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const showStatus = (msg) => {
    statusEl.textContent = msg;
    statusEl.classList.add("is-visible");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const hp = form.querySelector('input[name="website"]');
    if (hp && hp.value.trim() !== "") return;

    const endpoint = (form.dataset.endpoint || "").trim();
    if (!endpoint) {
      showStatus("Demo preview only: wire data-endpoint before launch.");
      form.reset();
      return;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Failed");
      showStatus("Scope request sent.");
      form.reset();
    } catch {
      showStatus("Could not send request right now.");
    }
  });
});
