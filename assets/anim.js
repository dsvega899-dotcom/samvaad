/* Samvaad: active menu glow, page transitions, live search, and interactive animations. */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  /* ---------- 1. the glowing menu item follows the page you are on ---------- */
  function markNav() {
    var p = location.pathname, key = "";
    if (/\/(departments|school|law|mbbs|personality|subjects)\//.test(p)) key = "departments";
    else if (/\/notes\//.test(p)) key = "departments";
    else if (/\/quiz\//.test(p)) key = "quiz";
    else if (/\/search\//.test(p)) key = new URLSearchParams(location.search).get("kind") === "question" ? "questions" : "search";
    else if (/\/feedback\//.test(p)) key = "feedback";
    else if (/\/notices\//.test(p)) key = "notices";
    else if (/\/boards\//.test(p)) key = "boards";
    else if (/\/pyq\//.test(p)) key = "pyq";
    else if (/\/my-study\//.test(p)) key = "mystudy";
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      var on = a.getAttribute("data-nav") === key;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  markNav();
  var act = document.querySelector(".topnav a.is-active");
  if (act && act.scrollIntoView && innerWidth < 760) act.scrollIntoView({ inline: "center", block: "nearest" });
  var kindSel = document.getElementById("skind");
  if (kindSel) kindSel.addEventListener("change", function () { setTimeout(markNav, 0); });

  /* ---------- 1b. tap a card: it flips over, then the page opens ---------- */
  var FLIP = ".subj, .my-tile, .dept-card, .cls-card, .card, .lg-list a, .st, .ledger--cards .lg-block a, .qcta-btn, .sx-pop a, .ar-row summary, .pn a, .nt .more";
  if (!calm) document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !a.matches(FLIP) || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var sm = /\/subjects\/([^\/]+)\/$/.exec(u.pathname);
    if (sm) try { sessionStorage.removeItem("pl-intro-" + sm[1]); } catch (er) {}   // the subject intro plays every time
    a.classList.add("is-flip");
    setTimeout(function () { document.body.classList.add("is-leaving"); }, 380);
    setTimeout(function () { location.href = u.href; }, 560);
  }, true);

  window.addEventListener("pageshow", function () { document.querySelectorAll(".is-flip").forEach(function (n) { n.classList.remove("is-flip"); }); });

  /* ---------- 2. page transitions (browsers without built-in ones) ---------- */
  var vt = document.documentElement.classList.contains("vt");
  if (!vt && !calm) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      if (/\.(pdf|png|jpe?g|zip|docx?)$/i.test(u.pathname)) return;
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(function () { location.href = u.href; }, 170);
    });
    window.addEventListener("pageshow", function () { document.body.classList.remove("is-leaving"); });
  }

  /* ---------- 3. a scroll progress bar ---------- */
  var bar = el("div", "scrollbar"); bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var top = el("button", "totop", "↑"); top.type = "button"; top.setAttribute("aria-label", "Back to top");
  top.addEventListener("click", function () { scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });
  document.body.appendChild(top);
  var head = document.querySelector(".masthead");
  function onScroll() {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
    top.classList.toggle("is-on", scrollY > 600);
    if (head) head.classList.toggle("is-scrolled", scrollY > 10);
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- 4. things float in as you scroll ---------- */
  var revealSel = ".st, .qcta, .sh, .card, .sheet, .lg-block, .sec-head, .sub-card, .ar-stat, .ar-row, .nt, .rv, .review, .toc, .dl, .pn a, .getapp, .band .wrap > *";
  function prepReveal(scope) {
    if (calm || !("IntersectionObserver" in window)) return;
    var items = (scope || document).querySelectorAll(revealSel);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in"); io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0 });
    var lastParent = null, i = 0;
    items.forEach(function (n) {
      if (n.classList.contains("rv-prep") || n.closest(".pop")) return;
      if (n.offsetHeight > window.innerHeight * 0.9) return;   /* long blocks (chapters) never hide: always visible at once */
      if (n.parentNode !== lastParent) { lastParent = n.parentNode; i = 0; }
      n.style.setProperty("--d", Math.min(i++, 8) * 60 + "ms");
      n.classList.add("rv-prep");
      io.observe(n);
    });
  }
  prepReveal();
  /* the search page and the arena draw their cards later */
  ["results", "arPast", "arStats", "arToday"].forEach(function (id) {
    var box = document.getElementById(id);
    if (box && "MutationObserver" in window) new MutationObserver(function () { prepReveal(box); }).observe(box, { childList: true });
  });

  /* ---------- 5. numbers count up ---------- */
  if (!calm) document.querySelectorAll(".trust b, .ar-stat b, .st b").forEach(function (b) {
    var m = /^([\d.]+)(.*)$/.exec(b.textContent.trim()); if (!m) return;
    var end = parseFloat(m[1]), dec = (m[1].split(".")[1] || "").length, t0 = null;
    b.textContent = (0).toFixed(dec) + m[2];
    setTimeout(function step(ts) {
      requestAnimationFrame(function (now) {
        t0 = t0 || now; var k = Math.min(1, (now - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
        b.textContent = (end * e).toFixed(dec) + m[2];
        if (k < 1) step();
      });
    }, 250);
  });

  /* ---------- 6. light that follows the pointer, gentle tilt, ripple on tap ---------- */
  if (fine && !calm) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card, .sheet, .lg-block, .ar-stat, .nt, .qz-opt, .sub-card");
      if (!c) return;
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
      if (c.classList.contains("card")) {
        c.style.setProperty("--rx", ((y / r.height) - .5) * -6 + "deg");
        c.style.setProperty("--ry", ((x / r.width) - .5) * 6 + "deg");
      }
    }, { passive: true });
    document.addEventListener("pointerout", function (e) {
      var c = e.target.closest && e.target.closest(".card");
      if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
    });
  }
  if (!calm) document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".btn, button, .topnav a, .card, .qz-opt, .hero-search button, .sx-pop a");
    if (!b || b.closest(".pop-x")) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, w = el("span", "ripple");
    w.style.width = w.style.height = s + "px";
    w.style.left = (e.clientX - r.left - s / 2) + "px"; w.style.top = (e.clientY - r.top - s / 2) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.classList.add("has-ripple"); b.appendChild(w);
    setTimeout(function () { w.remove(); }, 650);
  });

  /* ---------- 7. a search box that feels real ---------- */
  var index = null, loading = null;
  function getIndex() {
    if (index) return Promise.resolve(index);
    if (!loading) loading = fetch(root + "search-index.json").then(function (r) { return r.json(); }).then(function (d) { index = d; return d; }).catch(function () { return []; });
    return loading;
  }
  var HINTS = ["Article 21", "Mauryan administration", "Revolt of 1857", "Indian monsoon", "Bharatiya Nyaya Sanhita", "Odissi", "Weber's bureaucracy", "Neighbourhood First", "Inflation", "Temple architecture"];
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hl(t, q) {
    var s = esc(t); if (q.length < 2) return s;
    var i = t.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? s : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length));
  }
  function recent() { try { return JSON.parse(localStorage.getItem("pl-recent") || "[]"); } catch (e) { return []; } }
  function remember(q) {
    q = q.trim(); if (q.length < 2) return;
    var r = recent().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); }); r.unshift(q);
    try { localStorage.setItem("pl-recent", JSON.stringify(r.slice(0, 5))); } catch (e) {}
  }

  document.querySelectorAll("input[data-sx]").forEach(function (inp) {
    var box = inp.closest("form, .sx-big"), inline = inp.hasAttribute("data-sx-inline");
    box.classList.add("sx");
    /* clear, voice and the "/" key hint */
    var tools = el("span", "sx-tools");
    var clr = el("button", "sx-clear", "✕"); clr.type = "button"; clr.setAttribute("aria-label", "Clear search"); clr.hidden = !inp.value;
    tools.appendChild(clr);
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition, mic = null;
    if (Rec) {
      mic = el("button", "sx-mic"); mic.type = "button"; mic.setAttribute("aria-label", "Search by voice");
      mic.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>';
      tools.appendChild(mic);
    }
    if (fine) { var k = el("kbd", "sx-kbd", "/"); k.title = "Press / to search"; tools.appendChild(k); }
    inp.insertAdjacentElement("afterend", tools);

    /* suggestions list */
    var list = el("div", "sx-list"); list.setAttribute("role", "listbox"); list.id = inp.id + "-list"; list.hidden = true;
    box.appendChild(list);
    inp.setAttribute("role", "combobox"); inp.setAttribute("aria-autocomplete", "list");
    inp.setAttribute("aria-controls", list.id); inp.setAttribute("aria-expanded", "false");
    var items = [], sel = -1;

    function open(on) { list.hidden = !on; inp.setAttribute("aria-expanded", on ? "true" : "false"); box.classList.toggle("is-open", on); }
    function paint() {
      var q = inp.value.trim();
      list.textContent = ""; items = []; sel = -1;
      if (inline && q) { open(false); return; }
      if (!q) {
        var r = recent();
        if (!r.length) { open(false); return; }
        list.appendChild(el("p", "sx-cap", "Recent searches"));
        r.forEach(function (t) { add("🕘", t, "", function () { go(t); }); });
        open(true); return;
      }
      getIndex().then(function (d) {
        if (inp.value.trim() !== q) return;
        var terms = q.toLowerCase().split(/\s+/);
        var hits = d.map(function (e) {
          var title = e.title.toLowerCase(), hay = (e.title + " " + e.topic + " " + e.subjectName + " " + e.tags.join(" ") + " " + e.text).toLowerCase();
          if (!terms.every(function (t) { return hay.indexOf(t) >= 0; })) return null;
          var sc = terms.reduce(function (s, t) { return s + (title.indexOf(t) === 0 ? 5 : title.indexOf(t) >= 0 ? 3 : (e.topic + e.subjectName).toLowerCase().indexOf(t) >= 0 ? 2 : 1); }, 0);
          return { e: e, sc: sc };
        }).filter(Boolean).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 6);
        list.textContent = ""; items = []; sel = -1;
        if (!hits.length) { list.appendChild(el("p", "sx-cap", "No quick matches. Press Enter to search everything.")); open(true); return; }
        hits.forEach(function (h) {
          add(h.e.kind === "question" ? "❓" : "📘", h.e.title, h.e.subjectName + (h.e.kind === "question" ? " · Important questions" : " · Notes"),
            function () { remember(q); location.href = root + (h.e.u ? h.e.u : "notes/" + encodeURIComponent(h.e.id) + "/"); }, q);
        });
        add("🔎", 'See all results for "' + q + '"', "", function () { go(q); });
        open(true);
      });
    }
    function add(icon, title, sub, act, q) {
      var o = el("div", "sx-item"); o.setAttribute("role", "option"); o.id = list.id + "-" + items.length;
      o.style.setProperty("--d", items.length * 35 + "ms");
      o.appendChild(el("span", "sx-i", icon));
      var t = el("span", "sx-t"); t.innerHTML = q ? hl(title, q) : esc(title); o.appendChild(t);
      if (sub) o.appendChild(el("span", "sx-s", sub));
      o.addEventListener("mousedown", function (e) { e.preventDefault(); act(); });
      list.appendChild(o); items.push({ n: o, act: act });
    }
    function move(d) {
      if (!items.length) return;
      if (sel >= 0) items[sel].n.classList.remove("is-sel");
      sel = (sel + d + items.length) % items.length;
      items[sel].n.classList.add("is-sel"); inp.setAttribute("aria-activedescendant", items[sel].n.id);
    }
    function go(q) {
      remember(q);
      if (inline) { inp.value = q; inp.dispatchEvent(new Event("input", { bubbles: true })); open(false); return; }
      location.href = root + "search/?q=" + encodeURIComponent(q);
    }
    inp.addEventListener("input", function () { clr.hidden = !inp.value; paint(); });
    inp.addEventListener("focus", function () { getIndex(); paint(); });
    inp.addEventListener("blur", function () { setTimeout(function () { open(false); }, 120); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Escape") { open(false); }
      else if (e.key === "Enter" && sel >= 0 && !list.hidden) { e.preventDefault(); items[sel].act(); }
      else if (e.key === "Enter") remember(inp.value);
    });
    clr.addEventListener("click", function () { inp.value = ""; clr.hidden = true; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus(); });
    if (mic) mic.addEventListener("click", function () {
      var r = new Rec(); r.lang = "en-IN"; r.interimResults = false;
      box.classList.add("is-listening");
      r.onresult = function (ev) { inp.value = ev.results[0][0].transcript; clr.hidden = false; inp.dispatchEvent(new Event("input", { bubbles: true })); inp.focus(); };
      r.onend = r.onerror = function () { box.classList.remove("is-listening"); };
      try { r.start(); } catch (e) { box.classList.remove("is-listening"); }
    });

    /* typing placeholder */
    if (!calm && !inp.value) {
      var base = inp.placeholder, hi = 0, ci = 0, del = false, timer;
      (function type() {
        if (document.activeElement === inp || inp.value) { inp.placeholder = base; timer = setTimeout(type, 800); return; }
        var w = HINTS[hi];
        ci += del ? -1 : 1;
        inp.placeholder = "Try: " + w.slice(0, ci) + (ci % 2 ? "|" : "");
        var wait = del ? 35 : 85;
        if (!del && ci >= w.length) { del = true; wait = 1400; }
        else if (del && ci <= 0) { del = false; hi = (hi + 1) % HINTS.length; wait = 300; }
        timer = setTimeout(type, wait);
      })();
    }
  });
  /* "/" focuses search anywhere */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || /input|textarea|select/i.test((document.activeElement || {}).tagName || "")) return;
    var s = document.querySelector("input[data-sx]");
    if (s) { e.preventDefault(); s.focus(); }
    else { e.preventDefault(); location.href = root + "search/"; }
  });
})();
