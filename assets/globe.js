/* Samvaad home: a shooting star writes आ, brass astrolabe rings spin and lock, and the living globe appears
   (ancient sepia world on one side, today's night lights on the other). Draws everything itself; loads nothing. */
(function () {
  "use strict";
  var cv = document.querySelector(".gl-sky"); if (!cv) return;
  var cx2 = cv.getContext("2d"), hero = cv.closest(".hero"), skip = document.querySelector(".gl-skip"), heroIn = hero.querySelector(".hero-in");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var END = 3.4, W = 0, H = 0, DPR = 1, CX = 0, CY = 0, R = 100;
  var D = Math.PI / 180;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function seg(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }

  /* ---- simplified continents (lon, lat), hand-drawn old-map style ---- */
  var LAND = [
    [[-17,21],[-10,30],[-5,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,11],[40,-3],[40,-15],[35,-25],[20,-35],[17,-29],[12,-17],[13,-5],[9,4],[-8,5],[-17,14]],
    [[-9,37],[-9,43],[-2,48],[-5,48],[2,51],[8,54],[10,57],[5,60],[10,63],[20,70],[30,70],[40,66],[45,55],[40,47],[30,45],[28,41],[22,37],[15,38],[18,40],[12,44],[8,44],[3,43],[0,39],[-5,36]],
    [[30,46],[36,36],[34,31],[39,22],[43,13],[52,16],[59,22],[57,25],[62,25],[67,24],[73,20],[77,8],[80,14],[80,16],[87,21],[92,22],[95,16],[98,8],[101,3],[104,1],[103,10],[109,12],[108,21],[117,24],[122,31],[121,40],[127,38],[129,35],[130,43],[140,47],[143,53],[135,55],[140,60],[160,61],[163,70],[180,68],[180,72],[140,73],[110,77],[90,76],[70,73],[60,69],[45,68],[40,66],[45,55],[40,47]],
    [[-168,66],[-162,60],[-152,58],[-135,58],[-125,48],[-124,40],[-117,32],[-110,23],[-105,20],[-95,16],[-87,13],[-83,9],[-77,8],[-82,15],[-88,21],[-90,21],[-97,26],[-90,30],[-83,29],[-80,25],[-81,31],[-76,35],[-70,42],[-66,45],[-60,47],[-56,52],[-62,58],[-75,62],[-80,55],[-90,57],[-95,62],[-90,68],[-110,68],[-125,70],[-140,70],[-156,71],[-166,68]],
    [[-45,60],[-40,65],[-22,70],[-20,80],[-40,83],[-60,82],[-70,77],[-55,70],[-50,64]],
    [[-77,8],[-72,12],[-62,11],[-52,5],[-50,0],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-65,-42],[-68,-50],[-70,-55],[-74,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-77,4]],
    [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-34],[130,-31],[115,-34],[113,-26]],
    [[130,31],[135,34],[140,36],[142,40],[141,43],[145,44],[141,45],[139,38],[133,35]],
    [[-5,50],[1,51],[0,53],[-2,56],[-3,58],[-6,57],[-5,54],[-3,53]],
    [[95,5],[100,1],[106,-6],[102,-4],[98,2]],
    [[109,1],[117,7],[119,0],[116,-4],[110,-3]],
    [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
    [[80,9],[82,7],[81,6],[79.8,7]]
  ];
  var CITIES = [
    { n: "Pataliputra", d: "School", lon: 85.1, lat: 25.6 },
    { n: "Varanasi", d: "Personality", lon: 83.0, lat: 25.3 },
    { n: "Delhi", d: "UPSC", lon: 77.2, lat: 28.6 },
    { n: "Samarkand", d: "Global", lon: 67.0, lat: 39.6 },
    { n: "Alexandria", d: "MBBS", lon: 29.9, lat: 31.2 },
    { n: "Rome", d: "Law", lon: 12.5, lat: 41.9 }
  ];
  function inPoly(p, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  /* seeded random so every device sees the same sky */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var LIGHTS = [];
  while (LIGHTS.length < 420) {
    var p = [rnd() * 360 - 180, rnd() * 140 - 60];
    for (var k = 0; k < LAND.length; k++) if (inPoly(p, LAND[k])) { LIGHTS.push([p[0], p[1], .3 + rnd() * .7]); break; }
  }
  var STARS = []; for (var s = 0; s < 260; s++) STARS.push([rnd(), rnd(), rnd() * 1.4 + .3, rnd() * 6.28, rnd()]);
  var DUST = []; for (s = 0; s < 70; s++) DUST.push([rnd(), rnd(), rnd() * 6.28, rnd()]);

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    cx2.setTransform(DPR, 0, 0, DPR, 0, 0);
    var room = Math.max(160, heroIn.getBoundingClientRect().top - hero.getBoundingClientRect().top + (parseFloat(getComputedStyle(heroIn).paddingTop) || 0));
    CX = W / 2; CY = room * .53;
    R = Math.max(50, Math.min(W * .3, room / 3.05, 170));
  }

  /* ---------- projections ---------- */
  var LAT0 = 18 * D;
  function ortho(lon, lat, lon0) {
    var l = (lon - lon0) * D, f = lat * D;
    var x = Math.cos(f) * Math.sin(l);
    var y = Math.cos(LAT0) * Math.sin(f) - Math.sin(LAT0) * Math.cos(f) * Math.cos(l);
    var z = Math.sin(LAT0) * Math.sin(f) + Math.cos(LAT0) * Math.cos(f) * Math.cos(l);
    if (z < 0) { var m = Math.hypot(x, y) || 1; x /= m; y /= m; }
    return [CX + x * R, CY - y * R, z];
  }
  function flat(lon, lat, lonC, MW) {
    var r = lon - lonC; while (r > 180) r -= 360; while (r < -180) r += 360;
    return [CX + r / 180 * MW / 2, CY - lat / 90 * MW / 4, 1, r];
  }

  /* ---------- painters ---------- */
  function space(t) {
    var g = cx2.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#060818"); g.addColorStop(.55, "#0b1230"); g.addColorStop(1, "#140d22");
    cx2.fillStyle = g; cx2.fillRect(0, 0, W, H);
    var neb = [[.22, .25, "rgba(124,58,237,.30)"], [.8, .62, "rgba(14,165,233,.22)"], [.6, .15, "rgba(234,170,60,.14)"]];
    neb.forEach(function (n, i) {
      var x = n[0] * W + Math.sin(t * .2 + i) * 30, y = n[1] * H + Math.cos(t * .17 + i) * 24, rr = Math.max(W, H) * .5;
      var gg = cx2.createRadialGradient(x, y, 0, x, y, rr); gg.addColorStop(0, n[2]); gg.addColorStop(1, "rgba(0,0,0,0)");
      cx2.fillStyle = gg; cx2.fillRect(0, 0, W, H);
    });
    STARS.forEach(function (s) {
      var a = .35 + .65 * Math.abs(Math.sin(t * (.6 + s[4]) + s[3]));
      cx2.fillStyle = "rgba(255,246,225," + a.toFixed(2) + ")";
      cx2.beginPath(); cx2.arc(s[0] * W + tiltX * s[2] * 6, s[1] * H + tiltY * s[2] * 6, s[2] * .9, 0, 6.29); cx2.fill();
    });
  }
  function glyph(alpha, reveal, size) {
    if (alpha <= 0) return;
    cx2.save(); cx2.globalAlpha = alpha;
    cx2.beginPath(); cx2.rect(CX - size, CY - size, size * 2 * reveal, size * 2); cx2.clip();
    cx2.font = "700 " + Math.round(size) + "px 'Noto Sans Devanagari','Nirmala UI','Kohinoor Devanagari',FreeSans,sans-serif";
    cx2.textAlign = "center"; cx2.textBaseline = "middle";
    cx2.shadowColor = "rgba(255,190,80,.9)"; cx2.shadowBlur = size * .35;
    var g = cx2.createLinearGradient(0, CY - size / 2, 0, CY + size / 2); g.addColorStop(0, "#fff3c4"); g.addColorStop(1, "#f0a830");
    cx2.fillStyle = g; cx2.fillText("सं", CX, CY + size * .05);
    cx2.restore();
  }
  function shootingStar(t) {
    var k = seg(t, 0, .9); if (k <= 0 || k >= 1) return;
    var e = ease(k), sx = -W * .1, sy = H * .05, ex = CX, ey = CY;
    var x = sx + (ex - sx) * e, y = sy + (ey - sy) * e;
    var g = cx2.createLinearGradient(x - (ex - sx) * .25, y - (ey - sy) * .25, x, y);
    g.addColorStop(0, "rgba(255,220,140,0)"); g.addColorStop(1, "rgba(255,240,200,.95)");
    cx2.strokeStyle = g; cx2.lineWidth = 3; cx2.lineCap = "round";
    cx2.beginPath(); cx2.moveTo(x - (ex - sx) * .25, y - (ey - sy) * .25); cx2.lineTo(x, y); cx2.stroke();
    cx2.fillStyle = "#fff"; cx2.shadowColor = "#ffd27a"; cx2.shadowBlur = 20; cx2.beginPath(); cx2.arc(x, y, 3.5, 0, 6.29); cx2.fill(); cx2.shadowBlur = 0;
  }
  function astrolabe(prog, spin, alpha, scale) {
    if (alpha <= 0) return;
    cx2.save(); cx2.globalAlpha = alpha; cx2.translate(CX, CY);
    var rings = [1.08, 1.22, 1.36];
    rings.forEach(function (rr, i) {
      var r = R * rr * (scale || 1), a0 = spin * (i % 2 ? -1 : 1) * (1 + i * .4);
      cx2.save(); cx2.rotate(a0);
      cx2.strokeStyle = i === 1 ? "rgba(240,190,95,.95)" : "rgba(200,150,70,.8)"; cx2.lineWidth = i === 1 ? 2.4 : 1.4;
      cx2.shadowColor = "rgba(255,190,90,.6)"; cx2.shadowBlur = 10;
      cx2.beginPath(); cx2.arc(0, 0, r, 0, 6.2832 * prog); cx2.stroke(); cx2.shadowBlur = 0;
      var ticks = i === 1 ? 72 : 36;
      for (var j = 0; j < ticks * prog; j++) {
        var a = j / ticks * 6.2832, l = j % 6 === 0 ? 9 : 4;
        cx2.beginPath(); cx2.moveTo(Math.cos(a) * r, Math.sin(a) * r); cx2.lineTo(Math.cos(a) * (r - l), Math.sin(a) * (r - l)); cx2.stroke();
      }
      if (i === 2) for (j = 0; j < 12 * prog; j++) { var b = j / 12 * 6.2832 + .26; cx2.fillStyle = "rgba(255,214,140,.9)"; cx2.beginPath(); cx2.arc(Math.cos(b) * (r + 9), Math.sin(b) * (r + 9), 2.2, 0, 6.29); cx2.fill(); }
      cx2.restore();
    });
    /* the rete: a star pointer */
    cx2.rotate(spin * .6); cx2.strokeStyle = "rgba(255,214,140,.55)"; cx2.lineWidth = 1.2;
    cx2.beginPath(); for (var q = 0; q < 8; q++) { var aa = q / 8 * 6.2832; cx2.moveTo(0, 0); cx2.lineTo(Math.cos(aa) * R * 1.02 * prog, Math.sin(aa) * R * 1.02 * prog); } cx2.stroke();
    cx2.restore();
  }
  function drawLand(proj, style) {
    LAND.forEach(function (poly) {
      var pts = poly.map(function (p) { return proj(p[0], p[1]); });
      cx2.beginPath(); pts.forEach(function (q, i) { i ? cx2.lineTo(q[0], q[1]) : cx2.moveTo(q[0], q[1]); }); cx2.closePath();
      cx2.fillStyle = style.fill; cx2.fill(); cx2.strokeStyle = style.line; cx2.lineWidth = style.w; cx2.stroke();
    });
  }
  function routePath(proj, upto) {
    var pts = CITIES.map(function (c) { return proj(c.lon, c.lat); });
    var segs = pts.length - 1, done = upto * segs;
    cx2.save(); cx2.strokeStyle = "rgba(255,205,100,.95)"; cx2.lineWidth = 2.4; cx2.setLineDash([7, 5]);
    cx2.shadowColor = "rgba(255,190,80,.9)"; cx2.shadowBlur = 10;
    cx2.beginPath(); cx2.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i <= segs; i++) {
      var f = Math.min(1, Math.max(0, done - (i - 1))); if (f <= 0) break;
      var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - Math.abs(a[0] - b[0]) * .18;
      /* draw the arc up to f */
      var N = 16; for (var s = 1; s <= Math.round(N * f); s++) { var u = s / N, x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * my + u * u * b[1]; cx2.lineTo(x, y); }
    }
    cx2.stroke(); cx2.restore();
    return pts;
  }
  function pins(pts, t, alpha, labels) {
    pts.forEach(function (p, i) {
      if (p[2] !== undefined && p[2] < .05) return;
      var pulse = (t * .8 + i * .17) % 1;
      cx2.globalAlpha = alpha * (1 - pulse); cx2.strokeStyle = "#ffd27a"; cx2.lineWidth = 1.5;
      cx2.beginPath(); cx2.arc(p[0], p[1], 3 + pulse * 14, 0, 6.29); cx2.stroke();
      cx2.globalAlpha = alpha; cx2.fillStyle = "#fff1c9"; cx2.shadowColor = "#ffb84a"; cx2.shadowBlur = 12;
      cx2.beginPath(); cx2.arc(p[0], p[1], 3.4, 0, 6.29); cx2.fill(); cx2.shadowBlur = 0;
      if (labels && CITIES[i].n !== "Varanasi" && (labels === 2 || /Rome|Alexandria|Delhi/.test(CITIES[i].n))) {
        cx2.font = "600 " + Math.max(10, Math.round(R * .085)) + "px Georgia,'Times New Roman',serif"; cx2.fillStyle = "rgba(255,236,190,.95)";
        var nm = CITIES[i].n, right = nm === "Samarkand" || nm === "Rome", mid = nm === "Delhi"; cx2.textAlign = mid ? "center" : right ? "right" : "left"; cx2.fillText(nm, p[0] + (mid ? 0 : right ? -8 : 8), p[1] + (nm === "Alexandria" ? 17 : nm === "Delhi" || nm === "Samarkand" ? -11 : -7));
      }
      cx2.globalAlpha = 1;
    });
  }
  function compass(x, y, s, a, alpha) {
    cx2.save(); cx2.globalAlpha = alpha; cx2.translate(x, y); cx2.rotate(a);
    cx2.fillStyle = "rgba(110,70,30,.85)"; cx2.strokeStyle = "rgba(110,70,30,.85)"; cx2.lineWidth = 1;
    cx2.beginPath(); cx2.arc(0, 0, s, 0, 6.29); cx2.stroke();
    for (var i = 0; i < 4; i++) { cx2.rotate(Math.PI / 2); cx2.beginPath(); cx2.moveTo(0, -s * 1.15); cx2.lineTo(s * .18, 0); cx2.lineTo(-s * .18, 0); cx2.closePath(); cx2.fill(); }
    cx2.restore();
  }
  /* the map that curls into the globe: k=0 flat parchment, k=1 globe */
  function world(t, k, lon0, mapAlpha, routeUpto) {
    var MW = Math.min(W * .92, R * 4.2), MH = MW / 2;
    function P(lon, lat) {
      var f = flat(lon, lat, lon0, MW), o = ortho(lon, lat, lon0);
      return [f[0] + (o[0] - f[0]) * k, f[1] + (o[1] - f[1]) * k, k < .5 ? 1 : o[2]];
    }
    cx2.save(); cx2.globalAlpha = mapAlpha;
    /* ocean: parchment rectangle morphs into the disc */
    var rw = MW / 2 + (R - MW / 2) * k, rh = MH / 2 + (R - MH / 2) * k, rad = Math.min(rw, rh) * k;
    cx2.beginPath(); if (cx2.roundRect) cx2.roundRect(CX - rw, CY - rh, rw * 2, rh * 2, rad); else cx2.rect(CX - rw, CY - rh, rw * 2, rh * 2);
    var halo = cx2.createRadialGradient(CX, CY, R * .9 * k, CX, CY, R * 1.25);
    cx2.save(); cx2.clip();
    /* left: the ancient world (sepia); right: today's world at night */
    var split = CX + (k > .6 ? R * .08 * Math.sin(t * .3) : MW);
    var pg = cx2.createLinearGradient(CX - rw, CY - rh, CX + rw, CY + rh); pg.addColorStop(0, "#ecd7a6"); pg.addColorStop(1, "#c9a56a");
    cx2.fillStyle = pg; cx2.fillRect(CX - rw, CY - rh, rw * 2, rh * 2);
    if (k > .6) { var ng = cx2.createLinearGradient(split - 30, 0, CX + rw, 0); ng.addColorStop(0, "rgba(10,22,52,0)"); ng.addColorStop(.12, "rgba(10,22,52,1)"); ng.addColorStop(1, "#050c22");
      cx2.globalAlpha = mapAlpha * seg(k, .6, 1); cx2.fillStyle = ng; cx2.fillRect(split - 30, CY - rh, CX + rw - split + 30, rh * 2); cx2.globalAlpha = mapAlpha; }
    /* graticule */
    cx2.strokeStyle = "rgba(110,70,30,.18)"; cx2.lineWidth = 1;
    for (var lo = -180; lo < 180; lo += 30) { cx2.beginPath(); for (var la = -80; la <= 80; la += 10) { var q = P(lo, la); la === -80 ? cx2.moveTo(q[0], q[1]) : cx2.lineTo(q[0], q[1]); } cx2.stroke(); }
    for (la = -60; la <= 60; la += 30) { cx2.beginPath(); for (lo = -180; lo <= 180; lo += 10) { q = P(lo, la); lo === -180 ? cx2.moveTo(q[0], q[1]) : cx2.lineTo(q[0], q[1]); } cx2.stroke(); }
    /* land: sepia everywhere, then the night side repainted over it */
    var cut = function (lon, lat) { var f = flat(lon, lat, lon0, MW); return Math.abs(f[3]) > 170 && k < .5; };
    LAND.forEach(function (poly) {
      var pts = [], bad = false; poly.forEach(function (p) { if (cut(p[0], p[1])) bad = true; pts.push(P(p[0], p[1])); });
      if (bad && k < .5) { /* polygon crosses the map edge: split by drawing unwrapped */ }
      var jump = false; for (var i = 1; i < pts.length; i++) if (Math.abs(pts[i][0] - pts[i - 1][0]) > MW * .45 * (1 - k)) jump = true;
      if (jump && k < .5) {   /* crosses the map's edge: draw it on both sides, the frame clips it */
        [MW, -MW].forEach(function (sh) {
          cx2.beginPath(); pts.forEach(function (q2, i2) { var x = q2[0] + ((sh > 0) === (q2[0] < CX) ? sh * (1 - k) : 0); i2 ? cx2.lineTo(x, q2[1]) : cx2.moveTo(x, q2[1]); }); cx2.closePath();
          cx2.fillStyle = "rgba(139,98,52,.78)"; cx2.fill(); cx2.strokeStyle = "rgba(80,50,20,.8)"; cx2.lineWidth = 1.2; cx2.stroke();
        });
        return;
      }
      cx2.beginPath(); pts.forEach(function (q2, i2) { i2 ? cx2.lineTo(q2[0], q2[1]) : cx2.moveTo(q2[0], q2[1]); }); cx2.closePath();
      cx2.fillStyle = "rgba(139,98,52,.78)"; cx2.fill(); cx2.strokeStyle = "rgba(80,50,20,.8)"; cx2.lineWidth = 1.2; cx2.stroke();
    });
    if (k > .6) {
      cx2.save(); cx2.beginPath(); cx2.rect(split, CY - rh, CX + rw - split, rh * 2); cx2.clip();
      cx2.globalAlpha = mapAlpha * seg(k, .6, 1);
      LAND.forEach(function (poly) { cx2.beginPath(); poly.forEach(function (p, i3) { var q3 = P(p[0], p[1]); i3 ? cx2.lineTo(q3[0], q3[1]) : cx2.moveTo(q3[0], q3[1]); }); cx2.closePath(); cx2.fillStyle = "#13264f"; cx2.fill(); cx2.strokeStyle = "rgba(120,170,255,.35)"; cx2.lineWidth = 1; cx2.stroke(); });
      LIGHTS.forEach(function (l) { var q4 = ortho(l[0], l[1], lon0); if (q4[2] < .05 || q4[0] < split) return; cx2.fillStyle = "rgba(255,206,120," + (l[2] * .9) + ")"; cx2.fillRect(q4[0], q4[1], 1.6, 1.6); });
      cx2.restore();
      /* the terminator: a soft golden seam between past and present */
      var tg = cx2.createLinearGradient(split - 14, 0, split + 14, 0); tg.addColorStop(0, "rgba(255,200,90,0)"); tg.addColorStop(.5, "rgba(255,214,130,.55)"); tg.addColorStop(1, "rgba(255,200,90,0)");
      cx2.fillStyle = tg; cx2.fillRect(split - 14, CY - rh, 28, rh * 2);
    }
    /* globe shading */
    if (k > .5) { var sh = cx2.createRadialGradient(CX - R * .35, CY - R * .4, R * .1, CX, CY, R * 1.05); sh.addColorStop(0, "rgba(255,255,255,.18)"); sh.addColorStop(.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.45)"); cx2.globalAlpha = mapAlpha * seg(k, .5, 1); cx2.fillStyle = sh; cx2.fillRect(CX - R, CY - R, R * 2, R * 2); cx2.globalAlpha = mapAlpha; }
    if (k < .5) compass(CX + rw - MW * .08, CY + rh - MW * .08, MW * .045, t * .3, mapAlpha * (1 - k * 2));
    cx2.restore();
    /* map frame / atmosphere */
    cx2.beginPath(); if (cx2.roundRect) cx2.roundRect(CX - rw, CY - rh, rw * 2, rh * 2, rad); else cx2.rect(CX - rw, CY - rh, rw * 2, rh * 2);
    cx2.strokeStyle = k > .5 ? "rgba(140,190,255,.55)" : "rgba(120,80,35,.9)"; cx2.lineWidth = k > .5 ? 2 : 4; cx2.shadowColor = k > .5 ? "rgba(90,160,255,.8)" : "transparent"; cx2.shadowBlur = 30 * k; cx2.stroke(); cx2.shadowBlur = 0;
    if (routeUpto > 0) { var pts2 = routePath(P, routeUpto); pins(pts2, t, seg(routeUpto, .1, .5), k > .95 ? 2 : k < .3 ? 1 : 0); }
    cx2.restore();
  }

  /* ---------- the film ---------- */
  var tiltX = 0, tiltY = 0, start = 0, last = 0, filming = false;
  function render(t) {
    cx2.clearRect(0, 0, W, H);
    space(t);
    if (reduce && t < END) t = END;            // gentle version: straight to the calm globe
    if (t < END) {
      shootingStar(t);
      var grow = ease(seg(t, 2.35, 3.2));
      glyph(seg(t, .55, 1.25) * (1 - seg(t, 2.35, 2.8)), seg(t, .55, 1.25), R * .9 * (1 - .4 * grow));
      astrolabe(ease(seg(t, 1.1, 2.0)), (1 - ease(seg(t, 1.2, 2.5))) * 9 + t * .02, seg(t, 1.1, 1.4) * (1 - .45 * grow));
      if (grow > 0) { var R0 = R; R = R0 * (.2 + .8 * grow); world(t, 1, 62 + t * 3, grow, seg(t, 2.8, 3.4)); R = R0; }
      hero.classList.toggle("gl-titled", t > 2.7);
    } else {
      astrolabe(1, (t - END) * .08, .55, 1);
      world(t, 1, 62 + END * 3 + (t - END) * 9, 1, 1);
      hero.classList.add("gl-titled");
    }
    /* drifting gold dust everywhere */
    DUST.forEach(function (d) { var y = ((d[1] * H - t * 12 * (d[3] + .3)) % H + H) % H, x = d[0] * W + Math.sin(t + d[2]) * 10; cx2.fillStyle = "rgba(255,210,130," + (.25 + d[3] * .4) + ")"; cx2.fillRect(x, y, 1.6, 1.6); });
  }
  function frame(now) {
    if (filming) return;
    if (!start) start = now;
    var t = (now - start) / 1000; last = t;
    render(t); requestAnimationFrame(frame);
  }
  if (skip) skip.addEventListener("click", function () { start = performance.now() - END * 1000; skip.hidden = true; });
  setTimeout(function () { if (skip) skip.hidden = true; }, END * 1000);
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function (e) { tiltX = (e.clientX / W - .5); tiltY = (e.clientY / H - .5); });
  window.addEventListener("deviceorientation", function (e) { if (e.gamma != null) { tiltX = Math.max(-1, Math.min(1, e.gamma / 45)) * .5; tiltY = Math.max(-1, Math.min(1, (e.beta - 40) / 45)) * .5; } });
  resize();
  /* a hook used only to film the preview: draw one exact moment */
  window.__film = function (t) { filming = true; render(t); };
  requestAnimationFrame(frame);
})();

