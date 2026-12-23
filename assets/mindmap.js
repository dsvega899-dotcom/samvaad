/* Samvaad: growing-tree mind map (UPSC, Law, MBBS, Global chapters).
   Tap the chapter heading: branches grow out. Tap a branch: its points grow. Tap a point: its detail grows.
   Tap anything that is open: it closes step by step (its own children first, then itself folds back).
   Wide screens grow left to right; phones grow downwards. The printed PDF keeps the full static map. */
(function () {
  "use strict";
  var maps = document.querySelectorAll("[data-mm]");
  if (!maps.length) return;
  var COLORS = ["#36e2ff", "#ff9f1c", "#b388ff", "#3ee07a", "#ff5c8a", "#ffd166", "#60a5fa", "#2dd4bf"];
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  maps.forEach(function (sec) {
    var data;
    try { data = JSON.parse(sec.getAttribute("data-mm")); } catch (e) { return; }
    var uid = 0;
    (function tag(n, depth, color) {
      n.id = ++uid; n.d = depth; n.open = false; n.c = color;
      (n.k || []).forEach(function (ch, i) { tag(ch, depth + 1, depth === 0 ? COLORS[i % COLORS.length] : color); });
    })(data, 0, "#ff9f1c");

    var bar = document.createElement("div"); bar.className = "mmx-bar";
    function btn(t) { var b = document.createElement("button"); b.type = "button"; b.className = "mmx-b"; b.textContent = t; bar.appendChild(b); return b; }
    var bAll = btn("Open everything"), bClose = btn("Close all");
    var say = document.createElement("span"); say.className = "mmx-say"; say.setAttribute("aria-live", "polite"); bar.appendChild(say);
    var stage = document.createElement("div"); stage.className = "mmx";
    var svg = document.createElementNS(NS, "svg"); svg.setAttribute("aria-hidden", "true"); stage.appendChild(svg);
    sec.insertBefore(stage, sec.querySelector(".mm-static"));
    sec.insertBefore(bar, stage);
    sec.classList.add("mm-live");

    var els = {}, paths = {}, pos = {}, anim = 0;

    function visible(n, out) { out.push(n); if (n.open) (n.k || []).forEach(function (c) { visible(c, out); }); return out; }
    function hasKids(n) { return n.k && n.k.length; }

    function makeEl(n) {
      var d = document.createElement("div");
      d.className = "mmx-n mmx-d" + Math.min(n.d, 3) + (hasKids(n) ? " has-k" : "");
      d.style.setProperty("--k", n.c);
      d.textContent = n.t;
      d.tabIndex = 0; d.setAttribute("role", "button");
      d.addEventListener("click", function () { tap(n); });
      d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(n); } });
      stage.appendChild(d);
      els[n.id] = d;
      return d;
    }
    function label(n) {
      var d = els[n.id]; if (!d) return;
      d.setAttribute("aria-expanded", hasKids(n) ? String(n.open) : "false");
      d.classList.toggle("is-open", n.open);
    }

    function tap(n) {
      if (!hasKids(n)) return;
      if (n.open) { closeTree(n); say.textContent = n.d === 0 ? "Mind map closed." : "“" + n.t + "” closed."; }
      else { n.open = true; say.textContent = n.d === 0 ? "Branches opened. Tap any branch." : "“" + n.t + "” opened."; }
      label(n); layout();
    }
    function closeTree(n) { n.open = false; label(n); (n.k || []).forEach(closeTree); }
    function openTree(n) { if (hasKids(n)) { n.open = true; label(n); } (n.k || []).forEach(openTree); }

    function layout() {
      var vis = visible(data, []);
      var ids = {}; vis.forEach(function (n) { ids[n.id] = 1; if (!els[n.id]) { makeEl(n); label(n); } });
      /* remove closed nodes: fold them back into their parent */
      Object.keys(els).forEach(function (id) {
        if (ids[id]) return;
        var d = els[id], p = paths[id];
        d.classList.add("is-gone"); if (p) p.classList.add("is-gone");
        delete els[id]; delete paths[id]; delete pos[id];
        setTimeout(function () { d.remove(); if (p) p.remove(); }, still ? 0 : 320);
      });
      var W = stage.clientWidth, wide = W >= 900, target = {}, H;
      vis.forEach(function (n) { els[n.id].style.maxWidth = wide ? (n.d === 0 ? 200 : n.d === 3 ? 240 : 190) + "px" : (W - 24 - n.d * 22) + "px"; });
      var size = {}; vis.forEach(function (n) { var e = els[n.id]; size[n.id] = [e.offsetWidth, e.offsetHeight]; });
      if (wide) {
        var colX = [0], gap = 46;
        for (var dd = 1; dd <= 3; dd++) colX[dd] = colX[dd - 1] + (dd === 1 ? 200 : 190) + gap;
        var scale = Math.min(1, (W - 250) / colX[3]); colX = colX.map(function (x) { return 12 + x * scale; });
        var GY = 10;
        var hOf = function (n) {
          var own = size[n.id][1] + GY;
          if (!n.open) return own;
          var s = 0; n.k.forEach(function (c) { s += hOf(c); });
          return Math.max(own, s);
        };
        var place = function (n, top) {
          var h = hOf(n), sz = size[n.id];
          target[n.id] = [colX[n.d], top + h / 2 - sz[1] / 2];
          if (n.open) { var y = top + (h - n.k.reduce(function (a, c) { return a + hOf(c); }, 0)) / 2; n.k.forEach(function (c) { place(c, y); y += hOf(c); }); }
        };
        H = Math.max(hOf(data) + 20, 90);
        place(data, 10);
      } else {
        var y = 10;
        vis.forEach(function (n) { target[n.id] = [8 + n.d * 22, y]; y += size[n.id][1] + 8; });
        H = y + 6;
      }
      stage.style.height = H + "px";
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      /* new nodes start at their parent's position, then glide out */
      var from = {};
      vis.forEach(function (n) { from[n.id] = pos[n.id] || null; });
      vis.forEach(function (n) {
        if (!from[n.id]) {
          var par = parentOf(n);
          from[n.id] = par && (pos[par.id] || target[par.id]) ? (pos[par.id] || target[par.id]).slice() : target[n.id].slice();
          els[n.id].classList.add("is-new");
        }
        if (n.d > 0 && !paths[n.id]) {
          var p = document.createElementNS(NS, "path"); p.setAttribute("class", "mmx-l is-new"); p.setAttribute("stroke", n.c);
          svg.appendChild(p); paths[n.id] = p;
        }
      });
      var t0 = performance.now(), dur = still ? 0 : 380;
      cancelAnimationFrame(anim);
      (function frame(now) {
        var k = dur ? Math.min(1, (now - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
        vis.forEach(function (n) {
          var a = from[n.id], b = target[n.id], x = a[0] + (b[0] - a[0]) * e, yy = a[1] + (b[1] - a[1]) * e;
          pos[n.id] = [x, yy];
          var el = els[n.id]; el.style.transform = "translate(" + x + "px," + yy + "px)";
          if (k > .15) el.classList.remove("is-new");
        });
        vis.forEach(function (n) {
          if (!n.d) return;
          var par = parentOf(n), a = pos[par.id], b = pos[n.id], sa = size[par.id], sb = size[n.id], d;
          if (wide) {
            var x1 = a[0] + sa[0], y1 = a[1] + sa[1] / 2, x2 = b[0], y2 = b[1] + sb[1] / 2, mx = (x1 + x2) / 2;
            d = "M" + x1 + "," + y1 + " C" + mx + "," + y1 + " " + mx + "," + y2 + " " + x2 + "," + y2;
          } else {
            var px = a[0] + 10, py = a[1] + sa[1], cx = b[0], cy = b[1] + sb[1] / 2;
            d = "M" + px + "," + py + " L" + px + "," + (cy - 6) + " Q" + px + "," + cy + " " + (px + 6) + "," + cy + " L" + cx + "," + cy;
          }
          var p = paths[n.id]; p.setAttribute("d", d);
          if (p.classList.contains("is-new")) {
            var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L * (1 - e);
            if (k >= 1) { p.classList.remove("is-new"); p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; }
          }
        });
        if (k < 1) anim = requestAnimationFrame(frame);
      })(t0);
    }
    var parents = {};
    (function link(n) { (n.k || []).forEach(function (c) { parents[c.id] = n; link(c); }); })(data);
    function parentOf(n) { return parents[n.id]; }

    bAll.addEventListener("click", function () { openTree(data); layout(); say.textContent = "Everything is open."; });
    bClose.addEventListener("click", function () { closeTree(data); layout(); say.textContent = "Mind map closed."; });
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 150); });
    layout();
    say.textContent = "Tap the chapter heading to grow the branches.";
  });
})();
