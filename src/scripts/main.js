const navToggle = document.getElementById("nav-toggle");
const navLabel = document.querySelector(".nav-toggle-label");
const siteHeader = document.querySelector(".site-header");

function syncNavState() {
  if (!navToggle || !navLabel) return;
  navLabel.setAttribute("aria-expanded", String(navToggle.checked));
}

if (navToggle) {
  navToggle.addEventListener("change", syncNavState);
  syncNavState();
}

document.querySelectorAll(".nav-list a").forEach((link) => {
  link.addEventListener("click", () => {
    if (navToggle) {
      navToggle.checked = false;
      syncNavState();
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle && navToggle.checked) {
    navToggle.checked = false;
    syncNavState();
    navLabel?.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!navToggle || !navToggle.checked || !siteHeader) return;
  if (!siteHeader.contains(event.target)) {
    navToggle.checked = false;
    syncNavState();
  }
});
