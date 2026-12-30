// STEMinAction — AP Calculus AB/BC Interactive Lab
// Covers: CA-DER-01 (Secant Line → Tangent Derivative), CA-INT-01 (Riemann Sums → Definite Integral)
(() => {
  const root = document.getElementById("view-calculus");
  if (!root) return;

  const canvas = document.getElementById("calcCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;

  const els = {
    codeBadge: document.getElementById("caCodeBadge"),
    title: document.getElementById("caTitle"),
    prompt: document.getElementById("caPrompt"),
    playBtn: document.getElementById("caPlayBtn"),
    resetBtn: document.getElementById("caResetBtn"),
    newBtn: document.getElementById("caNewBtn"),
    controls: document.getElementById("caControls"),
    telemetry: document.getElementById("caTelemetry"),
    predGrid: document.getElementById("caPredGrid"),
    eqBox: document.getElementById("caEqBox"),
    quizPrompt: document.getElementById("caQuizPrompt"),
    quizOpts: document.getElementById("caQuizOpts"),
    quizFb: document.getElementById("caQuizFb"),
    solDetails: document.getElementById("caSolDetails"),
    solSummary: document.getElementById("caSolSummary"),
    solBody: document.getElementById("caSolBody"),
    tabs: root.querySelectorAll("[data-ca-problem]"),
  };

  const DER_FNS = [
    {
      label: "f(x) = 0.5x²",
      dfLabel: "f'(x) = x",
      fn: (x) => 0.5 * x * x,
      df: (x) => x,
      yMax: 11,
      xMax: 5,
    },
    {
      label: "f(x) = 0.25x³",
      dfLabel: "f'(x) = 0.75x²",
      fn: (x) => 0.25 * x * x * x,
      df: (x) => 0.75 * x * x,
      yMax: 14,
      xMax: 4.2,
    },
    {
      label: "f(x) = x² − 2x + 2",
      dfLabel: "f'(x) = 2x − 2",
      fn: (x) => x * x - 2 * x + 2,
      df: (x) => 2 * x - 2,
      yMax: 12,
      xMax: 4.5,
    },
  ];

  const INT_FNS = [
    {
      label: "f(x) = 0.5x²",
      antiLabel: "F(x) = (1/6)x³",
      fn: (x) => 0.5 * x * x,
      exact: (a, b) => (b ** 3 - a ** 3) / 6,
      a: 0,
      b: 4,
      yMax: 9.5,
    },
    {
      label: "f(x) = 0.25x² + 1",
      antiLabel: "F(x) = (1/12)x³ + x",
      fn: (x) => 0.25 * x * x + 1,
      exact: (a, b) => (b ** 3 - a ** 3) / 12 + (b - a),
      a: 0,
      b: 4,
      yMax: 6.5,
    },
    {
      label: "f(x) = 4 − 0.25x²",
      antiLabel: "F(x) = 4x − (1/12)x³",
      fn: (x) => 4 - 0.25 * x * x,
      exact: (a, b) => 4 * (b - a) - (b ** 3 - a ** 3) / 12,
      a: 0,
      b: 4,
      yMax: 5.5,
    },
  ];

  const state = {
    code: "CA-DER-01",
    fnIdx: 0,
    x0: 2.0,
    h: 1.5,
    n: 6,
    method: "left", // "left" | "right" | "midpoint"
    playing: false,
    lastTs: null,
  };

  function setupDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function computeRiemann(fObj, n, method) {
    const dx = (fObj.b - fObj.a) / n;
    let sum = 0;
    const rects = [];
    for (let i = 0; i < n; i++) {
      const xL = fObj.a + i * dx;
      const xSample = method === "left" ? xL : method === "right" ? xL + dx : xL + dx * 0.5;
      const height = fObj.fn(xSample);
      sum += height * dx;
      rects.push({ xL, dx, height });
    }
    return { sum, dx, rects };
  }

  function renderControls() {
    els.controls.innerHTML = "";
    if (state.code === "CA-DER-01") {
      const defs = [
        { key: "x0", label: "Point x₀", unit: "", min: 0.5, max: 3.0, step: 0.1 },
        { key: "h", label: "Step Δx (h)", unit: "", min: 0.02, max: 2.5, step: 0.02 },
      ];
      defs.forEach((s) => {
        const grp = document.createElement("div");
        grp.className = "slider-group";
        grp.innerHTML = `<div class="slider-label-row"><label>${s.label}</label><div class="input-pill"><input type="number" step="any" value="${state[s.key]}" /><span>${s.unit}</span></div></div>`;
        const num = grp.querySelector("input");
        const rng = document.createElement("input");
        rng.type = "range";
        rng.min = s.min;
        rng.max = s.max;
        rng.step = s.step;
        rng.value = state[s.key];
        rng.addEventListener("input", () => {
          state.playing = false;
          state[s.key] = Number(rng.value);
          num.value = state[s.key];
          updateReadouts();
          draw();
        });
        num.addEventListener("input", () => {
          if (num.value.trim() === "") return;
          const v = Math.max(s.min, Math.min(s.max, Number(num.value)));
          if (!Number.isFinite(v)) return;
          state.playing = false;
          state[s.key] = v;
          rng.value = v;
          updateReadouts();
          draw();
        });
        grp.appendChild(rng);
        els.controls.appendChild(grp);
      });
    } else {
      const grpN = document.createElement("div");
      grpN.className = "slider-group";
      grpN.innerHTML = `<div class="slider-label-row"><label>Rectangles (n)</label><div class="input-pill"><input type="number" min="2" max="80" step="1" value="${state.n}" /><span>rects</span></div></div>`;
      const num = grpN.querySelector("input");
      const rng = document.createElement("input");
      rng.type = "range";
      rng.min = 2;
      rng.max = 80;
      rng.step = 1;
      rng.value = state.n;
      rng.addEventListener("input", () => {
        state.playing = false;
        state.n = Number(rng.value);
        num.value = state.n;
        updateReadouts();
        draw();
      });
      num.addEventListener("input", () => {
        const v = Math.round(Math.max(2, Math.min(80, Number(num.value))));
        if (!Number.isFinite(v)) return;
        state.playing = false;
        state.n = v;
        rng.value = v;
        updateReadouts();
        draw();
      });
      grpN.appendChild(rng);
      els.controls.appendChild(grpN);

      const grpM = document.createElement("div");
      grpM.className = "slider-group";
      grpM.innerHTML = `<div class="slider-label-row"><label>Riemann Rule</label></div>
        <select class="full-select">
          <option value="left"${state.method === "left" ? " selected" : ""}>Left Riemann Sum</option>
          <option value="right"${state.method === "right" ? " selected" : ""}>Right Riemann Sum</option>
          <option value="midpoint"${state.method === "midpoint" ? " selected" : ""}>Midpoint Riemann Sum</option>
        </select>`;
      grpM.querySelector("select").addEventListener("change", (e) => {
        state.method = e.target.value;
        updateReadouts();
        draw();
      });
      els.controls.appendChild(grpM);
    }
  }

  function updateTextAndQuiz() {
    els.codeBadge.textContent = state.code;
    if (state.code === "CA-DER-01") {
      const f = DER_FNS[state.fnIdx % DER_FNS.length];
      const exact = f.df(state.x0);
      els.title.textContent = "Secant Line → Tangent Derivative";
      els.prompt.innerHTML = `<p>For <strong>${f.label}</strong>, hit <strong>Play</strong> (or drag <strong>Δx → 0</strong>) to watch the orange <strong>secant line</strong> pivot into the exact emerald <strong>tangent line</strong> at <strong>x₀ = ${state.x0.toFixed(1)}</strong>.</p>
        <p class="prompt-question"><strong>AP Key Concept:</strong> f&prime;(x₀) = lim<sub>h→0</sub> [f(x₀ + h) &minus; f(x₀)] / h.</p>`;
      els.quizPrompt.innerHTML = `What is the exact instantaneous derivative <strong>f&prime;(2)</strong> for <strong>${f.label}</strong>?`;
      const exact2 = f.df(2);
      const opts = [exact2, exact2 + 1, Math.max(0, exact2 - 1), exact2 * 2]
        .filter((v, i, a) => a.indexOf(v) === i)
        .sort((a, b) => a - b)
        .map((v) => ({ label: v.toFixed(2), correct: Math.abs(v - exact2) < 1e-6 }));
      renderQuiz(
        opts,
        `Spot on! Since ${f.dfLabel}, plugging in x = 2 gives f'(2) = ${exact2.toFixed(2)}.`,
        `Use the power rule: ${f.dfLabel}, then evaluate at x = 2 → ${exact2.toFixed(2)}.`,
        "Show Derivative Breakdown (CA-DER-01)",
        `<p class="mono-block">Function: ${f.label}<br />Derivative: ${f.dfLabel}<br />At x₀ = ${state.x0.toFixed(1)}: f'(x₀) = <strong>${exact.toFixed(2)}</strong></p>`
      );
    } else {
      const f = INT_FNS[state.fnIdx % INT_FNS.length];
      const exact = f.exact(f.a, f.b);
      els.title.textContent = "Riemann Sums → Definite Integral";
      els.prompt.innerHTML = `<p>Approximate the area under <strong>${f.label}</strong> from <strong>x = ${f.a}</strong> to <strong>x = ${f.b}</strong> using rectangles. Hit <strong>Play</strong> to watch <strong>n → 80</strong> converge to the exact definite integral!</p>
        <p class="prompt-question"><strong>AP Key Concept:</strong> &int;<sub>a</sub><sup>b</sup> f(x) dx = lim<sub>n→∞</sub> &Sigma; f(xᵢ*)&Delta;x.</p>`;
      els.quizPrompt.innerHTML = `For an <strong>increasing</strong> curve on [0, 4], a <strong>Left Riemann Sum</strong> is always an:`;
      renderQuiz(
        [
          { label: "Underestimate", correct: true },
          { label: "Overestimate", correct: false },
          { label: "Exact answer", correct: false },
          { label: "Zero error", correct: false },
        ],
        "Exactly! On an increasing curve, each left endpoint sits below the rest of the subinterval — so left rectangles always underestimate.",
        "Picture the rectangles on an upward-sloping curve: the left corner is the lowest point on each strip → underestimate!",
        "Show Definite Integral Solution (CA-INT-01)",
        `<p class="mono-block">Antiderivative: ${f.antiLabel}<br />&int;<sub>${f.a}</sub><sup>${f.b}</sup> (${f.label.replace("f(x) = ", "")}) dx = F(${f.b}) − F(${f.a}) = <strong>${exact.toFixed(2)}</strong></p>`
      );
    }
  }

  function renderQuiz(options, okMsg, badMsg, solTitle, solHTML) {
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = opt.correct ? okMsg : badMsg;
      });
      els.quizOpts.appendChild(btn);
    });
    els.solDetails.open = false;
    els.solSummary.textContent = solTitle;
    els.solBody.innerHTML = solHTML;
  }

  function updateReadouts() {
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : "▶ Animate";
    if (state.code === "CA-DER-01") {
      const f = DER_FNS[state.fnIdx % DER_FNS.length];
      const y0 = f.fn(state.x0);
      const y1 = f.fn(state.x0 + state.h);
      const mSec = (y1 - y0) / state.h;
      const mTan = f.df(state.x0);
      const err = Math.abs(mSec - mTan);
      els.telemetry.innerHTML = [
        { l: "Δx (h)", v: state.h.toFixed(2), c: "" },
        { l: "Secant Slope", v: mSec.toFixed(3), c: "color-orange" },
        { l: "Exact f'(x₀)", v: mTan.toFixed(3), c: "color-green" },
      ]
        .map((i) => `<div class="telemetry-item"><span class="telemetry-label">${i.l}</span><span class="telemetry-value ${i.c}">${i.v}</span></div>`)
        .join("");
      els.predGrid.innerHTML = `
        <div class="pred-box"><span class="pred-label">Exact Slope</span><span class="pred-value color-green">${mTan.toFixed(2)}</span></div>
        <div class="pred-box"><span class="pred-label">Error |Δm|</span><span class="pred-value color-orange">${err.toFixed(3)}</span></div>`;
      els.eqBox.innerHTML = `<div>${f.label}</div><div>${f.dfLabel}</div>`;
    } else {
      const f = INT_FNS[state.fnIdx % INT_FNS.length];
      const r = computeRiemann(f, state.n, state.method);
      const exact = f.exact(f.a, f.b);
      const err = Math.abs(r.sum - exact);
      els.telemetry.innerHTML = [
        { l: "Rectangles n", v: `${state.n}`, c: "" },
        { l: "Riemann Sum", v: r.sum.toFixed(3), c: "color-blue" },
        { l: "Exact Integral", v: exact.toFixed(3), c: "color-green" },
      ]
        .map((i) => `<div class="telemetry-item"><span class="telemetry-label">${i.l}</span><span class="telemetry-value ${i.c}">${i.v}</span></div>`)
        .join("");
      els.predGrid.innerHTML = `
        <div class="pred-box"><span class="pred-label">Δx Width</span><span class="pred-value">${r.dx.toFixed(3)}</span></div>
        <div class="pred-box"><span class="pred-label">Error |Δ|</span><span class="pred-value color-orange">${err.toFixed(3)}</span></div>`;
      els.eqBox.innerHTML = `<div>${f.label}</div><div>${f.antiLabel}</div>`;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.fillStyle = "#fcfdff";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const padL = 64;
    const padR = 36;
    const padT = 34;
    const padB = 46;
    const pw = LOGICAL_W - padL - padR;
    const ph = LOGICAL_H - padT - padB;

    if (state.code === "CA-DER-01") {
      const f = DER_FNS[state.fnIdx % DER_FNS.length];
      const toX = (x) => padL + (x / f.xMax) * pw;
      const toY = (y) => padT + ph - (y / f.yMax) * ph;

      // Grid
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let x = 0; x <= f.xMax; x += 0.5) {
        ctx.beginPath();
        ctx.moveTo(toX(x), padT);
        ctx.lineTo(toX(x), padT + ph);
        ctx.stroke();
      }
      for (let y = 0; y <= f.yMax; y += 2) {
        ctx.beginPath();
        ctx.moveTo(padL, toY(y));
        ctx.lineTo(padL + pw, toY(y));
        ctx.stroke();
      }
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + ph);
      ctx.lineTo(padL + pw, padT + ph);
      ctx.stroke();

      // Curve
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = (i / 140) * f.xMax;
        const px = toX(x);
        const py = toY(f.fn(x));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const x0 = state.x0;
      const y0 = f.fn(x0);
      const x1 = x0 + state.h;
      const y1 = f.fn(x1);
      const mTan = f.df(x0);
      const mSec = (y1 - y0) / state.h;

      // Exact tangent line (emerald dashed)
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(toX(Math.max(0, x0 - 1.5)), toY(y0 - mTan * (x0 - Math.max(0, x0 - 1.5))));
      ctx.lineTo(toX(Math.min(f.xMax, x0 + 1.5)), toY(y0 + mTan * (Math.min(f.xMax, x0 + 1.5) - x0)));
      ctx.stroke();
      ctx.setLineDash([]);

      // Secant line (orange solid)
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(toX(Math.max(0, x0 - 0.8)), toY(y0 - mSec * (x0 - Math.max(0, x0 - 0.8))));
      ctx.lineTo(toX(Math.min(f.xMax, x1 + 0.6)), toY(y0 + mSec * (Math.min(f.xMax, x1 + 0.6) - x0)));
      ctx.stroke();

      // Points P(x0) and Q(x0+h)
      ctx.fillStyle = "#059669";
      ctx.beginPath();
      ctx.arc(toX(x0), toY(y0), 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(toX(x1), toY(y1), 6, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    // CA-INT-01: Riemann Sums
    const f = INT_FNS[state.fnIdx % INT_FNS.length];
    const toX = (x) => padL + (x / 4.4) * pw;
    const toY = (y) => padT + ph - (y / f.yMax) * ph;
    const r = computeRiemann(f, state.n, state.method);

    // Rectangles
    r.rects.forEach((rc) => {
      const rx = toX(rc.xL);
      const rw = toX(rc.xL + rc.dx) - rx;
      const ry = toY(rc.height);
      const rh = toY(0) - ry;
      ctx.fillStyle = "rgba(37, 99, 235, 0.24)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "rgba(37, 99, 235, 0.72)";
      ctx.lineWidth = state.n > 35 ? 0.7 : 1.3;
      ctx.strokeRect(rx, ry, rw, rh);
    });

    // Axes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + ph);
    ctx.lineTo(padL + pw, padT + ph);
    ctx.stroke();

    // Exact curve
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const x = (i / 140) * 4.2;
      const px = toX(x);
      const py = toY(f.fn(x));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function loadCode(code) {
    state.code = code;
    state.playing = false;
    state.lastTs = null;
    state.h = 1.5;
    state.n = 6;
    els.tabs.forEach((b) => b.classList.toggle("active", b.dataset.caProblem === code));
    renderControls();
    updateTextAndQuiz();
    updateReadouts();
    draw();
  }

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;

    if (state.code === "CA-DER-01") {
      state.h = Math.max(0.02, state.h - dt * 0.75);
      if (state.h <= 0.02) state.playing = false;
    } else {
      state.n = Math.min(80, state.n + Math.max(1, Math.round(dt * 18)));
      if (state.n >= 80) state.playing = false;
    }
    renderControls();
    updateReadouts();
    draw();
    if (state.playing) requestAnimationFrame(tick);
  }

  els.playBtn.addEventListener("click", () => {
    if (state.playing) {
      state.playing = false;
      state.lastTs = null;
      updateReadouts();
      return;
    }
    if (state.code === "CA-DER-01" && state.h <= 0.05) state.h = 2.2;
    if (state.code === "CA-INT-01" && state.n >= 75) state.n = 2;
    state.playing = true;
    state.lastTs = null;
    updateReadouts();
    requestAnimationFrame(tick);
  });

  els.resetBtn.addEventListener("click", () => {
    state.playing = false;
    state.h = 1.5;
    state.n = 6;
    renderControls();
    updateReadouts();
    draw();
  });

  els.newBtn.addEventListener("click", () => {
    state.fnIdx = (state.fnIdx + 1) % 3;
    loadCode(state.code);
  });

  els.tabs.forEach((b) => b.addEventListener("click", () => loadCode(b.dataset.caProblem)));
  window.loadCalculusProblem = loadCode;
  window.addEventListener("resize", () => {
    setupDPI();
    draw();
  });

  setupDPI();
  loadCode("CA-DER-01");
})();
