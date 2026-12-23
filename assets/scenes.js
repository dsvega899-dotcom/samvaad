/* Samvaad: a living scene for every subject page.
   History subjects time-travel through their eras; Geography spins a globe over mountains and ocean; and so on. */
(function () {
  "use strict";
  var box = document.querySelector(".scene[data-scene]");
  if (!box) return;
  var kind = box.getAttribute("data-scene");
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var eras = []; try { eras = JSON.parse(box.getAttribute("data-eras") || "[]"); } catch (e) {}
  var icon = box.getAttribute("data-icon") || "";
  var probe = document.createElement("i"); probe.style.cssText = "color:var(--g,#36e2ff);display:none"; box.appendChild(probe);
  var C = getComputedStyle(probe).color || "#36e2ff"; probe.remove();
  if (/color\(|oklab|color-mix/.test(C)) { var cv0 = document.createElement("canvas").getContext("2d"); cv0.fillStyle = C; C = cv0.fillStyle; }
  var NS = "http://www.w3.org/2000/svg";
  function svg(inner, vb) { box.insertAdjacentHTML("beforeend", '<svg class="sc-svg" viewBox="' + (vb || "0 0 400 340") + '" xmlns="' + NS + '">' + inner + "</svg>"); return box.lastElementChild; }
  function yr(y) { y = Math.round(y); return y < 0 ? (-y) + " BCE" : y < 1000 ? y + " CE" : String(y); }
  var visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box);
  function loop(fn) { var t0 = performance.now(); (function f(now) { if (visible || calm) fn((now - t0) / 1000); if (!calm) requestAnimationFrame(f); })(t0); }
  box.classList.add("sc-" + kind);

  /* ================= TIME: a time portal, the era timeline, and a time-travel intro ================= */
  if (kind === "time" && eras.length) {
    var ticks = "";
    for (var i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, r1 = i % 5 ? 132 : 124;
      ticks += '<line x1="' + (200 + Math.cos(a) * r1).toFixed(1) + '" y1="' + (170 + Math.sin(a) * r1).toFixed(1) + '" x2="' + (200 + Math.cos(a) * 140).toFixed(1) + '" y2="' + (170 + Math.sin(a) * 140).toFixed(1) + '"/>';
    }
    var s = svg(
      '<defs><radialGradient id="tp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="' + C + '" stop-opacity=".35"/><stop offset="1" stop-color="' + C + '" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="200" cy="170" r="165" fill="url(#tp)"/>' +
      '<g class="tp-r1" stroke="' + C + '" stroke-opacity=".7" stroke-width="2">' + ticks + '</g>' +
      '<g class="tp-r2"><circle cx="200" cy="170" r="112" fill="none" stroke="' + C + '" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="4 10"/></g>' +
      '<g class="tp-r3"><circle cx="200" cy="170" r="92" fill="none" stroke="' + C + '" stroke-opacity=".8" stroke-width="3" stroke-dasharray="120 460"/></g>' +
      '<circle cx="200" cy="170" r="84" fill="#060913" fill-opacity=".72"/>' +
      '<g class="tp-hand"><path d="M200 46 L192 62 L208 62 Z" fill="#fff"/><circle cx="200" cy="40" r="4" fill="' + C + '"/></g>' +
      '<text class="tp-year" x="200" y="172" text-anchor="middle" fill="#fff">' + eras[0].l + "</text>" +
      '<text class="tp-era" x="200" y="200" text-anchor="middle" fill="' + C + '">' + eras[0].t + "</text>");
    var yearT = s.querySelector(".tp-year"), eraT = s.querySelector(".tp-era"), hand = s.querySelector(".tp-hand");
    var items = document.querySelectorAll(".tl-era"), idx = 0, cur = eras[0].y, timer = null;
    function show(n, fromY) {
      idx = n; var e = eras[n], start = fromY == null ? cur : fromY, t0 = performance.now(), dur = calm ? 1 : 1100;
      items.forEach(function (it, k) { it.classList.toggle("is-now", k === n); it.classList.toggle("is-past", k < n); });
      eraT.textContent = e.t;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
        cur = start + (e.y - start) * ease;
        yearT.textContent = k < 1 ? yr(cur) : e.l;
        hand.style.transform = "rotate(" + (ease * 360 + n * 40) + "deg)";
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    function auto() { clearInterval(timer); if (!calm) timer = setInterval(function () { if (visible) show((idx + 1) % eras.length); }, 3200); }
    items.forEach(function (it, k) { it.tabIndex = 0; it.addEventListener("click", function () { show(k); auto(); }); it.addEventListener("keydown", function (e) { if (e.key === "Enter") { show(k); auto(); } }); });

    /* the full-screen intro (intro.js) plays first; here we just start the timeline */
    show(0); auto();
    return;
  }

  /* ================= GLOBE: a spinning dotted Earth over mountains and the sea ================= */
  if (kind === "globe") {
    var land = [
      [[-17,15],[-5,35],[10,37],[33,31],[43,12],[51,11],[40,-15],[32,-28],[20,-35],[12,-17],[9,4],[-8,5]],
      [[-10,36],[-9,43],[0,50],[10,55],[5,62],[25,71],[60,70],[100,77],[140,72],[178,68],[160,60],[140,52],[130,42],[122,30],[110,20],[106,10],[100,13],[98,8],[92,21],[88,22],[80,15],[77,8],[72,20],[66,25],[57,25],[50,30],[36,36],[28,41],[20,40],[10,44],[3,43]],
      [[35,30],[43,13],[52,16],[59,22],[56,26],[50,30]],
      [[-168,65],[-140,70],[-95,72],[-80,62],[-60,55],[-52,47],[-70,42],[-81,26],[-97,26],[-97,18],[-83,9],[-79,8],[-105,20],[-117,32],[-125,48],[-140,60]],
      [[-80,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-57,-38],[-68,-55],[-75,-45],[-71,-18],[-81,-5]],
      [[114,-22],[130,-12],[142,-11],[153,-27],[147,-38],[135,-34],[115,-34]],
      [[-55,60],[-20,70],[-30,83],[-60,80]],
      [[95,5],[120,-8],[140,-5],[130,2],[105,0]]
    ];
    function inside(x, y, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
    var pts = [];
    for (var la = -56; la <= 80; la += 3.2) for (var lo = -180; lo < 180; lo += 3.2) {
      if (land.some(function (p) { return inside(lo, la, p); })) pts.push([la * Math.PI / 180, lo * Math.PI / 180, lo > 68 && lo < 90 && la > 7 && la < 34]);
    }
    var arcs = [[28.6, 77.2], [38.9, -77], [51.5, -0.1], [35.7, 139.7], [-33.9, 151.2], [-1.3, 36.8], [55.8, 37.6], [-23.5, -46.6]];
    var wrap = document.createElement("div"); wrap.className = "gl-wrap";
    var cv = document.createElement("canvas"); cv.className = "gl"; wrap.appendChild(cv); box.appendChild(wrap);
    if (/geography/.test(location.pathname)) svg('<g class="gl-mtn3"><path d="M0 300 L50 250 L90 275 L140 222 L190 268 L240 230 L300 272 L350 236 L400 262 L400 340 L0 340Z"/></g>' +
        '<g class="gl-mtn2"><path d="M0 318 L40 285 L70 300 L120 262 L150 284 L175 270 L220 300 L270 258 L320 296 L370 270 L400 290 L400 340 L0 340Z"/><path class="snow" d="M120 262 L110 272 L122 270 L130 274Z M270 258 L260 268 L272 266 L280 270Z"/></g>' +
        '<g class="gl-sea"><path d="M0 322 Q25 314 50 322 T100 322 T150 322 T200 322 T250 322 T300 322 T350 322 T400 322 T450 322 T500 322 T550 322 T600 322 T650 322 T700 322 T750 322 T800 322 V340 H0Z"/></g>' +
        '<g class="gl-sea gl-sea2"><path d="M0 330 Q25 323 50 330 T100 330 T150 330 T200 330 T250 330 T300 330 T350 330 T400 330 T450 330 T500 330 T550 330 T600 330 T650 330 T700 330 T750 330 T800 330 V340 H0Z"/></g>');
    var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W, H;
    function size() { var r = wrap.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt), isIR = /international/.test(location.pathname);
    function proj(lat, lon, rot, R, cx, cy) {
      var x = Math.cos(lat) * Math.sin(lon + rot), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(lon + rot);
      var y = y0 * ct - z0 * st, z = y0 * st + z0 * ct;
      return [cx + x * R, cy - y * R, z];
    }
    loop(function (t) {
      var R = Math.min(W, H) * 0.36, cx = W / 2, cy = H * 0.44, rot = -1.36 + t * 0.25;
      ctx.clearRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R * 1.25);
      g.addColorStop(0, "rgba(40,110,180,.55)"); g.addColorStop(.7, "rgba(8,30,70,.9)"); g.addColorStop(1, "rgba(4,10,25,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.shadowColor = C; ctx.shadowBlur = 30; ctx.strokeStyle = C; ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.globalAlpha = .18; ctx.lineWidth = 1;
      for (var m = 0; m < 12; m++) { ctx.beginPath(); var on = false; for (var la = -90; la <= 90; la += 6) { var p = proj(la * Math.PI / 180, m * Math.PI / 6, rot, R, cx, cy); if (p[2] > 0) { on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; } else on = false; } ctx.stroke(); }
      for (var l = -60; l <= 60; l += 30) { ctx.beginPath(); var on2 = false; for (var lo = 0; lo <= 360; lo += 6) { var q = proj(l * Math.PI / 180, lo * Math.PI / 180, rot, R, cx, cy); if (q[2] > 0) { on2 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on2 = true; } else on2 = false; } ctx.stroke(); }
      for (var i = 0; i < pts.length; i++) {
        var d = proj(pts[i][0], pts[i][1], rot, R, cx, cy); if (d[2] <= 0) continue;
        ctx.globalAlpha = .25 + d[2] * .75; ctx.fillStyle = pts[i][2] ? "#ffb347" : C;
        ctx.beginPath(); ctx.arc(d[0], d[1], pts[i][2] ? 1.9 : 1.5, 0, 7); ctx.fill();
      }
      if (isIR) {
        var home = arcs[0];
        for (var k = 1; k < arcs.length; k++) {
          var A = proj(home[0] * Math.PI / 180, home[1] * Math.PI / 180, rot, R, cx, cy), B = proj(arcs[k][0] * Math.PI / 180, arcs[k][1] * Math.PI / 180, rot, R, cx, cy);
          if (A[2] < 0 || B[2] < 0) continue;
          var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(B[0] - A[0], B[1] - A[1]) * .35;
          ctx.globalAlpha = .8; ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 1.4; ctx.setLineDash([4, 5]); ctx.lineDashOffset = -t * 20;
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(mx, my, B[0], B[1]); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(B[0], B[1], 2.6, 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    });
    if (/current-affairs/.test(location.pathname)) {
      var tk = document.createElement("div"); tk.className = "gl-ticker";
      var w = "Polity ✦ Economy ✦ Environment ✦ Science & Tech ✦ International Relations ✦ Schemes ✦ Reports & Indices ✦ Security ✦ Culture ✦ ";
      tk.innerHTML = "<span>" + w + w + "</span>"; box.appendChild(tk);
    }
    return;
  }

  /* ================= TEMPLE: a temple drawn in light at sunrise ================= */
  if (kind === "temple") {
    svg('<circle class="tm-sun" cx="200" cy="150" r="70" fill="' + C + '" fill-opacity=".22"/>' +
      '<g class="tm-draw" fill="none" stroke="' + C + '" stroke-width="2.2" stroke-linejoin="round">' +
      '<path d="M40 300 H360 M60 300 V286 H340 V300 M80 286 V272 H320 V286"/>' +
      '<path d="M110 272 V214 H180 V272 M120 214 L145 190 L170 214"/>' +
      '<path d="M190 272 V200 Q190 120 240 60 Q290 120 290 200 V272 M190 200 H290 M196 172 H284 M204 144 H276 M214 118 H266 M226 92 H254"/>' +
      '<path d="M226 62 Q240 52 254 62 Q240 70 226 62 Z M233 54 Q240 40 247 54 M240 40 V32"/><circle cx="240" cy="29" r="3"/><path d="M220 272 V236 Q240 216 260 236 V272"/>' +
      '<path d="M300 272 V228 H340 V272 M296 228 L320 210 L344 228"/></g>' +
      '<g class="tm-lamps"><circle cx="100" cy="294" r="3"/><circle cx="160" cy="294" r="3"/><circle cx="240" cy="294" r="3"/><circle cx="300" cy="294" r="3"/></g>' +
      '<g class="tm-petals"><text x="60" y="40">❀</text><text x="320" y="70">❀</text><text x="150" y="20">❀</text><text x="360" y="30">❀</text></g>');
    return;
  }

  /* ================= DANCE: a spinning mandala that beats in rhythm ================= */
  if (kind === "dance") {
    function petals(n, r, w, h) { var o = ""; for (var i = 0; i < n; i++) o += '<ellipse cx="200" cy="' + (170 - r) + '" rx="' + w + '" ry="' + h + '" transform="rotate(' + (i * 360 / n) + ' 200 170)"/>'; return o; }
    svg('<g class="dn-r1" fill="none" stroke="' + C + '" stroke-opacity=".75" stroke-width="1.6">' + petals(16, 110, 14, 34) + '</g>' +
      '<g class="dn-r2" fill="' + C + '" fill-opacity=".12" stroke="' + C + '" stroke-opacity=".6">' + petals(12, 70, 12, 26) + '</g>' +
      '<g class="dn-r3" fill="none" stroke="#fff" stroke-opacity=".5">' + petals(8, 38, 8, 16) + '</g>' +
      '<circle class="dn-beat" cx="200" cy="170" r="150" fill="none" stroke="' + C + '" stroke-width="2"/>' +
      '<circle class="dn-beat dn-beat2" cx="200" cy="170" r="150" fill="none" stroke="' + C + '" stroke-width="2"/>' +
      '<g class="dn-bells">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<circle cx="200" cy="30" r="4" transform="rotate(' + i * 60 + ' 200 170)"/>'; }).join("") + '</g>' +
      '<text x="200" y="190" text-anchor="middle" font-size="50">' + icon + "</text>");
    return;
  }

  /* ================= CHAKRA: a wheel of 24 spokes over a colonnade of government ================= */
  if (kind === "chakra") {
    var sp = ""; for (var c = 0; c < 24; c++) sp += '<line x1="200" y1="120" x2="200" y2="52" transform="rotate(' + c * 15 + ' 200 120)"/>';
    var cols = ""; for (var k2 = 0; k2 < 15; k2++) { var x = 50 + k2 * 21.4; cols += '<path style="--k:' + k2 + '" d="M' + x + ' 300 V236"/>'; }
    svg('<g class="ck" fill="none" stroke="' + C + '" stroke-width="2.4"><circle cx="200" cy="120" r="72"/><circle cx="200" cy="120" r="10" fill="' + C + '"/>' + sp + '</g>' +
      '<g class="cl" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"><path d="M34 236 H366 M30 228 H370 M40 300 H360 M30 310 H370"/>' + cols + '</g>');
    return;
  }

  /* ================= SCALES: the scales of justice finding balance ================= */
  if (kind === "scales") {
    svg('<g fill="none" stroke="' + C + '" stroke-width="3" stroke-linecap="round"><path d="M200 70 V290 M150 300 H250 M170 290 H230"/><circle cx="200" cy="62" r="8" fill="' + C + '"/></g>' +
      '<g class="sc-beam"><line x1="80" y1="90" x2="320" y2="90" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="sc-pan sc-l"><path d="M80 90 L50 180 M80 90 L110 180" stroke="' + C + '" stroke-width="1.5"/><path d="M40 180 Q80 214 120 180Z" fill="' + C + '" fill-opacity=".35" stroke="' + C + '" stroke-width="2"/></g>' +
      '<g class="sc-pan sc-r"><path d="M320 90 L290 180 M320 90 L350 180" stroke="' + C + '" stroke-width="1.5"/><path d="M280 180 Q320 214 360 180Z" fill="' + C + '" fill-opacity=".35" stroke="' + C + '" stroke-width="2"/></g></g>' +
      '<text class="sc-w" x="80" y="176" text-anchor="middle" font-size="22">📜</text><text class="sc-w" x="320" y="176" text-anchor="middle" font-size="22">⚖️</text>');
    return;
  }

  /* ================= CHART: bars rise, the growth line draws, coins float up ================= */
  if (kind === "chart") {
    var hs = [60, 90, 80, 130, 120, 170, 160, 210], bars = "", line = "M";
    hs.forEach(function (h, i) { var x = 50 + i * 40; bars += '<rect style="--i:' + i + '" x="' + x + '" y="' + (300 - h) + '" width="26" height="' + h + '" rx="4"/>'; line += (x + 13) + " " + (300 - h - 16) + (i < hs.length - 1 ? " L" : ""); });
    svg('<g stroke="#fff" stroke-opacity=".08">' + [100, 150, 200, 250, 300].map(function (y) { return '<line x1="30" x2="380" y1="' + y + '" y2="' + y + '"/>'; }).join("") + '</g>' +
      '<g class="ch-bars" fill="' + C + '" fill-opacity=".55">' + bars + '</g>' +
      '<path class="ch-line" d="' + line + '" fill="none" stroke="#ffb347" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="ch-coins">' + [70, 160, 250, 330].map(function (x, i) { return '<g style="--i:' + i + '"><circle cx="' + x + '" cy="320" r="13" fill="#ffb347"/><text x="' + x + '" y="325" text-anchor="middle" font-size="14" font-weight="700" fill="#5a3300">₹</text></g>'; }).join("") + "</g>");
    return;
  }

  /* ================= RADAR: a sweep that watches over the map ================= */
  if (kind === "radar") {
    svg('<defs><linearGradient id="rs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + C + '" stop-opacity="0"/><stop offset="1" stop-color="' + C + '" stop-opacity=".6"/></linearGradient></defs>' +
      '<g fill="none" stroke="' + C + '" stroke-opacity=".45"><circle cx="200" cy="170" r="140"/><circle cx="200" cy="170" r="100"/><circle cx="200" cy="170" r="60"/><path d="M60 170 H340 M200 30 V310"/></g>' +
      '<g class="rd-sweep"><path d="M200 170 L340 170 A140 140 0 0 0 299 71 Z" fill="url(#rs)"/></g>' +
      '<g class="rd-blips">' + [[260, 120, 0], [150, 230, 1], [290, 220, 2], [130, 110, 3]].map(function (b) { return '<circle style="--i:' + b[2] + '" cx="' + b[0] + '" cy="' + b[1] + '" r="5" fill="#ffb347"/>'; }).join("") + "</g>" +
      '<text x="200" y="186" text-anchor="middle" font-size="40">' + icon + "</text>");
    return;
  }

  /* ================= NETWORK: people and ideas connecting ================= */
  var cv2 = document.createElement("canvas"); cv2.className = "nw"; box.appendChild(cv2);
  var cx2 = cv2.getContext("2d"), d2 = Math.min(2, window.devicePixelRatio || 1), W2, H2, nodes = [], pulses = [];
  function sz() { var r = box.getBoundingClientRect(); W2 = r.width; H2 = r.height; cv2.width = W2 * d2; cv2.height = H2 * d2; cx2.setTransform(d2, 0, 0, d2, 0, 0); }
  sz(); addEventListener("resize", sz);
  for (var n = 0; n < 34; n++) nodes.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .04, vy: (Math.random() - .5) * .04, r: 2 + Math.random() * 3 });
  var em = document.createElement("span"); em.className = "nw-icon"; em.textContent = icon; box.appendChild(em);
  var last = 0;
  loop(function (t) {
    var dt = Math.min(.05, t - last); last = t;
    cx2.clearRect(0, 0, W2, H2);
    nodes.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < 0 || p.y > 1) p.vy *= -1; });
    var lim = Math.min(W2, H2) * .3;
    for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
      var a = nodes[i], b = nodes[j], dx = (a.x - b.x) * W2, dy = (a.y - b.y) * H2, dd = Math.hypot(dx, dy);
      if (dd < lim) {
        cx2.globalAlpha = (1 - dd / lim) * .5; cx2.strokeStyle = C; cx2.lineWidth = 1;
        cx2.beginPath(); cx2.moveTo(a.x * W2, a.y * H2); cx2.lineTo(b.x * W2, b.y * H2); cx2.stroke();
        if (Math.random() < .002 && pulses.length < 12) pulses.push({ a: a, b: b, k: 0 });
      }
    }
    pulses = pulses.filter(function (p) {
      p.k += dt * .8; if (p.k > 1) return false;
      cx2.globalAlpha = 1; cx2.fillStyle = "#ffb347"; cx2.shadowColor = "#ffb347"; cx2.shadowBlur = 10;
      cx2.beginPath(); cx2.arc((p.a.x + (p.b.x - p.a.x) * p.k) * W2, (p.a.y + (p.b.y - p.a.y) * p.k) * H2, 2.5, 0, 7); cx2.fill(); cx2.shadowBlur = 0;
      return true;
    });
    nodes.forEach(function (p) { cx2.globalAlpha = .9; cx2.fillStyle = C; cx2.beginPath(); cx2.arc(p.x * W2, p.y * H2, p.r, 0, 7); cx2.fill(); });
    cx2.globalAlpha = 1;
  });
})();
