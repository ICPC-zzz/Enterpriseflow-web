/* EnterpriseFlow Project Page
 * 1. Continuous Hero EF Pixel-Key Animation:
 *    EF Pixel Key unlocks door -> door vanishes -> splits into E & F -> shatters into EnterpriseFlow
 * 2. Subtle Ambient Telemetry-Flow Canvas Background
 * 3. Bilingual Switcher (EN / 中文) & Interactive Production Walkthrough
 */
(function () {
  "use strict";

  var REDUCED_MOTION =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var currentLang = "en";

  /* =========================================================================
   * 1. LOOPING HERO EF PIXEL-KEY STAGE
   *    EF Key unlocks pixel door -> door dissolves -> splits into E & F ->
   *    shatters & reassembles into EnterpriseFlow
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

    // Exact 29x16 pixel grid sampled from the uploaded EF pixel-key logo:
    // 'E' = black mirrored key bow (flips horizontally -> upright E)
    // 'F' = cobalt horizontal key blade & teeth (rotates -90deg -> upright F)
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

    var cssW = 840;
    var cssH = 184;
    var lastStageW = 0;
    var scene = null;
    var isVisible = true;
    var cycleMs = 10200;
    var virtualTime = REDUCED_MOTION ? 7400 : 0;
    var lastFrameTs = null;
    var resizeTimer = null;

    // Timeline milestones (ms)
    var T_APPROACH = 850;
    var T_INSERT = 1200;
    var T_TURN_END = 1750;
    var T_OPEN_END = 2550;
    var T_DISSOLVE_END = 3150;
    var T_SPLIT_CHARGE = 3450;
    var T_SPLIT_END = 4300;
    var T_EF_HOLD_END = 4850;
    var T_SHATTER_PEAK = 5650;
    var T_WORD_LOCK = 6600;
    var T_WORD_HOLD_END = 9350;

    function clamp01(v) {
      return v < 0 ? 0 : v > 1 ? 1 : v;
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function easeInOutQuart(t) {
      return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
    }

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
          var idx = (y * width + x) * 4;
          if (img[idx + 3] > 110) {
            pts.push({ x: x, y: y });
          }
        }
      }
      return pts;
    }

    function buildDoorTiles(doorX, doorY, cell) {
      var tiles = [];
      for (var r = 0; r < DOOR_H; r++) {
        for (var c = 0; c < DOOR_W; c++) {
          var isOuter = r < 2 || c < 2 || c >= DOOR_W - 2;
          var isBase = r === DOOR_H - 1;
          var isLed = r === 1 && c >= 6 && c <= 9;
          if (isOuter || isBase) {
            var color = "#1e293b";
            if (isBase) color = "#334155";
            else if (r === 1 || c === 1 || c === DOOR_W - 2) color = "#334155";
            tiles.push({
              c: c,
              r: r,
              part: isLed ? "led" : "frame",
              color: color,
              vx: (c - DOOR_W * 0.5) * (1.5 + Math.random() * 2.2) * cell * 0.16,
              vy: (-12 - Math.random() * 26) * (cell / 4.5),
              delay: Math.random() * 0.35
            });
          } else {
            // Door leaf pixel (inner area: c in [2..13], r in [2..24])
            var lc = c - 2;
            var lr = r - 2;
            var leafW = DOOR_W - 4; // 12
            var leafH = DOOR_H - 3; // 23
            var panelColor = "#f1f5f9";
            var isBorder = lc === 0 || lc === leafW - 1 || lr === 0 || lr === leafH - 1;
            var isUpperInset = lc >= 2 && lc <= leafW - 3 && lr >= 2 && lr <= 8;
            var isLowerInset = lc >= 2 && lc <= leafW - 3 && lr >= 14 && lr <= 20;
            var isInsetRim =
              (isUpperInset && (lc === 2 || lc === leafW - 3 || lr === 2 || lr === 8)) ||
              (isLowerInset && (lc === 2 || lc === leafW - 3 || lr === 14 || lr === 20));
            var isEscutcheon = lc >= 1 && lc <= 3 && lr >= 9 && lr <= 13;
            var isKeyhole = lc === 2 && (lr === 10 || lr === 11 || lr === 12);
            var isBolt = lc === 0 && lr >= 10 && lr <= 12;

            if (isKeyhole) {
              panelColor = "#0f172a";
            } else if (isEscutcheon) {
              panelColor = "#475569";
            } else if (isBolt) {
              panelColor = "#64748b";
            } else if (isBorder) {
              panelColor = "#94a3b8";
            } else if (isInsetRim) {
              panelColor = "#cbd5e1";
            } else if (isUpperInset || isLowerInset) {
              panelColor = "#e2e8f0";
            }

            tiles.push({
              c: c,
              r: r,
              lc: lc,
              lr: lr,
              part: isKeyhole ? "keyhole" : isBolt ? "bolt" : "leaf",
              color: panelColor,
              vx: (1.5 + Math.random() * 4.5) * cell * 0.35,
              vy: (-10 - Math.random() * 24) * (cell / 4.5),
              delay: Math.random() * 0.38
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
      var cell = Math.max(3.0, Math.min(5.0, Math.min(width / 96, height / 34)));
      var tile = Math.max(2.3, cell * 0.84);

      // Door placement: slightly right of center so Key + Door compose symmetrically
      var doorX = Math.round(cx + 7.5 * cell);
      var doorY = Math.round(cy - (DOOR_H * 0.5) * cell);
      var keyholeX = doorX + 4.5 * cell;
      var keyholeY = cy;

      // Key center positions across choreography
      var keyEnterX = Math.max(cx - width * 0.44, doorX - 38 * cell);
      var keyPoiseX = doorX - 16.5 * cell;
      var keyInsertX = doorX - 8.5 * cell;
      var keyCenterX = cx;

      // Upright separated E and F centers (after split & rotate/flip)
      var uprightECx = cx - 10.5 * cell;
      var uprightECy = cy;
      var uprightFCx = cx + 9.5 * cell;
      var uprightFCy = cy + 0.25 * cell;

      // Build key pixel records from exact 29x16 grid
      var keyE = [];
      var keyF = [];
      var bluePalette = ["#2267ea", "#1f5fe0", "#2970f2", "#1d58d8"];

      for (var r = 0; r < KEY_ROWS; r++) {
        var rowStr = KEY_GRID[r];
        for (var c = 0; c < KEY_COLS; c++) {
          var ch = rowStr.charAt(c);
          if (ch === "E") {
            var edx = c - E_LOCAL_CX;
            var edy = r - E_LOCAL_CY;
            // Upright E = horizontally flipped around E_LOCAL_CX
            var upEx = uprightECx + -edx * cell;
            var upEy = uprightECy + edy * cell;
            keyE.push({
              c: c,
              r: r,
              dx: edx,
              dy: edy,
              kx: (c - 14.5) * cell,
              ky: (r - 7.5) * cell,
              upX: upEx,
              upY: upEy,
              color: "#0f172a",
              jitter: (c * 13 + r * 7) % 17
            });
          } else if (ch === "F") {
            var fdx = c - F_LOCAL_CX;
            var fdy = r - F_LOCAL_CY;
            // Upright F = rotated -90deg CCW around F_LOCAL_CX, F_LOCAL_CY:
            // x' = +fdy, y' = -fdx
            var upFx = uprightFCx + fdy * cell;
            var upFy = uprightFCy + -fdx * cell;
            keyF.push({
              c: c,
              r: r,
              dx: fdx,
              dy: fdy,
              kx: (c - 14.5) * cell,
              ky: (r - 7.5) * cell,
              upX: upFx,
              upY: upFy,
              color: bluePalette[(c * 3 + r * 5) % bluePalette.length],
              jitter: (c * 11 + r * 9) % 19
            });
          }
        }
      }

      // Target wordmark: "Enterprise" (ink) + "Flow" (logo royal blue)
      var fontSize = Math.max(20, Math.min(70, Math.floor(width / 10.4)));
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

      var targetE = sampleOffscreenPixels(
        width,
        height,
        function (c) {
          c.font = fontSpec;
          c.textBaseline = "middle";
          c.fillStyle = "#0f172a";
          c.fillText("Enterprise", startX, cy);
        },
        gap
      );

      var targetF = sampleOffscreenPixels(
        width,
        height,
        function (c) {
          c.font = fontSpec;
          c.textBaseline = "middle";
          c.fillStyle = "#2267ea";
          c.fillText("Flow", startX + wEnt, cy);
        },
        gap
      );

      var wordPixelSize = Math.max(2.5, gap - 0.6);
      var shards = [];

      function pairShards(srcPixels, targets, colorHex, biasX, groupCx) {
        if (!srcPixels.length || !targets.length) return;
        for (var i = 0; i < targets.length; i++) {
          var src = srcPixels[i % srcPixels.length];
          var tgt = targets[i];
          var sx = src.upX;
          var sy = src.upY;
          var ang = Math.atan2(sy - cy, sx - groupCx) + (Math.random() - 0.5) * 1.35;
          var burstDist = 28 + Math.random() * Math.min(130, width * 0.17);
          var mx = sx + Math.cos(ang) * burstDist + biasX * (16 + Math.random() * 28);
          var my = sy + Math.sin(ang) * burstDist * 0.82 + (Math.random() - 0.5) * 34;
          shards.push({
            sx: sx,
            sy: sy,
            mx: mx,
            my: my,
            tx: tgt.x,
            ty: tgt.y,
            dxFade: (Math.random() - 0.5) * 24,
            dyFade: -8 - Math.random() * 22,
            color: colorHex,
            delay: Math.random() * 0.16,
            jitter: Math.random() * Math.PI * 2
          });
        }
      }

      pairShards(keyE, targetE, "#0f172a", -1, uprightECx);
      pairShards(keyF, targetF, "#2267ea", 1, uprightFCx);

      // Spark bursts: (1) keyhole unlock sparks, (2) E|F seam split sparks, (3) shatter sparks
      var unlockSparks = [];
      for (var u = 0; u < 24; u++) {
        var ua = Math.random() * Math.PI * 2;
        var ud = 16 + Math.random() * (cell * 11);
        unlockSparks.push({
          x0: keyholeX,
          y0: keyholeY,
          x1: keyholeX + Math.cos(ua) * ud,
          y1: keyholeY + Math.sin(ua) * ud,
          color: u % 2 === 0 ? "#10b981" : "#2267ea",
          size: tile * (0.65 + Math.random() * 0.35),
          delay: Math.random() * 0.12
        });
      }

      var seamX = keyCenterX - 2.5 * cell;
      var splitSparks = [];
      for (var s = 0; s < 22; s++) {
        var sy0 = cy + (Math.random() - 0.5) * (6 * cell);
        var sa = (Math.random() < 0.5 ? -Math.PI * 0.5 : Math.PI * 0.5) + (Math.random() - 0.5) * 1.1;
        var sd = 18 + Math.random() * (cell * 10);
        splitSparks.push({
          x0: seamX + (Math.random() - 0.5) * cell,
          y0: sy0,
          x1: seamX + Math.cos(sa) * sd,
          y1: sy0 + Math.sin(sa) * sd,
          color: s % 3 === 0 ? "#10b981" : "#3b82f6",
          size: tile * 0.72,
          delay: Math.random() * 0.12
        });
      }

      var shatterSparks = [];
      for (var k = 0; k < 34; k++) {
        var fromE = k % 2 === 0;
        var bx = (fromE ? uprightECx : uprightFCx) + (Math.random() - 0.5) * (10 * cell);
        var by = cy + (Math.random() - 0.5) * (14 * cell);
        var ka = Math.random() * Math.PI * 2;
        var kd = 36 + Math.random() * Math.min(120, width * 0.15);
        shatterSparks.push({
          x0: bx,
          y0: by,
          x1: bx + Math.cos(ka) * kd,
          y1: by + Math.sin(ka) * kd * 0.75,
          color: k % 3 === 0 ? "#059669" : "#2267ea",
          size: wordPixelSize * 0.9,
          delay: Math.random() * 0.1
        });
      }

      return {
        cx: cx,
        cy: cy,
        cell: cell,
        tile: tile,
        wordPixelSize: wordPixelSize,
        doorX: doorX,
        doorY: doorY,
        keyholeX: keyholeX,
        keyholeY: keyholeY,
        keyEnterX: keyEnterX,
        keyPoiseX: keyPoiseX,
        keyInsertX: keyInsertX,
        keyCenterX: keyCenterX,
        uprightECx: uprightECx,
        uprightECy: uprightECy,
        uprightFCx: uprightFCx,
        uprightFCy: uprightFCy,
        seamX: seamX,
        keyE: keyE,
        keyF: keyF,
        doorTiles: buildDoorTiles(doorX, doorY, cell),
        shards: shards,
        unlockSparks: unlockSparks,
        splitSparks: splitSparks,
        shatterSparks: shatterSparks
      };
    }

    function drawSparks(list, u) {
      if (u <= 0 || u >= 1) return;
      for (var i = 0; i < list.length; i++) {
        var sp = list[i];
        var lu = clamp01((u - sp.delay) / Math.max(0.2, 1 - sp.delay));
        if (lu <= 0 || lu >= 1) continue;
        var e = easeOutCubic(lu);
        var x = sp.x0 + (sp.x1 - sp.x0) * e;
        var y = sp.y0 + (sp.y1 - sp.y0) * e;
        var sz = sp.size * (1 - lu * 0.45);
        ctx.globalAlpha = Math.max(0, 1 - lu);
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(x - sz * 0.5), Math.round(y - sz * 0.5), sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    function drawDoor(sc, openRatio, unlocked, dissolveU, fadeInAlpha) {
      var cell = sc.cell;
      var tile = sc.tile;
      var doorX = sc.doorX;
      var doorY = sc.doorY;
      var innerX = doorX + 2 * cell;
      var innerY = doorY + 2 * cell;
      var innerW = (DOOR_W - 4) * cell;
      var innerH = (DOOR_H - 3) * cell;
      var hingeX = innerX + innerW;
      var baseAlpha = fadeInAlpha * (1 - dissolveU);

      // Luminous portal revealed behind opening door leaf
      if (openRatio > 0.02 && baseAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, openRatio * 1.15) * baseAlpha;
        var portalGrad = ctx.createLinearGradient(innerX, innerY, innerX + innerW, innerY + innerH);
        portalGrad.addColorStop(0, "rgba(34, 103, 234, 0.24)");
        portalGrad.addColorStop(0.55, "rgba(16, 185, 129, 0.22)");
        portalGrad.addColorStop(1, "rgba(255, 255, 255, 0.92)");
        ctx.fillStyle = portalGrad;
        ctx.fillRect(innerX, innerY, innerW, innerH);

        // Crisp pixel light rays streaming leftward through the open doorway
        var rayCount = 4;
        for (var ry = 0; ry < rayCount; ry++) {
          var rayY = innerY + (ry + 0.65) * (innerH / rayCount);
          var rayLen = (5 + (ry % 2) * 3) * cell * openRatio;
          var rGrad = ctx.createLinearGradient(innerX + innerW * 0.3, rayY, innerX - rayLen, rayY);
          rGrad.addColorStop(0, "rgba(16, 185, 129, 0.26)");
          rGrad.addColorStop(1, "rgba(34, 103, 234, 0)");
          ctx.fillStyle = rGrad;
          ctx.fillRect(innerX - rayLen, rayY - cell * 0.7, rayLen + innerW * 0.4, cell * 1.4);
        }
        ctx.restore();
      }

      // Leaf swings around right inner hinge: cos(0..78deg)
      var openAngle = openRatio * 1.36;
      var leafScaleX = Math.max(0.14, Math.cos(openAngle));
      var doorTiles = sc.doorTiles;

      for (var i = 0; i < doorTiles.length; i++) {
        var dt = doorTiles[i];
        var dLocal = dissolveU > 0 ? clamp01((dissolveU - dt.delay) / Math.max(0.2, 1 - dt.delay)) : 0;
        var alpha = fadeInAlpha * (1 - dLocal);
        if (alpha <= 0.01) continue;

        var px, py, tw;
        if (dt.part === "frame" || dt.part === "led") {
          px = doorX + dt.c * cell;
          py = doorY + dt.r * cell;
          tw = tile;
        } else {
          // Retract bolt slightly when unlocked
          var boltShift = dt.part === "bolt" && unlocked ? cell * 0.7 : 0;
          var localOffsetFromHinge = (DOOR_W - 4 - dt.lc) * cell - boltShift;
          px = hingeX - localOffsetFromHinge * leafScaleX;
          py = doorY + dt.r * cell;
          tw = Math.max(1.5, tile * leafScaleX);
        }

        if (dLocal > 0) {
          var de = easeOutCubic(dLocal);
          px += dt.vx * de * 3.2;
          py += dt.vy * de;
        }

        var fill = dt.color;
        if (dt.part === "led") {
          fill = unlocked ? "#10b981" : "#f59e0b";
        } else if (dt.part === "leaf" && openRatio > 0.15 && dt.color === "#f1f5f9") {
          fill = "#e2e8f0";
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.fillRect(px, py, tw, tile);
      }

      // Soft emerald halo on lintel LED right after unlock
      if (unlocked && baseAlpha > 0.05) {
        ctx.save();
        ctx.globalAlpha = 0.25 * baseAlpha;
        ctx.fillStyle = "#10b981";
        ctx.fillRect(doorX + 5.5 * cell, doorY + 0.5 * cell, 5 * cell, 2 * cell);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    function drawAssembledKey(sc, keyCx, keyCy, scaleY, clipRightX, alpha, vibAmp, elapsed) {
      var tile = sc.tile;
      var sy = Math.max(0.22, scaleY);
      var tileH = Math.max(1.8, tile * sy);

      function renderSet(list, isE) {
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          var vx = vibAmp > 0 ? Math.sin(elapsed * 0.08 + p.jitter) * vibAmp : 0;
          var vy = vibAmp > 0 ? Math.cos(elapsed * 0.07 + p.jitter) * vibAmp : 0;
          var wx = keyCx + p.kx + vx;
          var wy = keyCy + p.ky * sy + vy;
          if (clipRightX !== null && wx > clipRightX) continue;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = isE && sy < 0.55 ? "#1e293b" : p.color;
          ctx.fillRect(wx - tile * 0.5, wy - tileH * 0.5, tile, tileH);
        }
      }

      renderSet(sc.keyE, true);
      renderSet(sc.keyF, false);
      ctx.globalAlpha = 1;
    }

    function drawSplitEF(sc, splitU, vibAmp, elapsed) {
      var cell = sc.cell;
      var tile = sc.tile;
      var e = easeInOutCubic(splitU);

      // Black E: slides left & performs clean horizontal flip (mirrored -> upright E)
      var eStartX = sc.keyCenterX + (E_LOCAL_CX - 14.5) * cell;
      var eStartY = sc.cy + (E_LOCAL_CY - 7.5) * cell;
      var curECx = eStartX + (sc.uprightECx - eStartX) * e;
      var curECy = eStartY + (sc.uprightECy - eStartY) * e;
      var flipCos = Math.cos(e * Math.PI); // +1 (key bow) -> -1 (upright E)
      var tileW = Math.max(1.5, tile * Math.max(0.24, Math.abs(flipCos)));

      for (var i = 0; i < sc.keyE.length; i++) {
        var pe = sc.keyE[i];
        var vx = vibAmp > 0 ? Math.sin(elapsed * 0.09 + pe.jitter) * vibAmp : 0;
        var vy = vibAmp > 0 ? Math.cos(elapsed * 0.08 + pe.jitter) * vibAmp : 0;
        var wx = curECx + pe.dx * cell * flipCos + vx;
        var wy = curECy + pe.dy * cell + vy;
        ctx.fillStyle = Math.abs(flipCos) < 0.35 ? "#334155" : pe.color;
        ctx.fillRect(wx - tileW * 0.5, wy - tile * 0.5, tileW, tile);
      }

      // Blue F: slides right & rotates -90deg CCW (horizontal blade -> upright F)
      var fStartX = sc.keyCenterX + (F_LOCAL_CX - 14.5) * cell;
      var fStartY = sc.cy + (F_LOCAL_CY - 7.5) * cell;
      var curFCx = fStartX + (sc.uprightFCx - fStartX) * e;
      var curFCy = fStartY + (sc.uprightFCy - fStartY) * e;
      var theta = -e * (Math.PI * 0.5);
      var cosT = Math.cos(theta);
      var sinT = Math.sin(theta);

      for (var j = 0; j < sc.keyF.length; j++) {
        var pf = sc.keyF[j];
        var vx2 = vibAmp > 0 ? Math.sin(elapsed * 0.09 + pf.jitter) * vibAmp : 0;
        var vy2 = vibAmp > 0 ? Math.cos(elapsed * 0.08 + pf.jitter) * vibAmp : 0;
        var rx = (pf.dx * cosT - pf.dy * sinT) * cell;
        var ry = (pf.dx * sinT + pf.dy * cosT) * cell;
        var wx2 = curFCx + rx + vx2;
        var wy2 = curFCy + ry + vy2;
        ctx.fillStyle = pf.color;
        ctx.fillRect(wx2 - tile * 0.5, wy2 - tile * 0.5, tile, tile);
      }
    }

    function renderAt(t) {
      if (!scene) return;
      var sc = scene;
      var elapsed = ((t % cycleMs) + cycleMs) % cycleMs;
      ctx.clearRect(0, 0, cssW, cssH);

      // Phase 1: Key glides in & unlocks door (0 .. T_OPEN_END)
      if (elapsed < T_DISSOLVE_END) {
        var unlocked = elapsed >= T_INSERT + (T_TURN_END - T_INSERT) * 0.5;
        var openRatio =
          elapsed < T_TURN_END
            ? 0
            : elapsed < T_OPEN_END
              ? easeInOutCubic((elapsed - T_TURN_END) / (T_OPEN_END - T_TURN_END))
              : 1;
        var dissolveU =
          elapsed < T_OPEN_END
            ? 0
            : clamp01((elapsed - T_OPEN_END) / (T_DISSOLVE_END - T_OPEN_END));

        drawDoor(sc, openRatio, unlocked, dissolveU, 1);

        var keyX = sc.keyCenterX;
        var keyAlpha = 1;
        var keyScaleY = 1;
        var clipX = null;

        if (elapsed < T_APPROACH) {
          var appU = clamp01(elapsed / T_APPROACH);
          keyX = sc.keyEnterX + (sc.keyPoiseX - sc.keyEnterX) * easeOutCubic(appU);
          keyAlpha = clamp01(elapsed / 220);
        } else if (elapsed < T_INSERT) {
          var insU = easeInOutCubic((elapsed - T_APPROACH) / (T_INSERT - T_APPROACH));
          keyX = sc.keyPoiseX + (sc.keyInsertX - sc.keyPoiseX) * insU;
          clipX = sc.keyholeX + sc.cell * 0.3;
        } else if (elapsed < T_TURN_END) {
          keyX = sc.keyInsertX;
          clipX = sc.keyholeX + sc.cell * 0.3;
          var turnU = clamp01((elapsed - T_INSERT) / (T_TURN_END - T_INSERT));
          keyScaleY = 0.24 + 0.76 * Math.abs(Math.cos(turnU * Math.PI));
        } else if (elapsed < T_OPEN_END) {
          // Pull key cleanly back out of the lock as the door swings open
          var pullU = easeInOutCubic((elapsed - T_TURN_END) / (T_OPEN_END - T_TURN_END));
          keyX = sc.keyInsertX + (sc.keyPoiseX - sc.keyInsertX) * pullU;
          if (pullU < 0.45 && openRatio < 0.25) {
            clipX = sc.keyholeX + sc.cell * 0.3;
          }
        } else {
          // As the open door dissolves away, EF key glides gracefully to stage center
          var centerU = easeInOutCubic((elapsed - T_OPEN_END) / (T_DISSOLVE_END - T_OPEN_END));
          keyX = sc.keyPoiseX + (sc.keyCenterX - sc.keyPoiseX) * centerU;
        }

        drawAssembledKey(sc, keyX, sc.cy, keyScaleY, clipX, keyAlpha, 0, elapsed);

        // Keyhole unlock spark burst
        var unlockClickT = T_INSERT + (T_TURN_END - T_INSERT) * 0.5;
        if (elapsed >= unlockClickT && elapsed < unlockClickT + 720) {
          drawSparks(sc.unlockSparks, (elapsed - unlockClickT) / 720);
        }
        return;
      }

      // Phase 2: Seam charge on centered EF key (T_DISSOLVE_END .. T_SPLIT_CHARGE)
      if (elapsed < T_SPLIT_CHARGE) {
        var chU = clamp01((elapsed - T_DISSOLVE_END) / (T_SPLIT_CHARGE - T_DISSOLVE_END));
        drawAssembledKey(sc, sc.keyCenterX, sc.cy, 1, null, 1, chU * 1.8, elapsed);

        // Vertical seam energy flash between E and F
        ctx.save();
        ctx.strokeStyle = "rgba(34, 103, 234, " + (chU * 0.65).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sc.seamX, sc.cy - 9 * sc.cell);
        ctx.lineTo(sc.seamX, sc.cy + 9 * sc.cell);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Phase 3: Key splits into upright E and F (T_SPLIT_CHARGE .. T_EF_HOLD_END)
      if (elapsed < T_EF_HOLD_END) {
        var splitU =
          elapsed < T_SPLIT_END
            ? clamp01((elapsed - T_SPLIT_CHARGE) / (T_SPLIT_END - T_SPLIT_CHARGE))
            : 1;
        var preShatterVib =
          elapsed > T_EF_HOLD_END - 210
            ? clamp01((elapsed - (T_EF_HOLD_END - 210)) / 210) * 2.1
            : 0;
        drawSplitEF(sc, splitU, preShatterVib, elapsed);

        if (elapsed < T_SPLIT_CHARGE + 680) {
          drawSparks(sc.splitSparks, (elapsed - T_SPLIT_CHARGE) / 680);
        }
        return;
      }

      // Phase 4: Shatter E & F -> Magnetic Reassembly -> EnterpriseFlow -> Seamless Loop
      var shards = sc.shards;
      for (var i = 0; i < shards.length; i++) {
        var p = shards[i];
        var x = p.tx;
        var y = p.ty;
        var sz = sc.wordPixelSize;
        var alpha = 1;

        if (elapsed < T_SHATTER_PEAK) {
          var bStart = T_EF_HOLD_END + p.delay * 160;
          var bSpan = Math.max(180, T_SHATTER_PEAK - bStart);
          var bU = clamp01((elapsed - bStart) / bSpan);
          var bE = easeOutCubic(bU);
          x = p.sx + (p.mx - p.sx) * bE;
          y = p.sy + (p.my - p.sy) * bE;
          if (bU > 0.05 && bU < 0.94) {
            x = Math.round(x / 2) * 2;
            y = Math.round(y / 2) * 2;
          }
          sz = sc.tile + (sc.wordPixelSize - sc.tile) * bE;
          sz = sz * (1 + Math.sin(bU * Math.PI) * 0.22);
        } else if (elapsed < T_WORD_LOCK) {
          var fStart = T_SHATTER_PEAK + p.delay * 140;
          var fSpan = Math.max(220, T_WORD_LOCK - fStart);
          var fU = clamp01((elapsed - fStart) / fSpan);
          var fE = easeInOutQuart(fU);
          x = p.mx + (p.tx - p.mx) * fE;
          y = p.my + (p.ty - p.my) * fE;
          if (fU > 0.06 && fU < 0.88) {
            x = Math.round(x / 2) * 2;
            y = Math.round(y / 2) * 2;
          }
        } else if (elapsed < T_WORD_HOLD_END) {
          x = p.tx;
          y = p.ty;
        } else {
          // Graceful pixel mist fade-out before next cycle
          var fadeU = clamp01((elapsed - T_WORD_HOLD_END) / 520);
          var fadeE = easeOutCubic(fadeU);
          x = p.tx + p.dxFade * fadeE;
          y = p.ty + p.dyFade * fadeE;
          alpha = Math.max(0, 1 - fadeU);
        }

        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, sz, sz);
      }
      ctx.globalAlpha = 1;

      // Shatter fission sparks right after E & F break apart
      if (elapsed >= T_EF_HOLD_END && elapsed < T_EF_HOLD_END + 820) {
        drawSparks(sc.shatterSparks, (elapsed - T_EF_HOLD_END) / 820);
      }

      // Subtle verification sheen sweep across EnterpriseFlow right after lock-in
      if (elapsed >= T_WORD_LOCK && elapsed < T_WORD_LOCK + 580) {
        var gU = (elapsed - T_WORD_LOCK) / 580;
        var gx = cssW * (0.08 + gU * 0.84);
        var grad = ctx.createLinearGradient(gx - 38, 0, gx + 38, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, "rgba(255,255,255,0.52)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(gx - 38, 0, 76, cssH);
      }

      // Materialize fresh closed pixel door cleanly at tail of cycle for seamless loop
      if (elapsed >= T_WORD_HOLD_END + 260) {
        var doorIn = clamp01((elapsed - (T_WORD_HOLD_END + 260)) / (cycleMs - (T_WORD_HOLD_END + 260)));
        drawDoor(sc, 0, false, 0, easeOutCubic(doorIn));
      }
    }

    function resizeCanvas(force) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = fissionStageEl.getBoundingClientRect();
      var availW = Math.floor(rect.width - 20);
      var nextW = Math.min(840, Math.max(220, availW));
      if (!force && lastStageW > 0 && Math.abs(nextW - lastStageW) < 2) {
        return;
      }
      lastStageW = nextW;
      cssW = nextW;
      cssH = cssW < 520 ? 126 : 184;
      fissionCanvas.style.width = cssW + "px";
      fissionCanvas.style.height = cssH + "px";
      fissionCanvas.width = Math.floor(cssW * dpr);
      fissionCanvas.height = Math.floor(cssH * dpr);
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
      var io = new IntersectionObserver(
        function (entries) {
          isVisible = entries[0] ? entries[0].isIntersecting : true;
        },
        { threshold: 0.05 }
      );
      io.observe(fissionStageEl);
    }

    if (fissionToggleBtn) {
      fissionToggleBtn.addEventListener("click", function () {
        fissionPaused = !fissionPaused;
        lastFrameTs = null;
        updateFissionToggleLabel();
        renderAt(virtualTime);
      });
    }

    window.addEventListener("resize", function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resizeCanvas(false);
      }, 120);
    });

    resizeCanvas(true);
    updateFissionToggleLabel();
    window.requestAnimationFrame(tick);
  })();

  /* =========================================================================
   * 2. AMBIENT TELEMETRY-FLOW BACKGROUND CANVAS (Subtle Academic Systems Motif)
   * ========================================================================= */
  (function initAmbientBackground() {
    var canvas = document.getElementById("bg-flow-canvas");
    if (!canvas || REDUCED_MOTION) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0;
    var h = 0;
    var dpr = 1;
    var nodes = [];
    var packets = [];
    var rafId = null;

    function setup(force) {
      var nextW = window.innerWidth;
      var nextH = window.innerHeight;
      // Ignore mobile browser URL-bar vertical jitter during portrait scroll
      if (!force && w > 0 && Math.abs(nextW - w) < 2 && Math.abs(nextH - h) < 140) {
        return;
      }
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = nextW;
      h = nextH;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = w < 720 ? 16 : 28;
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: 2 + Math.random() * 1.4,
          pulse: 0
        });
      }
      packets = [];
    }

    function maybeSpawnPacket(edges) {
      if (!edges.length || packets.length >= 10) return;
      if (Math.random() > 0.045) return;
      var edge = edges[Math.floor(Math.random() * edges.length)];
      packets.push({
        a: edge[0],
        b: edge[1],
        t: 0,
        speed: 0.008 + Math.random() * 0.009,
        emerald: Math.random() < 0.35
      });
    }

    function draw() {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural dot grid
      var step = 44;
      ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
      for (var gx = 22; gx < w; gx += step) {
        for (var gy = 22; gy < h; gy += step) {
          ctx.fillRect(gx, gy, 1.3, 1.3);
        }
      }

      // Advance quiet telemetry nodes
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 12 || n.x > w - 12) n.vx *= -1;
        if (n.y < 12 || n.y > h - 12) n.vy *= -1;
        if (n.pulse > 0) n.pulse = Math.max(0, n.pulse - 0.02);
      }

      // Draw hairline connections
      var maxDist = w < 720 ? 155 : 210;
      var maxDistSq = maxDist * maxDist;
      var edges = [];

      ctx.lineWidth = 1;
      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var dx = nodes[a].x - nodes[b].x;
          var dy = nodes[a].y - nodes[b].y;
          var dSq = dx * dx + dy * dy;
          if (dSq < maxDistSq) {
            var strength = 1 - Math.sqrt(dSq) / maxDist;
            ctx.strokeStyle = "rgba(148, 163, 184, " + (strength * 0.22).toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(nodes[a].x, nodes[a].y);
            ctx.lineTo(nodes[b].x, nodes[b].y);
            ctx.stroke();
            edges.push([a, b]);
          }
        }
      }

      // Draw pixel telemetry packets gliding along active edges
      maybeSpawnPacket(edges);
      for (var k = packets.length - 1; k >= 0; k--) {
        var pk = packets[k];
        pk.t += pk.speed;
        if (pk.t >= 1) {
          if (nodes[pk.b]) nodes[pk.b].pulse = 1;
          packets.splice(k, 1);
          continue;
        }
        var na = nodes[pk.a];
        var nb = nodes[pk.b];
        if (!na || !nb) {
          packets.splice(k, 1);
          continue;
        }
        var px = na.x + (nb.x - na.x) * pk.t;
        var py = na.y + (nb.y - na.y) * pk.t;
        ctx.fillStyle = pk.emerald ? "rgba(4, 120, 87, 0.5)" : "rgba(29, 78, 216, 0.45)";
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }

      // Draw nodes with gentle verification rings on arrival
      for (var m = 0; m < nodes.length; m++) {
        var nd = nodes[m];
        ctx.fillStyle = "rgba(100, 116, 139, 0.34)";
        ctx.fillRect(nd.x - nd.r * 0.7, nd.y - nd.r * 0.7, nd.r * 1.4, nd.r * 1.4);
        if (nd.pulse > 0.02) {
          ctx.strokeStyle = "rgba(4, 120, 87, " + (nd.pulse * 0.38).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(nd.x, nd.y, 4 + (1 - nd.pulse) * 14, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    }

    setup(true);
    window.addEventListener("resize", function () {
      setup(false);
    });
    rafId = window.requestAnimationFrame(draw);
    window.addEventListener("beforeunload", function () {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    });
  })();

  /* =========================================================================
   * 3. BILINGUAL SWITCHER & INTERACTIVE WALKTHROUGH
   * ========================================================================= */
  var WALKTHROUGH_STEPS = [
    {
      summary: {
        en: "An operator asks EnterpriseFlow to investigate elevated request failures in a Kubernetes namespace. The agent inspects only server-scoped read-only observations and produces an evidence-backed root cause.",
        zh: "操作员在 CLI 中用自然语言发起故障排查。智能体仅调用服务端受限的只读观测接口收集快照，并输出绑定不可篡改证据 ID 的根因报告。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "operator> Requests to the recommendation service in namespace app-prod are timing out. Diagnose the root cause and propose a controlled fix." },
          { cls: "term-think", text: "[thinking] Pods appear Running/Ready with zero restarts. Checking NetworkPolicy objects, Service endpoints, and frontend error logs to isolate silent traffic drops..." },
          { cls: "term-tool", text: "[read-only] observe_k8s_objects(kind=\"Pod\", namespace=\"app-prod\") -> 19 pods Ready, 0 restarts [ev:a104..]" },
          { cls: "term-tool", text: "[read-only] observe_k8s_objects(kind=\"NetworkPolicy\", namespace=\"app-prod\") -> 1 policy found: deny-all-recommendation [ev:c40b..]" },
          { cls: "term-tool", text: "[read-only] observe_logs(service=\"frontend\", window=\"5m\") -> repeated upstream timeout calling recommendation:8085 [ev:9381..]" },
          { cls: "term-ok", text: "[diagnosis | grade=CONFIRMED | gate=PASS] Root cause: NetworkPolicy `deny-all-recommendation` enforces empty Ingress & Egress rules on pods matching service=recommendation, silently dropping traffic while kubelet health remains green. Cited evidence: [ev:a104.., ev:c40b.., ev:9381..]" }
        ],
        zh: [
          { cls: "term-prompt", text: "operator> 命名空间 app-prod 中的 recommendation 服务请求持续超时，请排查根因并提出受控修复方案。" },
          { cls: "term-think", text: "[思考过程] 工作负载 Pod 全部处于 Running/Ready 且零重启，需排查 NetworkPolicy、Service 端点与前端错误日志以确认是否存在静默断流……" },
          { cls: "term-tool", text: "[只读观测] observe_k8s_objects(kind=\"Pod\", namespace=\"app-prod\") -> 19 个 Pod 全部 Ready，0 重启 [ev:a104..]" },
          { cls: "term-tool", text: "[只读观测] observe_k8s_objects(kind=\"NetworkPolicy\", namespace=\"app-prod\") -> 发现策略 deny-all-recommendation [ev:c40b..]" },
          { cls: "term-tool", text: "[只读观测] observe_logs(service=\"frontend\", window=\"5m\") -> 连续报错调用 recommendation:8085 超时 [ev:9381..]" },
          { cls: "term-ok", text: "[诊断结论 | 等级=CONFIRMED | 门禁=PASS] 根因：NetworkPolicy `deny-all-recommendation` 对 recommendation 工作负载配置了空 Ingress/Egress 规则，导致业务流量被静默阻断而 Pod 探针保持健康。引用证据：[ev:a104.., ev:c40b.., ev:9381..]" }
        ]
      }
    },
    {
      summary: {
        en: "Before any cluster write can execute in production mode, the runtime pauses and renders a server-computed Risk Approval Card binding the exact resource UID, diff, risk profile, and cited evidence.",
        zh: "在生产模式下，任何集群写入执行前都会强制挂起，并弹出由服务端确定性计算的风险审批卡，精确绑定目标资源 UID、变更差异、风险等级与支撑证据。"
      },
      lines: {
        en: [
          { cls: "term-warn", text: "[state] PAUSED — WAITING_FOR_OPERATOR_APPROVAL (no cluster mutation dispatched)" },
          {
            cls: "term-card",
            title: "RISK APPROVAL REQUEST (EXACT AUTHORIZATION REQUIRED)",
            text:
              "Approval ID  : apr-786a28a9\n" +
              "Action       : scoped_network_policy_allow\n" +
              "Target       : NetworkPolicy / app-prod / deny-all-recommendation (uid=ed3c..3f31)\n" +
              "Risk Policy  : HIGH | profile=EXACT_APPROVAL | reversibility=REVERSIBLE | blast_radius=RESOURCE\n" +
              "Proposed Diff: allow_ingress: false -> true, allow_egress: false -> true\n" +
              "Supporting Ev: [ev:c40b.., ev:9381..]\n" +
              "Precondition : CAS resourceVersion pinned"
          },
          { cls: "term-prompt", text: "decision [approve [note] / reject [note] / inspect <ev_id> / cancel]: _" }
        ],
        zh: [
          { cls: "term-warn", text: "[状态] 已暂停 — WAITING_FOR_OPERATOR_APPROVAL（尚未向集群派发任何变更）" },
          {
            cls: "term-card",
            title: "风险审批请求（须操作员精确授权后方可执行）",
            text:
              "审批编号   : apr-786a28a9\n" +
              "受控动作   : scoped_network_policy_allow\n" +
              "精准目标   : NetworkPolicy / app-prod / deny-all-recommendation (uid=ed3c..3f31)\n" +
              "风险策略   : HIGH | 模式=EXACT_APPROVAL | 可逆性=REVERSIBLE | 影响面=单资源\n" +
              "变更差异   : allow_ingress: false -> true, allow_egress: false -> true\n" +
              "支撑证据   : [ev:c40b.., ev:9381..]\n" +
              "并发约束   : 已锁定 CAS resourceVersion 预状态"
          },
          { cls: "term-prompt", text: "输入决策 [approve [说明] / reject [说明] / inspect <证据ID> / cancel]: _" }
        ]
      }
    },
    {
      summary: {
        en: "The human SRE rejects the first proposal and asks the agent to verify live Service EndpointSlices first. Rejection is fed back honestly—no write occurs—and the agent performs the requested check before re-proposing.",
        zh: "人类 SRE 可以驳回初次提案并要求先核实服务端点状态。系统不执行写入，将操作员批注诚实回传给模型，模型补查最新证据后再重新提交方案。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "operator> reject Please verify live EndpointSlice readiness for recommendation before modifying the NetworkPolicy." },
          { cls: "term-reject", text: "[approval] REJECTED by authenticated operator -> mutation NOT_SENT; feedback returned to reasoning loop." },
          { cls: "term-think", text: "[thinking] Operator rejected the proposal and asked to verify EndpointSlice readiness first. Running a fresh read-only EndpointSlice check before resubmitting." },
          { cls: "term-tool", text: "[read-only] observe_k8s_objects(kind=\"EndpointSlice\", prefix=\"recommendation\") -> 1 endpoint 10.244.x.x:8085 ready=true, serving=true [ev:ac40..]" },
          { cls: "term-tool", text: "[read-only] observe_k8s_objects(kind=\"NetworkPolicy\", name=\"deny-all-recommendation\") -> fresh prestate confirmed [ev:83c7..]" },
          { cls: "term-warn", text: "[state] New exact approval requested (apr-c56d13d9) with updated EndpointSlice verification evidence [ev:ac40.., ev:83c7..]." }
        ],
        zh: [
          { cls: "term-prompt", text: "operator> reject 修改策略前请先核实 recommendation 的 EndpointSlice 实时就绪状态。" },
          { cls: "term-reject", text: "[审批回执] 已由受鉴权操作员驳回 (REJECT) -> 变更未派发 (NOT_SENT)，批注已回传至推理回路。" },
          { cls: "term-think", text: "[思考过程] 操作员要求先核实 EndpointSlice 就绪状态，立即执行只读 EndpointSlice 查证并刷新预状态后再重提方案。" },
          { cls: "term-tool", text: "[只读观测] observe_k8s_objects(kind=\"EndpointSlice\", prefix=\"recommendation\") -> 端点 10.244.x.x:8085 ready=true, serving=true [ev:ac40..]" },
          { cls: "term-tool", text: "[只读观测] observe_k8s_objects(kind=\"NetworkPolicy\", name=\"deny-all-recommendation\") -> 最新预状态已刷新 [ev:83c7..]" },
          { cls: "term-warn", text: "[状态] 已附带最新 EndpointSlice 证据 [ev:ac40.., ev:83c7..] 重新发起精确审批请求 (apr-c56d13d9)。" }
        ]
      }
    },
    {
      summary: {
        en: "After inspecting the updated evidence and diff, the operator approves. The server re-checks the grant, actor identity, and CAS resourceVersion before dispatching the scoped mutation.",
        zh: "操作员复核新证据与变更差异后输入批准。服务端在派发前再次核验授权范围、操作员身份与 CAS 预状态版本，随后经受控执行通道落盘修改。"
      },
      lines: {
        en: [
          { cls: "term-prompt", text: "operator> approve Verified EndpointSlice and target diff; authorize NetworkPolicy allow update." },
          { cls: "term-ok", text: "[approval] APPROVED (apr-c56d13d9, actor=authenticated-operator) -> task resumed." },
          { cls: "term-tool", text: "[execution] Re-verifying grant scope, actor binding, and CAS resourceVersion precondition... PASS" },
          { cls: "term-ok", text: "[execution] dispatch_state=ACKNOWLEDGED | effect_state=APPLIED | target=deny-all-recommendation" },
          { cls: "term-think", text: "[state] Entering independent post-action verification window (read-only checks; no self-grading by model)..." }
        ],
        zh: [
          { cls: "term-prompt", text: "operator> approve 已复核 EndpointSlice 与目标变更差异，授权放通该 NetworkPolicy。" },
          { cls: "term-ok", text: "[审批回执] 已批准 (apr-c56d13d9, 操作员已鉴权绑定) -> 任务已唤醒执行。" },
          { cls: "term-tool", text: "[受控执行] 二次核验授权范围、身份绑定与 CAS resourceVersion 预状态……通过" },
          { cls: "term-ok", text: "[受控执行] dispatch_state=ACKNOWLEDGED | effect_state=APPLIED | target=deny-all-recommendation" },
          { cls: "term-think", text: "[状态] 进入独立事后验证窗口（仅服务端只读核查，禁止模型自评）……" }
        ]
      }
    },
    {
      summary: {
        en: "An independent verifier inspects resource convergence and service telemetry, reporting five separate operational dimensions so operators always distinguish applied mutations from verified business recovery.",
        zh: "独立验证器检查资源收敛与业务遥测，并以五维独立状态如实输出——始终严格区分“变更已生效”与“业务已独立验证恢复”。"
      },
      lines: {
        en: [
          { cls: "term-tool", text: "[verifier] Checking resource convergence (NetworkPolicy rules)............ PASS" },
          { cls: "term-tool", text: "[verifier] Checking causal write receipt & observation window............. PASS" },
          { cls: "term-tool", text: "[verifier] Checking service probe telemetry (recommendation:8085)......... probe_success: 0 -> 1" },
          { cls: "term-ok", text: "[audit] Immutable event chain sealed · 0 secret leaks · rollback compensation handle preserved." },
          {
            cls: "term-status-bar",
            text: "FIVE-STATE REPORT (NEVER COLLAPSED TO SINGLE PASS/FAIL)\n" +
                  "  Diagnosis    : CONFIRMED\n" +
                  "  Repair       : APPLIED\n" +
                  "  Verification : INDEPENDENTLY_EVALUATED (resource convergence + probe telemetry)\n" +
                  "  Rollback     : NOT_REQUIRED (ready if verification fails)\n" +
                  "  Overall      : CLOSED_AUDITED"
          }
        ],
        zh: [
          { cls: "term-tool", text: "[独立验证] 检查资源收敛状态 (NetworkPolicy 规则)........................ PASS" },
          { cls: "term-tool", text: "[独立验证] 检查写回执因果一致性与观测窗口................................ PASS" },
          { cls: "term-tool", text: "[独立验证] 检查服务业务探针遥测 (recommendation:8085).................... probe_success: 0 -> 1" },
          { cls: "term-ok", text: "[审计封存] 不可篡改事件链已封签 · 零密文泄露 · 已保留可控回滚句柄。" },
          {
            cls: "term-status-bar",
            text: "五维独立状态汇总（绝不压缩为单一 PASS/FAIL）\n" +
                  "  诊断状态 (Diagnosis)    : CONFIRMED\n" +
                  "  修复状态 (Repair)       : APPLIED\n" +
                  "  验证状态 (Verification) : 独立评估完成（资源收敛 + 探针遥测）\n" +
                  "  回滚状态 (Rollback)     : NOT_REQUIRED（验证失败时可触发物理回滚）\n" +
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

  function setLanguage(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title =
      currentLang === "zh"
        ? "EnterpriseFlow — 证据驱动的自治 Kubernetes 运维智能体"
        : "EnterpriseFlow — Evidence-Driven Autonomous Kubernetes SRE Agent";

    var nodes = document.querySelectorAll("[data-en][data-zh]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.textContent = el.getAttribute(currentLang === "zh" ? "data-zh" : "data-en");
    }

    for (var j = 0; j < langButtons.length; j++) {
      var active = langButtons[j].getAttribute("data-lang") === currentLang;
      langButtons[j].classList.toggle("is-active", active);
      langButtons[j].setAttribute("aria-pressed", active ? "true" : "false");
    }

    updateFissionToggleLabel();
    updatePlayButtonLabel();
    renderStep(currentStep);

    try {
      window.localStorage.setItem("ef_site_lang", currentLang);
    } catch (_err) {
      /* ignore storage errors in restricted file:// contexts */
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

  function renderStep(index) {
    currentStep = ((index % WALKTHROUGH_STEPS.length) + WALKTHROUGH_STEPS.length) % WALKTHROUGH_STEPS.length;
    var step = WALKTHROUGH_STEPS[currentStep];

    for (var i = 0; i < tabs.length; i++) {
      var isCurrent = i === currentStep;
      tabs[i].classList.toggle("is-active", isCurrent);
      tabs[i].setAttribute("aria-selected", isCurrent ? "true" : "false");
    }

    if (counterEl) {
      counterEl.textContent =
        currentLang === "zh"
          ? "步骤 " + (currentStep + 1) + " / " + WALKTHROUGH_STEPS.length
          : "Step " + (currentStep + 1) + " / " + WALKTHROUGH_STEPS.length;
    }

    if (summaryEl) {
      summaryEl.textContent = step.summary[currentLang];
    }

    if (terminalEl) {
      terminalEl.innerHTML = "";
      var lines = step.lines[currentLang];
      for (var k = 0; k < lines.length; k++) {
        var entry = lines[k];
        var div = document.createElement("div");
        if (entry.cls === "term-card") {
          div.className = "term-card";
          var title = document.createElement("div");
          title.className = "term-card-title";
          title.textContent = entry.title;
          var body = document.createElement("div");
          body.className = "term-line";
          body.textContent = entry.text;
          div.appendChild(title);
          div.appendChild(body);
        } else if (entry.cls === "term-status-bar") {
          div.className = "term-status-bar term-line";
          div.textContent = entry.text;
        } else {
          div.className = "term-line " + entry.cls;
          div.textContent = entry.text;
        }
        terminalEl.appendChild(div);
      }
    }
  }

  function stopAutoPlay() {
    if (playTimer !== null) {
      window.clearInterval(playTimer);
      playTimer = null;
      updatePlayButtonLabel();
    }
  }

  function toggleAutoPlay() {
    if (playTimer !== null) {
      stopAutoPlay();
      return;
    }
    playTimer = window.setInterval(function () {
      renderStep(currentStep + 1);
    }, 4200);
    updatePlayButtonLabel();
  }

  for (var b = 0; b < langButtons.length; b++) {
    langButtons[b].addEventListener("click", function (ev) {
      setLanguage(ev.currentTarget.getAttribute("data-lang"));
    });
  }

  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function (ev) {
      stopAutoPlay();
      renderStep(Number(ev.currentTarget.getAttribute("data-step")));
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      stopAutoPlay();
      renderStep(currentStep - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      stopAutoPlay();
      renderStep(currentStep + 1);
    });
  }

  if (playBtn) {
    playBtn.addEventListener("click", toggleAutoPlay);
  }

  var initialLang = "en";
  try {
    var saved = window.localStorage.getItem("ef_site_lang");
    if (saved === "zh" || saved === "en") {
      initialLang = saved;
    }
  } catch (_err) {
    initialLang = "en";
  }

  setLanguage(initialLang);
})();