/* ---- the words under the globe: ink writing, a rotating last word, a gold shimmer, department words lighting up ---- */
(function () {
  "use strict";
  var hero = document.querySelector(".hero--globe"); if (!hero) return;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var h1 = hero.querySelector(".hero-title"), first = h1 && h1.querySelector("span"), em = h1 && h1.querySelector("em");
  /* 1. the first line is written letter by letter in gold ink */
  if (first && !calm) {
    var txt = first.textContent; first.textContent = ""; first.setAttribute("aria-label", txt);
    /* letters are grouped per word, so a line can only break between words */
    var n = 0;
    txt.split(" ").forEach(function (word, wi) {
      if (wi) first.appendChild(document.createTextNode(" "));
      var w = document.createElement("span"); w.className = "gl-w"; w.setAttribute("aria-hidden", "true");
      for (var i = 0; i < word.length; i++) {
        var c = document.createElement("span"); c.className = "gl-ch"; c.textContent = word[i]; c.style.setProperty("--i", n++); w.appendChild(c);
      }
      n++; first.appendChild(w);
    });
  }
  /* 3. the last word keeps changing; 4. a gold light sweeps across it */
  if (em) {
    em.classList.add("gl-shine");
    var m = em.textContent.match(/^(.*\s)(\S+?)(\.?)$/);
    if (m && !calm) {
      em.textContent = m[1];
      var rot = document.createElement("span"); rot.className = "gl-rot"; rot.textContent = m[2];
      em.appendChild(rot); em.appendChild(document.createTextNode(m[3]));
      var words = [m[2], "rise", "shine", "begin", "succeed"], k = 0, since = 0;
      setInterval(function () {
        if (!hero.classList.contains("gl-titled") || document.hidden) return;
        if (since++ < 1) return;   /* let the heading finish writing first */
        rot.classList.add("out");
        setTimeout(function () { k = (k + 1) % words.length; rot.textContent = words[k]; rot.classList.remove("out"); rot.classList.add("in"); setTimeout(function () { rot.classList.remove("in"); }, 450); }, 320);
      }, 2600);
    }
  }
  /* 6. "School · UPSC · Law ..." light up one at a time */
  var eb = hero.querySelector(".hero-in .eyebrow");
  if (eb && !calm) {
    var parts = eb.textContent.split("·").map(function (x) { return x.trim(); });
    eb.setAttribute("aria-label", eb.textContent); eb.textContent = "";
    var spans = parts.map(function (w, j) {
      if (j) { var dot = document.createElement("span"); dot.className = "gl-dot"; dot.setAttribute("aria-hidden", "true"); dot.textContent = " · "; eb.appendChild(dot); }
      var sp = document.createElement("span"); sp.className = "gl-dw"; sp.setAttribute("aria-hidden", "true"); sp.textContent = w; eb.appendChild(sp); return sp;
    });
    var n = 0; setInterval(function () { spans.forEach(function (sp, j) { sp.classList.toggle("on", j === n); }); n = (n + 1) % spans.length; }, 900);
  }
})();
