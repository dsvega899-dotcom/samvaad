/* Samvaad: TV-style news strip. Headlines move right to left; hover or touch pauses it;
   items past their date disappear; the ✕ hides the strip for the rest of the day (this device only). */
(function () {
  "use strict";
  var bar = document.querySelector("[data-ticker]");
  if (!bar) return;
  var today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // India date
  try { if (localStorage.getItem("pl-ticker-hide") === today) { bar.remove(); return; } } catch (e) {}
  var track = bar.querySelector("[data-tk-track]");
  /* drop expired items and their separators */
  Array.prototype.slice.call(track.querySelectorAll("[data-until]")).forEach(function (it) {
    if (it.getAttribute("data-until") < today) { var sep = it.nextElementSibling; it.remove(); if (sep && sep.classList.contains("tk-sep")) sep.remove(); }
  });
  if (!track.querySelector(".tk-item")) { bar.remove(); return; }
  document.documentElement.classList.add("has-ticker");
  /* second copy for a seamless loop */
  var copy = track.innerHTML;
  track.innerHTML = copy + '<span aria-hidden="true" class="tk-dup">' + copy + "</span>";
  track.querySelectorAll(".tk-dup a").forEach(function (a) { a.tabIndex = -1; });
  function speed() {
    var w = track.scrollWidth / 2;
    track.style.setProperty("--tk-w", -w + "px");
    track.style.animationDuration = Math.max(20, w / 70) + "s";   // about 70 px per second
  }
  speed();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(speed);
  window.addEventListener("resize", speed);
  bar.addEventListener("touchstart", function () { bar.classList.toggle("is-paused"); }, { passive: true });
  bar.querySelector("[data-tk-x]").addEventListener("click", function () {
    try { localStorage.setItem("pl-ticker-hide", today); } catch (e) {}
    bar.classList.add("is-gone"); document.documentElement.classList.remove("has-ticker");
    setTimeout(function () { bar.remove(); }, 350);
  });
})();
