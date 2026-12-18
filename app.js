/* EnterpriseFlow Landing Page Core Script (Dark Obsidian + Geometry + Pixel Edition)
 * 1. Dark-Theme Hero EF Pixel-Key Stage (Ice-White E + Luminous Cobalt F + Emerald Sparks)
 * 2. Mathematical 3D Geometric Wireframe + Pixel Telemetry Ambient Background
 * 3. Scroll-Reveal Pop-In Animation Observer (staggered entrance)
 * 4. Live GitHub Star Count Fetcher (auto-updates once repo is Public)
 * 5. Direct OS Install Switcher + HTTP/HTTPS-Safe Copy + Bilingual Switcher + Walkthrough
 */
(function () {
  "use strict";

  var REDUCED_MOTION =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var currentLang = "en";

  /* =========================================================================
   * 1. SCROLL-REVEAL POP-IN OBSERVER
   * ========================================================================= */
  (function initScrollReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (REDUCED_MOTION || typeof window.IntersectionObserver !== "function") {
      for (var i = 0; i < items.length; i++) {
        items[i].classList.add("is-revealed");
      }
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var j = 0; j < entries.length; j++) {
          var entry = entries[j];
          if (!entry.isIntersecting) continue;
          var el = entry.target;
          var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
          if (delay > 0) {
            el.style.transitionDelay = delay + "ms";
          }
          el.classList.add("is-revealed");
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    for (var k = 0; k < items.length; k++) {
      observer.observe(items[k]);
    }
  })();

  /* =========================================================================
   * 2. LIVE GITHUB STAR COUNTER (ICPC-zzz/EnterpriseFlow)
   * ========================================================================= */
  (function initGitHubStarCounter() {
    var countEls = document.querySelectorAll("[data-star-count]");
    if (!countEls.length) return;

    function formatStars(n) {
      if (typeof n !== "number" || isNaN(n)) return "★";
      if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
      return String(n);
    }

    function applyCount(text) {
      for (var i = 0; i < countEls.length; i++) {
        countEls[i].textContent = text;
      }
    }

    var cacheKey = "ef_gh_stars_v1";
    try {
      var cached = window.sessionStorage.getItem(cacheKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < 600000) {
          applyCount(parsed.val);
          return;
        }
      }
    } catch (_e) {}

    if (typeof window.fetch !== "function") {
      applyCount("★");
      return;
    }

    var apiUrl = ["https://", "api.github.com/repos/", "ICPC-zzz/EnterpriseFlow"].join("");
    window
      .fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("repo_private_or_limited");
        return res.json();
      })
      .then(function (data) {
        var formatted = formatStars(data && data.stargazers_count);
        applyCount(formatted);
        try {
          window.sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), val: formatted }));
        } catch (_e) {}
      })
      .catch(function () {
        applyCount("★");
      });
  })();

  /* =========================================================================
   * 3. DARK-THEME HERO EF PIXEL-KEY STAGE
   * ========================================================================= */
  var fissionStageEl = document.getElementById("hero-fission-stage");
  var fissionCanvas = document.getElementById("fission-canvas");
  var fissionToggleBtn = document.getElementById("fission-toggle");
  var fissionPaused = REDUCED_MOTION;

  function updateFissionToggleLabel() {
    if (!fissionToggleBtn) return;
    if (fissionPaused) {
      fissionToggleBtn.textContent = currentLang === "zh" ? "播放" : "Play";
      fissionToggleBtn.setAttribute("aria-pressed", "true");
    } else {
      fissionToggleBtn.textContent = currentLang === "zh" ? "暂停" : "Pause";
      fissionToggleBtn.setAttribute("aria-pressed", "false");
    }
  }

  (function initHeroPixelKeyStage() {
    if (!fissionCanvas || !fissionStageEl) return;
    var ctx = fissionCanvas.getContext("2d");
    if (!ctx) return;

    var KEY_GRID = [
      "..EEEEEEEE...................",
      ".EEEEEEEEEE..................",
      "EEEEEEEEEEEE.................",
      "EEEEEEEEEEEE.................",
      "........EEEE.................",
      "........EEEE.................",
      ".....EEEEEEEFFFFFFFFFFFFFFFFF",
      "....EEEEEEEEFFFFFFFFFFFFFFFFF",
      "....EEEEEEEEFFFFFFFFFFFFFFFFF",
      ".....EEEEEEEFFFFFFFFFFFFFFFFF",
      "........EEEE.......FFF..FFFF.",
      "........EEEE.......FFF..FFFF.",
      "EEEEEEEEEEEE.......FFF..FFFF.",
      "EEEEEEEEEEEE.......FFF..FFFF.",
      "EEEEEEEEEEE.........F...FFFF.",
      ".EEEEEEEEE..............FFF.."
    ];
    var KEY_COLS = 29;
    var KEY_ROWS = 16;
    var E_LOCAL_CX = 5.5;
    var E_LOCAL_CY = 7.5;
    var F_LOCAL_CX = 20.0;
    var F_LOCAL_CY = 10.5;
    var DOOR_W = 16;
    var DOOR_H = 26;

    var cssW = 750;
    var cssH = 138;
    var lastStageW = 0;
    var scene = null;
    var isVisible = true;
    var cycleMs = 8800;
    var virtualTime = REDUCED_MOTION ? 6200 : 0;
    var lastFrameTs = null;
    var resizeTimer = null;

    var T_APPROACH = 720;
    var T_INSERT = 1040;
    var T_TURN_END = 1500;
    var T_OPEN_END = 2200;
    var T_DISSOLVE_END = 2720;
    var T_SPLIT_CHARGE = 2980;
    var T_SPLIT_END = 3720;
    var T_EF_HOLD_END = 4200;
    var T_SHATTER_PEAK = 4900;
    var T_WORD_LOCK = 5720;
    var T_WORD_HOLD_END = 8050;

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
    function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function easeInOutQuart(t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }

    function sampleOffscreenPixels(width, height, drawFn, gap) {
      var off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      var octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return [];
      drawFn(octx, width, height);
      var img = octx.getImageData(0, 0, width, height).data;
      var pts = [];
      for (var y = 0; y < height; y += gap) {
        for (var x = 0; x < width; x += gap) {
          if (img[(y * width + x) * 4 + 3] > 110) pts.push({ x: x, y: y });
        }
      }
      return pts;
    }

    function buildDoorTiles(cell) {
      var tiles = [];
      for (var r = 0; r < DOOR_H; r++) {
        for (var c = 0; c < DOOR_W; c++) {
          var isOuter = r < 2 || c < 2 || c >= DOOR_W - 2;
          var isBase = r === DOOR_H - 1;
          var isLed = r === 1 && c >= 6 && c <= 9;
          if (isOuter || isBase) {
            var color = "#334155";
            if (isBase || r === 1 || c === 1 || c === DOOR_W - 2) color = "#475569";
            tiles.push({
              c: c, r: r, part: isLed ? "led" : "frame", color: color,
              vx: (c - DOOR_W * 0.5) * (1.5 + Math.random() * 2.1) * cell * 0.16,
              vy: (-10 - Math.random() * 22) * (cell / 4.2),
              delay: Math.random() * 0.34
            });
          } else {
            var lc = c - 2, lr = r - 2;
            var leafW = DOOR_W - 4, leafH = DOOR_H - 3;
            var panelColor = "#111b2e";
            var isBorder = lc === 0 || lc === leafW - 1 || lr === 0 || lr === leafH - 1;
            var isUpperInset = lc >= 2 && lc <= leafW - 3 && lr >= 2 && lr <= 8;
            var isLowerInset = lc >= 2 && lc <= leafW - 3 && lr >= 14 && lr <= 20;
            var isInsetRim =
              (isUpperInset && (lc === 2 || lc === leafW - 3 || lr === 2 || lr === 8)) ||
              (isLowerInset && (lc === 2 || lc === leafW - 3 || lr === 14 || lr === 20));
            var isEscutcheon = lc >= 1 && lc <= 3 && lr >= 9 && lr <= 13;
            var isKeyhole = lc === 2 && (lr === 10 || lr === 11 || lr === 12);
            var isBolt = lc === 0 && lr >= 10 && lr <= 12;

            if (isKeyhole) panelColor = "#04070e";
            else if (isEscutcheon) panelColor = "#64748b";
            else if (isBolt) panelColor = "#94a3b8";
            else if (isBorder) panelColor = "#334155";
            else if (isInsetRim) panelColor = "#1e293b";
            else if (isUpperInset || isLowerInset) panelColor = "#0d1628";

            tiles.push({
              c: c, r: r, lc: lc, lr: lr,
              part: isKeyhole ? "keyhole" : isBolt ? "bolt" : "leaf",
              color: panelColor,
              vx: (1.5 + Math.random() * 4.2) * cell * 0.34,
              vy: (-9 - Math.random() * 20) * (cell / 4.2),
              delay: Math.random() * 0.36
            });
          }
        }
      }
      return tiles;
    }

    function buildScene(width, height) {
      var gap = width < 480 ? 3 : 4;
      var cx = Math.floor(width / 2);
      var cy = Math.floor(height / 2);
      var cell = Math.max(2.6, Math.min(4.0, Math.min(width / 100, height / 31)));
      var tile = Math.max(2.1, cell * 0.84);

      var doorX = Math.round(cx + 7.5 * cell);
      var doorY = Math.round(cy - (DOOR_H * 0.5) * cell);
      var keyholeX = doorX + 4.5 * cell;
      var keyholeY = cy;

      var keyEnterX = Math.max(cx - width * 0.44, doorX - 36 * cell);
      var keyPoiseX = doorX - 16.5 * cell;
      var keyInsertX = doorX - 8.5 * cell;
      var keyCenterX = cx;

      var uprightECx = cx - 10.5 * cell;
      var uprightECy = cy;
      var uprightFCx = cx + 9.5 * cell;
      var uprightFCy = cy + 0.25 * cell;

      var keyE = [];
      var keyF = [];
      var bluePalette = ["#3b82f6", "#60a5fa", "#2563eb", "#38bdf8"];

      for (var r = 0; r < KEY_ROWS; r++) {
        var rowStr = KEY_GRID[r];
        for (var c = 0; c < KEY_COLS; c++) {
          var ch = rowStr.charAt(c);
          if (ch === "E") {
            var edx = c - E_LOCAL_CX, edy = r - E_LOCAL_CY;
            keyE.push({
              dx: edx, dy: edy,
              kx: (c - 14.5) * cell, ky: (r - 7.5) * cell,
              upX: uprightECx + -edx * cell, upY: uprightECy + edy * cell,
              color: "#f8fafc", jitter: (c * 13 + r * 7) % 17
            });
          } else if (ch === "F") {
            var fdx = c - F_LOCAL_CX, fdy = r - F_LOCAL_CY;
            keyF.push({
              dx: fdx, dy: fdy,
              kx: (c - 14.5) * cell, ky: (r - 7.5) * cell,
              upX: uprightFCx + fdy * cell, upY: uprightFCy + -fdx * cell,
              color: bluePalette[(c * 3 + r * 5) % bluePalette.length],
              jitter: (c * 11 + r * 9) % 19
            });
          }
        }
      }

      var fontSize = Math.max(20, Math.min(58, Math.floor(width / 10.8)));
      var mc = document.createElement("canvas").getContext("2d");
      var fontSpec = "800 " + fontSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      mc.font = fontSpec;
      var wEnt = mc.measureText("Enterprise").width;
      var wFlow = mc.measureText("Flow").width;
      var maxTextW = Math.max(180, width - 24);
      if (wEnt + wFlow > maxTextW) {
        fontSize = Math.max(18, Math.floor(fontSize * (maxTextW / (wEnt + wFlow))));
        fontSpec = "800 " + fontSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        mc.font = fontSpec;
        wEnt = mc.measureText("Enterprise").width;
        wFlow = mc.measureText("Flow").width;
      }
      var startX = Math.floor((width - (wEnt + wFlow)) / 2);

      var targetE = sampleOffscreenPixels(width, height, function (c) {
        c.font = fontSpec; c.textBaseline = "middle"; c.fillStyle = "#f8fafc"; c.fillText("Enterprise", startX, cy);
      }, gap);

      var targetF = sampleOffscreenPixels(width, height, function (c) {
        c.font = fontSpec; c.textBaseline = "middle"; c.fillStyle = "#3b82f6"; c.fillText("Flow", startX + wEnt, cy);
      }, gap);

      var wordPixelSize = Math.max(2.3, gap - 0.6);
      var shards = [];

      function pairShards(srcPixels, targets, colorHex, biasX, groupCx) {
        if (!srcPixels.length || !targets.length) return;
        for (var i = 0; i < targets.length; i++) {
          var src = srcPixels[i % srcPixels.length];
          var tgt = targets[i];
          var ang = Math.atan2(src.upY - cy, src.upX - groupCx) + (Math.random() - 0.5) * 1.3;
          var burstDist = 24 + Math.random() * Math.min(105, width * 0.15);
          shards.push({
            sx: src.upX, sy: src.upY,
            mx: src.upX + Math.cos(ang) * burstDist + biasX * (14 + Math.random() * 24),
            my: src.upY + Math.sin(ang) * burstDist * 0.78 + (Math.random() - 0.5) * 26,
            tx: tgt.x, ty: tgt.y,
            dxFade: (Math.random() - 0.5) * 22, dyFade: -6 - Math.random() * 18,
            color: colorHex, delay: Math.random() * 0.16
          });
        }
      }

      pairShards(keyE, targetE, "#f8fafc", -1, uprightECx);
      pairShards(keyF, targetF, "#3b82f6", 1, uprightFCx);

      var unlockSparks = [];
      for (var u = 0; u < 22; u++) {
        var ua = Math.random() * Math.PI * 2, ud = 14 + Math.random() * (cell * 10);
        unlockSparks.push({
          x0: keyholeX, y0: keyholeY, x1: keyholeX + Math.cos(ua) * ud, y1: keyholeY + Math.sin(ua) * ud,
          color: u % 2 === 0 ? "#10d884" : "#3b82f6", size: tile * (0.65 + Math.random() * 0.35), delay: Math.random() * 0.12
        });
      }

      var seamX = keyCenterX - 2.5 * cell;
      var splitSparks = [];
      for (var s = 0; s < 18; s++) {
        var sy0 = cy + (Math.random() - 0.5) * (6 * cell);
        var sa = (Math.random() < 0.5 ? -Math.PI * 0.5 : Math.PI * 0.5) + (Math.random() - 0.5) * 1.05;
        var sd = 14 + Math.random() * (cell * 9);
        splitSparks.push({
          x0: seamX + (Math.random() - 0.5) * cell, y0: sy0,
          x1: seamX + Math.cos(sa) * sd, y1: sy0 + Math.sin(sa) * sd,
          color: s % 3 === 0 ? "#10d884" : "#60a5fa", size: tile * 0.72, delay: Math.random() * 0.12
        });
      }

      var shatterSparks = [];
      for (var k = 0; k < 28; k++) {
        var fromE = k % 2 === 0;
        var bx = (fromE ? uprightECx : uprightFCx) + (Math.random() - 0.5) * (9 * cell);
        var by = cy + (Math.random() - 0.5) * (12 * cell);
        var ka = Math.random() * Math.PI * 2, kd = 28 + Math.random() * Math.min(95, width * 0.13);
        shatterSparks.push({
          x0: bx, y0: by, x1: bx + Math.cos(ka) * kd, y1: by + Math.sin(ka) * kd * 0.72,
          color: k % 3 === 0 ? "#10d884" : "#60a5fa", size: wordPixelSize * 0.9, delay: Math.random() * 0.1
        });
      }

      return {
        cx: cx, cy: cy, cell: cell, tile: tile, wordPixelSize: wordPixelSize,
        doorX: doorX, doorY: doorY, keyholeX: keyholeX, keyholeY: keyholeY,
        keyEnterX: keyEnterX, keyPoiseX: keyPoiseX, keyInsertX: keyInsertX, keyCenterX: keyCenterX,
        uprightECx: uprightECx, uprightECy: uprightECy, uprightFCx: uprightFCx, uprightFCy: uprightFCy,
        seamX: seamX, keyE: keyE, keyF: keyF, doorTiles: buildDoorTiles(cell),
        shards: shards, unlockSparks: unlockSparks, splitSparks: splitSparks, shatterSparks: shatterSparks
      };
    }

    function drawSparks(list, u) {
      if (u <= 0 || u >= 1) return;
      for (var i = 0; i < list.length; i++) {
        var sp = list[i];
        var lu = clamp01((u - sp.delay) / Math.max(0.2, 1 - sp.delay));
        if (lu <= 0 || lu >= 1) continue;
        var e = easeOutCubic(lu);
        var sz = sp.size * (1 - lu * 0.45);
        ctx.globalAlpha = Math.max(0, 1 - lu);
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x0 + (sp.x1 - sp.x0) * e - sz * 0.5), Math.round(sp.y0 + (sp.y1 - sp.y0) * e - sz * 0.5), sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    function drawDoor(sc, openRatio, unlocked, dissolveU, fadeInAlpha) {
      var cell = sc.cell, tile = sc.tile, doorX = sc.doorX, doorY = sc.doorY;
      var innerX = doorX + 2 * cell, innerY = doorY + 2 * cell;
      var innerW = (DOOR_W - 4) * cell, innerH = (DOOR_H - 3) * cell;
      var hingeX = innerX + innerW;
      var baseAlpha = fadeInAlpha * (1 - dissolveU);

      if (openRatio > 0.02 && baseAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, openRatio * 1.15) * baseAlpha;
        var portalGrad = ctx.createLinearGradient(innerX, innerY, innerX + innerW, innerY + innerH);
        portalGrad.addColorStop(0, "rgba(16, 216, 132, 0.35)");
        portalGrad.addColorStop(0.55, "rgba(59, 130, 246, 0.3)");
        portalGrad.addColorStop(1, "rgba(15, 23, 42, 0.2)");
        ctx.fillStyle = portalGrad;
        ctx.fillRect(innerX, innerY, innerW, innerH);
        ctx.restore();
      }

      var openAngle = openRatio * 1.36;
      var leafScaleX = Math.max(0.14, Math.cos(openAngle));
      for (var i = 0; i < sc.doorTiles.length; i++) {
        var dt = sc.doorTiles[i];
        var dLocal = dissolveU > 0 ? clamp01((dissolveU - dt.delay) / Math.max(0.2, 1 - dt.delay)) : 0;
        var alpha = fadeInAlpha * (1 - dLocal);
        if (alpha <= 0.01) continue;

        var px, py, tw;
        if (dt.part === "frame" || dt.part === "led") {
          px = doorX + dt.c * cell; py = doorY + dt.r * cell; tw = tile;
        } else {
          var boltShift = dt.part === "bolt" && unlocked ? cell * 0.7 : 0;
          px = hingeX - ((DOOR_W - 4 - dt.lc) * cell - boltShift) * leafScaleX;
          py = doorY + dt.r * cell;
          tw = Math.max(1.4, tile * leafScaleX);
        }

        if (dLocal > 0) {
          var de = easeOutCubic(dLocal);
          px += dt.vx * de * 3.0; py += dt.vy * de;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = dt.part === "led" ? (unlocked ? "#10d884" : "#f59e0b") : dt.color;
        ctx.fillRect(px, py, tw, tile);
      }
      ctx.globalAlpha = 1;
    }

    function drawAssembledKey(sc, keyCx, keyCy, scaleY, clipRightX, alpha, vibAmp, elapsed) {
      var tile = sc.tile, sy = Math.max(0.22, scaleY), tileH = Math.max(1.6, tile * sy);
      function renderSet(list, isE) {
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          var vx = vibAmp > 0 ? Math.sin(elapsed * 0.08 + p.jitter) * vibAmp : 0;
          var vy = vibAmp > 0 ? Math.cos(elapsed * 0.07 + p.jitter) * vibAmp : 0;
          var wx = keyCx + p.kx + vx, wy = keyCy + p.ky * sy + vy;
          if (clipRightX !== null && wx > clipRightX) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = isE && sy < 0.55 ? "#cbd5e1" : p.color;
          ctx.fillRect(wx - tile * 0.5, wy - tileH * 0.5, tile, tileH);
        }
      }
      renderSet(sc.keyE, true);
      renderSet(sc.keyF, false);
      ctx.globalAlpha = 1;
    }

    function drawSplitEF(sc, splitU, vibAmp, elapsed) {
      var cell = sc.cell, tile = sc.tile, e = easeInOutCubic(splitU);
      var eStartX = sc.keyCenterX + (E_LOCAL_CX - 14.5) * cell;
      var eStartY = sc.cy + (E_LOCAL_CY - 7.5) * cell;
      var curECx = eStartX + (sc.uprightECx - eStartX) * e;
      var curECy = eStartY + (sc.uprightECy - eStartY) * e;
      var flipCos = Math.cos(e * Math.PI);
      var tileW = Math.max(1.4, tile * Math.max(0.24, Math.abs(flipCos)));

      for (var i = 0; i < sc.keyE.length; i++) {
        var pe = sc.keyE[i];
        var vx = vibAmp > 0 ? Math.sin(elapsed * 0.09 + pe.jitter) * vibAmp : 0;
        var vy = vibAmp > 0 ? Math.cos(elapsed * 0.08 + pe.jitter) * vibAmp : 0;
        ctx.fillStyle = Math.abs(flipCos) < 0.35 ? "#cbd5e1" : pe.color;
        ctx.fillRect(curECx + pe.dx * cell * flipCos + vx - tileW * 0.5, curECy + pe.dy * cell + vy - tile * 0.5, tileW, tile);
      }

      var fStartX = sc.keyCenterX + (F_LOCAL_CX - 14.5) * cell;
      var fStartY = sc.cy + (F_LOCAL_CY - 7.5) * cell;
      var curFCx = fStartX + (sc.uprightFCx - fStartX) * e;
      var curFCy = fStartY + (sc.uprightFCy - fStartY) * e;
      var theta = -e * (Math.PI * 0.5), cosT = Math.cos(theta), sinT = Math.sin(theta);

      for (var j = 0; j < sc.keyF.length; j++) {
        var pf = sc.keyF[j];
        var vx2 = vibAmp > 0 ? Math.sin(elapsed * 0.09 + pf.jitter) * vibAmp : 0;
        var vy2 = vibAmp > 0 ? Math.cos(elapsed * 0.08 + pf.jitter) * vibAmp : 0;
        ctx.fillStyle = pf.color;
        ctx.fillRect(curFCx + (pf.dx * cosT - pf.dy * sinT) * cell + vx2 - tile * 0.5, curFCy + (pf.dx * sinT + pf.dy * cosT) * cell + vy2 - tile * 0.5, tile, tile);
      }
    }

    function renderAt(t) {
      if (!scene) return;
      var sc = scene;
      var elapsed = ((t % cycleMs) + cycleMs) % cycleMs;
      ctx.clearRect(0, 0, cssW, cssH);

      if (elapsed < T_DISSOLVE_END) {
        var unlocked = elapsed >= T_INSERT + (T_TURN_END - T_INSERT) * 0.5;
        var openRatio = elapsed < T_TURN_END ? 0 : elapsed < T_OPEN_END ? easeInOutCubic((elapsed - T_TURN_END) / (T_OPEN_END - T_TURN_END)) : 1;
        var dissolveU = elapsed < T_OPEN_END ? 0 : clamp01((elapsed - T_OPEN_END) / (T_DISSOLVE_END - T_OPEN_END));
        drawDoor(sc, openRatio, unlocked, dissolveU, 1);

        var keyX = sc.keyCenterX, keyAlpha = 1, keyScaleY = 1, clipX = null;
        if (elapsed < T_APPROACH) {
          keyX = sc.keyEnterX + (sc.keyPoiseX - sc.keyEnterX) * easeOutCubic(clamp01(elapsed / T_APPROACH));
          keyAlpha = clamp01(elapsed / 200);
        } else if (elapsed < T_INSERT) {
          keyX = sc.keyPoiseX + (sc.keyInsertX - sc.keyPoiseX) * easeInOutCubic((elapsed - T_APPROACH) / (T_INSERT - T_APPROACH));
          clipX = sc.keyholeX + sc.cell * 0.3;
        } else if (elapsed < T_TURN_END) {
          keyX = sc.keyInsertX; clipX = sc.keyholeX + sc.cell * 0.3;
          keyScaleY = 0.24 + 0.76 * Math.abs(Math.cos(clamp01((elapsed - T_INSERT) / (T_TURN_END - T_INSERT)) * Math.PI));
        } else if (elapsed < T_OPEN_END) {
          var pullU = easeInOutCubic((elapsed - T_TURN_END) / (T_OPEN_END - T_TURN_END));
          keyX = sc.keyInsertX + (sc.keyPoiseX - sc.keyInsertX) * pullU;
          if (pullU < 0.45 && openRatio < 0.25) clipX = sc.keyholeX + sc.cell * 0.3;
        } else {
          keyX = sc.keyPoiseX + (sc.keyCenterX - sc.keyPoiseX) * easeInOutCubic((elapsed - T_OPEN_END) / (T_DISSOLVE_END - T_OPEN_END));
        }
        drawAssembledKey(sc, keyX, sc.cy, keyScaleY, clipX, keyAlpha, 0, elapsed);
        var unlockClickT = T_INSERT + (T_TURN_END - T_INSERT) * 0.5;
        if (elapsed >= unlockClickT && elapsed < unlockClickT + 650) drawSparks(sc.unlockSparks, (elapsed - unlockClickT) / 650);
        return;
      }

      if (elapsed < T_SPLIT_CHARGE) {
        var chU = clamp01((elapsed - T_DISSOLVE_END) / (T_SPLIT_CHARGE - T_DISSOLVE_END));
        drawAssembledKey(sc, sc.keyCenterX, sc.cy, 1, null, 1, chU * 1.6, elapsed);
        ctx.save();
        ctx.strokeStyle = "rgba(16, 216, 132, " + (chU * 0.8).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sc.seamX, sc.cy - 8 * sc.cell); ctx.lineTo(sc.seamX, sc.cy + 8 * sc.cell); ctx.stroke();
        ctx.restore();
        return;
      }

      if (elapsed < T_EF_HOLD_END) {
        var splitU = elapsed < T_SPLIT_END ? clamp01((elapsed - T_SPLIT_CHARGE) / (T_SPLIT_END - T_SPLIT_CHARGE)) : 1;
        var preVib = elapsed > T_EF_HOLD_END - 180 ? clamp01((elapsed - (T_EF_HOLD_END - 180)) / 180) * 1.9 : 0;
        drawSplitEF(sc, splitU, preVib, elapsed);
        if (elapsed < T_SPLIT_CHARGE + 620) drawSparks(sc.splitSparks, (elapsed - T_SPLIT_CHARGE) / 620);
        return;
      }

      for (var i = 0; i < sc.shards.length; i++) {
        var p = sc.shards[i];
        var x = p.tx, y = p.ty, sz = sc.wordPixelSize, alpha = 1;
        if (elapsed < T_SHATTER_PEAK) {
          var bStart = T_EF_HOLD_END + p.delay * 140;
          var bU = clamp01((elapsed - bStart) / Math.max(160, T_SHATTER_PEAK - bStart));
          var bE = easeOutCubic(bU);
          x = p.sx + (p.mx - p.sx) * bE; y = p.sy + (p.my - p.sy) * bE;
          sz = (sc.tile + (sc.wordPixelSize - sc.tile) * bE) * (1 + Math.sin(bU * Math.PI) * 0.2);
        } else if (elapsed < T_WORD_LOCK) {
          var fStart = T_SHATTER_PEAK + p.delay * 120;
          var fE = easeInOutQuart(clamp01((elapsed - fStart) / Math.max(190, T_WORD_LOCK - fStart)));
          x = p.mx + (p.tx - p.mx) * fE; y = p.my + (p.ty - p.my) * fE;
        } else if (elapsed >= T_WORD_HOLD_END) {
          var fadeU = clamp01((elapsed - T_WORD_HOLD_END) / 480);
          var fadeE = easeOutCubic(fadeU);
          x = p.tx + p.dxFade * fadeE; y = p.ty + p.dyFade * fadeE;
          alpha = Math.max(0, 1 - fadeU);
        }
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, sz, sz);
      }
      ctx.globalAlpha = 1;

      if (elapsed >= T_EF_HOLD_END && elapsed < T_EF_HOLD_END + 740) drawSparks(sc.shatterSparks, (elapsed - T_EF_HOLD_END) / 740);

      if (elapsed >= T_WORD_LOCK && elapsed < T_WORD_LOCK + 520) {
        var gx = cssW * (0.08 + ((elapsed - T_WORD_LOCK) / 520) * 0.84);
        var grad = ctx.createLinearGradient(gx - 34, 0, gx + 34, 0);
        grad.addColorStop(0, "rgba(16,216,132,0)");
        grad.addColorStop(0.5, "rgba(16,216,132,0.45)");
        grad.addColorStop(1, "rgba(16,216,132,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(gx - 34, 0, 68, cssH);
      }

      if (elapsed >= T_WORD_HOLD_END + 220) {
        drawDoor(sc, 0, false, 0, easeOutCubic(clamp01((elapsed - (T_WORD_HOLD_END + 220)) / (cycleMs - (T_WORD_HOLD_END + 220)))));
      }
    }

    function resizeCanvas(force) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = fissionStageEl.getBoundingClientRect();
      var nextW = Math.min(750, Math.max(220, Math.floor(rect.width - 20)));
      if (!force && lastStageW > 0 && Math.abs(nextW - lastStageW) < 2) return;
      lastStageW = nextW; cssW = nextW; cssH = cssW < 520 ? 104 : 138;
      fissionCanvas.style.width = cssW + "px"; fissionCanvas.style.height = cssH + "px";
      fissionCanvas.width = Math.floor(cssW * dpr); fissionCanvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildScene(cssW, cssH);
      renderAt(virtualTime);
    }

    function tick(now) {
      if (lastFrameTs === null) lastFrameTs = now;
      var dt = Math.min(64, now - lastFrameTs);
      lastFrameTs = now;
      if (!fissionPaused && isVisible && !document.hidden) {
        virtualTime = (virtualTime + dt) % cycleMs;
        renderAt(virtualTime);
      }
      window.requestAnimationFrame(tick);
    }

    if (typeof window.IntersectionObserver === "function") {
      new IntersectionObserver(function (e) { isVisible = e[0] ? e[0].isIntersecting : true; }, { threshold: 0.05 }).observe(fissionStageEl);
    }
    if (fissionToggleBtn) {
      fissionToggleBtn.addEventListener("click", function () {
        fissionPaused = !fissionPaused; lastFrameTs = null; updateFissionToggleLabel(); renderAt(virtualTime);
      });
    }
    window.addEventListener("resize", function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () { resizeCanvas(false); }, 120);
    });
    resizeCanvas(true);
    updateFissionToggleLabel();
    window.requestAnimationFrame(tick);
  })();

  /* =========================================================================
   * 4. MATHEMATICAL 3D GEOMETRIC WIREFRAME + PIXEL GRID AMBIENT BACKGROUND
   *    (CloudThinker-inspired math geometry fused with pixel telemetry)
   * ========================================================================= */
  (function initGeometricBackground() {
    var canvas = document.getElementById("bg-flow-canvas");
    if (!canvas || REDUCED_MOTION) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0, h = 0, dpr = 1, angle = 0;
    var pulses = [];

    // 3D Octahedron + Inner Cube vertices for subtle math-blueprint geometry
    var octVerts = [
      [0, 1.35, 0], [0, -1.35, 0],
      [1.35, 0, 0], [-1.35, 0, 0],
      [0, 0, 1.35], [0, 0, -1.35]
    ];
    var octEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];

    function setup(force) {
      var nextW = window.innerWidth, nextH = window.innerHeight;
      if (!force && w > 0 && Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 140) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = nextW; h = nextH;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pulses = [];
    }

    function projectPoly(cx, cy, scale, ax, ay) {
      var cosY = Math.cos(ay), sinY = Math.sin(ay);
      var cosX = Math.cos(ax), sinX = Math.sin(ax);
      var pts = [];
      for (var i = 0; i < octVerts.length; i++) {
        var v = octVerts[i];
        var x1 = v[0] * cosY - v[2] * sinY;
        var z1 = v[0] * sinY + v[2] * cosY;
        var y2 = v[1] * cosX - z1 * sinX;
        var z2 = v[1] * sinX + z1 * cosX;
        var persp = 3.2 / (3.2 + z2 * 0.45);
        pts.push([cx + x1 * scale * persp, cy + y2 * scale * persp]);
      }
      ctx.strokeStyle = "rgba(59, 130, 246, 0.14)";
      ctx.lineWidth = 1;
      for (var e = 0; e < octEdges.length; e++) {
        var a = pts[octEdges[e][0]], b = pts[octEdges[e][1]];
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.fillStyle = "rgba(16, 216, 132, 0.42)";
      for (var p = 0; p < pts.length; p++) {
        ctx.fillRect(pts[p][0] - 2, pts[p][1] - 2, 4, 4);
      }
    }

    function draw() {
      if (document.hidden) { window.requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, w, h);
      angle += 0.0032;

      // Subtle architectural coordinate grid (56px) + registration crosshairs
      var step = 56;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var gx = 0; gx < w; gx += step) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (var gy = 0; gy < h; gy += step) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();

      // Subtle pixel coordinate crosses (+)
      ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
      for (var cx = step; cx < w; cx += step * 3) {
        for (var cy = step; cy < h; cy += step * 3) {
          ctx.fillRect(cx - 3, cy, 7, 1);
          ctx.fillRect(cx, cy - 3, 1, 7);
        }
      }

      // Two ambient mathematical wireframe octahedrons + orbital rings
      if (w >= 760) {
        projectPoly(w * 0.12, h * 0.34, 84, 0.45 + Math.sin(angle * 0.7) * 0.15, angle);
        projectPoly(w * 0.89, h * 0.68, 96, 0.35 + Math.cos(angle * 0.6) * 0.15, -angle * 0.8);
      }

      // Orthogonal quantized pixel telemetry pulses along grid lines
      if (pulses.length < 10 && Math.random() < 0.05) {
        var horiz = Math.random() < 0.5;
        pulses.push({
          horiz: horiz,
          x: horiz ? 0 : Math.floor((Math.random() * w) / step) * step,
          y: horiz ? Math.floor((Math.random() * h) / step) * step : 0,
          speed: 1.6 + Math.random() * 1.8,
          emerald: Math.random() < 0.45
        });
      }
      for (var k = pulses.length - 1; k >= 0; k--) {
        var pk = pulses[k];
        if (pk.horiz) pk.x += pk.speed; else pk.y += pk.speed;
        if (pk.x > w + 20 || pk.y > h + 20) { pulses.splice(k, 1); continue; }
        ctx.fillStyle = pk.emerald ? "rgba(16, 216, 132, 0.55)" : "rgba(59, 130, 246, 0.5)";
        ctx.fillRect(pk.x - 2, pk.y - 2, 4, 4);
      }

      window.requestAnimationFrame(draw);
    }

    setup(true);
    window.addEventListener("resize", function () { setup(false); });
    window.requestAnimationFrame(draw);
  })();

  /* =========================================================================
   * 5. DIRECT INSTALL COMMAND TABS & ONE-CLICK COPY
   * ========================================================================= */
  var INSTALL_CMDS = {
    unix: { prompt: "$", cmd: "curl -fsSL https://raw.githubusercontent.com/ICPC-zzz/EnterpriseFlow/main/install.sh | bash" },
    win: { prompt: "PS>", cmd: "irm https://raw.githubusercontent.com/ICPC-zzz/EnterpriseFlow/main/install.ps1 | iex" },
    local: { prompt: "$", cmd: "bash ./install.sh --source .   # Windows: powershell -ExecutionPolicy Bypass -File .\\install.ps1 -Source ." }
  };

  var activeOs = "unix";
  var installTabs = document.querySelectorAll(".install-tab");
  var installPromptEl = document.getElementById("install-prompt");
  var installCodeEl = document.getElementById("install-code");
  var installCopyBtn = document.getElementById("install-copy");
  var copyResetTimer = null;

  function setInstallOs(os) {
    if (!INSTALL_CMDS[os]) return;
    activeOs = os;
    if (installPromptEl) installPromptEl.textContent = INSTALL_CMDS[os].prompt;
    if (installCodeEl) installCodeEl.textContent = INSTALL_CMDS[os].cmd;
    for (var i = 0; i < installTabs.length; i++) {
      var isAct = installTabs[i].getAttribute("data-os") === os;
      installTabs[i].classList.toggle("is-active", isAct);
      installTabs[i].setAttribute("aria-selected", isAct ? "true" : "false");
    }
  }

  for (var it = 0; it < installTabs.length; it++) {
    installTabs[it].addEventListener("click", function () { setInstallOs(this.getAttribute("data-os")); });
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.focus(); ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("copy failed"));
      } catch (err) { reject(err); }
    });
  }

  if (installCopyBtn) {
    installCopyBtn.addEventListener("click", function () {
      var cmdToCopy = activeOs === "local" ? "bash ./install.sh --source ." : INSTALL_CMDS[activeOs].cmd;
      copyTextSafe(cmdToCopy).then(function () {
        installCopyBtn.classList.add("is-copied");
        installCopyBtn.textContent = currentLang === "zh" ? "已复制 ✓" : "Copied ✓";
        if (copyResetTimer) window.clearTimeout(copyResetTimer);
        copyResetTimer = window.setTimeout(function () {
          installCopyBtn.classList.remove("is-copied");
          installCopyBtn.textContent = currentLang === "zh" ? "复制" : "Copy";
        }, 1800);
      }).catch(function () {});
    });
  }

  if (typeof navigator !== "undefined" && /Win/i.test(navigator.platform || navigator.userAgent || "")) {
    setInstallOs("win");
  }

  /* =========================================================================
   * 6. INTERACTIVE PRODUCTION CLI WALKTHROUGH & BILINGUAL SWITCHER
   * ========================================================================= */
  var WALKTHROUGH_STEPS = [
    {
      summary: {
        en: "An operator launches `ef`, connects via kubeconfig, and asks to investigate elevated 503 timeouts. The agent queries only the pure-Python read-only topology & insight kernel and cites immutable `evidence://` IDs.",
        zh: "操作员启动 `ef` 并接入集群，用自然语言发起故障排查。智能体仅调用纯 Python 只读拓扑与洞察内核，输出绑定不可篡改 `evidence://` ID 的根因报告。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "❯ /connect --kubeconfig ~/.kube/config -n shop" },
          { cls: "term-ok", text: "[connected] cluster fingerprint verified · read-only discovery + gated mTLS broker ready" },
          { cls: "term-prompt", text: "❯ Requests to recommendation in namespace shop are timing out. Diagnose and propose a fix." },
          { cls: "term-tool", text: "[read-only] topology_snapshot(ns=\"shop\") -> 19 pods Ready, 0 restarts [evidence://a104]" },
          { cls: "term-tool", text: "[read-only] inspect_network_policies(ns=\"shop\") -> deny-all-recommendation (empty Ingress/Egress) [evidence://c40b]" },
          { cls: "term-ok", text: "[diagnosis | CONFIRMED] NetworkPolicy `deny-all-recommendation` silently drops traffic to recommendation:8085. Cited: [evidence://a104, evidence://c40b]" }
        ],
        zh: [
          { cls: "term-prompt", text: "❯ /connect --kubeconfig ~/.kube/config -n shop" },
          { cls: "term-ok", text: "[已接入] 真实集群指纹已校验 · 只读观测与受控 mTLS Broker 已就绪" },
          { cls: "term-prompt", text: "❯ shop 命名空间 recommendation 服务持续超时，请排查根因并提出受控修复方案。" },
          { cls: "term-tool", text: "[只读核] topology_snapshot(ns=\"shop\") -> 19 个 Pod 全部 Ready，0 重启 [evidence://a104]" },
          { cls: "term-tool", text: "[只读核] inspect_network_policies(ns=\"shop\") -> 发现 deny-all-recommendation（空 Ingress/Egress） [evidence://c40b]" },
          { cls: "term-ok", text: "[根因确证 | CONFIRMED] NetworkPolicy `deny-all-recommendation` 静默阻断 recommendation:8085 流量。证据：[evidence://a104, evidence://c40b]" }
        ]
      }
    },
    {
      summary: {
        en: "Before any cluster write executes, `mitigation_mode_gate` pauses and renders a deterministic 3-field Risk Approval Card (Effect Path, Blast Radius, Reversibility) with CAS `resourceVersion` pinning and GitOps detection.",
        zh: "在任何集群写入执行前，`mitigation_mode_gate` 强制挂起并渲染服务端计算的三字段风险审批卡（作用路径、影响面、可逆性），锁定 CAS `resourceVersion` 并自动检测 GitOps 托管状态。"
      },
      lines: {
        en: [
          { cls: "term-warn", text: "[state] PAUSED — WAITING_FOR_OPERATOR_APPROVAL (0 cluster writes dispatched)" },
          {
            cls: "term-card",
            title: "3-FIELD RISK APPROVAL CARD (1H GRANT · CAS + TOCTOU PROTECTED)",
            text:
              "Approval ID   : apr-786a28a9  (args_hash pinned)\n" +
              "Primitive     : scoped_network_policy_allow\n" +
              "Target        : NetworkPolicy / shop / deny-all-recommendation\n" +
              "Effect Path   : allow_ingress: false -> true, allow_egress: false -> true\n" +
              "Blast Radius  : SINGLE_RESOURCE (service=recommendation pods only)\n" +
              "Reversibility : REVERSIBLE (physical compensation handle staged)\n" +
              "GitOps Check  : Not ArgoCD/Flux managed · CAS resourceVersion=482910"
          },
          { cls: "term-prompt", text: "decision [approve [note] / reject [note] / gitops / cancel]: _" }
        ],
        zh: [
          { cls: "term-warn", text: "[状态] 已暂停 — WAITING_FOR_OPERATOR_APPROVAL（尚未向集群派发任何写入）" },
          {
            cls: "term-card",
            title: "三字段风险审批卡（1 小时有效期 · CAS + TOCTOU 防重放保护）",
            text:
              "审批编号   : apr-786a28a9  （已锁定 args_hash）\n" +
              "受控原语   : scoped_network_policy_allow\n" +
              "精准目标   : NetworkPolicy / shop / deny-all-recommendation\n" +
              "作用路径   : allow_ingress: false -> true, allow_egress: false -> true\n" +
              "影响面     : SINGLE_RESOURCE（仅影响 service=recommendation Pod）\n" +
              "可逆性     : REVERSIBLE（已预置物理回滚补偿句柄）\n" +
              "GitOps 校验: 非 ArgoCD/Flux 托管 · CAS resourceVersion=482910"
          },
          { cls: "term-prompt", text: "输入决策 [approve [说明] / reject [说明] / gitops / cancel]: _" }
        ]
      }
    },
    {
      summary: {
        en: "The operator rejects the first proposal and asks to verify live EndpointSlices first. No write is sent; feedback returns to the agent, which refreshes read-only evidence before re-proposing.",
        zh: "操作员驳回初次提案并要求先核实 EndpointSlice 就绪状态。系统不执行写入，将批注诚实回传，智能体补查最新证据后重新提交方案。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "❯ reject Verify live EndpointSlice readiness for recommendation before modifying the policy." },
          { cls: "term-reject", text: "[approval] REJECTED -> mutation NOT_SENT; operator note returned to reasoning loop." },
          { cls: "term-tool", text: "[read-only] observe_k8s(kind=\"EndpointSlice\", prefix=\"recommendation\") -> 10.244.1.18:8085 ready=true [evidence://ac40]" },
          { cls: "term-warn", text: "[state] Fresh approval card apr-c56d13d9 staged with updated evidence [evidence://ac40] and live resourceVersion." }
        ],
        zh: [
          { cls: "term-prompt", text: "❯ reject 修改策略前请先核实 recommendation 的 EndpointSlice 实时就绪状态。" },
          { cls: "term-reject", text: "[审批回执] 已驳回 (REJECT) -> 变更未派发 (NOT_SENT)，批注已回传推理回路。" },
          { cls: "term-tool", text: "[只读核] observe_k8s(kind=\"EndpointSlice\", prefix=\"recommendation\") -> 10.244.1.18:8085 ready=true [evidence://ac40]" },
          { cls: "term-warn", text: "[状态] 已附带最新证据 [evidence://ac40] 与最新 resourceVersion 重新发起审批 (apr-c56d13d9)。" }
        ]
      }
    },
    {
      summary: {
        en: "On approval, the control plane re-verifies `args_hash`, atomically stamps `consumed_at` (killing replay), checks live `resourceVersion`, and executes a single declarative action via the mTLS Mitigation Broker.",
        zh: "操作员批准后，控制面二次比对 `args_hash`、原子标记 `consumed_at` 杜绝重放、在线校验 `resourceVersion`，随后经 mTLS Mitigation Broker 执行单次声明式受控写。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "❯ approve Verified EndpointSlice and diff; authorize NetworkPolicy update." },
          { cls: "term-ok", text: "[approval] APPROVED (apr-c56d13d9) · args_hash match · consumed_at stamped atomically" },
          { cls: "term-tool", text: "[mTLS broker] Live CAS resourceVersion=482910 verified -> applying scoped_network_policy_allow" },
          { cls: "term-ok", text: "[broker] dispatch_state=ACKNOWLEDGED | effect_state=APPLIED" },
          { cls: "term-think", text: "[verifier] Entering independent non-LLM 3-layer Soak verification window..." }
        ],
        zh: [
          { cls: "term-prompt", text: "❯ approve 已核实 EndpointSlice 与变更差异，授权放通该策略。" },
          { cls: "term-ok", text: "[审批回执] 已批准 (apr-c56d13d9) · args_hash 核验通过 · consumed_at 已原子标记防重放" },
          { cls: "term-tool", text: "[mTLS Broker] 在线 CAS resourceVersion=482910 校验通过 -> 执行 scoped_network_policy_allow" },
          { cls: "term-ok", text: "[Broker] dispatch_state=ACKNOWLEDGED | effect_state=APPLIED" },
          { cls: "term-think", text: "[独立验证] 进入非模型 3 层 Soak 稳态验证窗口（禁止模型自评）……" }
        ]
      }
    },
    {
      summary: {
        en: "An independent non-LLM Verifier checks resource convergence and live service probes, outputting five separate statuses so operators never mistake a dispatched write for verified business recovery.",
        zh: "独立非模型 Verifier 核查资源收敛与服务探针，输出五维独立状态，确保“变更已派发”与“业务已恢复”永远严格区分。"
      },
      lines: {
        en: [
          { cls: "term-tool", text: "[soak verifier] Layer 1: NetworkPolicy resource convergence............. PASS" },
          { cls: "term-tool", text: "[soak verifier] Layer 2: Pod / EndpointSlice stability window........... PASS" },
          { cls: "term-tool", text: "[soak verifier] Layer 3: Service reachability (recommendation:8085)..... 0 -> 1 PASS" },
          { cls: "term-ok", text: "[audit] Append-only ledger sealed · run `/export-report` for offline HTML report." },
          {
            cls: "term-status-bar",
            text: "FIVE-STATUS VERDICT (NEVER COLLAPSED TO SINGLE PASS/FAIL)\n" +
                  "  Diagnosis    : CONFIRMED\n" +
                  "  Repair       : APPLIED\n" +
                  "  Verification : VERIFIED (3-layer independent Soak)\n" +
                  "  Rollback     : NOT_REQUIRED (compensation handle preserved)\n" +
                  "  Overall      : CLOSED_AUDITED"
          }
        ],
        zh: [
          { cls: "term-tool", text: "[Soak 验证] 第 1 层：NetworkPolicy 资源收敛校验......................... PASS" },
          { cls: "term-tool", text: "[Soak 验证] 第 2 层：Pod / EndpointSlice 稳态防抖窗口.................... PASS" },
          { cls: "term-tool", text: "[Soak 验证] 第 3 层：服务业务探针连通性 (recommendation:8085)............ 0 -> 1 PASS" },
          { cls: "term-ok", text: "[审计封存] Append-Only 证据链已封签 · 可执行 `/export-report` 导出离线 HTML 战报。" },
          {
            cls: "term-status-bar",
            text: "五维独立状态汇总（绝不压缩为单一 PASS/FAIL）\n" +
                  "  诊断状态 (Diagnosis)    : CONFIRMED\n" +
                  "  修复状态 (Repair)       : APPLIED\n" +
                  "  验证状态 (Verification) : VERIFIED（独立三层 Soak 稳态验证）\n" +
                  "  回滚状态 (Rollback)     : NOT_REQUIRED（物理回滚句柄已保留）\n" +
                  "  综合状态 (Overall)      : CLOSED_AUDITED"
          }
        ]
      }
    }
  ];

  var currentStep = 0;
  var playTimer = null;
  var langButtons = document.querySelectorAll(".lang-btn");
  var tabs = document.querySelectorAll(".wt-tab");
  var prevBtn = document.getElementById("wt-prev");
  var nextBtn = document.getElementById("wt-next");
  var playBtn = document.getElementById("wt-play");
  var counterEl = document.getElementById("wt-counter");
  var summaryEl = document.getElementById("wt-summary");
  var terminalEl = document.getElementById("wt-terminal");

  function renderStep(stepIdx) {
    currentStep = ((stepIdx % WALKTHROUGH_STEPS.length) + WALKTHROUGH_STEPS.length) % WALKTHROUGH_STEPS.length;
    var step = WALKTHROUGH_STEPS[currentStep];
    if (counterEl) counterEl.textContent = (currentLang === "zh" ? "步骤 " : "Step ") + (currentStep + 1) + " / " + WALKTHROUGH_STEPS.length;
    if (summaryEl) summaryEl.textContent = step.summary[currentLang];
    if (terminalEl) {
      terminalEl.innerHTML = "";
      var lines = step.lines[currentLang];
      for (var i = 0; i < lines.length; i++) {
        var ln = lines[i];
        var div = document.createElement("div");
        div.className = ln.cls;
        if (ln.title) {
          var titleDiv = document.createElement("div");
          titleDiv.className = "term-card-title";
          titleDiv.textContent = ln.title;
          div.appendChild(titleDiv);
          var bodySpan = document.createElement("div");
          bodySpan.textContent = ln.text;
          div.appendChild(bodySpan);
        } else {
          div.textContent = ln.text;
        }
        terminalEl.appendChild(div);
      }
    }
    for (var j = 0; j < tabs.length; j++) {
      var active = j === currentStep;
      tabs[j].classList.toggle("is-active", active);
      tabs[j].setAttribute("aria-selected", active ? "true" : "false");
    }
  }

  function updatePlayButtonLabel() {
    if (!playBtn) return;
    if (playTimer !== null) {
      playBtn.textContent = currentLang === "zh" ? "停止演示" : "Stop";
      playBtn.classList.add("is-playing");
    } else {
      playBtn.textContent = currentLang === "zh" ? "自动演示" : "Auto Play";
      playBtn.classList.remove("is-playing");
    }
  }

  function stopWalkthroughPlay() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
      updatePlayButtonLabel();
    }
  }

  function setLanguage(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title =
      currentLang === "zh"
        ? "EnterpriseFlow — 证据驱动的开源自治 Kubernetes 运维智能体"
        : "EnterpriseFlow — Evidence-Driven Autonomous Kubernetes SRE Agent";

    var nodes = document.querySelectorAll("[data-en][data-zh]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = nodes[i].getAttribute(currentLang === "zh" ? "data-zh" : "data-en");
    }
    for (var j = 0; j < langButtons.length; j++) {
      var active = langButtons[j].getAttribute("data-lang") === currentLang;
      langButtons[j].classList.toggle("is-active", active);
      langButtons[j].setAttribute("aria-pressed", active ? "true" : "false");
    }

    updateFissionToggleLabel();
    updatePlayButtonLabel();
    renderStep(currentStep);
    if (typeof window.efSetDemoLang === "function") window.efSetDemoLang(currentLang);
    try { window.localStorage.setItem("ef_site_lang", currentLang); } catch (_e) {}
  }

  for (var lb = 0; lb < langButtons.length; lb++) {
    langButtons[lb].addEventListener("click", function () { setLanguage(this.getAttribute("data-lang")); });
  }
  for (var tb = 0; tb < tabs.length; tb++) {
    tabs[tb].addEventListener("click", function () {
      stopWalkthroughPlay();
      renderStep(parseInt(this.getAttribute("data-step"), 10) || 0);
    });
  }
  if (prevBtn) prevBtn.addEventListener("click", function () { stopWalkthroughPlay(); renderStep(currentStep - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { stopWalkthroughPlay(); renderStep(currentStep + 1); });
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      if (playTimer !== null) stopWalkthroughPlay();
      else { playTimer = window.setInterval(function () { renderStep(currentStep + 1); }, 3800); updatePlayButtonLabel(); }
    });
  }

  var initialLang = "en";
  try {
    var saved = window.localStorage.getItem("ef_site_lang");
    if (saved === "zh" || saved === "en") initialLang = saved;
    else if (navigator.language && navigator.language.toLowerCase().indexOf("zh") === 0) initialLang = "zh";
  } catch (_e) {}
  setLanguage(initialLang);
})();
