/* =========================================================================
 * EnterpriseFlow — 3-Film Interactive Architecture Cinema Suite (60fps)
 * High-legibility large typography (15px–32px), clamped rounded rects,
 * synced 100% to latest C91 EnterpriseFlow architecture.
 * ========================================================================= */
(function () {
  "use strict";

  const W = 1280;
  const H = 720;
  const CHAPTER_MS = 12000;
  const FILM_DURATION = CHAPTER_MS * 3; // 36,000 ms per film

  const C = {
    bg: "#04070e",
    surface: "#0b1220",
    surfaceAlt: "#0f172a",
    border: "#1e293b",
    borderHi: "#334155",
    ink: "#ffffff",
    inkSec: "#cbd5e1",
    inkMut: "#94a3b8",
    blue: "#3b82f6",
    blueHi: "#60a5fa",
    blueDim: "rgba(59, 130, 246, 0.16)",
    emerald: "#10d884",
    emeraldDim: "rgba(16, 216, 132, 0.16)",
    amber: "#f59e0b",
    amberDim: "rgba(245, 158, 11, 0.18)",
    red: "#ef4444",
    redDim: "rgba(239, 68, 68, 0.18)",
    purple: "#a78bfa",
    purpleDim: "rgba(167, 139, 250, 0.16)",
    mono: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
    sans: "'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  };

  const FILMS = [
    {
      id: "graph",
      badge: "FILM 01 / 03 · 60FPS",
      chapters: [
        {
          btnEn: "01 12-Node Main Graph",
          btnZh: "01 12 节点主图闭环",
          en: "FILM 01 · 01 · 12-Node Production Main StateGraph & Multi-Wave Loop",
          zh: "影片 01 · 01 · 12 节点生产主图状态机与多波次收敛闭环",
        },
        {
          btnEn: "02 Stateless Subgraphs",
          btnZh: "02 阅后即焚子图",
          en: "FILM 01 · 02 · Stateless checkpointer=False Subgraphs & SHA-256 Handover",
          zh: "影片 01 · 02 · checkpointer=False 无状态子图与 SHA-256 交接链",
        },
        {
          btnEn: "03 Dual-Graph Isolation",
          btnZh: "03 双图物理隔离",
          en: "FILM 01 · 03 · Physically Isolated Dual Graphs (Production v2.1 vs Arena v1)",
          zh: "影片 01 · 03 · 生产 v2.1 与评测 Arena v1 双图物理隔离",
        },
      ],
    },
    {
      id: "security",
      badge: "FILM 02 / 03 · 60FPS",
      chapters: [
        {
          btnEn: "01 Zero-Trust Firewall",
          btnZh: "01 零信任激光防火墙",
          en: "FILM 02 · 01 · Zero-Trust Laser Firewall & Untrusted Telemetry Boundary",
          zh: "影片 02 · 01 · 零信任激光防火墙与防注入遥测边界",
        },
        {
          btnEn: "02 Mesh Radar & Evidence",
          btnZh: "02 只读雷达与证据链",
          en: "FILM 02 · 02 · Pure-Python K8s Topology Radar & Append-Only Evidence",
          zh: "影片 02 · 02 · 纯 Python 只读拓扑雷达与只追加证据链",
        },
        {
          btnEn: "03 Approval & CAS Broker",
          btnZh: "03 四眼审批与 CAS",
          en: "FILM 02 · 03 · 3-Field Risk Card, GitOps Shift-Left & mTLS CAS Broker",
          zh: "影片 02 · 03 · 三字段风险审批卡、GitOps 前移与 mTLS CAS 执行",
        },
      ],
    },
    {
      id: "runtime",
      badge: "FILM 03 / 03 · 60FPS",
      chapters: [
        {
          btnEn: "01 Boot & 9-LLM Mesh",
          btnZh: "01 安装与 9 模型星环",
          en: "FILM 03 · 01 · One-Line CLI Boot, PG16 Bootstrap & 9-LLM Constellation",
          zh: "影片 03 · 01 · 一行命令安装、PG16 自动拉起与 9 厂商模型星环",
        },
        {
          btnEn: "02 Live Soak Oscilloscope",
          btnZh: "02 实时 Soak 示波器",
          en: "FILM 03 · 02 · Non-LLM 3-Layer Soak Oscilloscope & Physical Rollback",
          zh: "影片 03 · 02 · 非模型三层 Soak 实时示波器与五态报告",
        },
        {
          btnEn: "03 /arena & 81/81 Locks",
          btnZh: "03 /arena 与 81/81 锁",
          en: "FILM 03 · 03 · Clean-Room /arena 17×3, 81/81 SHA-256 Locks & Apache 2.0",
          zh: "影片 03 · 03 · /arena 17×3 断点续跑、81/81 防漂移锁与 Apache 2.0",
        },
      ],
    },
  ];

  function getLang() {
    return document.documentElement.lang === "zh-CN" ? "zh" : "en";
  }

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Safe rounded rectangle: clamps r so arcTo NEVER explodes into artifacts
  function rRect(ctx, x, y, w, h, r) {
    const cr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + cr, y);
    ctx.arcTo(x + w, y, x + w, y + h, cr);
    ctx.arcTo(x + w, y + h, x, y + h, cr);
    ctx.arcTo(x, y + h, x, y, cr);
    ctx.arcTo(x, y, x + w, y, cr);
    ctx.closePath();
  }

  function drawBadge(ctx, x, y, text, fg, bg, border) {
    ctx.save();
    ctx.font = "700 13.5px " + C.mono;
    const tw = ctx.measureText(text).width;
    const pw = tw + 20;
    const ph = 28;
    rRect(ctx, x, y, pw, ph, 5);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + 10, y + ph / 2 + 0.5);
    ctx.restore();
    return pw;
  }

  function drawCornerMarks(ctx, x, y, w, h, color) {
    ctx.save();
    ctx.strokeStyle = color || "rgba(59, 130, 246, 0.55)";
    ctx.lineWidth = 1.8;
    const s = 10;
    ctx.beginPath();
    ctx.moveTo(x, y + s); ctx.lineTo(x, y); ctx.lineTo(x + s, y);
    ctx.moveTo(x + w - s, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + s);
    ctx.moveTo(x, y + h - s); ctx.lineTo(x, y + h); ctx.lineTo(x + s, y + h);
    ctx.moveTo(x + w - s, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - s);
    ctx.stroke();
    ctx.restore();
  }

  function drawPanel(ctx, x, y, w, h, title, borderCol, accentCol) {
    ctx.save();
    rRect(ctx, x, y, w, h, 8);
    ctx.fillStyle = "rgba(11, 18, 32, 0.92)";
    ctx.fill();
    ctx.strokeStyle = borderCol || C.borderHi;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    drawCornerMarks(ctx, x, y, w, h, accentCol || "rgba(59, 130, 246, 0.5)");
    if (title) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      rRect(ctx, x + 1, y + 1, w - 2, 36, 7);
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.beginPath();
      ctx.moveTo(x, y + 37); ctx.lineTo(x + w, y + 37);
      ctx.stroke();
      ctx.fillStyle = accentCol || C.blueHi;
      ctx.fillRect(x + 14, y + 14, 8, 8);
      ctx.font = "700 14.5px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.textBaseline = "middle";
      ctx.fillText(title, x + 30, y + 19);
    }
    ctx.restore();
  }

  function drawWireframeGeo(ctx, cx, cy, size, rx, ry, color, alpha) {
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const pts = verts.map(function (v) {
      const x1 = v[0] * cosY - v[2] * sinY;
      const z1 = v[0] * sinY + v[2] * cosY;
      const y2 = v[1] * cosX - z1 * sinX;
      const z2 = v[1] * sinX + z1 * cosX;
      const p = 260 / (260 + z2 * size * 0.4);
      return [cx + x1 * size * p, cy + y2 * size * p];
    });
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    edges.forEach(function (e) {
      ctx.moveTo(pts[e[0]][0], pts[e[0]][1]);
      ctx.lineTo(pts[e[1]][0], pts[e[1]][1]);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawBackdrop(ctx, tSec, figCode, heading, sub) {
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.14, 20, W * 0.5, H * 0.5, W * 0.78);
    grad.addColorStop(0, "#0b1426");
    grad.addColorStop(0.55, "#050912");
    grad.addColorStop(1, "#020409");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(59, 130, 246, 0.055)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
    }

    drawWireframeGeo(ctx, 1150, 140, 72, tSec * 0.45, tSec * 0.65, C.blue, 0.13);
    drawWireframeGeo(ctx, 100, 610, 52, -tSec * 0.35, tSec * 0.5, C.emerald, 0.11);

    ctx.save();
    drawBadge(ctx, 36, 20, figCode, C.emerald, C.emeraldDim, "rgba(16, 216, 132, 0.5)");
    ctx.font = "800 29px " + C.sans;
    ctx.fillStyle = C.ink;
    ctx.textBaseline = "top";
    ctx.fillText(heading, 36, 56);

    ctx.font = "500 16.5px " + C.sans;
    ctx.fillStyle = C.inkSec;
    ctx.fillText(sub, 36, 95);

    ctx.font = "700 13px " + C.mono;
    ctx.fillStyle = C.inkMut;
    ctx.textAlign = "right";
    ctx.fillText("ENTERPRISEFLOW · APACHE 2.0", W - 36, 36);
    ctx.restore();
  }

  function drawFooterBar(ctx, text) {
    ctx.save();
    ctx.fillStyle = "rgba(8, 13, 23, 0.96)";
    ctx.fillRect(0, H - 46, W, 46);
    ctx.strokeStyle = C.borderHi;
    ctx.beginPath();
    ctx.moveTo(0, H - 46); ctx.lineTo(W, H - 46);
    ctx.stroke();
    ctx.fillStyle = C.emerald;
    ctx.fillRect(36, H - 28, 9, 9);
    ctx.font = "600 15.5px " + C.sans;
    ctx.fillStyle = C.ink;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 56, H - 23);
    ctx.restore();
  }

  function drawAnimatedPacket(ctx, x1, y1, x2, y2, prog, color) {
    const px = lerp(x1, x2, prog);
    const py = lerp(y1, y2, prog);
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* =========================================================================
   * FILM 01 · SCENE 1: 12-Node Production Main StateGraph & Multi-Wave Loop
   * ========================================================================= */
  function drawF1S1(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 01 · FIG 1.1 · PRODUCTION MAIN STATEGRAPH",
      zh ? "12 节点生产主图状态机与多波次闭环" : "12-Node Production Main StateGraph & Wave Loop",
      zh ? "MainGraphState 仅持久化 SHA-256 交接链，0 原始对话入库"
         : "MainGraphState persists only SHA-256 Handover Docs — 0 raw LLM chat in PG16"
    );

    drawPanel(ctx, 36, 130, 1208, 528, "StateGraph(MainGraphState) · 12 DETERMINISTIC NODES", C.borderHi, C.emerald);

    const topNodes = [
      { label: "01 triage", sub: "Symptom & Scope", col: C.blue },
      { label: "02 prefetch", sub: "6-Worker Parallel", col: C.blue },
      { label: "03 native_ro", sub: "0 External MCP", col: C.blue },
      { label: "04 diag_sub", sub: "checkpointer=False", col: C.emerald, sg: true },
      { label: "05 gitops", sub: "ArgoCD / Flux", col: C.amber },
      { label: "06 mit_sub", sub: "checkpointer=False", col: C.emerald, sg: true },
    ];
    const botNodes = [
      { label: "12 new_wave", sub: "Next Wave Loop", col: C.purple },
      { label: "11 rollback", sub: "Physical Undo", col: C.red, sg: true },
      { label: "10 converge", sub: "Multi-Fault Gate", col: C.amber },
      { label: "09 verify", sub: "Non-LLM Soak", col: C.emerald },
      { label: "08 execute", sub: "mTLS CAS Broker", col: C.blue },
      { label: "07 approve", sub: "3-Field Risk Card", col: C.amber },
    ];

    const nw = 180, nh = 84, gapX = 16;
    const startX = 56;
    const topY = 198;
    const botY = 438;
    const activeIdx = Math.floor(p * 13.2);

    // Top horizontal edges
    for (let i = 0; i < 5; i++) {
      const x1 = startX + i * (nw + gapX) + nw;
      const x2 = x1 + gapX;
      const y = topY + nh / 2;
      ctx.strokeStyle = activeIdx > i ? C.emerald : C.borderHi;
      ctx.lineWidth = activeIdx > i ? 3 : 1.8;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      if (activeIdx === i) drawAnimatedPacket(ctx, x1, y, x2, y, (p * 13.2) % 1, C.emerald);
    }

    // Right drop edge
    const rx = startX + 5 * (nw + gapX) + nw / 2;
    ctx.strokeStyle = activeIdx >= 6 ? C.amber : C.borderHi;
    ctx.lineWidth = activeIdx >= 6 ? 3 : 1.8;
    ctx.beginPath(); ctx.moveTo(rx, topY + nh); ctx.lineTo(rx, botY); ctx.stroke();
    if (activeIdx === 5) drawAnimatedPacket(ctx, rx, topY + nh, rx, botY, (p * 13.2) % 1, C.amber);

    // Bottom right-to-left edges
    for (let i = 5; i > 0; i--) {
      const stepNum = 6 + (5 - i);
      const x1 = startX + i * (nw + gapX);
      const x2 = x1 - gapX;
      const y = botY + nh / 2;
      ctx.strokeStyle = activeIdx > stepNum ? C.blueHi : C.borderHi;
      ctx.lineWidth = activeIdx > stepNum ? 3 : 1.8;
      ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      if (activeIdx === stepNum) drawAnimatedPacket(ctx, x1, y, x2, y, (p * 13.2) % 1, C.blueHi);
    }

    // Left Multi-Wave Return Loop
    const lx = startX + nw / 2;
    const loopActive = p > 0.78;
    ctx.save();
    ctx.strokeStyle = loopActive ? C.purple : "rgba(167, 139, 250, 0.45)";
    ctx.lineWidth = loopActive ? 3 : 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.moveTo(lx, botY); ctx.lineTo(lx, topY + nh); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = loopActive ? C.purple : "rgba(167, 139, 250, 0.6)";
    ctx.beginPath(); ctx.moveTo(lx, topY + nh); ctx.lineTo(lx - 7, topY + nh + 12); ctx.lineTo(lx + 7, topY + nh + 12); ctx.closePath(); ctx.fill();
    if (loopActive) drawAnimatedPacket(ctx, lx, botY, lx, topY + nh, ((p - 0.78) / 0.22) % 1, C.purple);
    ctx.restore();

    // Center State Band (clean, big text)
    rRect(ctx, 210, 326, 860, 72, 8);
    ctx.fillStyle = "rgba(8, 13, 23, 0.96)";
    ctx.fill();
    ctx.strokeStyle = "rgba(16, 216, 132, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = "700 17px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.textAlign = "center";
    ctx.fillText("MainGraphState · PostgreSQL 16 Checkpointed", W / 2, 354);
    ctx.font = "600 15px " + C.mono;
    ctx.fillStyle = C.inkSec;
    ctx.fillText("assert_clean_main_state()  ·  SHA-256 Handover Chain  ·  Max 8 Waves", W / 2, 382);
    ctx.textAlign = "left";

    // Draw top nodes
    topNodes.forEach(function (n, i) {
      const x = startX + i * (nw + gapX);
      const isNow = activeIdx === i;
      const isDone = activeIdx > i;
      rRect(ctx, x, topY, nw, nh, 7);
      ctx.fillStyle = isNow ? "rgba(16, 216, 132, 0.16)" : (n.sg ? "rgba(16, 216, 132, 0.08)" : "rgba(15, 23, 42, 0.96)");
      ctx.fill();
      ctx.strokeStyle = isNow ? C.emerald : (isDone ? n.col : C.borderHi);
      ctx.lineWidth = isNow ? 2.6 : (n.sg ? 2 : 1.4);
      if (n.sg) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = n.col;
      ctx.fillRect(x + 12, topY + 18, 8, 8);
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(n.label, x + 28, topY + 27);
      ctx.font = "600 13.5px " + C.mono;
      ctx.fillStyle = n.sg ? C.emerald : C.inkSec;
      ctx.fillText(n.sub, x + 12, topY + 59);
    });

    // Draw bottom nodes
    botNodes.forEach(function (n, i) {
      const stepNum = 6 + (5 - i);
      const x = startX + i * (nw + gapX);
      const isNow = activeIdx === stepNum;
      const isDone = activeIdx > stepNum;
      rRect(ctx, x, botY, nw, nh, 7);
      ctx.fillStyle = isNow ? "rgba(59, 130, 246, 0.2)" : (n.sg ? "rgba(239, 68, 68, 0.09)" : "rgba(15, 23, 42, 0.96)");
      ctx.fill();
      ctx.strokeStyle = isNow ? C.blueHi : (isDone ? n.col : C.borderHi);
      ctx.lineWidth = isNow ? 2.6 : (n.sg ? 2 : 1.4);
      if (n.sg) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = n.col;
      ctx.fillRect(x + 12, botY + 18, 8, 8);
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(n.label, x + 28, botY + 27);
      ctx.font = "600 13.5px " + C.mono;
      ctx.fillStyle = n.sg ? "#fca5a5" : C.inkSec;
      ctx.fillText(n.sub, x + 12, botY + 59);
    });

    ctx.font = "600 15px " + C.sans;
    ctx.fillStyle = C.inkSec;
    ctx.fillText(
      zh ? "虚线框 = 无状态阅后即焚子图 (checkpointer=False)    ·    实线框 = 确定性安全内核节点"
         : "Dashed Box = Stateless Subgraph (checkpointer=False)    ·    Solid Box = Deterministic Kernel Node",
      56, 586
    );

    drawFooterBar(ctx, zh
      ? "12 节点主图支持审批驳回重规划、物理回滚与多波次收敛，全程保留不可篡改审计链。"
      : "12-node Main Graph supports reject-replan, physical rollback, and multi-wave convergence.");
  }

  /* =========================================================================
   * FILM 01 · SCENE 2: Stateless checkpointer=False Subgraph & RAM Disposal
   * ========================================================================= */
  function drawF1S2(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 01 · FIG 1.2 · STATELESS SUBGRAPH LIFECYCLE",
      zh ? "无状态子图：~90% 前缀缓存 + 退出即销毁" : "Stateless Subgraphs: ~90% Prefix Cache & RAM Disposal",
      zh ? "子图内仅追加消息锁前缀缓存，退出时原始对话在内存蒸发，仅交接 SHA-256 摘要"
         : "Append-Only inside for ~90% Prefix Cache; raw turns vanish in RAM on exit"
    );

    const dissolving = p > 0.62;
    const dissP = clamp01((p - 0.62) / 0.28);

    drawPanel(
      ctx, 36, 130, 616, 528,
      "RAM SUBGRAPH · checkpointer=False",
      dissolving ? C.amber : C.emerald,
      dissolving ? C.amber : C.emerald
    );

    // Cached static prompt
    rRect(ctx, 56, 184, 576, 50, 6);
    ctx.fillStyle = "rgba(16, 216, 132, 0.14)";
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("STATIC SYSTEM PROMPT (<=800w · CACHED)", 72, 214);

    const msgs = [
      { tag: "PREFETCH", text: "6-worker parallel RO -> <untrusted_telemetry>", col: C.blueHi },
      { tag: "COMPACT", text: "<target_resource_summary> lossless (-82% B)", col: C.blueHi },
      { tag: "BUDGET", text: "AdaptiveBudgetController · BUDGET_EXTENDED", col: C.amber },
      { tag: "SUBMIT", text: "submit_diagnosis(evidence=['ev-91a3'])", col: C.emerald },
    ];

    msgs.forEach(function (m, i) {
      const appear = easeOutCubic((p - i * 0.1) * 5);
      if (appear <= 0) return;
      const my = 250 + i * 60;
      const alpha = dissolving ? Math.max(0, 1 - dissP * 1.45) : appear;
      if (alpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = alpha;
        rRect(ctx, 56, my, 576, 48, 6);
        ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
        ctx.fill();
        ctx.strokeStyle = C.borderHi;
        ctx.stroke();
        drawBadge(ctx, 66, my + 10, m.tag, m.col, "#080d17", m.col);
        ctx.font = "600 14.5px " + C.mono;
        ctx.fillStyle = C.ink;
        ctx.fillText(m.text, 178, my + 29);
        ctx.restore();
      }
      if (dissolving && dissP < 0.95) {
        ctx.save();
        for (let k = 0; k < 12; k++) {
          const px = 70 + k * 46;
          const py = my + 24 - dissP * (64 + (k % 4) * 24);
          ctx.globalAlpha = Math.max(0, (1 - dissP) * 0.8);
          ctx.fillStyle = k % 2 === 0 ? C.amber : C.blueHi;
          ctx.fillRect(px, py, 5, 5);
        }
        ctx.restore();
      }
    });

    // Prefix Cache Meter
    const cachePct = Math.round(lerp(0, 91, easeOutCubic(p * 2.1)));
    rRect(ctx, 56, 502, 576, 68, 6);
    ctx.fillStyle = "#080d17";
    ctx.fill();
    ctx.strokeStyle = C.borderHi;
    ctx.stroke();
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("APPEND-ONLY PREFIX CACHE HIT", 72, 528);
    ctx.textAlign = "right";
    ctx.fillStyle = C.emerald;
    ctx.fillText(cachePct + "%", 616, 528);
    ctx.textAlign = "left";
    ctx.fillStyle = "#111b2e";
    ctx.fillRect(72, 544, 544, 14);
    ctx.fillStyle = C.emerald;
    ctx.fillRect(72, 544, 544 * (cachePct / 100), 14);

    if (dissolving) {
      ctx.save();
      ctx.globalAlpha = easeOutCubic(dissP);
      rRect(ctx, 56, 584, 576, 56, 6);
      ctx.fillStyle = C.amberDim;
      ctx.fill();
      ctx.strokeStyle = C.amber;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.amber;
      ctx.fillText(
        zh ? "EXIT -> 原始对话已在内存销毁 (0B 入库)" : "EXIT -> RAW CHAT DESTROYED IN RAM (0B -> PG)",
        74, 617
      );
      ctx.restore();
    }

    // Arrow Left -> Right
    const handP = easeInOut(clamp01((p - 0.56) / 0.24));
    ctx.strokeStyle = handP > 0 ? C.emerald : C.borderHi;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(652, 390); ctx.lineTo(708, 390); ctx.stroke();
    if (handP > 0 && handP < 1) drawAnimatedPacket(ctx, 652, 390, 708, 390, handP, C.emerald);

    // Right: Persistent MainGraphState
    drawPanel(ctx, 708, 130, 536, 528, "PG16 · MainGraphState (CLEAN CONTRACT)", C.blue, C.blueHi);

    const cardA = Math.max(0.35, easeOutCubic((p - 0.5) * 3.5));
    ctx.save();
    ctx.globalAlpha = cardA;
    rRect(ctx, 728, 186, 496, 214, 8);
    ctx.fillStyle = "#080d17";
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawBadge(ctx, 746, 202, "SHA-256 HANDOVER DOC", C.emerald, C.emeraldDim, C.emerald);

    const docRows = [
      ["wave:", "wave_01 · stage: diagnosis"],
      ["cause:", "NetPol deny-all blocks :8080"],
      ["ev_id:", "['evidence://ev-91a3']"],
      ["sha256:", "9f2c8a4e...d71b (chained)"],
    ];
    docRows.forEach(function (kv, i) {
      const y = 256 + i * 34;
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = C.blueHi;
      ctx.fillText(kv[0], 746, y);
      ctx.font = "600 15px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(kv[1], 832, y);
    });
    ctx.restore();

    const bullets = [
      { k: "assert_clean_main_state()", v: zh ? "严禁原始对话落库，杜绝上下文腐烂" : "0 raw messages in PG — zero context rot", col: C.emerald },
      { k: "NormalizedFailedConfigGuard", v: zh ? "跨波次锁定失败方向，避免重复试错" : "Blocks repeated failed fix directions", col: C.purple },
      { k: "<70% Append / >=70% Fold", v: zh ? "双层窗口解耦，兼顾缓存与长上下文" : "Dual-layer window: cache + pointer fold", col: C.blueHi },
    ];
    bullets.forEach(function (b, i) {
      const gy = 420 + i * 76;
      rRect(ctx, 728, gy, 496, 64, 6);
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.fill();
      ctx.strokeStyle = C.borderHi;
      ctx.stroke();
      ctx.fillStyle = b.col;
      ctx.fillRect(728, gy, 5, 64);
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = b.col;
      ctx.fillText(b.k, 746, gy + 24);
      ctx.font = "500 14.5px " + C.sans;
      ctx.fillStyle = C.inkSec;
      ctx.fillText(b.v, 746, gy + 49);
    });

    drawFooterBar(ctx, zh
      ? "主图持久化极简交接链 + 子图无状态阅后即焚：兼顾 ~90% 前缀缓存省费与零上下文污染。"
      : "Clean Main Graph checkpoints + ephemeral subgraphs deliver ~90% Prefix Cache with zero context rot.");
  }

  /* =========================================================================
   * FILM 01 · SCENE 3: Dual-Graph Physical Isolation (Production vs Arena)
   * ========================================================================= */
  function drawF1S3(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 01 · FIG 1.3 · DUAL-GRAPH ISOLATION",
      zh ? "双图物理隔离：Production v2.1 vs. Arena v1" : "Dual-Graph Physical Isolation: Production vs. Arena",
      zh ? "生产重治理审批，Arena 极简 5 节点洁净室；底层共享同一确定性安全内核"
         : "Production governs real clusters; Arena runs a 5-node clean-room graph over the shared kernel"
    );

    drawPanel(ctx, 36, 130, 566, 412, "PRODUCTION v2.1 · 12-NODE GRAPH", C.blue, C.blueHi);
    const prod = [
      ["Multi-Wave Loop", "12-Node StateGraph (max 8 waves)"],
      ["Human Approval", "3-Field Risk Card · Four-Eyes C83"],
      ["GitOps Shift-Left", "ArgoCD / Flux -> gitops | break-glass"],
      ["Real Soak Gate", ">=60s 3-Layer Soak + RV CAS Lock"],
    ];
    prod.forEach(function (row, i) {
      const a = easeOutCubic((p - i * 0.1) * 4.5);
      const y = 188 + i * 84;
      ctx.save();
      ctx.globalAlpha = a;
      rRect(ctx, 56, y, 526, 68, 6);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = "rgba(59, 130, 246, 0.45)";
      ctx.stroke();
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.blueHi;
      ctx.fillText(row[0], 74, y + 26);
      ctx.font = "600 15px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(row[1], 74, y + 52);
      ctx.restore();
    });

    // Center wall
    ctx.save();
    ctx.strokeStyle = C.amber;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(640, 136); ctx.lineTo(640, 540); ctx.stroke();
    ctx.setLineDash([]);
    drawBadge(ctx, 578, 322, "FAIL-CLOSED", C.amber, "#0b1220", C.amber);
    ctx.restore();

    drawPanel(ctx, 678, 130, 566, 412, "ARENA arena_v1 · 5-NODE CLEAN ROOM", C.emerald, C.emerald);
    const arena = [
      "01 init_attempt_isolation (LL-12 Fence)",
      "02 stage0_precollect (0 External MCP)",
      "03 run_diagnosis_subgraph (msg_count=2)",
      "04 run_mitigation_subgraph (checkpointer=False)",
      "05 finalize_attempt (Clean State Assert)",
    ];
    arena.forEach(function (lbl, i) {
      const a = easeOutCubic((p - 0.1 - i * 0.09) * 4.5);
      const y = 186 + i * 68;
      ctx.save();
      ctx.globalAlpha = a;
      rRect(ctx, 698, y, 526, 52, 6);
      ctx.fillStyle = "rgba(16, 216, 132, 0.1)";
      ctx.fill();
      ctx.strokeStyle = "rgba(16, 216, 132, 0.5)";
      ctx.stroke();
      ctx.fillStyle = C.emerald;
      ctx.fillRect(712, y + 21, 8, 8);
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(lbl, 732, y + 31);
      ctx.restore();
    });

    // Shared Safety Kernel
    rRect(ctx, 36, 564, 1208, 92, 8);
    ctx.fillStyle = "rgba(11, 18, 32, 0.96)";
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.font = "700 17px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("SHARED DETERMINISTIC KERNEL (PRODUCTION + ARENA)", 58, 598);
    ctx.font = "600 15.5px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("authorize_write() · AdaptiveBudgetController · 15 Primitives · 81/81 SHA-256 Locks", 58, 632);

    drawFooterBar(ctx, zh
      ? "生产集群连接时 /arena 自动 Fail-Closed 熔断，生产治理与洁净室评测物理隔离。"
      : "Arena fails closed if a production cluster is connected — strict dual-graph isolation.");
  }

  /* =========================================================================
   * FILM 02 · SCENE 1: Zero-Trust Laser Firewall
   * ========================================================================= */
  function drawF2S1(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 02 · FIG 2.1 · ZERO-TRUST LASER FIREWALL",
      zh ? "零信任物理隔离：拦截一切任意命令" : "Zero-Trust Laser Firewall & Prompt-Injection Shield",
      zh ? "模型永不接触 SSH、原生 kubectl 写、Docker Socket 或 SQL"
         : "Models never touch SSH, raw kubectl writes, Docker sockets, or SQL"
    );

    drawPanel(ctx, 36, 130, 384, 526, "UNTRUSTED LLM PROPOSALS", C.borderHi, C.red);

    const attacks = [
      { label: "SSH SHELL EXEC", y: 226, phase: 0.0 },
      { label: "RAW KUBECTL WRITE", y: 336, phase: 0.25 },
      { label: "DOCKER SOCKET", y: 446, phase: 0.5 },
      { label: "ARBITRARY SQL / URL", y: 556, phase: 0.75 },
    ];

    const wallX = 540;
    const pulse = 0.65 + 0.35 * Math.sin(tSec * 6);
    ctx.save();
    ctx.strokeStyle = "rgba(16, 216, 132, " + pulse + ")";
    ctx.lineWidth = 5;
    ctx.shadowColor = C.emerald;
    ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.moveTo(wallX, 148); ctx.lineTo(wallX, 646); ctx.stroke();
    ctx.restore();
    drawBadge(ctx, wallX - 78, 136, "FAIL-CLOSED WALL", C.emerald, "#04070e", C.emerald);

    attacks.forEach(function (atk) {
      rRect(ctx, 56, atk.y - 28, 344, 56, 6);
      ctx.fillStyle = "rgba(239, 68, 68, 0.1)";
      ctx.fill();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
      ctx.stroke();
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = "#fecaca";
      ctx.fillText(atk.label, 72, atk.y + 5);
      drawBadge(ctx, 302, atk.y - 14, "DENY", C.red, C.redDim, C.red);

      const cycle = (p * 2.2 + atk.phase) % 1;
      if (cycle < 0.7) {
        const bx = lerp(404, wallX - 6, cycle / 0.7);
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx - 30, atk.y); ctx.lineTo(bx, atk.y); ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bx - 3, atk.y - 3, 7, 7);
      } else {
        const sp = (cycle - 0.7) / 0.3;
        for (let k = 0; k < 7; k++) {
          const ang = Math.PI + (k - 3) * 0.42;
          const sx = wallX - 4 + Math.cos(ang) * sp * 58;
          const sy = atk.y + Math.sin(ang) * sp * 58;
          ctx.fillStyle = "rgba(239, 68, 68, " + (1 - sp) + ")";
          ctx.fillRect(sx, sy, 5, 5);
        }
      }
    });

    drawPanel(ctx, 616, 130, 628, 526, "DETERMINISTIC KERNEL BOUNDARY", C.emerald, C.emerald);

    const layers = [
      { title: "<untrusted_telemetry> Wrapper", desc: zh ? "Pod 日志、Events、YAML 全部封装防注入物理边界" : "Logs, events & manifests wrapped against prompt injection", col: C.blueHi },
      { title: "mitigation_mode_gate.authorize_write()", desc: zh ? "全系统唯一写入口：Schema + 命名空间 + 指纹硬校验" : "Single write funnel: schema + namespace + cluster lock", col: C.emerald },
      { title: "FORBIDDEN_READONLY_TOOLS", desc: zh ? "静态封禁 exec / shell / port-forward / secret 明文" : "Blocks exec, shell, port-forward & plaintext Secret reads", col: C.amber },
      { title: "Zero-Plaintext Secret Projection", desc: zh ? "仅暴露元数据键名；Helm v3 Secret 存储永久熔断" : "Metadata keys only; Helm v3 secret storage fail-closed", col: C.purple },
    ];

    layers.forEach(function (ly, i) {
      const a = easeOutCubic((p - i * 0.1) * 4.2);
      const y = 188 + i * 112;
      ctx.save();
      ctx.globalAlpha = a;
      rRect(ctx, 638, y, 584, 94, 7);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = C.borderHi;
      ctx.stroke();
      ctx.fillStyle = ly.col;
      ctx.fillRect(638, y, 6, 94);
      ctx.font = "700 17px " + C.mono;
      ctx.fillStyle = ly.col;
      ctx.fillText(ly.title, 658, y + 34);
      ctx.font = "500 15.5px " + C.sans;
      ctx.fillStyle = C.ink;
      ctx.fillText(ly.desc, 658, y + 68);
      ctx.restore();
    });

    drawFooterBar(ctx, zh
      ? "安全边界完全由服务端确定性代码强制执行，绝不依赖提示词自觉性。"
      : "Security boundaries are enforced strictly in deterministic kernel code — never prompt hope.");
  }

  /* =========================================================================
   * FILM 02 · SCENE 2: Pure-Python K8s Topology Radar & Append-Only Evidence
   * ========================================================================= */
  function drawF2S2(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 02 · FIG 2.2 · TOPOLOGY RADAR & EVIDENCE",
      zh ? "纯 Python 只读拓扑雷达与不可篡改证据链" : "Pure-Python K8s Topology Radar & Append-Only Evidence",
      zh ? "0 外挂 MCP · 0 Informer 缓存 · 根因强制绑定 PostgreSQL 16 evidence://<id>"
         : "0 external MCP · 0 Informer caches · Every root cause bound to evidence://<id>"
    );

    drawPanel(ctx, 36, 130, 690, 526, "LIVE K8S SERVICE MESH (READ-ONLY KERNEL)", C.blue, C.emerald);

    const rcx = 382, rcy = 376, rRad = 182;
    ctx.save();
    for (let ring = 1; ring <= 3; ring++) {
      ctx.strokeStyle = "rgba(16, 216, 132, 0.14)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(rcx, rcy, (rRad / 3) * ring, 0, Math.PI * 2); ctx.stroke();
    }
    const sweepAng = (tSec * 1.4) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.arc(rcx, rcy, rRad, sweepAng - 0.55, sweepAng);
    ctx.closePath();
    ctx.fillStyle = "rgba(16, 216, 132, 0.14)";
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(sweepAng) * rRad, rcy + Math.sin(sweepAng) * rRad);
    ctx.stroke();
    ctx.restore();

    const nodes = [
      { id: "Ingress", x: 136, y: 376, status: "ok" },
      { id: "frontend", x: 296, y: 266, status: "ok" },
      { id: "checkout-svc", x: 468, y: 376, status: p > 0.25 ? "fault" : "ok" },
      { id: "payment-db", x: 616, y: 266, status: "ok" },
      { id: "secret/key", x: 604, y: 492, status: "shield" },
    ];
    const links = [[0, 1], [1, 2], [2, 3], [2, 4]];

    links.forEach(function (lk) {
      const a = nodes[lk[0]], b = nodes[lk[1]];
      const bad = (lk[1] === 2 || lk[0] === 2) && p > 0.25;
      ctx.strokeStyle = bad ? C.red : "rgba(59, 130, 246, 0.55)";
      ctx.lineWidth = bad ? 3 : 2;
      ctx.setLineDash(bad ? [7, 5] : []);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    });

    nodes.forEach(function (n) {
      const isFault = n.status === "fault";
      const isShield = n.status === "shield";
      const col = isFault ? C.red : (isShield ? C.purple : C.emerald);
      if (isFault) {
        const rr = 38 + ((tSec * 28) % 28);
        ctx.strokeStyle = "rgba(239, 68, 68, " + (1 - (rr - 38) / 28) + ")";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, Math.PI * 2); ctx.stroke();
      }
      rRect(ctx, n.x - 68, n.y - 25, 136, 50, 7);
      ctx.fillStyle = "#080d17";
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.textAlign = "center";
      ctx.fillText(n.id, n.x, n.y + 5);
      if (isFault) {
        ctx.font = "700 14px " + C.mono;
        ctx.fillStyle = "#fca5a5";
        ctx.fillText("503 · deny-all!", n.x, n.y + 44);
      }
      if (isShield) {
        ctx.font = "700 13.5px " + C.mono;
        ctx.fillStyle = C.purple;
        ctx.fillText("0-PLAINTEXT", n.x, n.y + 42);
      }
      ctx.textAlign = "left";
    });

    drawBadge(ctx, 56, 604, "0 External MCP", C.emerald, C.emeraldDim, C.emerald);
    drawBadge(ctx, 224, 604, "0 Informer Caches", C.blueHi, C.blueDim, C.blueHi);
    drawBadge(ctx, 424, 604, "in_cluster=False", C.amber, C.amberDim, C.amber);

    drawPanel(ctx, 748, 130, 496, 526, "PG16 · APPEND-ONLY EVIDENCE", C.emerald, C.emerald);
    const blocks = [
      { id: "evidence://ev-91a3", tag: "NetworkPolicy deny-all spec", hash: "sha256: 4f8b...91a3" },
      { id: "evidence://ev-4c02", tag: "checkout-svc 503 trace", hash: "sha256: 9d12...4c02" },
      { id: "evidence://ev-7e11", tag: "Secret metadata (0 values)", hash: "sha256: 2a6e...7e11" },
    ];
    blocks.forEach(function (b, i) {
      const bp = easeOutCubic((p - 0.14 - i * 0.2) * 3.8);
      if (bp <= 0) return;
      const by = 186 + i * 120;
      ctx.save();
      ctx.globalAlpha = bp;
      rRect(ctx, 770, by, 452, 96, 7);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = C.emerald;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.emerald;
      ctx.fillText(b.id, 788, by + 30);
      ctx.font = "600 15.5px " + C.sans;
      ctx.fillStyle = C.ink;
      ctx.fillText(b.tag, 788, by + 57);
      ctx.font = "600 13.5px " + C.mono;
      ctx.fillStyle = C.inkMut;
      ctx.fillText(b.hash + " · IMMUTABLE", 788, by + 81);
      if (i < blocks.length - 1) {
        ctx.strokeStyle = C.emerald;
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(996, by + 96); ctx.lineTo(996, by + 120); ctx.stroke();
      }
      ctx.restore();
    });

    rRect(ctx, 770, 554, 452, 82, 7);
    ctx.fillStyle = C.emeraldDim;
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.stroke();
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("trg_evidence_append_only", 788, 586);
    ctx.font = "600 14px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("BEFORE UPDATE / DELETE -> BLOCK", 788, 616);

    drawFooterBar(ctx, zh
      ? "纯 Python 只读观测内核零外挂依赖，证据经触发器锁死 Append-Only，杜绝凭空编造根因。"
      : "Pure-Python read-only topology kernel + PostgreSQL append-only triggers stop hallucinated root causes.");
  }

  /* =========================================================================
   * FILM 02 · SCENE 3: 3-Field Risk Approval Card, GitOps & mTLS CAS Broker
   * ========================================================================= */
  function drawF2S3(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 02 · FIG 2.3 · HUMAN APPROVAL & mTLS CAS",
      zh ? "三字段风险审批卡、GitOps 前移与 5 道硬门禁" : "3-Field Risk Card, GitOps Shift-Left & mTLS CAS",
      zh ? "生产写操作强制人工审批 + resourceVersion CAS 防漂移 + 四眼防重放"
         : "Mandatory human approval, live resourceVersion CAS check, and Four-Eyes anti-replay"
    );

    drawPanel(ctx, 36, 130, 624, 526, "PRODUCTION APPROVAL CARD · FOUR-EYES C83", C.amber, C.amber);

    const fields = [
      { k: "1. EFFECT PATH", v: "Patch NetPol/deny-all -> allow :8080", c: C.blueHi },
      { k: "2. BLAST RADIUS", v: "Single ns (shop) · checkout-svc only", c: C.amber },
      { k: "3. REVERSIBILITY", v: "100% Reversible · Auto Rollback Ready", c: C.emerald },
    ];
    fields.forEach(function (f, i) {
      const y = 186 + i * 82;
      rRect(ctx, 56, y, 584, 68, 6);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = C.borderHi;
      ctx.stroke();
      ctx.fillStyle = f.c;
      ctx.fillRect(56, y, 5, 68);
      ctx.font = "700 14.5px " + C.mono;
      ctx.fillStyle = f.c;
      ctx.fillText(f.k, 74, y + 25);
      ctx.font = "600 16px " + C.mono;
      ctx.fillStyle = C.ink;
      ctx.fillText(f.v, 74, y + 52);
    });

    // GitOps Shift-Left strip
    rRect(ctx, 56, 436, 584, 66, 6);
    ctx.fillStyle = "rgba(59, 130, 246, 0.12)";
    ctx.fill();
    ctx.strokeStyle = "rgba(59, 130, 246, 0.5)";
    ctx.stroke();
    ctx.font = "700 14.5px " + C.mono;
    ctx.fillStyle = C.blueHi;
    ctx.fillText("GITOPS SHIFT-LEFT (ArgoCD / Flux / Helm)", 74, 460);
    ctx.font = "600 14.5px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("gitops (PR patch, 0 writes)  |  break-glass", 74, 486);

    // Clean pill buttons (clamped radius = 24px!)
    const clicked = p > 0.54;
    const btnX = 56, btnY = 520, btnW = 228, btnH = 48;
    rRect(ctx, btnX, btnY, btnW, btnH, 24);
    ctx.fillStyle = clicked ? C.emerald : "rgba(16, 216, 132, 0.2)";
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = "700 16px " + C.mono;
    ctx.fillStyle = clicked ? "#032215" : C.emerald;
    ctx.textAlign = "center";
    ctx.fillText(clicked ? "✓ APPROVED" : "approve verified", btnX + btnW / 2, btnY + 30);

    rRect(ctx, 300, btnY, 156, btnH, 24);
    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.fill();
    ctx.strokeStyle = C.borderHi;
    ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.fillText("gitops", 378, btnY + 30);

    rRect(ctx, 472, btnY, 168, btnH, 24);
    ctx.fillStyle = "rgba(239, 68, 68, 0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.5)";
    ctx.stroke();
    ctx.fillStyle = "#fecaca";
    ctx.fillText("reject", 556, btnY + 30);
    ctx.textAlign = "left";

    // Animated Cursor
    const curP = easeInOut(clamp01((p - 0.18) / 0.34));
    const cx = lerp(520, btnX + 130, curP);
    const cy = lerp(620, btnY + 28, curP);
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#04070e";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 22);
    ctx.lineTo(cx + 6, cy + 17);
    ctx.lineTo(cx + 15, cy + 17);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    if (clicked) {
      drawBadge(ctx, 56, 586, "SEALED: args_hash · consumed_at · RV CAS MATCHED", C.emerald, C.emeraldDim, C.emerald);
    }

    // Right: 5 Hard Gates + 15 Primitives
    drawPanel(ctx, 682, 130, 562, 526, "5 HARD GATES · mTLS CAS BROKER", C.blue, C.blueHi);
    const gates = [
      "GATE 01 · Cluster Fingerprint & Admission",
      "GATE 02 · 1h Approval + Four-Eyes TOCTOU",
      "GATE 03 · Live resourceVersion CAS Lock",
      "GATE 04 · 15 Declarative K8s Primitives",
      "GATE 05 · Ephemeral mTLS Single Action",
    ];
    gates.forEach(function (g, i) {
      const done = clicked && p > 0.56 + i * 0.06;
      const y = 186 + i * 64;
      rRect(ctx, 704, y, 518, 52, 6);
      ctx.fillStyle = done ? "rgba(16, 216, 132, 0.15)" : "rgba(15, 23, 42, 0.94)";
      ctx.fill();
      ctx.strokeStyle = done ? C.emerald : C.borderHi;
      ctx.stroke();
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = done ? C.emerald : C.ink;
      ctx.fillText((done ? "✓ " : "○ ") + g, 722, y + 32);
    });

    rRect(ctx, 704, 516, 518, 118, 7);
    ctx.fillStyle = "#080d17";
    ctx.fill();
    ctx.strokeStyle = C.borderHi;
    ctx.stroke();
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.blueHi;
    ctx.fillText("15 CONTROLLED DECLARATIVE PRIMITIVES", 722, 546);
    ctx.font = "600 14px " + C.mono;
    ctx.fillStyle = C.inkSec;
    ctx.fillText("Deployments · Services · NetworkPolicies · CronJobs", 722, 578);
    ctx.fillText("ResourceQuotas · CoreDNS · Webhooks · RBAC · Kafka", 722, 608);

    drawFooterBar(ctx, zh
      ? "每一笔生产写入均经过五道硬门禁与 mTLS 单步 CAS 代理，绝不绕过审批。"
      : "Every production write passes 5 Hard Gates + mTLS CAS Broker — zero unapproved mutations.");
  }

  /* =========================================================================
   * FILM 03 · SCENE 1: One-Line CLI Boot & 9-LLM Orbital Constellation
   * ========================================================================= */
  function drawF3S1(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 03 · FIG 3.1 · ONE-LINE BOOT & 9-LLM MESH",
      zh ? "一行命令安装、PG16 拉起与 9 厂商模型星环" : "One-Line Global CLI Boot & 9-LLM Constellation",
      zh ? "无需预装 git · 自动初始化 24 张审计表 · 9 大模型实时探针热切换"
         : "No git required · Auto-bootstraps 24 PG16 tables · Live probe across 9 LLM providers"
    );

    drawPanel(ctx, 36, 130, 594, 526, "TERMINAL · ONE-LINE GLOBAL INSTALL", C.borderHi, C.emerald);

    const cmd1 = "$ curl -fsSL .../EnterpriseFlow/main/install.sh | bash";
    const typed = cmd1.slice(0, Math.floor(clamp01(p * 3.0) * cmd1.length));
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText(typed, 56, 200);

    const barP = easeOutCubic(clamp01((p - 0.16) / 0.35));
    ctx.fillStyle = "#111b2e";
    ctx.fillRect(56, 224, 552, 14);
    ctx.fillStyle = C.emerald;
    ctx.fillRect(56, 224, 552 * barP, 14);

    const bootLines = [
      { t: 0.22, c: C.emerald, txt: "[OK] Global `ef` + `ef-monitor` (Python 3.12)" },
      { t: 0.36, c: C.blueHi, txt: "[OK] PostgreSQL 16 (UTC) ready on :55432" },
      { t: 0.50, c: C.blueHi, txt: "[OK] 24 tables + trg_evidence_append_only" },
      { t: 0.64, c: C.emerald, txt: "❯ /doctor -> Python · LLM · PG · K8s READY" },
    ];
    bootLines.forEach(function (ln, i) {
      const a = easeOutCubic((p - ln.t) * 6);
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = "700 15.5px " + C.mono;
      ctx.fillStyle = ln.c;
      ctx.fillText(ln.txt, 56, 280 + i * 50);
      ctx.restore();
    });

    rRect(ctx, 56, 504, 552, 128, 7);
    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.fill();
    ctx.strokeStyle = C.borderHi;
    ctx.stroke();
    ctx.font = "700 15px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("WINDOWS POWERSHELL & ZERO-DOCKER PG16", 74, 536);
    ctx.font = "600 14.5px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("irm .../EnterpriseFlow/main/install.ps1 | iex", 74, 570);
    ctx.font = "500 14px " + C.sans;
    ctx.fillStyle = C.inkSec;
    ctx.fillText(
      zh ? "支持本地原生 PG16 自动托管与 /db 交互恢复" : "Supports native local PG16 + interactive /db recovery",
      74, 606
    );

    drawPanel(ctx, 652, 130, 592, 526, "9-LLM CONSTELLATION · /model HOT-SWAP", C.blue, C.blueHi);

    const cx = 948, cy = 402, r = 178;
    ctx.strokeStyle = "rgba(59, 130, 246, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.54, 0, Math.PI * 2); ctx.stroke();

    const llms = ["DeepSeek", "OpenAI", "Anthropic", "Gemini", "Qwen", "Kimi", "GLM", "OpenRouter", "Ollama"];
    const activeLLM = Math.floor(tSec * 1.4) % llms.length;
    llms.forEach(function (name, i) {
      const ang = (i / llms.length) * Math.PI * 2 + tSec * 0.22 - Math.PI / 2;
      const nx = cx + Math.cos(ang) * r;
      const ny = cy + Math.sin(ang) * r;
      const isAct = i === activeLLM;

      ctx.strokeStyle = isAct ? C.emerald : "rgba(59, 130, 246, 0.3)";
      ctx.lineWidth = isAct ? 2.4 : 1.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();

      rRect(ctx, nx - 54, ny - 18, 108, 36, 6);
      ctx.fillStyle = isAct ? "rgba(16, 216, 132, 0.22)" : "#0b1220";
      ctx.fill();
      ctx.strokeStyle = isAct ? C.emerald : C.borderHi;
      ctx.lineWidth = isAct ? 2 : 1.2;
      ctx.stroke();
      ctx.font = "700 14px " + C.mono;
      ctx.fillStyle = isAct ? C.emerald : C.ink;
      ctx.textAlign = "center";
      ctx.fillText(name, nx, ny + 5);
      ctx.textAlign = "left";
    });

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fillStyle = "#080d17"; ctx.fill();
    ctx.strokeStyle = C.emerald; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.font = "800 22px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.textAlign = "center";
    ctx.fillText("EF", cx, cy + 2);
    ctx.font = "700 12px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("CORE CLI", cx, cy + 22);
    ctx.restore();

    drawFooterBar(ctx, zh
      ? "一行脚本全局安装 ef CLI，开箱支持 9 大模型厂商热切换与本地 Ollama。"
      : "One script installs global `ef` CLI with 9 built-in LLM presets and local Ollama support.");
  }

  /* =========================================================================
   * FILM 03 · SCENE 2: Non-LLM 3-Layer Soak Oscilloscope & 5-Status Report
   * ========================================================================= */
  function drawF3S2(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 03 · FIG 3.2 · NON-LLM SOAK OSCILLOSCOPE",
      zh ? "独立非模型三层 Soak 示波器与五态报告" : "Non-LLM 3-Layer Soak Oscilloscope & 5-Status Report",
      zh ? "绝不允许模型自评修复：持续稳态探测，失败自动触发物理回滚"
         : "Agents never grade their own fixes — independent Soak probes verify or rollback"
    );

    drawPanel(ctx, 36, 130, 788, 526, "LIVE SOAK OSCILLOSCOPE · 3-LAYER PROBE", C.emerald, C.emerald);

    const gx = 62, gy = 186, gw = 736, gh = 248;
    ctx.fillStyle = "#04070e";
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = C.borderHi;
    ctx.strokeRect(gx, gy, gw, gh);

    ctx.strokeStyle = "rgba(59, 130, 246, 0.12)";
    for (let i = 1; i < 5; i++) {
      const y = gy + (gh / 5) * i;
      ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
    }

    const samples = 90;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      if (u > clamp01(p * 1.15)) break;
      const x = gx + u * gw;
      const drop = 1 / (1 + Math.exp((u - 0.38) * 18));
      const y = gy + gh - 24 - drop * (gh - 52) + Math.sin(u * 45 + tSec * 4) * 3 * drop;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      if (u > clamp01(p * 1.15)) break;
      const x = gx + u * gw;
      const rise = 1 / (1 + Math.exp(-(u - 0.44) * 18));
      const y = gy + gh - 24 - rise * (gh - 52) + Math.cos(u * 38 + tSec * 3) * 2.5 * (1 - rise * 0.7);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    const mx = gx + 0.36 * gw;
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = C.amber;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(mx, gy); ctx.lineTo(mx, gy + gh); ctx.stroke();
    ctx.setLineDash([]);
    drawBadge(ctx, mx - 84, gy + 12, "CAS PATCH APPLIED", C.amber, "#04070e", C.amber);

    drawBadge(ctx, 62, 448, "CH1 · 503 ERROR: 100% -> 0%", C.red, C.redDim, C.red);
    drawBadge(ctx, 356, 448, "CH2 · SOAK HEALTH: 0% -> 100%", C.emerald, C.emeraldDim, C.emerald);

    const soakLayers = [
      "L1 · Pod Ready, OOM & CoreDNS Hash Reload Probe",
      "L2 · Service Endpoint & probe_service_handshake",
      "L3 · Prometheus / Jaeger / 2s->4s->8s Backoff Soak",
    ];
    soakLayers.forEach(function (sl, i) {
      const ok = p > 0.48 + i * 0.12;
      const y = 496 + i * 48;
      rRect(ctx, 62, y, 736, 38, 5);
      ctx.fillStyle = ok ? "rgba(16, 216, 132, 0.14)" : "rgba(15, 23, 42, 0.94)";
      ctx.fill();
      ctx.strokeStyle = ok ? C.emerald : C.borderHi;
      ctx.stroke();
      ctx.font = "700 15px " + C.mono;
      ctx.fillStyle = ok ? C.emerald : C.ink;
      ctx.fillText((ok ? "✓ PASS  " : "… WAIT  ") + sl, 78, y + 24);
    });

    drawPanel(ctx, 846, 130, 398, 526, "5-STATUS VERDICT", C.blue, C.blueHi);
    const statuses = [
      { k: "1. DIAGNOSIS", v: "VERIFIED (ev-91a3)", col: C.emerald },
      { k: "2. REPAIR", v: "APPLIED (CAS OK)", col: C.emerald },
      { k: "3. VERIFICATION", v: p > 0.72 ? "SOAK_PASSED" : "PROBING...", col: p > 0.72 ? C.emerald : C.amber },
      { k: "4. ROLLBACK", v: "STANDBY (READY)", col: C.blueHi },
      { k: "5. OVERALL", v: p > 0.76 ? "RESOLVED (0% FALSE)" : "IN_PROGRESS", col: p > 0.76 ? C.emerald : C.amber },
    ];
    statuses.forEach(function (st, i) {
      const y = 186 + i * 74;
      rRect(ctx, 866, y, 358, 62, 6);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.font = "700 13px " + C.mono;
      ctx.fillStyle = C.inkMut;
      ctx.fillText(st.k, 882, y + 22);
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = st.col;
      ctx.fillText(st.v, 882, y + 48);
    });

    rRect(ctx, 866, 566, 358, 68, 6);
    ctx.fillStyle = C.redDim;
    ctx.fill();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
    ctx.stroke();
    ctx.font = "700 14px " + C.mono;
    ctx.fillStyle = "#fecaca";
    ctx.fillText("ON FAILURE -> AUTO ROLLBACK", 882, 594);
    ctx.font = "600 13.5px " + C.mono;
    ctx.fillStyle = C.ink;
    ctx.fillText("Restores exact pre-patch state", 882, 620);

    drawFooterBar(ctx, zh
      ? "诊断、修复、验证、回滚、总状态五维分离上报；验证失败自动物理回滚，0.0% 假绿。"
      : "Five separate outcome statuses plus automatic physical rollback ensure 0.0% false greens.");
  }

  /* =========================================================================
   * FILM 03 · SCENE 3: Clean-Room /arena 17x3 + 3-Tier 81/81 SHA-256 Lock Shield
   * ========================================================================= */
  function drawF3S3(ctx, p, tSec, zh) {
    drawBackdrop(
      ctx, tSec, "FILM 03 · FIG 3.3 · /ARENA 17×3 & 81/81 LOCKS",
      zh ? "/arena 17×3 断点续跑、81/81 文件锁与 Apache 2.0" : "Clean-Room /arena 17×3, 81/81 SHA-256 Locks & Apache 2.0",
      zh ? "左侧：17 道 SREGym-Lite 题 × 3 轮断点续跑   ·   右侧：81 项源码防篡改 SHA-256 校验锁"
         : "Left: 17 SREGym-Lite Tasks × 3 Rounds   ·   Right: 81 Source/Prompt SHA-256 Anti-Drift Locks"
    );

    // Left: /arena 17x3 Runner
    drawPanel(ctx, 36, 130, 588, 352, "/arena 17×3 RUNNER · STANDALONE ef-monitor", C.emerald, C.emerald);

    const rows = [
      { cmd: "❯ /arena", desc: zh ? "17 题 × 3 轮 = 51 轮官方队列 · 支持断点续跑" : "17 tasks × 3 rounds = 51 runs · resumable" },
      { cmd: "❯ /arena --resume <id>", desc: zh ? "无损跳过已完成轮次，断电/中断不重跑" : "Lossless resume skipping completed rounds" },
      { cmd: "❯ ef-monitor", desc: zh ? "独立只读实时监视器 (0 集群/数据库写入)" : "Standalone read-only observer (0 writes)" },
      { cmd: "❯ /export-report", desc: zh ? "一键导出离线 report.html (0 外链/JS)" : "Self-contained offline HTML audit report" },
    ];
    rows.forEach(function (r, i) {
      const a = easeOutCubic((p - i * 0.1) * 4.5);
      const y = 186 + i * 70;
      ctx.save();
      ctx.globalAlpha = a;
      rRect(ctx, 56, y, 548, 58, 6);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = C.borderHi;
      ctx.stroke();
      ctx.font = "700 16px " + C.mono;
      ctx.fillStyle = C.emerald;
      ctx.fillText(r.cmd, 72, y + 24);
      ctx.font = "500 14.5px " + C.sans;
      ctx.fillStyle = C.ink;
      ctx.fillText(r.desc, 72, y + 47);
      ctx.restore();
    });

    // Right: Clear 3-Tier 81/81 SHA-256 Anti-Drift Lock Shield (NO misleading 81-question grid!)
    drawPanel(ctx, 646, 130, 598, 352, "81/81 SOURCE & PROMPT SHA-256 LOCKS (CI GATE)", C.blue, C.blueHi);

    const tiers = [
      {
        badge: "§1 · 16/16 LOCKED",
        title: zh ? "系统提示词与安全策略常量" : "System Prompts & Policy Constants",
        sub: zh ? "100% 静态洁净室 · 0 题库过拟合 · 0 字节漂移" : "100% static clean-room · 0 task overfitting",
        col: C.amber,
      },
      {
        badge: "§2 · 39/39 DUAL-FROZEN",
        title: zh ? "纯 Python 观测核与 LL-12 隔离边界" : "Pure-Python Kernels & LL-12 Isolation",
        sub: zh ? "拓扑压缩 / 静态不变量 / 0 明文 Secret 永久双冻结" : "Topology, invariants & 0-plaintext Secret frozen",
        col: C.emerald,
      },
      {
        badge: "§3 · 26/26 LOCKED",
        title: zh ? "双模式运行桥接与工具契约" : "Dual-Mode Bridges & Tool Contracts",
        sub: zh ? "任意 1 字节未登记改动立即阻断 pytest 与打包" : "Any 1-byte unregistered drift fails CI & bundle",
        col: C.blueHi,
      },
    ];

    tiers.forEach(function (tr, i) {
      const a = easeOutCubic((p - 0.12 - i * 0.14) * 4.2);
      const y = 186 + i * 94;
      ctx.save();
      ctx.globalAlpha = a;
      rRect(ctx, 668, y, 554, 80, 7);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = tr.col;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = tr.col;
      ctx.fillRect(668, y, 6, 80);

      drawBadge(ctx, 686, y + 10, tr.badge, tr.col, "#080d17", tr.col);
      ctx.font = "700 16px " + C.sans;
      ctx.fillStyle = C.ink;
      ctx.fillText(tr.title, 898, y + 29);
      ctx.font = "500 14.5px " + C.sans;
      ctx.fillStyle = C.inkSec;
      ctx.fillText(tr.sub, 686, y + 61);
      ctx.restore();
    });

    // Bottom Apache 2.0 Banner
    const outA = Math.max(0.45, easeOutCubic((p - 0.18) * 2.5));
    ctx.save();
    ctx.globalAlpha = outA;
    rRect(ctx, 36, 504, 1208, 148, 10);
    const og = ctx.createLinearGradient(36, 504, 1244, 652);
    og.addColorStop(0, "rgba(16, 216, 132, 0.16)");
    og.addColorStop(0.5, "rgba(11, 18, 32, 0.98)");
    og.addColorStop(1, "rgba(59, 130, 246, 0.16)");
    ctx.fillStyle = og;
    ctx.fill();
    ctx.strokeStyle = C.emerald;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.font = "800 30px " + C.sans;
    ctx.fillStyle = C.ink;
    ctx.textAlign = "center";
    ctx.fillText("EnterpriseFlow · Apache License 2.0", W / 2, 554);
    ctx.font = "700 17px " + C.mono;
    ctx.fillStyle = C.emerald;
    ctx.fillText("github.com/ICPC-zzz/EnterpriseFlow   ·   Star on GitHub", W / 2, 594);
    ctx.font = "500 15.5px " + C.sans;
    ctx.fillStyle = C.inkSec;
    ctx.fillText(
      zh ? "独立开发 · 商业 / 生产 / 学术永久免费 · 欢迎点击上方绿色 Star 按钮支持"
         : "Independently built · Free for production, commercial, and academic use",
      W / 2, 628
    );
    ctx.restore();

    drawFooterBar(ctx, zh
      ? "点击上方 3 张影片卡片可随时切换：主图子图 / 零信任审批 / 一键启动与独立验证。"
      : "Use the 3 film cards above to explore Main Graph & Subgraphs, Zero-Trust CAS, or CLI & Soak.");
  }

  const RENDERERS = [
    [drawF1S1, drawF1S2, drawF1S3],
    [drawF2S1, drawF2S2, drawF2S3],
    [drawF3S1, drawF3S2, drawF3S3],
  ];

  /* =========================================================================
   * PLAYER CONTROLLER
   * ========================================================================= */
  function init() {
    const canvas = document.getElementById("demo-video-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const scrubber = document.getElementById("demo-scrubber");
    const playBtn = document.getElementById("demo-play-btn");
    const replayBtn = document.getElementById("demo-replay-btn");
    const speedBtn = document.getElementById("demo-speed-btn");
    const timeEl = document.getElementById("demo-time");
    const titleEl = document.getElementById("demo-chapter-title");
    const badgeEl = document.getElementById("demo-film-badge");
    const centerPlay = document.getElementById("demo-center-play");
    const filmCards = Array.from(document.querySelectorAll(".film-card"));
    const chapBtns = Array.from(document.querySelectorAll(".v-chap"));

    let currentFilm = 0;
    let elapsedMs = 0;
    let playing = true;
    let speed = 1.0;
    let lastTs = null;

    function setupDpr() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setupDpr();
    window.addEventListener("resize", setupDpr);

    function fmt(ms) {
      const s = Math.floor(ms / 1000);
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function syncChapterLabels() {
      const zh = getLang() === "zh";
      const film = FILMS[currentFilm];
      if (badgeEl) badgeEl.textContent = film.badge;
      chapBtns.forEach(function (btn, idx) {
        const ch = film.chapters[idx];
        if (!ch) return;
        btn.textContent = zh ? ch.btnZh : ch.btnEn;
      });
    }

    function syncUI() {
      const zh = getLang() === "zh";
      const chIdx = Math.min(2, Math.floor(elapsedMs / CHAPTER_MS));
      const film = FILMS[currentFilm];
      if (scrubber) scrubber.value = String(Math.round(elapsedMs));
      if (timeEl) timeEl.textContent = fmt(elapsedMs) + " / " + fmt(FILM_DURATION);
      if (titleEl && film.chapters[chIdx]) {
        titleEl.textContent = zh ? film.chapters[chIdx].zh : film.chapters[chIdx].en;
      }
      chapBtns.forEach(function (b, idx) {
        b.classList.toggle("is-active", idx === chIdx);
      });
      filmCards.forEach(function (card, idx) {
        const act = idx === currentFilm;
        card.classList.toggle("is-active", act);
        card.setAttribute("aria-selected", act ? "true" : "false");
      });
      if (playBtn) {
        playBtn.textContent = playing ? (zh ? "暂停" : "Pause") : (zh ? "播放" : "Play");
      }
      if (centerPlay) {
        centerPlay.classList.toggle("is-hidden", playing);
      }
    }

    function selectFilm(idx, autoplay) {
      currentFilm = Math.max(0, Math.min(FILMS.length - 1, idx));
      elapsedMs = 0;
      if (typeof autoplay === "boolean") playing = autoplay;
      syncChapterLabels();
      syncUI();
      render();
    }

    function render() {
      const zh = getLang() === "zh";
      const tSec = elapsedMs / 1000;
      const chIdx = Math.min(2, Math.floor(elapsedMs / CHAPTER_MS));
      const localMs = elapsedMs - chIdx * CHAPTER_MS;
      const p = clamp01(localMs / CHAPTER_MS);

      ctx.save();
      RENDERERS[currentFilm][chIdx](ctx, p, tSec, zh);

      let fadeAlpha = 0;
      if (localMs < 260) fadeAlpha = 1 - localMs / 260;
      else if (localMs > CHAPTER_MS - 240) fadeAlpha = (localMs - (CHAPTER_MS - 240)) / 240;
      if (fadeAlpha > 0) {
        ctx.fillStyle = "rgba(4, 7, 14, " + clamp01(fadeAlpha * 0.8) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }

    function tick(ts) {
      if (lastTs === null) lastTs = ts;
      const dt = Math.min(80, ts - lastTs);
      lastTs = ts;
      if (playing) {
        elapsedMs += dt * speed;
        if (elapsedMs >= FILM_DURATION) {
          elapsedMs = 0;
        }
        syncUI();
      }
      render();
      requestAnimationFrame(tick);
    }

    filmCards.forEach(function (card) {
      card.addEventListener("click", function () {
        const idx = parseInt(card.getAttribute("data-film") || "0", 10);
        selectFilm(idx, true);
      });
    });

    chapBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const ch = parseInt(btn.getAttribute("data-chapter") || "0", 10);
        elapsedMs = ch * CHAPTER_MS;
        playing = true;
        syncUI();
      });
    });

    if (playBtn) playBtn.addEventListener("click", function () { playing = !playing; syncUI(); });
    if (centerPlay) centerPlay.addEventListener("click", function () { playing = true; syncUI(); });
    canvas.addEventListener("click", function () { playing = !playing; syncUI(); });
    if (replayBtn) replayBtn.addEventListener("click", function () { elapsedMs = 0; playing = true; syncUI(); });
    if (speedBtn) {
      const speeds = [1.0, 1.5, 2.0];
      speedBtn.addEventListener("click", function () {
        speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
        speedBtn.textContent = speed.toFixed(1) + "x";
      });
    }
    if (scrubber) {
      scrubber.addEventListener("input", function () {
        elapsedMs = Number(scrubber.value) || 0;
        syncUI();
      });
    }

    const langObs = new MutationObserver(function () {
      syncChapterLabels();
      syncUI();
    });
    langObs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    const heroWatch = document.getElementById("hero-watch-demo");
    if (heroWatch) {
      heroWatch.addEventListener("click", function () {
        playing = true;
        syncUI();
      });
    }

    syncChapterLabels();
    syncUI();
    requestAnimationFrame(tick);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
