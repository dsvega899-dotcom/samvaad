/* Runs first, before the page is drawn (kept as a file so the security policy can forbid inline scripts). */
(function () {
  "use strict";
  var html = document.documentElement;
  /* never run inside someone else's frame (clickjacking) */
  if (window.top !== window.self) {
    try { window.top.location = window.self.location.href; } catch (e) { html.style.display = "none"; }
  }
  if ("onpagereveal" in window) html.classList.add("vt");
  var slug = html.getAttribute("data-intro-slug");
  if (!slug) return;
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("pl-intro-" + slug)) return;
    var n = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (n && n.type === "back_forward") return;
    html.classList.add("intro-on");
  } catch (e) {}
})();
