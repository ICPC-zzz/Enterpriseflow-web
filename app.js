/* EnterpriseFlow Project Page
 * 1. Continuous Hero Pixel-Fission Banner: Fused E+F <-> EnterpriseFlow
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
   * 1. LOOPING HERO PIXEL-FISSION BANNER (Fused E+F <-> EnterpriseFlow)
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

  (function initHeroPixelFission() {
    if (!fissionCanvas || !fissionStageEl) return;
    var ctx = fissionCanvas.getContext("2d");
    if (!ctx) return;

    var cssW = 840;
    var cssH = 152;
    var lastStageW = 0;
    var scene = null;
    var isVisible = true;
    var cycleMs = 7000;
    var virtualTime = REDUCED_MOTION ? 3200 : 0; // Start on crisp wordmark if reduced motion
    var lastFrameTs = null;
    var resizeTimer = null;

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

    function buildScene(width, height) {
      var gap = width < 480 ? 3 : 4;
      var cx = Math.floor(width / 2);
      var cy = Math.floor(height / 2);

      // Fused uppercase E + F monogram welded cleanly along the central vertical spine
      var monoH = Math.min(96, Math.floor(height * 0.66));
      var stroke = Math.max(9, Math.floor(monoH * 0.175));
      var armW = Math.floor(monoH * 0.54);
      var topY = Math.floor(cy - monoH / 2);
      var midY = Math.floor(cy - stroke / 2);
      var botY = topY + monoH - stroke;
      var seamX = cx - Math.floor(stroke * 0.45);
      var leftStemX = seamX - armW + stroke;

      var sourceE = sampleOffscreenPixels(
        width,
        height,
        function (c) {
          c.fillStyle = "#0f172a";
          c.fillRect(leftStemX, topY, stroke, monoH);
          c.fillRect(leftStemX, topY, armW, stroke);
          c.fillRect(leftStemX, midY, armW, stroke);
          c.fillRect(leftStemX, botY, armW - Math.floor(stroke * 0.25), stroke);
        },
        gap
      );

      var sourceF = sampleOffscreenPixels(
        width,
        height,
        function (c) {
          c.fillStyle = "#1d4ed8";
          c.fillRect(seamX, topY, stroke, monoH);
          c.fillRect(seamX, topY, armW, stroke);
          c.fillRect(seamX, midY, Math.floor(armW * 0.84), stroke);
        },
        gap
      );

      // Target wordmark: "Enterprise" (ink) + "Flow" (cobalt) — auto-fitted to canvas width
      var fontSize = Math.max(20, Math.min(68, Math.floor(width / 10.6)));
      var mc = document.createElement("canvas").getContext("2d");
      var fontSpec = "800 " + fontSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      mc.font = fontSpec;
      var wEnt = mc.measureText("Enterprise").width;
      var wFlow = mc.measureText("Flow").width;
      var maxTextW = Math.max(180, width - 20);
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
          c.fillStyle = "#1d4ed8";
          c.fillText("Flow", startX + wEnt, cy);
        },
        gap
      );

      var particles = [];
      var pixelSize = Math.max(2.5, gap - 0.6);

      function pairGroup(sources, targets, colorHex, biasX) {
        if (!sources.length || !targets.length) return;
        for (var i = 0; i < targets.length; i++) {
          var s = sources[i % sources.length];
          var t = targets[i];
          var angle = Math.atan2(s.y - cy, s.x - cx) + (Math.random() - 0.5) * 1.4;
          var burstDist = 26 + Math.random() * Math.min(115, width * 0.16);
          var midX = s.x + Math.cos(angle) * burstDist + biasX * (14 + Math.random() * 24);
          var midY = s.y + Math.sin(angle) * burstDist + (Math.random() - 0.5) * 32;
          // Gentle collapse waypoint for smooth return to E+F
          var retAngle = Math.atan2(t.y - cy, t.x - cx) + (Math.random() - 0.5) * 0.9;
          var retDist = 18 + Math.random() * 44;
          particles.push({
            sx: s.x,
            sy: s.y,
            mx: midX,
            my: midY,
            rx: (t.x + s.x) * 0.5 + Math.cos(retAngle) * retDist,
            ry: (t.y + s.y) * 0.5 + Math.sin(retAngle) * retDist * 0.6,
            tx: t.x,
            ty: t.y,
            size: pixelSize,
            color: colorHex,
            jitter: Math.random() * Math.PI * 2,
            delay: Math.random() * 0.14,
            spark: false
          });
        }
      }

      pairGroup(sourceE, targetE, "#0f172a", -1);
      pairGroup(sourceF, targetF, "#1d4ed8", 1);

      // Emerald & bright cobalt fission sparks along the E+F seam
      for (var sp = 0; sp < 34; sp++) {
        var sy = topY + Math.random() * monoH;
        var sx = seamX + (Math.random() - 0.5) * stroke * 1.1;
        var a = Math.random() * Math.PI * 2;
        var dist = 42 + Math.random() * 110;
        particles.push({
          sx: sx,
          sy: sy,
          tx: sx + Math.cos(a) * dist,
          ty: sy + Math.sin(a) * dist * 0.72,
          size: pixelSize * 0.88,
          color: sp % 3 === 0 ? "#047857" : "#3b82f6",
          jitter: Math.random() * Math.PI * 2,
          delay: Math.random() * 0.08,
          spark: true
        });
      }

      return {
        particles: particles,
        seamX: seamX + stroke * 0.5,
        topY: topY,
        monoH: monoH
      };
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
      cssH = cssW < 520 ? 102 : 152;
      fissionCanvas.style.width = cssW + "px";
      fissionCanvas.style.height = cssH + "px";
      fissionCanvas.width = Math.floor(cssW * dpr);
      fissionCanvas.height = Math.floor(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = buildScene(cssW, cssH);
      renderAt(virtualTime);
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function easeInOutQuart(t) {
      return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
    }

    /* Timeline for one seamless 7.0s loop:
     *   0.00 - 1.05s : Hold fused E+F monogram (micro-charge pulse at 0.75-1.05s)
     *   1.05 - 1.78s : Pixel fission scatter burst
     *   1.78 - 2.68s : Magnetic reassembly into EnterpriseFlow
     *   2.68 - 5.45s : Calm readable hold on EnterpriseFlow + subtle sheen sweep
     *   5.45 - 6.45s : Graceful pixel reconvergence back into fused E+F
     *   6.45 - 7.00s : Brief settle on fused E+F before next cycle
     */
    var T_HOLD = 1050;
    var T_BURST = 1780;
    var T_FORM = 2680;
    var T_WORD_END = 5450;
    var T_REFORM = 6450;

    function renderAt(t) {
      if (!scene) return;
      var elapsed = ((t % cycleMs) + cycleMs) % cycleMs;
      var particles = scene.particles;
      ctx.clearRect(0, 0, cssW, cssH);

      // Subtle vertical seam charge pulse right at the fission trigger
      if (elapsed > T_HOLD - 260 && elapsed < T_HOLD + 240) {
        var energy = 1 - Math.abs(elapsed - T_HOLD) / 260;
        ctx.save();
        ctx.strokeStyle = "rgba(29, 78, 216, " + (energy * 0.45).toFixed(3) + ")";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(scene.seamX, scene.topY - 8);
        ctx.lineTo(scene.seamX, scene.topY + scene.monoH + 8);
        ctx.stroke();
        ctx.restore();
      }

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var x = p.sx;
        var y = p.sy;
        var alpha = 1;
        var sz = p.size;

        if (p.spark) {
          if (elapsed < T_HOLD || elapsed > T_HOLD + 860) continue;
          var spU = Math.min(1, (elapsed - T_HOLD) / 860);
          var spE = easeOutCubic(spU);
          x = p.sx + (p.tx - p.sx) * spE;
          y = p.sy + (p.ty - p.sy) * spE;
          alpha = Math.max(0, 1 - spU);
          sz = p.size * (1 - spU * 0.4);
        } else if (elapsed < T_HOLD) {
          var charge = Math.max(0, (elapsed - (T_HOLD - 280)) / 280);
          var vib = charge * 2.0;
          x = p.sx + Math.sin(elapsed * 0.08 + p.jitter) * vib;
          y = p.sy + Math.cos(elapsed * 0.07 + p.jitter) * vib;
        } else if (elapsed < T_BURST) {
          var bStart = T_HOLD + p.delay * 180;
          var bSpan = Math.max(180, T_BURST - bStart);
          var bU = Math.max(0, Math.min(1, (elapsed - bStart) / bSpan));
          var bE = easeOutCubic(bU);
          x = p.sx + (p.mx - p.sx) * bE;
          y = p.sy + (p.my - p.sy) * bE;
          if (bU > 0.05 && bU < 0.94) {
            x = Math.round(x / 2) * 2;
            y = Math.round(y / 2) * 2;
          }
          sz = p.size * (1 + Math.sin(bU * Math.PI) * 0.25);
        } else if (elapsed < T_FORM) {
          var fStart = T_BURST + p.delay * 140;
          var fSpan = Math.max(220, T_FORM - fStart);
          var fU = Math.max(0, Math.min(1, (elapsed - fStart) / fSpan));
          var fE = easeInOutQuart(fU);
          x = p.mx + (p.tx - p.mx) * fE;
          y = p.my + (p.ty - p.my) * fE;
          if (fU > 0.06 && fU < 0.86) {
            x = Math.round(x / 2) * 2;
            y = Math.round(y / 2) * 2;
          }
        } else if (elapsed < T_WORD_END) {
          x = p.tx;
          y = p.ty;
        } else if (elapsed < T_REFORM) {
          // Quadratic Bezier pixel reconvergence from EnterpriseFlow back to fused E+F
          var rStart = T_WORD_END + p.delay * 160;
          var rSpan = Math.max(260, T_REFORM - rStart);
          var rU = Math.max(0, Math.min(1, (elapsed - rStart) / rSpan));
          var rE = easeInOutQuart(rU);
          var inv = 1 - rE;
          x = inv * inv * p.tx + 2 * inv * rE * p.rx + rE * rE * p.sx;
          y = inv * inv * p.ty + 2 * inv * rE * p.ry + rE * rE * p.sy;
          if (rU > 0.08 && rU < 0.9) {
            x = Math.round(x / 2) * 2;
            y = Math.round(y / 2) * 2;
          }
        } else {
          x = p.sx;
          y = p.sy;
        }

        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(x, y, sz, sz);
      }

      ctx.globalAlpha = 1;

      // Subtle verification sheen sweep across EnterpriseFlow right after lock-in
      if (elapsed >= T_FORM && elapsed < T_FORM + 560) {
        var gU = (elapsed - T_FORM) / 560;
        var gx = cssW * (0.08 + gU * 0.84);
        var grad = ctx.createLinearGradient(gx - 38, 0, gx + 38, 0);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, "rgba(255,255,255,0.52)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(gx - 38, 0, 76, cssH);
      }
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
