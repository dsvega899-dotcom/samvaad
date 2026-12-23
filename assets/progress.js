/* Samvaad: "My study" — chapters done, saved chapters, last opened, board countdown and tabs.
   Everything is kept in this browser's localStorage only; nothing is sent anywhere. */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "./";
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }
  var done = get("pl-done", {});       // { "subject/chapter": {t, s, d} }
  var saved = get("pl-saved", []);     // [{k, u, t, s}]
  function here() { return location.pathname.replace(/.*?\/(subjects|notes)\//, "$1/"); }
  function toast(msg) {
    var t = el("div", "pl-toast", msg); document.body.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 1600); setTimeout(function () { t.remove(); }, 2100);
  }

  /* ---- chapter page: done + save + last opened ---- */
  var doneBtn = document.querySelector("[data-done]");
  function paintDone() {
    if (!doneBtn) return;
    var on = !!done[doneBtn.getAttribute("data-key")];
    doneBtn.classList.toggle("is-on", on);
    doneBtn.textContent = on ? "✅ Done! Tap to undo" : "✓ Mark this chapter as done";
  }
  if (doneBtn) {
    paintDone();
    doneBtn.addEventListener("click", function () {
      var k = doneBtn.getAttribute("data-key");
      if (done[k]) delete done[k];
      else { done[k] = { t: doneBtn.getAttribute("data-title"), s: doneBtn.getAttribute("data-sub"), d: Date.now() }; toast("Chapter marked as done 🎉"); }
      set("pl-done", done); paintDone();
    });
    set("pl-last", { k: doneBtn.getAttribute("data-key"), u: here(), t: doneBtn.getAttribute("data-title"), s: doneBtn.getAttribute("data-sub"), d: Date.now() });
  }
  document.querySelectorAll("[data-save]").forEach(function (b) {
    var k = b.getAttribute("data-key");
    function paint() { var on = saved.some(function (x) { return x.k === k; }); b.textContent = on ? "★ Saved" : "☆ Save"; b.classList.toggle("is-on", on); }
    paint();
    b.addEventListener("click", function () {
      var i = saved.findIndex(function (x) { return x.k === k; });
      if (i >= 0) saved.splice(i, 1);
      else { saved.unshift({ k: k, u: here(), t: b.getAttribute("data-title"), s: b.getAttribute("data-sub") }); toast("Saved to My study ★"); }
      set("pl-saved", saved.slice(0, 200)); paint();
    });
  });

  /* ---- subject page: ticks + progress bar ---- */
  function countFor(slug) { var n = 0; for (var k in done) if (k.indexOf(slug + "/") === 0) n++; return n; }
  document.querySelectorAll("[data-ck]").forEach(function (a) { if (done[a.getAttribute("data-ck")]) a.classList.add("is-done"); });
  document.querySelectorAll("[data-ch-prog]").forEach(function (p) {
    var n = countFor(p.getAttribute("data-ch-prog")), tot = +p.getAttribute("data-total") || 1;
    if (!n) return;
    p.hidden = false;
    p.querySelector("i").style.width = Math.min(100, n / tot * 100) + "%";
    p.querySelector(".chp-t").textContent = n + " of " + tot + " chapters done";
  });

  /* ---- home "Your subjects" tiles: small progress bar ---- */
  function tiles() {
    document.querySelectorAll(".my-tile[data-slug]").forEach(function (a) {
      var tot = +a.getAttribute("data-total"), n = countFor(a.getAttribute("data-slug"));
      if (!tot || !n || a.querySelector(".my-prog")) return;
      var b = el("span", "my-prog"); var i = el("i"); i.style.width = Math.min(100, n / tot * 100) + "%"; b.appendChild(i); a.appendChild(b);
    });
  }
  tiles();
  window.PrepProgress = { tiles: tiles };

  /* ---- My study page ---- */
  var ms = document.querySelector("[data-mystudy]");
  if (ms) {
    var last = get("pl-last", null);
    if (last && last.u) {
      var box = ms.querySelector("[data-ms-last]"); box.hidden = false;
      var a = el("a", "ms-row"); a.href = root + last.u;
      a.appendChild(el("b", null, last.t || "Last chapter")); a.appendChild(el("span", null, (last.s || "") + " · Continue →"));
      ms.querySelector("[data-ms-last-body]").appendChild(a);
    }
    var sv = ms.querySelector("[data-ms-saved]");
    function drawSaved() {
      if (!saved.length) return;
      sv.textContent = "";
      saved.forEach(function (x, i) {
        var row = el("div", "ms-row");
        var a = el("a"); a.href = root + x.u; a.appendChild(el("b", null, x.t)); a.appendChild(el("span", null, x.s || ""));
        var rm = el("button", "ms-x", "✕"); rm.type = "button"; rm.setAttribute("aria-label", "Remove from saved");
        rm.addEventListener("click", function () { saved.splice(i, 1); set("pl-saved", saved); if (!saved.length) location.reload(); else drawSaved(); });
        row.appendChild(a); row.appendChild(rm); sv.appendChild(row);
      });
    }
    drawSaved();
    var keys = Object.keys(done);
    if (keys.length) {
      fetch(root + "subjects.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (subs) {
        var by = {}; subs.forEach(function (s) { by[s.slug] = s; });
        var per = {};
        keys.forEach(function (k) { var s = k.split("/")[0]; if (by[s]) (per[s] = per[s] || []).push(k); });
        var pg = ms.querySelector("[data-ms-prog]"); pg.textContent = "";
        var tot = el("p", "ms-total", "✅ " + keys.length + " chapter" + (keys.length === 1 ? "" : "s") + " done in " + Object.keys(per).length + " subject" + (Object.keys(per).length === 1 ? "" : "s"));
        pg.appendChild(tot);
        Object.keys(per).forEach(function (s) {
          var sj = by[s], n = per[s].length, t = sj.ch || n;
          var a = el("a", "ms-sub"); a.href = root + "subjects/" + s + "/"; a.style.setProperty("--c", sj.color);
          a.appendChild(el("span", "my-ico", sj.icon));
          var mid = el("span", "ms-mid"); mid.appendChild(el("b", null, sj.name));
          var bar = el("span", "chp-bar"); var i = el("i"); i.style.width = Math.min(100, n / t * 100) + "%"; bar.appendChild(i); mid.appendChild(bar);
          a.appendChild(mid); a.appendChild(el("span", "ms-n", n + " / " + t));
          pg.appendChild(a);
        });
      }).catch(function () {});
    }
  }

  /* ---- Boards: countdown + class tabs ---- */
  var cd = document.querySelector("[data-countdown]");
  if (cd) {
    var days = Math.ceil((new Date(cd.getAttribute("data-countdown")) - Date.now()) / 864e5);
    var b = cd.querySelector("[data-cd-days]");
    if (days > 0) b.textContent = days; else { b.textContent = "🎯"; cd.querySelector("span").textContent = "Board exams are on. All the best!"; }
  }
  document.querySelectorAll("[data-bd-tab]").forEach(function (t) {
    t.addEventListener("click", function () {
      var k = t.getAttribute("data-bd-tab");
      document.querySelectorAll("[data-bd-tab]").forEach(function (o) { o.classList.toggle("is-on", o === t); });
      document.querySelectorAll("[data-bd-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-bd-panel") !== k; });
    });
  });
})();
