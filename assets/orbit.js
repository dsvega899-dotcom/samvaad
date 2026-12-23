/* Samvaad home: subjects orbit the heading like planets. Tap one and a rocket flies to it,
   then the subject's own intro plays and its page opens. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero--orbit");
  if (!hero) return;
  var orbit = hero.querySelector(".ob-orbit");
  var chips = Array.prototype.slice.call(orbit.querySelectorAll(".ob-chip"));
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wide = function () { return innerWidth >= 760; };

  /* ---------- a solar system: one tilted ring per subject group, the inner rings turn faster ---------- */
  var sys = hero.querySelector(".ob-sys"), svg = hero.querySelector(".ob-rings");
  var rings = 0, perRing = {};
  var TILT = -16 * Math.PI / 180, cosT = Math.cos(TILT), sinT = Math.sin(TILT);
  var spin = [], paused = false, last = performance.now(), flying = false;
  function group() {
    rings = 0; perRing = {};
    chips.forEach(function (c) { var r = +c.getAttribute("data-ring"); rings = Math.max(rings, r + 1); (perRing[r] = perRing[r] || []).push(c); });
    spin = []; for (var i = 0; i < rings; i++) spin.push(i * 1.3);
  }
  group();

  /* ---------- the planets follow the student's level ---------- */
  var root = document.body.getAttribute("data-root") || "";
  function setPlanets(list) {
    if (!list || !list.length) return;
    var n = list.length, R = n <= 8 ? 2 : n <= 19 ? 3 : n <= 32 ? 4 : 5;
    var weights = [], tot = 0;
    for (var r = 0; r < R; r++) { weights.push(1 + r * .9); tot += 1 + r * .9; }
    var counts = weights.map(function (w) { return Math.max(1, Math.round(n * w / tot)); });
    var diff = n - counts.reduce(function (a, b) { return a + b; }, 0); counts[R - 1] += diff;
    orbit.textContent = "";
    var idx = 0;
    counts.forEach(function (cnt, r) {
      for (var k = 0; k < cnt && idx < n; k++, idx++) {
        var s = list[idx], a = document.createElement("a");
        a.className = "ob-chip"; a.href = root + "subjects/" + s.slug + "/";
        a.setAttribute("data-slug", s.slug); a.setAttribute("data-ring", r); a.setAttribute("aria-label", s.name);
        a.style.setProperty("--c", s.color);
        var sp = document.createElement("span"); sp.textContent = s.icon; a.appendChild(sp);
        var tip = document.createElement("b"); tip.className = "ob-tip"; tip.textContent = s.short || s.name; a.appendChild(tip);
        orbit.appendChild(a);
      }
    });
    chips = Array.prototype.slice.call(orbit.querySelectorAll(".ob-chip"));
    sys.classList.toggle("ob-many", n > 24);
    group(); drawRings();
  }
  function fromLevel(l) {
    fetch(root + "subjects.json").then(function (r) { return r.json(); }).then(function (all) {
      var list = (l && window.PrepLevel) ? window.PrepLevel.filter(l, all) : [];
      if (!list.length) list = all.filter(function (s) { return s.dept === "upsc"; }).slice(0, 24);
      setPlanets(list);
    }).catch(function () {});
  }
  window.addEventListener("pl-level", function (e) { fromLevel(e.detail); });
  document.addEventListener("DOMContentLoaded", function () { fromLevel(window.PrepLevel ? window.PrepLevel.get() : null); });
  orbit.addEventListener("pointerover", function (e) { if (e.target.closest(".ob-chip")) paused = true; });
  orbit.addEventListener("pointerout", function (e) { if (e.target.closest(".ob-chip")) paused = false; });
  orbit.addEventListener("focusin", function () { paused = true; });
  sys.addEventListener("pointerdown", function () { paused = true; }, { passive: true });
  sys.addEventListener("touchstart", function () { paused = true; }, { passive: true });
  sys.addEventListener("pointerleave", function () { paused = false; });
  orbit.addEventListener("focusout", function () { paused = false; });
  function geom() {
    var w = sys.clientWidth, h = sys.clientHeight, R = Math.min(w / 2, h / (2 * .46)) * .97;
    var sun = (hero.querySelector(".ob-sun") || {}).clientWidth || 120, base = Math.min(R * .5, sun * .95 + 26);
    return { w: w, h: h, cx: w / 2, cy: h / 2, R: R, base: base, step: (R - base) / Math.max(1, rings - 1) };
  }
  function drawRings() {
    var g = geom(), out = "";
    for (var i = 0; i < rings; i++) {
      var rx = g.base + g.step * i, ry = rx * .46;
      out += '<ellipse cx="' + g.cx + '" cy="' + g.cy + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" transform="rotate(' + (TILT * 180 / Math.PI) + ' ' + g.cx + ' ' + g.cy + ')"/>';
    }
    svg.setAttribute("viewBox", "0 0 " + g.w + " " + g.h); svg.innerHTML = out;
  }
  drawRings(); addEventListener("resize", drawRings);
  function place(now) {
    var dt = Math.min(64, now - last); last = now;
    var g = geom();
    Object.keys(perRing).forEach(function (r) {
      r = +r;
      if (!paused && !calm && !flying) spin[r] += dt * 0.00032 / (1 + r * .55);
      var list = perRing[r], rx = g.base + g.step * r, ry = rx * .46;
      list.forEach(function (c, k) {
        var a = spin[r] + k / list.length * Math.PI * 2;
        var ex = rx * Math.cos(a), ey = ry * Math.sin(a);
        var x = g.cx + ex * cosT - ey * sinT, y = g.cy + ex * sinT + ey * cosT;
        var depth = (Math.sin(a) + 1) / 2;
        c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%,-50%) scale(" + (.62 + depth * .55).toFixed(3) + ")";
        c.style.opacity = (.55 + depth * .45).toFixed(2);
        c.style.zIndex = depth > .5 ? 60 + Math.round(depth * 20) : 20 + Math.round(depth * 20);
      });
    });
    requestAnimationFrame(place);
  }
  requestAnimationFrame(place);

  /* ---------- the rocket ---------- */
  orbit.addEventListener("click", function (e) {
    var chip = e.target.closest(".ob-chip");
    if (!chip || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (flying) return;
    var slug = chip.getAttribute("data-slug"), href = chip.href;
    try { sessionStorage.removeItem("pl-intro-" + slug); } catch (er) {}   // the intro always plays after a rocket trip
    if (calm) { location.href = href; return; }
    flying = true; paused = true;
    chip.classList.add("is-target");

    var t = chip.getBoundingClientRect(), tx = t.left + t.width / 2, ty = t.top + t.height / 2;
    var search = hero.querySelector(".hero-search"), sr = search ? search.getBoundingClientRect() : null;
    var sx = sr ? sr.right - 70 : innerWidth / 2, sy = sr ? sr.top + sr.height / 2 : innerHeight - 60;
    if (sy < ty) sy = Math.max(ty + 200, sy);
    var mx = (sx + tx) / 2 + (tx > sx ? -1 : 1) * 160, my = Math.min(sy, ty) - 220;

    var color = getComputedStyle(chip).getPropertyValue("--c").trim() || "#ff9f1c";
    var layer = document.createElement("div"); layer.className = "rk-layer"; layer.style.setProperty("--c", color);
    var rocket = document.createElement("div"); rocket.className = "rk"; rocket.textContent = "🚀";
    layer.appendChild(rocket); document.body.appendChild(layer);

    var D = 1050, t0 = null, lastPuff = 0;
    function bez(a, b, c, k) { return (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c; }
    function step(now) {
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / D), e2 = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var x = bez(sx, mx, tx, e2), y = bez(sy, my, ty, e2);
      var k2 = Math.min(1, e2 + .02), nx = bez(sx, mx, tx, k2), ny = bez(sy, my, ty, k2);
      var ang = Math.atan2(ny - y, nx - x) * 180 / Math.PI + 45;      // the emoji points up-right
      rocket.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%) rotate(" + ang + "deg) scale(" + (1 + Math.sin(k * Math.PI) * .5) + ")";
      if (now - lastPuff > 28) {                                       // exhaust trail
        lastPuff = now;
        var p = document.createElement("i"); p.className = "rk-puff";
        p.style.left = x + "px"; p.style.top = y + "px";
        layer.appendChild(p); setTimeout(function () { p.remove(); }, 700);
      }
      if (k < 1) requestAnimationFrame(step);
      else arrive();
    }
    function arrive() {
      rocket.remove();
      var boom = document.createElement("div"); boom.className = "rk-boom";
      boom.style.left = tx + "px"; boom.style.top = ty + "px"; layer.appendChild(boom);
      var warp = document.createElement("div"); warp.className = "rk-warp";
      warp.style.setProperty("--x", tx + "px"); warp.style.setProperty("--y", ty + "px");
      layer.appendChild(warp);
      setTimeout(function () { location.href = href; }, 520);
    }
    requestAnimationFrame(step);
  }, true);
  window.addEventListener("pageshow", function () {
    flying = false; paused = false;
    document.querySelectorAll(".rk-layer").forEach(function (n) { n.remove(); });
    chips.forEach(function (c) { c.classList.remove("is-target"); });
  });
})();
