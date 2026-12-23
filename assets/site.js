/* Samvaad: print-to-PDF, copy link, contents highlight, and client-side search. */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";

  /* Save as PDF: the browser's print dialog, with the print stylesheet showing only the note */
  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  /* Copy link */
  document.querySelectorAll("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = location.href.split("#")[0], label = b.textContent;
      var done = function (t) { b.textContent = t; setTimeout(function () { b.textContent = label; }, 1800); };
      if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { done("Link copied"); }, function () { done("Copy failed"); });
      else done("Copy failed");
    });
  });

  /* Contents: mark the section being read */
  var tocLinks = document.querySelectorAll(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting && byId[it.target.id]) {
          tocLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
          byId[it.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "0px 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) obs.observe(h); });
  }

  /* Search page */
  var form = document.getElementById("filters");
  if (!form) return;
  var q = document.getElementById("sq"), kind = document.getElementById("skind"),
      subject = document.getElementById("ssubject"), exam = document.getElementById("sexam"),
      results = document.getElementById("results"), count = document.getElementById("count");
  var params = new URLSearchParams(location.search);
  q.value = params.get("q") || ""; kind.value = params.get("kind") || "";
  subject.value = params.get("subject") || ""; exam.value = params.get("exam") || "";
  var data = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function highlight(text, terms) {
    var safe = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp("(" + esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      safe = safe.replace(re, "<mark>$1</mark>");
    });
    return safe;
  }
  function snippet(text, terms) {
    var lower = text.toLowerCase(), at = -1;
    terms.some(function (t) { at = lower.indexOf(t); return at >= 0; });
    if (at < 0) return text.slice(0, 150) + (text.length > 150 ? "…" : "");
    var start = Math.max(0, at - 60);
    return (start ? "…" : "") + text.slice(start, start + 170) + "…";
  }
  function fmt(iso) {
    var d = new Date(iso + "T00:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  function run() {
    if (!data) return;
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    var hits = data.filter(function (e) {
      if (kind.value && e.kind !== kind.value) return false;
      if (subject.value && e.subject !== subject.value) return false;
      if (exam.value && e.exam !== exam.value && e.exam !== "both") return false;
      if (!terms.length) return true;
      var hay = [e.title, e.topic, e.subjectName, e.tags.join(" "), e.text].join(" ").toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    if (terms.length) {
      hits.sort(function (a, b) {
        var sa = terms.filter(function (t) { return a.title.toLowerCase().indexOf(t) >= 0; }).length;
        var sb = terms.filter(function (t) { return b.title.toLowerCase().indexOf(t) >= 0; }).length;
        return sb - sa;
      });
    }
    count.textContent = hits.length + (hits.length === 1 ? " result" : " results");
    results.innerHTML = hits.length ? hits.map(function (e) {
      return '<a class="card card--' + (e.kind === "question" ? "question" : "note") + '" href="' + root + (e.u ? e.u : "notes/" + encodeURIComponent(e.id) + "/") + '">' +
        '<span class="card-kind">' + (e.kind === "question" ? "Important questions" : "Notes") + "</span>" +
        '<span class="card-title">' + highlight(e.title, terms) + "</span>" +
        '<span class="card-meta">' + highlight(snippet(e.text, terms), terms) + "</span>" +
        '<span class="card-foot"><span>' + esc(e.subjectName) + "</span><span>" + esc(fmt(e.updated)) + "</span>" +
        (e.files ? '<span class="card-file">PDF</span>' : "") + "</span></a>";
    }).join("") : '<p class="empty">Nothing matches yet. Try fewer words, or browse by <a href="' + root + 'subjects/">subject</a>.</p>';
    var p = new URLSearchParams();
    if (q.value) p.set("q", q.value);
    if (kind.value) p.set("kind", kind.value);
    if (subject.value) p.set("subject", subject.value);
    if (exam.value) p.set("exam", exam.value);
    var s = p.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
  }
  form.addEventListener("submit", function (ev) { ev.preventDefault(); run(); });
  [q, kind, subject, exam].forEach(function (el) { el.addEventListener("input", run); el.addEventListener("change", run); });
  count.textContent = "Loading…";
  fetch(root + "search-index.json").then(function (r) { return r.json(); }).then(function (d) { data = d; run(); })
    .catch(function () { count.textContent = "Search could not load. Refresh the page to try again."; });
})();

/* ===== Install as an app (home screen) ===== */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register(root + "sw.js", { updateViaCache: "none" }).then(function (r) { r.update(); }).catch(function () {}); });
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return;
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;
  function show() {
    document.querySelectorAll("[data-install]").forEach(function (b) { b.hidden = false; });
    document.querySelectorAll("[data-getapp]").forEach(function (b) { b.hidden = false; });
  }
  function hide() {
    document.querySelectorAll("[data-install],[data-getapp]").forEach(function (b) { b.hidden = true; });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; show(); });
  window.addEventListener("appinstalled", hide);
  if (isIOS) show();

  function iosSheet() {
    var old = document.getElementById("ios-install"); if (old) { old.remove(); return; }
    var d = document.createElement("div");
    d.id = "ios-install"; d.className = "ios-sheet"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Install on iPhone");
    d.innerHTML = '<div class="ios-card"><p class="ios-title">Add Samvaad to your Home Screen</p>' +
      '<ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button <span class="ios-ico" aria-hidden="true">⬆︎</span> at the bottom.</li>' +
      '<li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>' +
      '<button type="button" class="btn">Got it</button></div>';
    d.addEventListener("click", function (ev) { if (ev.target === d || ev.target.tagName === "BUTTON") d.remove(); });
    document.body.appendChild(d);
  }
  document.querySelectorAll("[data-install]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (c) { if (c.outcome === "accepted") hide(); deferred = null; });
      } else if (isIOS) {
        iosSheet();
      }
    });
  });
})();
