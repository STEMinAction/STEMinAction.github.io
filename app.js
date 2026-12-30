// STEMinAction — Interactive Projectile Motion Simulation (P1-KIN-01)
// Plain ES6 JavaScript, zero build step required for GitHub Pages / Cloudflare Pages.

(() => {
  // Optional event tracking hook (automatically sends events to GoatCounter when enabled)
  function trackEvent(name, title) {
    if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: name, title: title || name, event: true });
    }
  }

  // DOM references
  const canvas = document.getElementById("simCanvas");
  const ctx = canvas.getContext("2d");

  const playPauseBtn = document.getElementById("playPauseBtn");
  const resetBtn = document.getElementById("resetBtn");
  const presetBtn = document.getElementById("presetBtn");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const speedSelect = document.getElementById("speedSelect");
  const vectorsToggle = document.getElementById("vectorsToggle");
  const timeScrubber = document.getElementById("timeScrubber");

  const v0Slider = document.getElementById("v0Slider");
  const angleSlider = document.getElementById("angleSlider");
  const y0Slider = document.getElementById("y0Slider");
  const gravitySelect = document.getElementById("gravitySelect");

  const v0Val = document.getElementById("v0Val");
  const angleVal = document.getElementById("angleVal");
  const y0Val = document.getElementById("y0Val");
  const gVal = document.getElementById("gVal");

  const timeReadout = document.getElementById("timeReadout");
  const totalTimeScrubberLabel = document.getElementById("totalTimeScrubberLabel");

  const liveX = document.getElementById("liveX");
  const liveY = document.getElementById("liveY");
  const liveVx = document.getElementById("liveVx");
  const liveVy = document.getElementById("liveVy");
  const liveSpeed = document.getElementById("liveSpeed");

  const predMaxH = document.getElementById("predMaxH");
  const predPeakT = document.getElementById("predPeakT");
  const predTime = document.getElementById("predTime");
  const predImpactV = document.getElementById("predImpactV");
  const predRange = document.getElementById("predRange");
  const predCompSummary = document.getElementById("predCompSummary");

  const eqX = document.getElementById("eqX");
  const eqY = document.getElementById("eqY");

  // Simulation state (default matches problem P1-KIN-01)
  const DEFAULT_PARAMS = { v0: 20, angle: 30, y0: 15, g: 10 };
  const state = {
    ...DEFAULT_PARAMS,
    t: 0,
    playing: false,
    speed: 1,
    showVectors: true,
    lastFrameTs: null,
  };

  let hasTrackedPlay = false;
  let metrics = computeMetrics(state);

  // Canvas logical coordinate system (scaled for crisp Retina displays)
  const LOGICAL_W = 900;
  const LOGICAL_H = 440;

  function setupCanvasDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function computeMetrics({ v0, angle, y0, g }) {
    const rad = (angle * Math.PI) / 180;
    const v0x = v0 * Math.cos(rad);
    const v0y = v0 * Math.sin(rad);

    // Total flight time when y(T) = 0
    const discriminant = v0y * v0y + 2 * g * y0;
    const totalTime = (v0y + Math.sqrt(Math.max(0, discriminant))) / g;
    const range = v0x * totalTime;

    // Apex (peak height)
    const peakTime = v0y > 0 ? v0y / g : 0;
    const maxHeight = y0 + (v0y > 0 ? (v0y * v0y) / (2 * g) : 0);
    const peakX = v0x * peakTime;

    const impactVy = v0y - g * totalTime;
    const impactSpeed = Math.hypot(v0x, impactVy);

    return { v0x, v0y, totalTime, range, peakTime, maxHeight, peakX, impactSpeed };
  }

  function getInstantState(t) {
    const clampedT = Math.min(Math.max(t, 0), metrics.totalTime);
    const x = metrics.v0x * clampedT;
    const y = Math.max(0, state.y0 + metrics.v0y * clampedT - 0.5 * state.g * clampedT * clampedT);
    const vx = metrics.v0x;
    const vy = metrics.v0y - state.g * clampedT;
    const speed = Math.hypot(vx, vy);
    return { t: clampedT, x, y, vx, vy, speed };
  }

  function formatSigned(val, decimals = 1) {
    const fixed = Math.abs(val).toFixed(decimals);
    return val < 0 ? `−${fixed}` : fixed;
  }

  function updateUI() {
    // Slider labels
    v0Val.textContent = `${state.v0} m/s`;
    angleVal.textContent = `${state.angle}°`;
    y0Val.textContent = `${state.y0} m`;
    gVal.textContent = `${state.g.toFixed(1)} m/s²`;

    // Predicted values
    predMaxH.textContent = `${metrics.maxHeight.toFixed(1)} m`;
    predPeakT.textContent = `at t = ${metrics.peakTime.toFixed(2)} s`;
    predTime.textContent = `${metrics.totalTime.toFixed(2)} s`;
    predImpactV.textContent = `impact |v| = ${metrics.impactSpeed.toFixed(1)} m/s`;
    predRange.textContent = `${metrics.range.toFixed(1)} m`;
    predCompSummary.textContent = `v₀ₓ = ${metrics.v0x.toFixed(1)} m/s · v₀ᵧ = ${metrics.v0y.toFixed(1)} m/s`;

    // Live equations
    const halfG = (0.5 * state.g).toFixed(1);
    const y0Part = state.y0 > 0 ? `${state.y0} + ` : "";
    eqX.textContent = `x(t) = ${metrics.v0x.toFixed(1)}t`;
    eqY.textContent = `y(t) = ${y0Part}${metrics.v0y.toFixed(1)}t − ${halfG}t²`;

    // Time scrubber bounds
    timeScrubber.max = Math.max(0.1, metrics.totalTime).toFixed(2);
    timeScrubber.value = state.t.toFixed(2);
    timeReadout.textContent = state.t.toFixed(2);
    totalTimeScrubberLabel.textContent = `${metrics.totalTime.toFixed(2)} s`;

    // Instantaneous telemetry
    const inst = getInstantState(state.t);
    liveX.textContent = `${inst.x.toFixed(1)} m`;
    liveY.textContent = `${inst.y.toFixed(1)} m`;
    liveVx.textContent = `${inst.vx.toFixed(1)} m/s`;
    liveVy.textContent = `${formatSigned(inst.vy)} m/s`;
    liveSpeed.textContent = `${inst.speed.toFixed(1)} m/s`;

    playPauseBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= metrics.totalTime ? "↻ Replay" : "▶ Play";
  }

  function pickNiceStep(maxVal, targetTicks) {
    const raw = maxVal / targetTicks;
    const mag = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-3))));
    const norm = raw / mag;
    if (norm <= 1) return mag;
    if (norm <= 2) return 2 * mag;
    if (norm <= 5) return 5 * mag;
    return 10 * mag;
  }

  function drawArrow(x1, y1, x2, y2, color, lineWidth = 2.4, label = "") {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;

    const headLen = Math.min(10, Math.max(6, len * 0.28));
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(ang - Math.PI / 6), y2 - headLen * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(ang + Math.PI / 6), y2 - headLen * Math.sin(ang + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = "600 12px 'JetBrains Mono', ui-monospace, monospace";
      const offsetX = Math.cos(ang) >= 0 ? 6 : -24;
      const offsetY = Math.sin(ang) >= 0 ? 14 : -6;
      ctx.fillText(label, x2 + offsetX, y2 + offsetY);
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle canvas background
    ctx.fillStyle = "#fcfdff";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const padLeft = 64;
    const padRight = 38;
    const padTop = 36;
    const padBottom = 52;
    const plotW = LOGICAL_W - padLeft - padRight;
    const plotH = LOGICAL_H - padTop - padBottom;

    // Fit full trajectory with generous margin (keep at least 10 m on each axis)
    const maxWorldX = Math.max(12, metrics.range * 1.15);
    const maxWorldY = Math.max(10, metrics.maxHeight * 1.28);

    const toX = (wx) => padLeft + (wx / maxWorldX) * plotW;
    const toY = (wy) => padTop + plotH - (wy / maxWorldY) * plotH;

    // Grid lines
    const xStep = pickNiceStep(maxWorldX, 7);
    const yStep = pickNiceStep(maxWorldY, 5);

    ctx.save();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.font = "500 11px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillStyle = "#64748b";

    for (let x = 0; x <= maxWorldX; x += xStep) {
      const cx = toX(x);
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, padTop + plotH);
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(x)}`, cx, padTop + plotH + 18);
    }

    for (let y = 0; y <= maxWorldY; y += yStep) {
      const cy = toY(y);
      ctx.beginPath();
      ctx.moveTo(padLeft, cy);
      ctx.lineTo(padLeft + plotW, cy);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(y)}`, padLeft - 10, cy + 4);
    }

    // Axis titles
    ctx.fillStyle = "#475569";
    ctx.font = "600 12px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Horizontal distance x (m)", padLeft + plotW / 2, LOGICAL_H - 12);

    ctx.save();
    ctx.translate(18, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("Height y (m)", 0, 0);
    ctx.restore();
    ctx.restore();

    // Ground strip
    const groundY = toY(0);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(padLeft - 24, groundY, plotW + 34, 8);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padLeft - 24, groundY);
    ctx.lineTo(padLeft + plotW + 10, groundY);
    ctx.stroke();

    // Ledge / launch platform if y0 > 0
    if (state.y0 > 0) {
      const ledgeTop = toY(state.y0);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(padLeft - 24, ledgeTop, 24, groundY - ledgeTop);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.strokeRect(padLeft - 24, ledgeTop, 24, groundY - ledgeTop);
    }

    // Predicted full trajectory (dashed)
    ctx.save();
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    const samples = 90;
    for (let i = 0; i <= samples; i++) {
      const st = (i / samples) * metrics.totalTime;
      const px = toX(metrics.v0x * st);
      const py = toY(Math.max(0, state.y0 + metrics.v0y * st - 0.5 * state.g * st * st));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Traveled trajectory (solid)
    const inst = getInstantState(state.t);
    ctx.save();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const trailSteps = 60;
    for (let i = 0; i <= trailSteps; i++) {
      const st = (i / trailSteps) * inst.t;
      const px = toX(metrics.v0x * st);
      const py = toY(Math.max(0, state.y0 + metrics.v0y * st - 0.5 * state.g * st * st));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Apex marker (H_max)
    if (state.angle > 0) {
      const ax = toX(metrics.peakX);
      const ay = toY(metrics.maxHeight);
      ctx.save();
      ctx.strokeStyle = "rgba(5, 150, 105, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax, groundY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`Hmax ${metrics.maxHeight.toFixed(1)}m`, ax, Math.max(18, ay - 10));
      ctx.restore();
    }

    // Landing marker (Range)
    const landX = toX(metrics.range);
    ctx.save();
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.arc(landX, groundY, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`R = ${metrics.range.toFixed(1)}m`, landX, groundY + 34);
    ctx.restore();

    // Projectile current coordinates
    const ballX = toX(inst.x);
    const ballY = toY(inst.y);

    // Drop guide lines to axes
    ctx.save();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(ballX, ballY);
    ctx.lineTo(ballX, groundY);
    ctx.stroke();
    ctx.restore();

    // Velocity vector arrows (optional)
    if (state.showVectors) {
      const vecScale = 2.4;
      const vxEnd = ballX + inst.vx * vecScale;
      const vyEnd = ballY - inst.vy * vecScale;
      drawArrow(ballX, ballY, vxEnd, ballY, "#2563eb", 2.2, "vₓ");
      drawArrow(ballX, ballY, ballX, vyEnd, "#ea580c", 2.2, "vᵧ");
      drawArrow(ballX, ballY, vxEnd, vyEnd, "#0f172a", 2.5, "v");
    }

    // Projectile sphere
    ctx.save();
    ctx.fillStyle = "#ea580c";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ballX, ballY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Corner legend
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    const lx = LOGICAL_W - 210;
    const ly = 14;
    ctx.fillRect(lx, ly, 188, 28);
    ctx.strokeRect(lx, ly, 188, 28);
    ctx.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "left";
    ctx.fillText(`t = ${inst.t.toFixed(2)}s  |  g = ${state.g.toFixed(1)} m/s²`, lx + 10, ly + 18);
    ctx.restore();
  }

  function render() {
    updateUI();
    draw();
  }

  function tick(ts) {
    if (!state.playing) {
      state.lastFrameTs = null;
      return;
    }

    if (state.lastFrameTs === null) {
      state.lastFrameTs = ts;
    }
    const dt = Math.min(0.05, (ts - state.lastFrameTs) / 1000) * state.speed;
    state.lastFrameTs = ts;
    state.t += dt;

    if (state.t >= metrics.totalTime) {
      state.t = metrics.totalTime;
      state.playing = false;
      state.lastFrameTs = null;
      render();
      return;
    }

    render();
    requestAnimationFrame(tick);
  }

  function togglePlay() {
    if (state.playing) {
      state.playing = false;
      state.lastFrameTs = null;
      render();
      return;
    }
    if (state.t >= metrics.totalTime) {
      state.t = 0;
    }
    state.playing = true;
    state.lastFrameTs = null;
    if (!hasTrackedPlay) {
      hasTrackedPlay = true;
      trackEvent("sim-play-p1-kin-01", "Played P1-KIN-01 Simulation");
    }
    render();
    requestAnimationFrame(tick);
  }

  function resetTime() {
    state.playing = false;
    state.t = 0;
    state.lastFrameTs = null;
    render();
  }

  function applyParamChange() {
    state.v0 = Number(v0Slider.value);
    state.angle = Number(angleSlider.value);
    state.y0 = Number(y0Slider.value);
    state.g = Number(gravitySelect.value);
    metrics = computeMetrics(state);
    state.t = 0;
    state.playing = false;
    state.lastFrameTs = null;
    render();
  }

  // Wire up controls
  playPauseBtn.addEventListener("click", togglePlay);
  resetBtn.addEventListener("click", resetTime);

  speedSelect.addEventListener("change", () => {
    state.speed = Number(speedSelect.value);
  });

  vectorsToggle.addEventListener("change", () => {
    state.showVectors = vectorsToggle.checked;
    draw();
  });

  timeScrubber.addEventListener("input", () => {
    state.playing = false;
    state.lastFrameTs = null;
    state.t = Math.min(metrics.totalTime, Number(timeScrubber.value));
    render();
  });

  [v0Slider, angleSlider, y0Slider, gravitySelect].forEach((el) => {
    el.addEventListener("input", applyParamChange);
  });

  presetBtn.addEventListener("click", () => {
    v0Slider.value = DEFAULT_PARAMS.v0;
    angleSlider.value = DEFAULT_PARAMS.angle;
    y0Slider.value = DEFAULT_PARAMS.y0;
    gravitySelect.value = String(DEFAULT_PARAMS.g);
    applyParamChange();
  });

  // Copy direct problem link
  copyLinkBtn.addEventListener("click", async () => {
    const url = `${window.location.origin}${window.location.pathname}#p1-kin-01`;
    try {
      await navigator.clipboard.writeText(url);
      copyLinkBtn.textContent = "Copied!";
    } catch {
      copyLinkBtn.textContent = "Link ready in URL";
    }
    setTimeout(() => {
      copyLinkBtn.textContent = "Copy Link";
    }, 1800);
  });

  // Quick Check Quiz
  const quizButtons = document.querySelectorAll(".quiz-btn");
  const quizFeedback = document.getElementById("quizFeedback");

  quizButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      quizButtons.forEach((b) => b.classList.remove("correct", "wrong"));
      const isCorrect = btn.dataset.correct === "true";
      btn.classList.add(isCorrect ? "correct" : "wrong");
      quizFeedback.textContent = isCorrect
        ? "Correct! vᵧ becomes 0 at the peak, but horizontal velocity vₓ = 20 cos(30°) ≈ 17.3 m/s never stops."
        : "Not quite! At the peak, only the vertical component vᵧ hits 0 — horizontal velocity vₓ stays constant.";
      trackEvent("quiz-answer-p1-kin-01", "Answered P1-KIN-01 Quick Check");
    });
  });

  // Track solution reveal
  const solutionDetails = document.getElementById("solutionDetails");
  solutionDetails.addEventListener("toggle", () => {
    if (solutionDetails.open) {
      trackEvent("solution-open-p1-kin-01", "Opened P1-KIN-01 Solution");
    }
  });

  // Problem library filter pills
  const filterPills = document.querySelectorAll(".pill");
  const problemCards = document.querySelectorAll(".problem-card");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const filter = pill.dataset.filter;
      problemCards.forEach((card) => {
        const course = card.dataset.course;
        const show = filter === "all" || course === "all" || course === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Initialize
  setupCanvasDPI();
  window.addEventListener("resize", () => {
    setupCanvasDPI();
    draw();
  });
  render();
})();
