/* Samvaad: a 3-second cinematic intro when a subject page opens.
   History travels back in time, Geography spins a globe over mountains and ocean, and so on.
   Plays once per subject per browser session. Tap, Esc or "Skip" ends it at once. */
(function () {
  "use strict";
  var host = document.documentElement;
  var b = document.body;
  var cfg = b.getAttribute("data-intro");
  if (!cfg || !host.classList.contains("intro-on")) return;
  cfg = JSON.parse(cfg);
  var D = 3000;                                         // scene length in ms
  var C = cfg.color || "#36e2ff";
  function rgb(hex, a) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, bl = n & 255;
    r = Math.round(r + (255 - r) * .45); g = Math.round(g + (255 - g) * .45); bl = Math.round(bl + (255 - bl) * .45);
    return "rgba(" + r + "," + g + "," + bl + "," + (a == null ? 1 : a) + ")";
  }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  /* ---------- overlay ---------- */
  var ov = el("div", "intro"); ov.setAttribute("aria-hidden", "true");
  ov.style.setProperty("--c", C); ov.style.setProperty("--g", rgb(C));
  var cv = el("canvas", "intro-cv"); ov.appendChild(cv);
  var mid = el("div", "intro-mid");
  var big = el("div", "intro-big"); var word = el("div", "intro-word");
  mid.appendChild(big); mid.appendChild(word); ov.appendChild(mid);
  var land = el("div", "intro-land");
  land.appendChild(el("div", "intro-orb", cfg.icon)); land.appendChild(el("div", "intro-name", cfg.name));
  ov.appendChild(land);
  var skip = el("button", "intro-skip", "Skip ›"); skip.type = "button"; ov.appendChild(skip);
  b.appendChild(ov);

  var ctx = cv.getContext("2d"), W = 0, H = 0, R = Math.min(2, window.devicePixelRatio || 1);
  function size() { W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; ctx.setTransform(R, 0, 0, R, 0, 0); }
  size(); addEventListener("resize", size);

  var words = cfg.words || [], shownWord = -1;
  function showWord(i) {
    if (i === shownWord || i >= words.length) return;
    shownWord = i; word.textContent = words[i];
    word.classList.remove("wpop"); void word.offsetWidth; word.classList.add("wpop");
  }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rand(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var rnd = rand(cfg.name.length * 7919 + 13);

  /* ---------- scenes: draw(p) where p goes 0 -> 1 ---------- */
  var S = {};

  /* history: warp tunnel back through time, years counting down */
  var stars = []; for (var i = 0; i < 420; i++) stars.push({ x: rnd() * 2 - 1, y: rnd() * 2 - 1, z: rnd() });
  S.timeline = function (p) {
    var speed = Math.sin(Math.min(1, p / .85) * Math.PI) * .045 + .002;
    ctx.fillStyle = "rgba(4,6,14,.35)"; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, k = Math.max(W, H) * .6;
    stars.forEach(function (s) {
      var z0 = s.z; s.z -= speed; if (s.z <= .02) { s.z = 1; s.x = rnd() * 2 - 1; s.y = rnd() * 2 - 1; z0 = 1; }
      var x1 = cx + s.x / z0 * k * .25, y1 = cy + s.y / z0 * k * .25, x2 = cx + s.x / s.z * k * .25, y2 = cy + s.y / s.z * k * .25;
      ctx.strokeStyle = rgb(C, Math.min(1, (1 - s.z) * 1.4)); ctx.lineWidth = (1 - s.z) * 2.6;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
    /* clock rings */
    ctx.save(); ctx.translate(cx, cy);
    for (var r = 0; r < 3; r++) {
      ctx.rotate(-p * (6 - r * 2)); ctx.strokeStyle = rgb(C, .18 + r * .08); ctx.lineWidth = 1.5;
      ctx.setLineDash([4 + r * 6, 10 + r * 4]); ctx.beginPath(); ctx.arc(0, 0, 130 + r * 55, 0, 6.283); ctx.stroke();
    }
    ctx.restore(); ctx.setLineDash([]);
    var y = Math.round(2026 + (cfg.year - 2026) * ease(Math.min(1, p / .8)));
    big.textContent = y < 0 ? (-y) + " BCE" : y + (cfg.year < 0 ? " CE" : "");
    var marks = cfg.marks || [], lab = "";
    for (var mi = 0; mi < marks.length; mi++) if (y <= marks[mi][0]) { var my = marks[mi][0]; lab = (my < 0 ? -my + " BCE" : my + (cfg.year < 0 ? " CE" : "")) + " · " + marks[mi][1]; }
    if (lab !== word.textContent) { word.textContent = lab; word.classList.remove("wpop"); void word.offsetWidth; word.classList.add("wpop"); }
  };

  /* geography / international relations: spinning globe, then mountains and ocean */
  var cities = []; for (i = 0; i < 26; i++) cities.push({ lat: (rnd() - .5) * 2.4, lon: rnd() * 6.283 });
  S.globe = function (p) {
    ctx.fillStyle = "#040812"; ctx.fillRect(0, 0, W, H);
    var gp = ease(Math.min(1, p / .55)), mp = ease(Math.max(0, (p - .35) / .65));
    var rad = Math.min(W, H) * (.28 - mp * .1), cx = W / 2, cy = H * (.48 - mp * .16), rot = p * 7;
    ctx.save(); ctx.globalAlpha = gp;
    var grd = ctx.createRadialGradient(cx - rad * .3, cy - rad * .3, rad * .1, cx, cy, rad * 1.25);
    grd.addColorStop(0, rgb(C, .35)); grd.addColorStop(.8, "rgba(4,8,18,.2)"); grd.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, rad * 1.25, 0, 6.283); ctx.fill();
    ctx.strokeStyle = rgb(C, .9); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.283); ctx.stroke();
    ctx.lineWidth = 1;
    for (var m = 0; m < 12; m++) {                         // meridians
      var a = m / 12 * Math.PI + rot, sx = Math.cos(a);
      ctx.strokeStyle = rgb(C, .25 + .35 * Math.abs(Math.sin(a)));
      ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(sx) * rad, rad, 0, 0, 6.283); ctx.stroke();
    }
    for (var l = -2; l <= 2; l++) {                         // parallels
      var yy = cy + l / 3 * rad, rr = Math.sqrt(Math.max(0, 1 - (l / 3) * (l / 3))) * rad;
      ctx.strokeStyle = rgb(C, .35); ctx.beginPath(); ctx.ellipse(cx, yy, rr, rr * .18, 0, 0, 6.283); ctx.stroke();
    }
    var pts = [];
    cities.forEach(function (c) {
      var lon = c.lon + rot, x = Math.cos(c.lat) * Math.sin(lon), z = Math.cos(c.lat) * Math.cos(lon), yv = Math.sin(c.lat) * .9;
      if (z > 0) { pts.push([cx + x * rad, cy - yv * rad]); ctx.fillStyle = rgb(C, .95); ctx.beginPath(); ctx.arc(cx + x * rad, cy - yv * rad, 2.6, 0, 6.283); ctx.fill(); }
    });
    if (cfg.arcs) {                                         // diplomacy arcs between cities
      ctx.strokeStyle = "rgba(255,200,120,.75)"; ctx.lineWidth = 1.4;
      for (var q = 0; q + 1 < pts.length; q += 2) {
        var A = pts[q], B = pts[q + 1], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - rad * .35;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(mx, my, B[0], B[1]); ctx.stroke();
      }
    }
    ctx.restore();
    /* mountains */
    for (var layer = 0; layer < 3; layer++) {
      var base = H * (1 - .12 * layer) + (1 - mp) * H * .5, peak = H * (.22 + layer * .06);
      ctx.fillStyle = layer === 0 ? "#08101f" : layer === 1 ? "#0b1830" : "#0f2040";
      ctx.strokeStyle = rgb(C, .35 + layer * .15); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W + 40; x += 40) {
        var hgt = (Math.sin(x * .006 + layer * 2) + Math.sin(x * .017 + layer) * .5 + 1.6) / 3.2 * peak;
        ctx.lineTo(x, base - H * .25 - hgt + layer * 30);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    /* ocean */
    if (mp > 0) for (var w = 0; w < 7; w++) {
      ctx.strokeStyle = rgb(C, .12 + w * .06); ctx.lineWidth = 1.4; ctx.beginPath();
      var oy = H - (6 - w) * 16 * mp;
      for (x = 0; x <= W; x += 12) ctx.lineTo(x, oy + Math.sin(x * .02 + p * 18 + w) * 4);
      ctx.stroke();
    }
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* polity, administration, policy: pillars rise and a roof settles on them */
  S.pillars = function (p) {
    ctx.fillStyle = "#050913"; ctx.fillRect(0, 0, W, H);
    var n = 6, span = Math.min(W * .8, 720), x0 = (W - span) / 2, gap = span / n, pw = gap * .42, floor = H * .78, top = H * .34;
    ctx.fillStyle = rgb(C, .25); ctx.fillRect(x0 - 20, floor, span + 40, 10);
    for (var i = 0; i < n; i++) {
      var k = ease(Math.min(1, Math.max(0, (p - i * .06) / .45))), x = x0 + gap * i + (gap - pw) / 2, h = (floor - top) * k;
      var gr = ctx.createLinearGradient(x, 0, x + pw, 0);
      gr.addColorStop(0, rgb(C, .25)); gr.addColorStop(.5, rgb(C, .75)); gr.addColorStop(1, rgb(C, .2));
      ctx.fillStyle = gr; ctx.fillRect(x, floor - h, pw, h);
      ctx.strokeStyle = "rgba(255,255,255,.12)";
      for (var f = 1; f < 4; f++) { ctx.beginPath(); ctx.moveTo(x + pw * f / 4, floor - h); ctx.lineTo(x + pw * f / 4, floor); ctx.stroke(); }
    }
    var rk = ease(Math.max(0, Math.min(1, (p - .5) / .3)));
    if (rk > 0) {
      var ry = top - 40 + (1 - rk) * -120;
      ctx.globalAlpha = rk; ctx.fillStyle = rgb(C, .55); ctx.strokeStyle = rgb(C, 1); ctx.lineWidth = 2;
      ctx.fillRect(x0 - 24, ry + 26, span + 48, 14);
      ctx.beginPath(); ctx.moveTo(x0 - 30, ry + 26); ctx.lineTo(W / 2, ry - 50); ctx.lineTo(x0 + span + 30, ry + 26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* law: the scales swing and settle level */
  S.scales = function (p) {
    ctx.fillStyle = "#050913"; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H * .36, L = Math.min(W * .32, 260), ang = Math.sin(p * 14) * .35 * Math.pow(1 - p, 1.6);
    ctx.strokeStyle = rgb(C, 1); ctx.fillStyle = rgb(C, .8); ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - 20); ctx.lineTo(cx, H * .78); ctx.stroke();
    ctx.fillRect(cx - 70, H * .78, 140, 10);
    ctx.beginPath(); ctx.arc(cx, cy - 30, 10, 0, 6.283); ctx.fill();
    var ax = Math.cos(ang) * L, ay = Math.sin(ang) * L;
    ctx.beginPath(); ctx.moveTo(cx - ax, cy - ay); ctx.lineTo(cx + ax, cy + ay); ctx.stroke();
    [[-1, -1], [1, 1]].forEach(function (s) {
      var px = cx + s[0] * ax, py = cy + s[1] * ay;
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 50, py + 110); ctx.moveTo(px, py); ctx.lineTo(px + 50, py + 110); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(px, py + 112, 62, 12, 0, 0, Math.PI); ctx.stroke();
    });
    ctx.shadowBlur = 0;
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* economy: a growth line draws itself over rising bars */
  var bars = []; for (i = 0; i < 14; i++) bars.push(.25 + i / 14 * .6 + rnd() * .12);
  S.chart = function (p) {
    ctx.fillStyle = "#050913"; ctx.fillRect(0, 0, W, H);
    var x0 = W * .1, x1 = W * .9, y0 = H * .8, y1 = H * .2, n = bars.length, bw = (x1 - x0) / n;
    ctx.strokeStyle = rgb(C, .12); ctx.lineWidth = 1;
    for (var g = 0; g <= 6; g++) { var gy = y0 - (y0 - y1) * g / 6; ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke(); }
    var pts = [];
    bars.forEach(function (v, i) {
      var k = ease(Math.min(1, Math.max(0, (p - i * .03) / .5))), h = (y0 - y1) * v * k;
      ctx.fillStyle = rgb(C, .22 + .3 * k); ctx.fillRect(x0 + i * bw + bw * .2, y0 - h, bw * .6, h);
      pts.push([x0 + i * bw + bw / 2, y0 - (y0 - y1) * v - 14]);
    });
    var lp = ease(Math.min(1, Math.max(0, (p - .2) / .6))) * (n - 1), last = pts[0];
    ctx.strokeStyle = "#ffd27a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j <= Math.floor(lp); j++) { ctx.lineTo(pts[j][0], pts[j][1]); last = pts[j]; }
    if (lp % 1 && pts[Math.ceil(lp)]) { var a = pts[Math.floor(lp)], c = pts[Math.ceil(lp)], f = lp % 1; last = [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]; ctx.lineTo(last[0], last[1]); }
    ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#ffb84d"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(last[0], last[1], 6, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* internal security: radar sweep with blips */
  var blips = []; for (i = 0; i < 12; i++) blips.push({ a: rnd() * 6.283, r: .25 + rnd() * .7 });
  S.radar = function (p) {
    ctx.fillStyle = "rgba(3,7,12,.3)"; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, R0 = Math.min(W, H) * .36, sw = p * 6.283 * 1.6;
    ctx.strokeStyle = rgb(C, .4); ctx.lineWidth = 1;
    for (var r = 1; r <= 4; r++) { ctx.beginPath(); ctx.arc(cx, cy, R0 * r / 4, 0, 6.283); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - R0, cy); ctx.lineTo(cx + R0, cy); ctx.moveTo(cx, cy - R0); ctx.lineTo(cx, cy + R0); ctx.stroke();
    var gr = ctx.createLinearGradient(cx, cy, cx + Math.cos(sw) * R0, cy + Math.sin(sw) * R0);
    ctx.fillStyle = rgb(C, .35); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R0, sw - .5, sw); ctx.closePath(); ctx.fill();
    blips.forEach(function (b2) {
      var d = ((sw - b2.a) % 6.283 + 6.283) % 6.283;
      if (d < 2.2) { ctx.fillStyle = "rgba(255,90,90," + (1 - d / 2.2) + ")"; ctx.beginPath(); ctx.arc(cx + Math.cos(b2.a) * R0 * b2.r, cy + Math.sin(b2.a) * R0 * b2.r, 4, 0, 6.283); ctx.fill(); }
    });
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* dance: rings pulse to a beat while lights twirl */
  S.rhythm = function (p) {
    ctx.fillStyle = "rgba(6,4,14,.28)"; ctx.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2, beat = Math.pow(Math.abs(Math.sin(p * Math.PI * 6)), 6);
    for (var r = 0; r < 5; r++) {
      ctx.strokeStyle = rgb(C, .5 - r * .08); ctx.lineWidth = 2 + beat * 3;
      ctx.beginPath(); ctx.arc(cx, cy, 60 + r * 50 + beat * 20 + p * 40, 0, 6.283); ctx.stroke();
    }
    for (var i = 0; i < 24; i++) {
      var a = i / 24 * 6.283 + p * 9, rr = 120 + Math.sin(p * 12 + i) * 40;
      ctx.fillStyle = i % 2 ? "rgba(255,200,120,.95)" : rgb(C, 1);
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .6, 3 + beat * 2, 0, 6.283); ctx.fill();
    }
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* art: brush strokes of colour paint the screen */
  var strokes = []; for (i = 0; i < 9; i++) strokes.push({ y: .15 + i * .085, w: 18 + rnd() * 26, h: ["#ff8c42", "#e8590c", "#d6336c", "#ffd43b", "#20c997", "#4dabf7", "#be4bdb", "#fab005", "#ff6b6b"][i], ph: rnd() * 6 });
  S.paint = function (p) {
    ctx.fillStyle = "#070611"; ctx.fillRect(0, 0, W, H);
    strokes.forEach(function (s, i) {
      var k = ease(Math.min(1, Math.max(0, (p - i * .05) / .45))); if (!k) return;
      ctx.strokeStyle = s.h; ctx.globalAlpha = .75; ctx.lineWidth = s.w; ctx.lineCap = "round"; ctx.beginPath();
      for (var x = 0; x <= W * k; x += 10) { var y = H * s.y + Math.sin(x * .008 + s.ph) * 30; x === 0 ? ctx.moveTo(-20, y) : ctx.lineTo(x, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
    });
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* society / psychology: a network of people links up, signals travel along it */
  var nodes = []; for (i = 0; i < 40; i++) nodes.push({ x: rnd(), y: rnd(), d: rnd() });
  S.network = function (p) {
    ctx.fillStyle = "#050913"; ctx.fillRect(0, 0, W, H);
    var shown = Math.floor(ease(Math.min(1, p / .7)) * nodes.length);
    for (var i = 0; i < shown; i++) for (var j = i + 1; j < shown; j++) {
      var A = nodes[i], B = nodes[j], dx = (A.x - B.x) * W, dy = (A.y - B.y) * H, dd = Math.sqrt(dx * dx + dy * dy);
      if (dd < 170) {
        ctx.strokeStyle = rgb(C, (1 - dd / 170) * .7); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.x * W, A.y * H); ctx.lineTo(B.x * W, B.y * H); ctx.stroke();
        if (cfg.pulses && (i + j) % 5 === 0) { var f = (p * 3 + A.d) % 1; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(A.x * W + (B.x - A.x) * W * f, A.y * H + (B.y - A.y) * H * f, 2, 0, 6.283); ctx.fill(); }
      }
    }
    for (i = 0; i < shown; i++) { ctx.fillStyle = rgb(C, 1); ctx.beginPath(); ctx.arc(nodes[i].x * W, nodes[i].y * H, 3.5 + Math.sin(p * 10 + i) * 1.2, 0, 6.283); ctx.fill(); }
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  /* current affairs: headline strips slide in like a news wall */
  S.news = function (p) {
    ctx.fillStyle = "#050913"; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 10; i++) {
      var k = ease(Math.min(1, Math.max(0, (p - i * .04) / .4))), y = H * .08 + i * H * .085, dir = i % 2 ? 1 : -1;
      var x = dir > 0 ? -W + W * k * 1.1 : W - W * k * 1.1 + W * .1;
      ctx.fillStyle = i === 4 ? "rgba(255,61,110,.6)" : rgb(C, .12 + (i % 3) * .06);
      ctx.fillRect(x + (dir > 0 ? 0 : -W * .1), y, W * (.5 + (i % 4) * .12), H * .045);
    }
    showWord(Math.min(words.length - 1, Math.floor(p / .85 * words.length)));
  };

  var draw = S[cfg.scene] || S.timeline;
  if (cfg.scene !== "timeline") big.remove();

  /* ---------- run ---------- */
  var t0 = null, done = false, raf;
  function finish() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    try { sessionStorage.setItem("pl-intro-" + cfg.slug, "1"); } catch (e) {}
    ov.classList.add("is-out");
    host.classList.remove("intro-on");
    setTimeout(function () { ov.remove(); }, 650);
  }
  function frame(now) {
    if (t0 === null) t0 = now;
    var p = Math.min(1, (now - t0) / D);
    draw(p);
    if (p > .78) land.classList.add("is-in"), mid.classList.add("is-out");
    if (p >= 1) { setTimeout(finish, 550); return; }
    raf = requestAnimationFrame(frame);
  }
  ov.addEventListener("click", function (e) {
    /* a tap where the Samvaad logo sits goes straight to the home page */
    var mark = document.querySelector(".masthead .mark");
    if (mark) {
      var r = mark.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { location.href = mark.href; return; }
    }
    finish();
  });
  skip.addEventListener("click", function (e) { e.stopPropagation(); finish(); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") finish(); });
  requestAnimationFrame(function () { ov.classList.add("is-on"); raf = requestAnimationFrame(frame); });
  setTimeout(finish, D + 3000);                          // never block the page
})();
