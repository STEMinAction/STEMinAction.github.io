// STEMinAction — Motion Graphs Lab (Ch 2 Graphs)
// Covers: x-t Tangent Slope = Velocity, v-t Area = Displacement & Slope = Accel, Smooth x-t → v-t Matching
(() => {
  const root = document.getElementById("lab-graphs");
  if (!root) return;

  const canvas = document.getElementById("graphsCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 410;

  const els = {
    codeBadge: document.getElementById("grCodeBadge"),
    title: document.getElementById("grTitle"),
    prompt: document.getElementById("grPrompt"),
    playBtn: document.getElementById("grPlayBtn"),
    resetBtn: document.getElementById("grResetBtn"),
    newBtn: document.getElementById("grNewBtn"),
    scrubber: document.getElementById("grScrubber"),
    timeOut: document.getElementById("grTimeOut"),
    totalOut: document.getElementById("grTotalOut"),
    telemetry: document.getElementById("grTelemetry"),
    quizPrompt: document.getElementById("grQuizPrompt"),
    quizOpts: document.getElementById("grQuizOpts"),
    quizFb: document.getElementById("grQuizFb"),
    solDetails: document.getElementById("grSolDetails"),
    solSummary: document.getElementById("grSolSummary"),
    solBody: document.getElementById("grSolBody"),
    tabs: root.querySelectorAll("[data-gr-problem]"),
  };

  const state = { code: "GR-01", t: 0, totalTime: 10, playing: false, lastTs: null, variant: 0 };

  function setupDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeModels() {
    const s = [1, 1.5, 2][state.variant % 3];
    const amp = [8, 12, 16][state.variant % 3];
    return {
      "GR-01": {
        title: "Position vs. Time (x–t) — Slope = Velocity",
        totalTime: 10,
        yLabel: "Position x (m)",
        yMin: -4 * s,
        yMax: 12 * s,
        xFn: (t) => {
          if (t < 3) return 2 * s * t;
          if (t < 5) return 6 * s;
          if (t < 8) return 6 * s - 3 * s * (t - 5);
          return -3 * s + 1.5 * s * (t - 8);
        },
        vFn: (t) => (t < 3 ? 2 * s : t < 5 ? 0 : t < 8 ? -3 * s : 1.5 * s),
        promptHTML: `<p>A rabbit runs back and forth along a straight tunnel. Scrub the timeline to see the live <strong>tangent slope</strong> (instantaneous velocity) move along the <strong>x–t graph</strong>.</p>
          <p class="prompt-question"><strong>Key idea:</strong> slope of <em>x–t</em> = velocity <em>v</em>. Horizontal line = stopped. Negative slope = moving backward!</p>`,
        quiz: {
          promptHTML: `On this <strong>x–t graph</strong>, what is the rabbit&rsquo;s velocity between <strong>t = 5 s and t = 8 s</strong>?`,
          options: [
            { label: `${(2 * s).toFixed(1)} m/s`, correct: false },
            { label: "0.0 m/s", correct: false },
            { label: `${(-3 * s).toFixed(1)} m/s`, correct: true },
            { label: `${(1.5 * s).toFixed(1)} m/s`, correct: false },
          ],
          correctMsg: `Correct! Δx / Δt = (${-3 * s} − ${6 * s}) / (8 − 5) = ${(-3 * s).toFixed(1)} m/s (moving backward).`,
          wrongMsg: `Use slope = Δx / Δt = (${-3 * s} − ${6 * s}) / 3 = ${(-3 * s).toFixed(1)} m/s.`,
        },
        solHTML: `
          <p class="mono-block">
            0–3 s: slope = +${(2 * s).toFixed(1)} m/s (forward, constant)<br />
            3–5 s: slope = 0 m/s (at rest)<br />
            5–8 s: slope = ${( -3 * s).toFixed(1)} m/s (backward, constant)<br />
            8–10 s: slope = +${(1.5 * s).toFixed(1)} m/s (forward again)
          </p>`,
      },
      "GR-02": {
        title: "Velocity vs. Time (v–t) — Area = Displacement",
        totalTime: 10,
        yLabel: "Velocity v (m/s)",
        yMin: -4 * s,
        yMax: 8 * s,
        vFn: (t) => {
          if (t < 3) return 2 * s * t;
          if (t < 6) return 6 * s;
          if (t < 8) return 6 * s - 5 * s * (t - 6);
          return -4 * s + 2 * s * (t - 8);
        },
        aFn: (t) => (t < 3 ? 2 * s : t < 6 ? 0 : t < 8 ? -5 * s : 2 * s),
        areaFn: (t) => {
          let sum = 0;
          const n = 200;
          const dt = t / n;
          const v = (u) => (u < 3 ? 2 * s * u : u < 6 ? 6 * s : u < 8 ? 6 * s - 5 * s * (u - 6) : -4 * s + 2 * s * (u - 8));
          for (let i = 0; i < n; i++) sum += 0.5 * (v(i * dt) + v((i + 1) * dt)) * dt;
          return sum;
        },
        promptHTML: `<p>On a <strong>v–t graph</strong>, the <strong>shaded area</strong> between the curve and the time axis equals <strong>displacement (&Delta;x)</strong>, and the <strong>slope</strong> equals <strong>acceleration (a)</strong>.</p>
          <p class="prompt-question"><strong>Watch:</strong> blue shaded area = positive displacement (forward), orange shaded area = negative displacement (backward).</p>`,
        quiz: {
          promptHTML: `On a <strong>v–t graph</strong>, what does the <strong>area under the curve</strong> represent?`,
          options: [
            { label: "Acceleration", correct: false },
            { label: "Displacement", correct: true },
            { label: "Instant. speed", correct: false },
            { label: "Time elapsed", correct: false },
          ],
          correctMsg: "Spot on! Area under v–t gives displacement Δx (above axis = +, below axis = −), while slope gives acceleration a.",
          wrongMsg: "Remember: on v–t, slope = acceleration (a) and area under the curve = displacement (Δx).",
        },
        solHTML: `
          <p class="mono-block">
            0–3 s: triangle area = ½(3)(${6 * s}) = +${(9 * s).toFixed(1)} m, slope a = +${(2 * s).toFixed(1)} m/s²<br />
            3–6 s: rectangle area = 3(${6 * s}) = +${(18 * s).toFixed(1)} m, slope a = 0 m/s²<br />
            6–7.2 s: crosses v = 0 (turns around!)<br />
            Area below t-axis subtracts from total displacement.
          </p>`,
      },
      "GR-03": {
        title: "Curve Matching — Smooth x–t to v–t Graph",
        totalTime: 10,
        yLabel: "x (m) & v (m/s)",
        yMin: -amp * 0.45,
        yMax: amp * 1.2,
        vMax: amp * 0.45,
        xFn: (t) => 0.5 * amp * (1 - Math.cos((Math.PI * t) / 5)),
        vFn: (t) => (0.5 * amp * (Math.PI / 5)) * Math.sin((Math.PI * t) / 5),
        promptHTML: `<p>See how a smooth <strong>position vs. time (x–t)</strong> curve maps directly to its <strong>velocity vs. time (v–t)</strong> curve! At the peak of <em>x–t</em> (t = 5 s), velocity crosses zero.</p>
          <p class="prompt-question"><strong>Watch:</strong> inflection points at <strong>t = 2.5 s</strong> (max + slope) and <strong>t = 7.5 s</strong> (max &minus; slope).</p>`,
        quiz: {
          promptHTML: `When the smooth <strong>x–t graph</strong> reaches its maximum height at <strong>t = 5 s</strong>, what is the value of <strong>v</strong>?`,
          options: [
            { label: "Maximum +v", correct: false },
            { label: "Maximum −v", correct: false },
            { label: "0 m/s", correct: true },
            { label: "Undefined", correct: false },
          ],
          correctMsg: "Yes! At the peak of x–t the tangent line is completely flat, so v = 0 m/s as the object reverses direction.",
          wrongMsg: "At the peak of any smooth x–t curve, the slope is flat — meaning instantaneous velocity v = 0 m/s.",
        },
        solHTML: `
          <p class="mono-block">
            t = 0 s: starts flat → v = 0<br />
            t = 2.5 s: steepest + slope (inflection) → max +v = +${((0.5 * amp * Math.PI) / 5).toFixed(2)} m/s<br />
            t = 5.0 s: peak of x–t → v = 0 (slope flips + to −)<br />
            t = 7.5 s: steepest − slope (inflection) → max −v = −${((0.5 * amp * Math.PI) / 5).toFixed(2)} m/s<br />
            t = 10 s: ends flat → v = 0
          </p>`,
      },
    };
  }

  let models = makeModels();

  function updateUI() {
    const m = models[state.code];
    els.codeBadge.textContent = state.code;
    els.title.textContent = m.title;
    els.prompt.innerHTML = m.promptHTML;
    els.scrubber.max = state.totalTime.toFixed(2);
    els.scrubber.value = state.t.toFixed(2);
    els.timeOut.textContent = state.t.toFixed(2);
    els.totalOut.textContent = `${state.totalTime.toFixed(2)} s`;
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Play";

    const t = state.t;
    let items = [];
    if (state.code === "GR-01") {
      items = [
        { label: "Position x(t)", val: `${m.xFn(t).toFixed(1)} m`, cls: "color-blue" },
        { label: "Slope = v(t)", val: `${m.vFn(t).toFixed(1)} m/s`, cls: "color-orange" },
        { label: "Motion", val: m.vFn(t) > 0 ? "Forward" : m.vFn(t) < 0 ? "Backward" : "Stopped", cls: "color-green" },
      ];
    } else if (state.code === "GR-02") {
      items = [
        { label: "Velocity v(t)", val: `${m.vFn(t).toFixed(1)} m/s`, cls: "color-orange" },
        { label: "Slope = a(t)", val: `${m.aFn(t).toFixed(1)} m/s²`, cls: "color-green" },
        { label: "Area = Δx", val: `${m.areaFn(t).toFixed(1)} m`, cls: "color-blue" },
      ];
    } else {
      items = [
        { label: "x(t)", val: `${m.xFn(t).toFixed(1)} m`, cls: "color-blue" },
        { label: "v(t) = slope", val: `${m.vFn(t).toFixed(2)} m/s`, cls: "color-orange" },
        { label: "Phase", val: t < 4.9 ? "Moving +" : t > 5.1 ? "Moving −" : "Turning around", cls: "color-green" },
      ];
    }
    els.telemetry.innerHTML = items
      .map((i) => `<div class="telemetry-item"><span class="telemetry-label">${i.label}</span><span class="telemetry-value ${i.cls}">${i.val}</span></div>`)
      .join("");
  }

  function refreshQuizAndSol() {
    const m = models[state.code];
    els.quizPrompt.innerHTML = m.quiz.promptHTML;
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    const grOpts = window.stemShuffle ? window.stemShuffle(m.quiz.options) : m.quiz.options;
    grOpts.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = opt.correct ? m.quiz.correctMsg : m.quiz.wrongMsg;
      });
      els.quizOpts.appendChild(btn);
    });
    els.solDetails.open = false;
    els.solSummary.textContent = `Show Explanation (${state.code})`;
    els.solBody.innerHTML = m.solHTML;
  }

  function drawAxes(gx, gy, gw, gh, yMin, yMax, totalT, yTitle) {
    const toX = (t) => gx + (t / totalT) * gw;
    const toY = (v) => gy + gh - ((v - yMin) / (yMax - yMin)) * gh;
    const zeroY = toY(0);

    ctx.fillStyle = "#fcfdff";
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const cx = toX(i);
      ctx.beginPath();
      ctx.moveTo(cx, gy);
      ctx.lineTo(cx, gy + gh);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.font = "500 10.5px 'JetBrains Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${i}s`, cx, gy + gh + 15);
    }
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, gy + gh);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx, zeroY);
    ctx.lineTo(gx + gw, zeroY);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 11.5px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(yTitle, gx + 6, gy + 14);
    return { toX, toY, zeroY };
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    const m = models[state.code];
    const t = state.t;

    // Top mini track synced with the graph
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(62, 16, 796, 46);
    ctx.strokeStyle = "#cbd5e1";
    ctx.strokeRect(62, 16, 796, 46);
    ctx.strokeStyle = "#94a3b8";
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(82, 39);
    ctx.lineTo(838, 39);
    ctx.stroke();
    ctx.setLineDash([]);

    const posVal = state.code === "GR-02" ? m.areaFn(t) : m.xFn(t);
    const minPos = state.code === "GR-02" ? -6 : m.yMin;
    const maxPos = state.code === "GR-02" ? 42 : m.yMax;
    const dotX = 90 + Math.max(0, Math.min(1, (posVal - minPos) / Math.max(1, maxPos - minPos))) * 740;
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(dotX, 39, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#475569";
    ctx.font = "600 11px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Live object position:", 72, 30);

    if (state.code === "GR-03") {
      // Side-by-side x-t and v-t
      const left = drawAxes(62, 86, 378, 290, m.yMin, m.yMax, 10, "Position x(t)");
      const right = drawAxes(486, 86, 372, 290, -m.vMax, m.vMax, 10, "Velocity v(t) = slope of x–t");

      // Plot x-t
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const u = (i / 100) * 10;
        const px = left.toX(u);
        const py = left.toY(m.xFn(u));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Tangent segment on x-t at current t
      const x0 = m.xFn(t);
      const v0 = m.vFn(t);
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(left.toX(t - 1.1), left.toY(x0 - v0 * 1.1));
      ctx.lineTo(left.toX(t + 1.1), left.toY(x0 + v0 * 1.1));
      ctx.stroke();
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(left.toX(t), left.toY(x0), 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Plot v-t
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const u = (i / 100) * 10;
        const px = right.toX(u);
        const py = right.toY(m.vFn(u));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(right.toX(t), right.toY(v0), 5.5, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const ax = drawAxes(62, 86, 796, 290, m.yMin, m.yMax, 10, m.yLabel);

    if (state.code === "GR-02") {
      // Shaded signed area under v-t curve from 0 to current t
      const steps = 120;
      for (let i = 0; i < steps; i++) {
        const u1 = (i / steps) * t;
        const u2 = ((i + 1) / steps) * t;
        const vm = m.vFn((u1 + u2) / 2);
        ctx.fillStyle = vm >= 0 ? "rgba(37, 99, 235, 0.2)" : "rgba(234, 88, 12, 0.25)";
        ctx.beginPath();
        ctx.moveTo(ax.toX(u1), ax.zeroY);
        ctx.lineTo(ax.toX(u1), ax.toY(m.vFn(u1)));
        ctx.lineTo(ax.toX(u2), ax.toY(m.vFn(u2)));
        ctx.lineTo(ax.toX(u2), ax.zeroY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Plot curve
    ctx.strokeStyle = state.code === "GR-01" ? "#2563eb" : "#ea580c";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 150; i++) {
      const u = (i / 150) * 10;
      const y = state.code === "GR-01" ? m.xFn(u) : m.vFn(u);
      const px = ax.toX(u);
      const py = ax.toY(y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Active tangent / slope indicator
    const curY = state.code === "GR-01" ? m.xFn(t) : m.vFn(t);
    const curSlope = state.code === "GR-01" ? m.vFn(t) : m.aFn(t);
    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ax.toX(Math.max(0, t - 0.9)), ax.toY(curY - curSlope * (t - Math.max(0, t - 0.9))));
    ctx.lineTo(ax.toX(Math.min(10, t + 0.9)), ax.toY(curY + curSlope * (Math.min(10, t + 0.9) - t)));
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(ax.toX(t), ax.toY(curY), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function loadCode(code) {
    state.code = code;
    state.t = 0;
    state.playing = false;
    state.lastTs = null;
    els.tabs.forEach((b) => b.classList.toggle("active", b.dataset.grProblem === code));
    refreshQuizAndSol();
    updateUI();
    draw();
  }

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000) * 1.4;
    state.lastTs = ts;
    state.t += dt;
    if (state.t >= state.totalTime) {
      state.t = state.totalTime;
      state.playing = false;
      state.lastTs = null;
    }
    updateUI();
    draw();
    if (state.playing) requestAnimationFrame(tick);
  }

  els.playBtn.addEventListener("click", () => {
    if (state.playing) {
      state.playing = false;
      state.lastTs = null;
      updateUI();
      return;
    }
    if (state.t >= state.totalTime) state.t = 0;
    state.playing = true;
    state.lastTs = null;
    updateUI();
    requestAnimationFrame(tick);
  });

  els.resetBtn.addEventListener("click", () => {
    state.playing = false;
    state.t = 0;
    state.lastTs = null;
    updateUI();
    draw();
  });

  els.scrubber.addEventListener("input", () => {
    state.playing = false;
    state.lastTs = null;
    state.t = Number(els.scrubber.value);
    updateUI();
    draw();
  });

  els.newBtn.addEventListener("click", () => {
    state.variant = (state.variant + 1) % 3;
    models = makeModels();
    loadCode(state.code);
  });

  window.addEventListener("stem:difficulty-change", (e) => {
    const lvl = e && e.detail && e.detail.level;
    state.variant = lvl === "easy" ? 0 : lvl === "hard" ? 2 : 1;
    models = makeModels();
    loadCode(state.code);
  });

  els.tabs.forEach((b) => b.addEventListener("click", () => loadCode(b.dataset.grProblem)));

  window.loadGraphsProblem = loadCode;
  window.addEventListener("resize", () => {
    setupDPI();
    draw();
  });

  setupDPI();
  loadCode("GR-01");
})();
