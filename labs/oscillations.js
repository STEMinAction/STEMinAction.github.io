// STEMinAction — AP Physics 1 Unit 7: Oscillations (SHM) Interactive Lab
// Sections: Mass-Spring SHM, Simple Pendulum, SHM Graphs & Collisions
(() => {
  const root = document.getElementById("unit-7-oscillations");
  if (!root) return;

  const canvas = document.getElementById("shmCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-shm-section]"),
    subBar: document.getElementById("shmSubBar"),
    codeBadge: document.getElementById("shmCodeBadge"),
    secBadge: document.getElementById("shmSecBadge"),
    title: document.getElementById("shmTitle"),
    prompt: document.getElementById("shmPrompt"),
    playBtn: document.getElementById("shmPlayBtn"),
    resetBtn: document.getElementById("shmResetBtn"),
    newBtn: document.getElementById("shmNewBtn"),
    controls: document.getElementById("shmControls"),
    telemetry: document.getElementById("shmTelemetry"),
    predGrid: document.getElementById("shmPredGrid"),
    eqBox: document.getElementById("shmEqBox"),
    quizPrompt: document.getElementById("shmQuizPrompt"),
    quizOpts: document.getElementById("shmQuizOpts"),
    quizFb: document.getElementById("shmQuizFb"),
    solDetails: document.getElementById("shmSolDetails"),
    solSummary: document.getElementById("shmSolSummary"),
    solBody: document.getElementById("shmSolBody"),
  };

  const SECTIONS = {
    spring: {
      label: "Mass-Spring SHM",
      problems: [
        { code: "SHM-S-01", name: "Horizontal Mass-Spring" },
        { code: "SHM-S-02", name: "Vertical Spring SHM" },
        { code: "SHM-S-03", name: "SHM Energy (KE + U_s)" },
        { code: "SHM-S-04", name: "Springs in Series vs. Parallel" },
      ],
    },
    pendulum: {
      label: "Simple Pendulum",
      problems: [
        { code: "SHM-P-01", name: "Pendulum Period (2π√L/g)" },
        { code: "SHM-P-02", name: "AP Style: T² vs. L Lab" },
        { code: "SHM-P-03", name: "Pendulum in Accel Elevator" },
      ],
    },
    graphs: {
      label: "SHM Graphs & Collisions",
      problems: [
        { code: "SHM-G-01", name: "Phase Sync: x, v, a Graphs" },
        { code: "SHM-G-02", name: "AP Style: Mass Drop on SHM" },
        { code: "SHM-G-03", name: "Riding Block Slip Limit" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "spring", code: "SHM-S-01", t: 0, totalTime: 4.0, playing: false, lastTs: null };
  let def = null;

  function setupDPI() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pick(arr, avoid) {
    const pool = arr.filter((x) => x !== avoid);
    return (pool.length ? pool : arr)[Math.floor(Math.random() * (pool.length || arr.length))];
  }

  function pickD(easyArr, medArr, hardArr, avoid) {
    return window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pick(medArr, avoid);
  }

  function drawPill(text, x, y, color = "#0f172a", bg = "rgba(255,255,255,0.93)", align = "center") {
    ctx.save();
    ctx.font = "700 11px 'JetBrains Mono', ui-monospace, monospace";
    const w = ctx.measureText(text).width + 12;
    const h = 20;
    let rx = align === "right" ? x - w : align === "left" ? x : x - w / 2;
    rx = Math.max(8, Math.min(LOGICAL_W - w - 8, rx));
    const ry = Math.max(8, Math.min(LOGICAL_H - h - 8, y - h / 2));
    ctx.fillStyle = bg; ctx.strokeStyle = "rgba(15,23,42,0.12)";
    ctx.beginPath(); ctx.roundRect(rx, ry, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(text, rx + 6, ry + h / 2 + 0.5);
    ctx.restore();
  }

  function drawSpring(x1, y1, x2, y2, coils = 10) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const ux = dx / Math.max(1, len);
    const uy = dy / Math.max(1, len);
    const px = -uy * 12;
    const py = ux * 12;
    ctx.save();
    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < coils; i++) {
      const f = i / coils;
      const side = i % 2 === 0 ? 1 : -1;
      ctx.lineTo(x1 + dx * f + px * side, y1 + dy * f + py * side);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function buildProblem(code, custom = null) {
    if (code === "SHM-S-01") {
      const p = custom || { m: 2.0, k: 50, A: 0.4 };
      const omega = Math.sqrt(p.k / p.m);
      const T = (2 * Math.PI) / omega;
      const vMax = omega * p.A;
      const aMax = omega * omega * p.A;
      return {
        code,
        title: "Horizontal Mass-Spring Oscillator (T = 2π√(m/k))",
        params: p,
        totalTime: 4.0,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
          { key: "k", label: "Spring Constant (k)", unit: "N/m", min: 10, max: 200, step: 5 },
          { key: "A", label: "Amplitude (A)", unit: "m", min: 0.1, max: 1.0, step: 0.05 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> block on a frictionless table is attached to a spring (<strong>k = ${p.k} N/m</strong>), pulled to <strong>A = ${p.A} m</strong>, and released from rest.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) period <strong>T</strong>, (b) maximum speed <strong>v<sub>max</sub> = ωA</strong>, and (c) maximum acceleration <strong>a<sub>max</sub> = ω²A</strong>.</p>`,
        quiz: {
          promptHTML: `If you <strong>double the amplitude (2A)</strong> of this mass-spring oscillator, how does its <strong>period T</strong> change?`,
          options: [
            { label: "Doubles (2T)", correct: false },
            { label: "Increases ×√2", correct: false },
            { label: "Stays EXACTLY the same!", correct: true },
            { label: "Halves (T/2)", correct: false },
          ],
          correctMsg: `Spot on! T = 2π√(m/k) = ${T.toFixed(2)} s is completely independent of amplitude A (larger A just makes v_max bigger)!`,
          wrongMsg: "Classic AP SHM rule: Period T = 2π√(m/k) depends ONLY on mass m and stiffness k — NEVER on amplitude A!",
        },
        solHTML: `<p class="mono-block">
          ω = √(k/m) = √(${p.k}/${p.m}) = <strong>${omega.toFixed(2)} rad/s</strong><br />
          T = 2π / ω = <strong>${T.toFixed(2)} s</strong><br />
          v<sub>max</sub> = ωA = <strong>${vMax.toFixed(2)} m/s</strong> · a<sub>max</sub> = ω²A = <strong>${aMax.toFixed(1)} m/s²</strong>
        </p>`,
        telemetry: (prog) => {
          const tt = prog * T * 1.5;
          const x = p.A * Math.cos(omega * tt);
          const v = -vMax * Math.sin(omega * tt);
          return [
            { label: "Position x(t)", val: `${x.toFixed(2)} m` },
            { label: "Velocity v(t)", val: `${v.toFixed(2)} m/s` },
            { label: "Restoring F", val: `${(-p.k * x).toFixed(1)} N` },
          ];
        },
        preds: [
          { label: "Period T", val: `${T.toFixed(2)} s` },
          { label: "Max Speed", val: `${vMax.toFixed(2)} m/s` },
        ],
        eq: `T = 2π√(m/k) = ${T.toFixed(2)} s · v_max = ${vMax.toFixed(2)} m/s`,
      };
    }

    if (code === "SHM-S-02") {
      const p = custom || { m: 1.5, k: 60, A: 0.2 };
      const yEq = (p.m * G) / p.k;
      const T = 2 * Math.PI * Math.sqrt(p.m / p.k);
      return {
        code,
        title: "Vertical Mass-Spring SHM — Gravity Shifts Equilibrium, NOT Period!",
        params: p,
        totalTime: 4.0,
        sliders: [
          { key: "m", label: "Hanging Mass (m)", unit: "kg", min: 0.5, max: 6, step: 0.5 },
          { key: "k", label: "Spring Constant (k)", unit: "N/m", min: 20, max: 200, step: 5 },
          { key: "A", label: "Oscillation Amp (A)", unit: "m", min: 0.05, max: 0.4, step: 0.05 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> mass hangs from a vertical spring (<strong>k = ${p.k} N/m</strong>). It stretches to a new equilibrium <strong>y<sub>eq</sub> = mg/k</strong> and oscillates with amplitude <strong>${p.A} m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) static stretch <strong>y<sub>eq</sub></strong>, and (b) vertical oscillation period <strong>T</strong>.</p>`,
        quiz: {
          promptHTML: `If you take this vertical mass-spring system to the <strong>Moon (where g is 1/6 as strong)</strong>, what happens to its <strong>period T</strong>?`,
          options: [
            { label: "Increases ×√6", correct: false },
            { label: "Decreases", correct: false },
            { label: "Stays EXACTLY the same!", correct: true },
            { label: "Stops oscillating", correct: false },
          ],
          correctMsg: "Yes! Gravity shifts the equilibrium stretch y_eq = mg/k, but the period T = 2π√(m/k) has NO g in it!",
          wrongMsg: "Watch out! Pendulums depend on g, but mass-spring period T = 2π√(m/k) is identical on Earth, the Moon, or in space!",
        },
        solHTML: `<p class="mono-block">
          Equilibrium Stretch: y<sub>eq</sub> = mg / k = <strong>${yEq.toFixed(3)} m</strong> (${(yEq * 100).toFixed(1)} cm)<br />
          Period: T = 2π√(m/k) = <strong>${T.toFixed(2)} s</strong> (independent of g!)
        </p>`,
        telemetry: () => [
          { label: "Static y_eq", val: `${(yEq * 100).toFixed(1)} cm` },
          { label: "Period T", val: `${T.toFixed(2)} s` },
          { label: "Freq f = 1/T", val: `${(1 / T).toFixed(2)} Hz` },
        ],
        preds: [
          { label: "Static Stretch", val: `${(yEq * 100).toFixed(1)} cm` },
          { label: "Period T", val: `${T.toFixed(2)} s` },
        ],
        eq: `y_eq = mg/k · T = 2π√(m/k) = ${T.toFixed(2)} s`,
      };
    }

    if (code === "SHM-S-03") {
      const p = custom || { m: 0.5, k: 200, A: 0.2, xQuery: 0.1 };
      const safeX = Math.min(p.A, Math.abs(p.xQuery));
      const eTot = 0.5 * p.k * p.A * p.A;
      const uHere = 0.5 * p.k * safeX * safeX;
      const kHere = Math.max(0, eTot - uHere);
      const vHere = Math.sqrt((2 * kHere) / p.m);
      return {
        code,
        title: "SHM Energy Conservation (KE + U_s = ½kA²)",
        params: { ...p, xQuery: safeX },
        totalTime: 4.0,
        sliders: [
          { key: "m", label: "Mass (m)", unit: "kg", min: 0.2, max: 4.0, step: 0.1 },
          { key: "k", label: "Spring k", unit: "N/m", min: 50, max: 400, step: 10 },
          { key: "A", label: "Amplitude (A)", unit: "m", min: 0.1, max: 0.5, step: 0.02 },
          { key: "xQuery", label: "Check Position |x|", unit: "m", min: 0, max: 0.5, step: 0.02 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> block on a spring (<strong>k = ${p.k} N/m</strong>) oscillates with amplitude <strong>A = ${p.A} m</strong> (Total Energy <strong>E = ${eTot.toFixed(2)} J</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) spring energy <strong>U<sub>s</sub></strong>, (b) kinetic energy <strong>KE</strong>, and (c) speed <strong>v</strong> at <strong>x = ${safeX.toFixed(2)} m</strong>!</p>`,
        quiz: {
          promptHTML: `When an oscillator is at <strong>half its amplitude (x = A/2)</strong>, what fraction of its total energy is <strong>Kinetic Energy (KE)</strong>?`,
          options: [
            { label: "25% (1/4)", correct: false },
            { label: "50% (1/2)", correct: false },
            { label: "75% (3/4)", correct: true },
            { label: "100%", correct: false },
          ],
          correctMsg: "Classic AP favorite! U_s = ½k(A/2)² = ¼E_tot, leaving KE = ¾E_tot (75%)!",
          wrongMsg: "Since U_s ∝ x², at x = A/2 potential energy is only (1/2)² = 1/4 of total energy, so KE is 3/4 (75%)!",
        },
        solHTML: `<p class="mono-block">
          E<sub>tot</sub> = ½kA² = <strong>${eTot.toFixed(2)} J</strong><br />
          At x = ${safeX.toFixed(2)} m: U<sub>s</sub> = ½kx² = ${uHere.toFixed(2)} J → KE = E − U<sub>s</sub> = <strong>${kHere.toFixed(2)} J</strong><br />
          v = √(2·KE / m) = <strong>${vHere.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: () => [
          { label: "Total E", val: `${eTot.toFixed(2)} J` },
          { label: "U_s at x", val: `${uHere.toFixed(2)} J` },
          { label: "KE at x", val: `${kHere.toFixed(2)} J` },
        ],
        preds: [
          { label: "Speed at x", val: `${vHere.toFixed(2)} m/s` },
          { label: "KE Share", val: `${((kHere / Math.max(0.001, eTot)) * 100).toFixed(0)}%` },
        ],
        eq: `½kA² = ½kx² + ½mv² → v = ${vHere.toFixed(2)} m/s`,
      };
    }

    if (code === "SHM-P-01") {
      const p = custom || { L: 1.6, m: 2.0, g: 9.8 };
      const T = 2 * Math.PI * Math.sqrt(p.L / p.g);
      return {
        code,
        title: "Simple Pendulum Period (T = 2π√(L/g) — Mass Cancels!)",
        params: p,
        totalTime: 4.0,
        sliders: [
          { key: "L", label: "String Length (L)", unit: "m", min: 0.4, max: 4.0, step: 0.1 },
          { key: "m", label: "Bob Mass (m)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
          { key: "g", label: "Gravity (g)", unit: "m/s²", min: 1.6, max: 20, step: 0.2 },
        ],
        promptHTML: `<p>A simple pendulum of length <strong>L = ${p.L} m</strong> and bob mass <strong>${p.m} kg</strong> swings at small angles where <strong>g = ${p.g} m/s&sup2;</strong>.</p>
          <p class="prompt-question"><strong>Test:</strong> Slide the bob mass <strong>m</strong> up and down — notice the period <strong>T = ${T.toFixed(2)} s</strong> NEVER changes!</p>`,
        quiz: {
          promptHTML: `To <strong>double the period (2T)</strong> of a simple pendulum on Earth, how must you change its length <strong>L</strong>?`,
          options: [
            { label: "Double the length (2L)", correct: false },
            { label: "Quadruple the length (4L)", correct: true },
            { label: "Double the bob mass (2m)", correct: false },
            { label: "Halve the length (L/2)", correct: false },
          ],
          correctMsg: "Yes! Because T ∝ √L, you must make the string 4× longer (4L) to get √4 = 2× the period!",
          wrongMsg: "Look at the square root in T = 2π√(L/g): to get 2× period, you need 4× length!",
        },
        solHTML: `<p class="mono-block">
          T = 2π√(L / g) = 2π√(${p.L} / ${p.g}) = <strong>${T.toFixed(2)} s</strong><br />
          Frequency f = 1 / T = <strong>${(1 / T).toFixed(2)} Hz</strong> (independent of bob mass m!)
        </p>`,
        telemetry: () => [
          { label: "Period T", val: `${T.toFixed(2)} s` },
          { label: "Freq f", val: `${(1 / T).toFixed(2)} Hz` },
          { label: "Bob Mass m", val: `${p.m} kg (no effect!)` },
        ],
        preds: [
          { label: "Period T", val: `${T.toFixed(2)} s` },
          { label: "Length L", val: `${p.L} m` },
        ],
        eq: `T = 2π√(L/g) = ${T.toFixed(2)} s`,
      };
    }

    if (code === "SHM-P-02") {
      const p = custom || { gTrue: 9.8, Lmax: 2.0 };
      const slope = (4 * Math.PI * Math.PI) / p.gTrue;
      return {
        code,
        title: "AP Experimental Design — Pendulum T² vs. L Linearization",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "gTrue", label: "Planet Gravity (g)", unit: "m/s²", min: 3.7, max: 16.0, step: 0.1 },
          { key: "Lmax", label: "Max Length (L)", unit: "m", min: 1.0, max: 3.5, step: 0.25 },
        ],
        promptHTML: `<p><strong>AP Lab Pattern (Linearization):</strong> Students measure pendulum period <strong>T</strong> for several lengths <strong>L</strong> on an exoplanet and plot <strong>T&sup2;</strong> (y-axis) vs. <strong>L</strong> (x-axis).</p>
          <p class="prompt-question"><strong>Derive:</strong> the slope of the straight line is <strong>4π&sup2; / g</strong> → so <strong>g = 4π&sup2; / slope</strong>!</p>`,
        quiz: {
          promptHTML: `If a graph of <strong>T² vs. L</strong> has a best-fit slope of <strong>4.03 s²/m</strong>, how do you calculate <strong>g</strong>?`,
          options: [
            { label: "g = 4π² / slope ≈ 9.8 m/s²", correct: true },
            { label: "g = slope / 4π²", correct: false },
            { label: "g = 2π × slope", correct: false },
            { label: "g = slope²", correct: false },
          ],
          correctMsg: `Nailed it! T² = (4π²/g)·L has slope = 4π²/g → g = 4π²/slope = ${p.gTrue.toFixed(1)} m/s²!`,
          wrongMsg: "Square T = 2π√(L/g) → T² = (4π²/g)L, so slope = 4π²/g → g = 4π²/slope!",
        },
        solHTML: `<p class="mono-block">
          Square both sides: T² = (4π² / g) · L<br />
          Slope m = 4π² / ${p.gTrue.toFixed(1)} = <strong>${slope.toFixed(2)} s²/m</strong><br />
          Extract gravity: g = 4π² / slope = <strong>${p.gTrue.toFixed(2)} m/s²</strong>
        </p>`,
        telemetry: () => [
          { label: "Plot Axes", val: "T² vs. L" },
          { label: "Line Slope", val: `${slope.toFixed(2)} s²/m` },
          { label: "Measured g", val: `${p.gTrue.toFixed(2)} m/s²` },
        ],
        preds: [
          { label: "Slope 4π²/g", val: `${slope.toFixed(2)} s²/m` },
          { label: "Extracted g", val: `${p.gTrue.toFixed(2)} m/s²` },
        ],
        eq: `T² = (4π²/g)L · Slope = ${slope.toFixed(2)} s²/m`,
      };
    }

    if (code === "SHM-G-01") {
      const p = custom || { A: 0.5, T: 2.0 };
      const omega = (2 * Math.PI) / p.T;
      const vMax = omega * p.A;
      const aMax = omega * omega * p.A;
      return {
        code,
        title: "Phase Sync — Position x(t), Velocity v(t) & Acceleration a(t)",
        params: p,
        totalTime: 4.0,
        sliders: [
          { key: "A", label: "Amplitude (A)", unit: "m", min: 0.2, max: 1.0, step: 0.1 },
          { key: "T", label: "Period (T)", unit: "s", min: 1.0, max: 4.0, step: 0.2 },
        ],
        promptHTML: `<p>Watch <strong>x(t) = A cos(ωt)</strong>, <strong>v(t) = −v<sub>max</sub> sin(ωt)</strong>, and <strong>a(t) = −a<sub>max</sub> cos(ωt)</strong> trace out in real time!</p>
          <p class="prompt-question"><strong>Key AP Check:</strong> Where is speed maximum? Where is acceleration maximum (and opposite to x)?</p>`,
        quiz: {
          promptHTML: `At the instant a mass-spring oscillator passes through <strong>equilibrium (x = 0)</strong>, what is true about its <strong>speed |v|</strong> and <strong>acceleration |a|</strong>?`,
          options: [
            { label: "|v| is zero, |a| is maximum", correct: false },
            { label: "|v| is maximum, |a| is ZERO!", correct: true },
            { label: "Both are maximum", correct: false },
            { label: "Both are zero", correct: false },
          ],
          correctMsg: "100%! At x = 0, F = −kx = 0 so a = 0, while all energy is kinetic so speed |v| is maximum!",
          wrongMsg: "Since a = −(k/m)x, acceleration is ZERO at x = 0 (equilibrium), right where speed |v| hits its peak!",
        },
        solHTML: `<p class="mono-block">
          ω = 2π / T = ${omega.toFixed(2)} rad/s<br />
          At x = ±A (turnarounds): v = 0, |a| = a<sub>max</sub> = <strong>${aMax.toFixed(1)} m/s²</strong><br />
          At x = 0 (equilibrium): a = 0, |v| = v<sub>max</sub> = <strong>${vMax.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: (prog) => {
          const tt = prog * p.T;
          return [
            { label: "x(t)", val: `${(p.A * Math.cos(omega * tt)).toFixed(2)} m` },
            { label: "v(t)", val: `${(-vMax * Math.sin(omega * tt)).toFixed(2)} m/s` },
            { label: "a(t)", val: `${(-aMax * Math.cos(omega * tt)).toFixed(1)} m/s²` },
          ];
        },
        preds: [
          { label: "Peak |v|", val: `${vMax.toFixed(2)} m/s` },
          { label: "Peak |a|", val: `${aMax.toFixed(1)} m/s²` },
        ],
        eq: `a(t) = −ω² x(t) (always 180° opposite to x!)`,
      };
    }

    if (code === "SHM-S-04") {
      const p = custom || { m: 2.0, k1: 60, k2: 60 };
      const kPar = p.k1 + p.k2;
      const kSer = (p.k1 * p.k2) / (p.k1 + p.k2);
      const tPar = 2 * Math.PI * Math.sqrt(p.m / kPar);
      const tSer = 2 * Math.PI * Math.sqrt(p.m / kSer);
      return {
        code,
        title: "Springs in Parallel vs. Series — Equivalent Stiffness & Period",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 0.5, max: 8, step: 0.5 },
          { key: "k1", label: "Spring k₁", unit: "N/m", min: 20, max: 160, step: 10 },
          { key: "k2", label: "Spring k₂", unit: "N/m", min: 20, max: 160, step: 10 },
        ],
        promptHTML: `<p>Two springs (<strong>k₁ = ${p.k1} N/m</strong>, <strong>k₂ = ${p.k2} N/m</strong>) hold a <strong>${p.m} kg</strong> block — first side-by-side (<strong>parallel</strong>), then end-to-end (<strong>series</strong>).</p>
          <p class="prompt-question"><strong>Compare:</strong> the equivalent spring constant <strong>k<sub>eq</sub></strong> and oscillation period <strong>T</strong> of both setups!</p>`,
        quiz: {
          promptHTML: `Putting two identical springs in <strong>series (end-to-end)</strong> instead of a single spring makes the system&rsquo;s period:`,
          options: [
            { label: "Longer by √2 (k_eq drops in half!)", correct: true },
            { label: "Shorter by √2 (k_eq doubles)", correct: false },
            { label: "Unchanged", correct: false },
            { label: "Twice as long", correct: false },
          ],
          correctMsg: `Spot on! Series springs stretch twice as easily (k_ser = ${kSer.toFixed(1)} N/m → T = ${tSer.toFixed(2)} s), whereas parallel springs double stiffness (k_par = ${kPar.toFixed(1)} N/m → T = ${tPar.toFixed(2)} s)!`,
          wrongMsg: "Parallel springs share the load (k_par = k₁ + k₂, stiffer, faster); series springs add stretches (1/k_ser = 1/k₁ + 1/k₂, softer, slower)!",
        },
        solHTML: `<p class="mono-block">
          1. Parallel: k<sub>par</sub> = k₁ + k₂ = ${kPar.toFixed(1)} N/m → <strong>T<sub>par</sub> = ${tPar.toFixed(2)} s</strong><br />
          2. Series: k<sub>ser</sub> = (k₁k₂)/(k₁+k₂) = ${kSer.toFixed(1)} N/m → <strong>T<sub>ser</sub> = ${tSer.toFixed(2)} s</strong>
        </p>`,
        telemetry: () => [
          { label: "Parallel T", val: `${tPar.toFixed(2)} s (k=${kPar})` },
          { label: "Series T", val: `${tSer.toFixed(2)} s (k=${kSer.toFixed(1)})` },
          { label: "Ratio T_ser/T_par", val: `${(tSer / tPar).toFixed(2)}×` },
        ],
        preds: [
          { label: "Parallel Period", val: `${tPar.toFixed(2)} s` },
          { label: "Series Period", val: `${tSer.toFixed(2)} s` },
        ],
        eq: `k_par = k₁ + k₂ = ${kPar} · k_ser = k₁k₂/(k₁+k₂) = ${kSer.toFixed(1)} N/m`,
      };
    }

    if (code === "SHM-P-03") {
      const p = custom || { L: 1.5, aElev: 3.0 };
      const gEff = Math.max(1.0, G + p.aElev);
      const tRest = 2 * Math.PI * Math.sqrt(p.L / G);
      const tElev = 2 * Math.PI * Math.sqrt(p.L / gEff);
      return {
        code,
        title: "Pendulum in an Accelerating Elevator — Effective Gravity (g_eff)",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "L", label: "String Length (L)", unit: "m", min: 0.5, max: 4.0, step: 0.1 },
          { key: "aElev", label: "Elevator Accel (a, +up)", unit: "m/s²", min: -6.0, max: 6.0, step: 0.5 },
        ],
        promptHTML: `<p>A <strong>${p.L} m</strong> simple pendulum hangs inside an elevator accelerating vertically at <strong>a = ${p.aElev >= 0 ? "+" : ""}${p.aElev} m/s²</strong> (${p.aElev >= 0 ? "upward" : "downward"}).</p>
          <p class="prompt-question"><strong>Find:</strong> the effective gravity <strong>g<sub>eff</sub> = g + a</strong> and how the period <strong>T</strong> changes compared to a stationary elevator!</p>`,
        quiz: {
          promptHTML: `When an elevator accelerates <strong>UPWARD</strong> at a = +3 m/s², what happens to the pendulum&rsquo;s period T?`,
          options: [
            { label: "Period DECREASES because g_eff = g + a is larger", correct: true },
            { label: "Period INCREASES because tension is larger", correct: false },
            { label: "Period stays the same because L did not change", correct: false },
            { label: "The pendulum stops swinging", correct: false },
          ],
          correctMsg: `Yes! Upward acceleration raises g_eff = g + a = ${gEff.toFixed(1)} m/s², making the restoring torque stronger and cutting period from ${tRest.toFixed(2)} s to ${tElev.toFixed(2)} s!`,
          wrongMsg: "Inside an elevator accelerating upward (+a), g_eff = g + a increases, so T = 2π√(L/g_eff) gets SHORTER!",
        },
        solHTML: `<p class="mono-block">
          1. Effective gravity: g<sub>eff</sub> = g + a = 9.8 + (${p.aElev}) = <strong>${gEff.toFixed(1)} m/s²</strong><br />
          2. Stationary T₀ = 2π√(${p.L}/9.8) = ${tRest.toFixed(2)} s · Elevator <strong>T = 2π√(${p.L}/${gEff.toFixed(1)}) = ${tElev.toFixed(2)} s</strong>
        </p>`,
        telemetry: () => [
          { label: "g_eff", val: `${gEff.toFixed(1)} m/s²` },
          { label: "Rest Period T₀", val: `${tRest.toFixed(2)} s` },
          { label: "Elevator T", val: `${tElev.toFixed(2)} s` },
        ],
        preds: [
          { label: "Elevator Period T", val: `${tElev.toFixed(2)} s` },
          { label: "Effective g_eff", val: `${gEff.toFixed(1)} m/s²` },
        ],
        eq: `T = 2π√(L / (g + a)) = ${tElev.toFixed(2)} s`,
      };
    }

    if (code === "SHM-G-03") {
      const p = custom || { M: 3.0, k: 75, mu: 0.4, A: 0.14 };
      const omega = Math.sqrt(p.k / p.M);
      const aMaxBlock = omega * omega * p.A;
      const aSlip = p.mu * G;
      const aMaxAmp = (p.mu * G) / (omega * omega);
      const stays = aMaxBlock <= aSlip;
      return {
        code,
        title: "AP Synthesis — Small Block Riding on an Oscillating Mass-Spring",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "M", label: "Total Mass (M)", unit: "kg", min: 1, max: 8, step: 0.5 },
          { key: "k", label: "Spring Constant (k)", unit: "N/m", min: 25, max: 150, step: 5 },
          { key: "mu", label: "Static Friction (μ_s)", unit: "", min: 0.1, max: 0.8, step: 0.05 },
          { key: "A", label: "Amplitude (A)", unit: "m", min: 0.05, max: 0.4, step: 0.01 },
        ],
        promptHTML: `<p>A small coin rests atop a <strong>${p.M} kg</strong> block oscillating on a spring (<strong>k = ${p.k} N/m</strong>, <strong>μ<sub>s</sub> = ${p.mu.toFixed(2)}</strong>) with amplitude <strong>A = ${p.A.toFixed(2)} m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the maximum amplitude <strong>A<sub>max</sub> = μ<sub>s</sub>Mg / k</strong> before the coin slips off at the turnaround points!</p>`,
        quiz: {
          promptHTML: `At WHICH point in the oscillation is the top block MOST likely to slip?`,
          options: [
            { label: "At the extreme endpoints (x = ±A), where acceleration a = ω²A is maximum!", correct: true },
            { label: "At equilibrium (x = 0), where speed is maximum", correct: false },
            { label: "Halfway to the endpoint", correct: false },
            { label: "Equally likely everywhere", correct: false },
          ],
          correctMsg: `Spot on! Static friction provides f_s = m·a, which peaks at x = ±A (a_max = ω²A = ${aMaxBlock.toFixed(2)} m/s² vs. μ_s g = ${aSlip.toFixed(2)} m/s²) → A_max = ${aMaxAmp.toFixed(3)} m!`,
          wrongMsg: "Slipping happens where the required horizontal force m·a is largest — at the turning points x = ±A where acceleration peaks!",
        },
        solHTML: `<p class="mono-block">
          1. Slip condition at x = ±A: a<sub>max</sub> = ω²A = (k/M)·A ≤ μ<sub>s</sub>g<br />
          2. Max safe amplitude: <strong>A<sub>max</sub> = μ<sub>s</sub>Mg / k = ${aMaxAmp.toFixed(3)} m</strong><br />
          3. Current A = ${p.A.toFixed(2)} m → <strong>${stays ? "STAYS PUT (No Slip!)" : "SLIPS AT ENDPOINTS!"}</strong>
        </p>`,
        telemetry: () => [
          { label: "Peak a_max", val: `${aMaxBlock.toFixed(2)} m/s²` },
          { label: "Friction Limit μg", val: `${aSlip.toFixed(2)} m/s²` },
          { label: "Status", val: stays ? "No Slip ✓" : "Slips!" },
        ],
        preds: [
          { label: "Max Safe A_max", val: `${aMaxAmp.toFixed(3)} m` },
          { label: "Peak Accel ω²A", val: `${aMaxBlock.toFixed(2)} m/s²` },
        ],
        eq: `A_max = μ_s·M·g / k = ${aMaxAmp.toFixed(3)} m`,
      };
    }

    // SHM-G-02: AP Style Mass Drops Onto Oscillating Block at x = 0
    const p = custom || { m1: 2.0, m2: 2.0, k: 80, A1: 0.4 };
    const T1 = 2 * Math.PI * Math.sqrt(p.m1 / p.k);
    const T2 = 2 * Math.PI * Math.sqrt((p.m1 + p.m2) / p.k);
    const A2 = p.A1 * Math.sqrt(p.m1 / (p.m1 + p.m2));
    return {
      code,
      title: "AP Style Classic — Clay Drops on Oscillating Block at x = 0",
      params: p,
      totalTime: 4.0,
      sliders: [
        { key: "m1", label: "Block Mass (m₁)", unit: "kg", min: 1, max: 6, step: 0.5 },
        { key: "m2", label: "Dropped Clay (m₂)", unit: "kg", min: 0.5, max: 6, step: 0.5 },
        { key: "k", label: "Spring k", unit: "N/m", min: 20, max: 200, step: 10 },
        { key: "A1", label: "Initial Amp (A₁)", unit: "m", min: 0.2, max: 0.8, step: 0.05 },
      ],
      promptHTML: `<p><strong>Classic AP Style:</strong> Block m₁ (<strong>${p.m1} kg</strong>) oscillates on spring k = <strong>${p.k} N/m</strong> with amplitude <strong>A₁ = ${p.A1} m</strong>. Right as it passes through <strong>x = 0</strong>, clay m₂ (<strong>${p.m2} kg</strong>) drops straight onto it and sticks!</p>
        <p class="prompt-question"><strong>Predict:</strong> How do the new period <strong>T₂</strong> and new amplitude <strong>A₂</strong> change?</p>`,
      quiz: {
        promptHTML: `When clay sticks to the oscillating block at <strong>x = 0</strong>, what happens to the <strong>period T</strong> and <strong>amplitude A</strong>?`,
        options: [
          { label: "T increases, A stays the same", correct: false },
          { label: "T increases, A DECREASES!", correct: true },
          { label: "T decreases, A increases", correct: false },
          { label: "Both stay the same", correct: false },
        ],
        correctMsg: `AP mastery! More mass increases T = 2π√(m/k), and the inelastic drop at x = 0 loses KE so A₂ = A₁√(m₁/(m₁+m₂)) = ${A2.toFixed(2)} m shrinks!`,
        wrongMsg: "At x = 0 the collision is inelastic (KE drops → smaller max stretch A₂!), while larger mass increases T₂!",
      },
      solHTML: `<p class="mono-block">
        1. Period increases: T₁ = ${T1.toFixed(2)} s → T₂ = 2π√((m₁+m₂)/k) = <strong>${T2.toFixed(2)} s</strong><br />
        2. Momentum at x=0: v₂ = v₁ · m₁/(m₁+m₂) → KE drops by factor m₁/(m₁+m₂)<br />
        3. New Amplitude: A₂ = A₁√(m₁/(m₁+m₂)) = <strong>${A2.toFixed(3)} m</strong>
      </p>`,
      telemetry: () => [
        { label: "Old → New T", val: `${T1.toFixed(2)} → ${T2.toFixed(2)} s` },
        { label: "Old → New A", val: `${p.A1.toFixed(2)} → ${A2.toFixed(2)} m` },
        { label: "Drop Location", val: "x = 0 (Inelastic!)" },
      ],
      preds: [
        { label: "New Period T₂", val: `${T2.toFixed(2)} s` },
        { label: "New Amp A₂", val: `${A2.toFixed(3)} m` },
      ],
      eq: `T₂ = 2π√((m₁+m₂)/k) · A₂ = A₁√(m₁/(m₁+m₂))`,
    };
  }

  function renderSubBar() {
    const probs = SECTIONS[state.section].problems;
    els.subBar.innerHTML = "";
    probs.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = `prob-tab${p.code === state.code ? " active" : ""}`;
      btn.innerHTML = `<span class="tab-code">${p.code}</span><span class="tab-name">${p.name}</span>`;
      btn.addEventListener("click", () => {
        loadProblem(p.code);
        if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
      });
      els.subBar.appendChild(btn);
    });
  }

  function renderControls() {
    els.controls.innerHTML = "";
    def.sliders.forEach((s) => {
      const group = document.createElement("div"); group.className = "control-group";
      const row = document.createElement("div"); row.className = "control-label-row";
      const lbl = document.createElement("label"); lbl.textContent = s.label;
      const pill = document.createElement("span"); pill.className = "value-pill";
      const num = document.createElement("input"); num.type = "number"; num.className = "value-input"; num.value = def.params[s.key]; num.step = s.step;
      const unit = document.createElement("span"); unit.className = "value-unit"; unit.textContent = s.unit;
      pill.append(num, unit); row.append(lbl, pill);
      const range = document.createElement("input"); range.type = "range"; range.min = s.min; range.max = s.max; range.step = s.step;
      range.value = Math.max(s.min, Math.min(s.max, def.params[s.key]));
      const apply = (val) => {
        def = buildProblem(state.code, { ...def.params, [s.key]: val });
        state.totalTime = def.totalTime; state.t = 0; state.playing = false;
        updateTextAndQuiz(); updateReadouts(); draw();
      };
      range.addEventListener("input", () => { num.value = range.value; apply(Number(range.value)); });
      num.addEventListener("change", () => {
        const raw = Number(num.value);
        if (!Number.isFinite(raw)) { num.value = def.params[s.key]; return; }
        const v = window.stemSafeNum ? window.stemSafeNum(raw, s) : raw;
        num.value = v; range.value = Math.max(s.min, Math.min(s.max, v)); apply(v);
      });
      group.append(row, range); els.controls.appendChild(group);
    });
  }

  function updateTextAndQuiz() {
    const clean = window.stemCleanMathHTML || ((x) => x);
    els.codeBadge.textContent = def.code;
    els.secBadge.textContent = SECTIONS[state.section].label;
    els.title.textContent = def.title;
    els.prompt.innerHTML = clean(def.promptHTML);
    els.solBody.innerHTML = clean(def.solHTML);
    els.solDetails.open = false;
    els.predGrid.innerHTML = def.preds.map((pr) => `<div class="pred-item"><span class="pred-label">${clean(pr.label)}</span><span class="pred-val">${clean(pr.val)}</span></div>`).join("");
    els.eqBox.innerHTML = `<div class="eq-line">${clean(def.eq)}</div>`;
    els.quizPrompt.innerHTML = clean(def.quiz.promptHTML);
    els.quizOpts.innerHTML = "";
    els.quizFb.textContent = ""; els.quizFb.className = "quiz-feedback";
    const opts = window.stemShuffle ? window.stemShuffle(def.quiz.options) : def.quiz.options;
    opts.forEach((opt) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "quiz-option"; btn.textContent = clean(opt.label);
      if (opt.correct) btn.dataset.isCorrect = "true";
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-option").forEach((b) => { b.disabled = true; if (b.dataset.isCorrect === "true") b.classList.add("correct"); });
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = clean(opt.correct ? def.quiz.correctMsg : def.quiz.wrongMsg);
        els.quizFb.className = `quiz-feedback ${opt.correct ? "ok" : "err"}`;
      });
      els.quizOpts.appendChild(btn);
    });
  }

  function updateReadouts() {
    const prog = state.totalTime > 0 ? Math.min(1, state.t / state.totalTime) : 0;
    const items = def.telemetry(prog);
    els.telemetry.innerHTML = items.map((it) => `<div class="tele-item"><span class="tele-label">${it.label}</span><span class="tele-val">${it.val}</span></div>`).join("");
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Play";
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    const prog = state.totalTime > 0 ? Math.min(1, state.t / state.totalTime) : 0;
    const p = def.params;
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (state.code === "SHM-S-01" || state.code === "SHM-S-03" || state.code === "SHM-G-02") {
      // Wall + horizontal spring + block + equilibrium line
      ctx.fillStyle = "#334155"; ctx.fillRect(80, 120, 26, 150);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(80, 268, 740, 12);
      const eqX = 460;
      ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(eqX, 110); ctx.lineTo(eqX, 275); ctx.stroke(); ctx.setLineDash([]);
      drawPill("x = 0 (Eq)", eqX, 96, "#475569");

      const ampPx = 155;
      let bx = eqX + ampPx * Math.cos(prog * Math.PI * 3);
      if (state.code === "SHM-S-03") {
        bx = eqX + (p.xQuery / Math.max(0.05, p.A)) * ampPx * Math.cos(prog * Math.PI * 2);
      } else if (state.code === "SHM-G-02") {
        const dropT = 0.25;
        const ratio = Math.sqrt(p.m1 / (p.m1 + p.m2));
        bx = prog < dropT
          ? eqX + ampPx * Math.cos(prog * Math.PI * 2)
          : eqX + ampPx * ratio * Math.cos(Math.PI * 0.5 + (prog - dropT) * Math.PI * 2.5 * ratio);
      }
      drawSpring(106, 232, bx - 34, 232, 12);
      ctx.fillStyle = "#2563eb"; ctx.fillRect(bx - 34, 198, 68, 68);
      if (state.code === "SHM-G-02" && prog >= 0.25) {
        ctx.fillStyle = "#d97706"; ctx.fillRect(bx - 26, 170, 52, 28);
        drawPill(`Clay Stuck! A₂ = ${(p.A1 * Math.sqrt(p.m1 / (p.m1 + p.m2))).toFixed(2)} m`, 450, 46, "#b45309");
      }
      ctx.fillStyle = "#fff"; ctx.font = "700 12px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.m || p.m1} kg`, bx, 236);
      return;
    }

    if (state.code === "SHM-S-02") {
      // Vertical hanging spring
      ctx.fillStyle = "#334155"; ctx.fillRect(370, 32, 160, 16);
      const eqY = 215;
      ctx.strokeStyle = "#94a3b8"; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(260, eqY); ctx.lineTo(640, eqY); ctx.stroke(); ctx.setLineDash([]);
      const by = eqY + 75 * Math.cos(prog * Math.PI * 3);
      drawSpring(450, 48, 450, by - 28, 12);
      ctx.fillStyle = "#2563eb"; ctx.fillRect(418, by - 28, 64, 56);
      ctx.fillStyle = "#fff"; ctx.font = "700 12px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.m} kg`, 450, by + 4);
      drawPill(`y_eq = ${(((p.m * G) / p.k) * 100).toFixed(1)} cm`, 620, eqY, "#475569");
      return;
    }

    if (state.code === "SHM-P-01") {
      // Swinging simple pendulum
      const px = 450, py = 46, len = Math.min(285, 110 + p.L * 52);
      const ang = 0.34 * Math.cos(prog * Math.PI * 3);
      const bx = px + len * Math.sin(ang);
      const by = py + len * Math.cos(ang);
      ctx.fillStyle = "#334155"; ctx.fillRect(px - 60, py - 10, 120, 12);
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "700 11px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.m}kg`, bx, by + 4);
      drawPill(`T = ${(2 * Math.PI * Math.sqrt(p.L / p.g)).toFixed(2)} s (Mass independent!)`, 450, 368, "#1d4ed8");
      return;
    }

    if (state.code === "SHM-P-02") {
      // Linearized T^2 vs L scatter + best-fit line
      const gx = 120, gy = 55, gw = 660, gh = 275;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#cbd5e1"; ctx.fillRect(gx, gy, gw, gh); ctx.strokeRect(gx, gy, gw, gh);
      const slope = (4 * Math.PI * Math.PI) / p.gTrue;
      const yMax = slope * p.Lmax * 1.15;
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, gy + gh); ctx.lineTo(gx + gw * 0.92, gy + gh - ((slope * p.Lmax) / yMax) * gh); ctx.stroke();
      [0.2, 0.4, 0.6, 0.8, 1.0].forEach((f) => {
        const L = p.Lmax * f;
        const T2 = slope * L;
        const px = gx + f * gw * 0.92;
        const py = gy + gh - (T2 / yMax) * gh;
        ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(px, py, 6.5, 0, Math.PI * 2); ctx.fill();
      });
      drawPill(`Slope = 4π²/g = ${slope.toFixed(2)} s²/m → g = ${p.gTrue.toFixed(1)} m/s²`, 450, 34, "#1d4ed8");
      drawPill("Length L (m) →", gx + gw / 2, gy + gh + 28, "#475569");
      return;
    }

    if (state.code === "SHM-S-04") {
      const kPar = p.k1 + p.k2, kSer = (p.k1 * p.k2) / (p.k1 + p.k2);
      const tPar = 2 * Math.PI * Math.sqrt(p.m / kPar), tSer = 2 * Math.PI * Math.sqrt(p.m / kSer);
      const x1 = 440 + Math.cos((prog * 3.2 / tPar) * Math.PI * 2) * 95;
      const x2 = 440 + Math.cos((prog * 3.2 / tSer) * Math.PI * 2) * 95;
      ctx.fillStyle = "#475569"; ctx.fillRect(75, 70, 14, 275);
      drawSpring(89, 128, x1 - 28, 128, 9, "#2563eb");
      drawSpring(89, 158, x1 - 28, 158, 9, "#2563eb");
      ctx.fillStyle = "#2563eb"; ctx.fillRect(x1 - 28, 118, 56, 50);
      drawPill(`Parallel: T = ${tPar.toFixed(2)} s (Fast!)`, 680, 143, "#1d4ed8");
      const mid = (89 + x2 - 28) / 2;
      drawSpring(89, 275, mid, 275, 7, "#ea580c");
      drawSpring(mid, 275, x2 - 28, 275, 7, "#16a34a");
      ctx.fillStyle = "#ea580c"; ctx.fillRect(x2 - 28, 250, 56, 50);
      drawPill(`Series: T = ${tSer.toFixed(2)} s (Slow!)`, 680, 275, "#c2410c");
      return;
    }

    if (state.code === "SHM-P-03") {
      const gEff = Math.max(1.0, G + p.aElev);
      const tElev = 2 * Math.PI * Math.sqrt(p.L / gEff);
      const ang = 0.42 * Math.cos((prog * 3.2 / tElev) * Math.PI * 2);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 5; ctx.strokeRect(265, 55, 370, 290);
      const px = 450, py = 65, lenPx = 185;
      const bx = px + Math.sin(ang) * lenPx, by = py + Math.cos(ang) * lenPx;
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(bx, by, 18, 0, Math.PI * 2); ctx.fill();
      drawPill(`Elevator a = ${p.aElev >= 0 ? "+" : ""}${p.aElev} m/s² → g_eff = ${gEff.toFixed(1)} m/s²`, 450, 32, "#1d4ed8");
      drawPill(`T = ${tElev.toFixed(2)} s`, 450, 368, "#047857");
      return;
    }

    if (state.code === "SHM-G-03") {
      const omega = Math.sqrt(p.k / p.M);
      const stays = omega * omega * p.A <= p.mu * G;
      const phase = prog * Math.PI * 4;
      const x = 450 + Math.cos(phase) * 145;
      ctx.fillStyle = "#475569"; ctx.fillRect(75, 190, 14, 120);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(75, 300, 750, 14);
      drawSpring(89, 270, x - 45, 270, 11, "#2563eb");
      ctx.fillStyle = "#2563eb"; ctx.fillRect(x - 45, 240, 90, 60);
      const coinOffset = stays ? 0 : Math.sin(phase) * 28;
      ctx.fillStyle = stays ? "#16a34a" : "#dc2626";
      ctx.fillRect(x - 18 + coinOffset, 214, 36, 26);
      drawPill(stays ? "Coin Holds On! (ω²A ≤ μ_s g)" : "SLIPPING AT ENDPOINTS! (ω²A > μ_s g)", 450, 48, stays ? "#047857" : "#dc2626");
      return;
    }

    // SHM-G-01: Synchronized x(t), v(t), a(t) waves
    const gx = 80, gw = 740;
    const waves = [
      { label: "x(t) = A cos(ωt)", y0: 95, color: "#2563eb", fn: (a) => Math.cos(a) },
      { label: "v(t) = −v_max sin(ωt)", y0: 205, color: "#059669", fn: (a) => -Math.sin(a) },
      { label: "a(t) = −a_max cos(ωt)", y0: 315, color: "#dc2626", fn: (a) => -Math.cos(a) },
    ];
    waves.forEach((w) => {
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(gx, w.y0); ctx.lineTo(gx + gw, w.y0); ctx.stroke();
      ctx.strokeStyle = w.color; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const f = i / 120;
        const x = gx + f * gw;
        const y = w.y0 - w.fn(f * Math.PI * 2) * 38;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const cx = gx + prog * gw;
      const cy = w.y0 - w.fn(prog * Math.PI * 2) * 38;
      ctx.fillStyle = w.color; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, Math.PI * 2); ctx.fill();
      drawPill(w.label, 175, w.y0 - 38, w.color);
    });
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.shmSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    loadProblem(SECTIONS[secKey].problems[0].code);
  }

  function loadProblem(code) {
    const secKey = CODE_TO_SECTION[code];
    if (!secKey) return;
    state.section = secKey; state.code = code; state.t = 0; state.playing = false; state.lastTs = null;
    def = buildProblem(code);
    state.totalTime = def.totalTime;
    els.secTabs.forEach((t) => {
      const act = t.dataset.shmSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    renderSubBar(); renderControls(); updateTextAndQuiz(); updateReadouts(); draw();
  }

  function randomizeForDifficulty() {
    const p = def.params;
    let c = null;
    if (state.code === "SHM-S-01") c = { m: pickD([1, 2, 4], [1, 2, 3, 5], [1.5, 2.8, 4.6, 7.5], p.m), k: pickD([25, 50, 100], [40, 50, 80, 120], [35, 65, 115, 175], p.k), A: pickD([0.2, 0.5], [0.2, 0.3, 0.4, 0.6], [0.25, 0.45, 0.65, 0.85], p.A) };
    else if (state.code === "SHM-S-02") c = { m: pickD([1, 2], [1, 1.5, 2.5, 4], [1.2, 2.4, 3.8, 5.2], p.m), k: pickD([40, 50, 100], [50, 60, 80, 120], [45, 75, 115, 165], p.k), A: pickD([0.1, 0.2], [0.1, 0.15, 0.2, 0.3], [0.12, 0.22, 0.28, 0.36], p.A) };
    else if (state.code === "SHM-S-03") {
      const A = pickD([0.2, 0.4], [0.2, 0.3, 0.4], [0.24, 0.36, 0.44], p.A);
      c = { m: pickD([0.5, 1.0], [0.4, 0.5, 0.8, 1.5], [0.35, 0.75, 1.4, 2.6], p.m), k: pickD([100, 200], [100, 150, 200, 300], [120, 180, 260, 350], p.k), A, xQuery: Number((A * pickD([0.5], [0.5, 0.6], [0.35, 0.65, 0.8], 0)).toFixed(2)) };
    } else if (state.code === "SHM-P-01") c = { L: pickD([1.0, 2.5, 4.0], [0.8, 1.2, 1.6, 2.4], [0.7, 1.35, 2.15, 3.4], p.L), m: pickD([1, 2, 5], [1.5, 2, 4, 6], [1.8, 3.2, 5.4, 8.5], p.m), g: pickD([9.8], [9.8, 1.6, 3.7], [1.6, 3.7, 8.9, 14.5], p.g) };
    else if (state.code === "SHM-P-02") c = { gTrue: pickD([9.8], [3.7, 9.8, 11.2], [4.2, 6.8, 12.6, 15.4], p.gTrue), Lmax: pickD([2.0], [1.5, 2.0, 2.5], [1.75, 2.25, 3.0], p.Lmax) };
    else if (state.code === "SHM-G-01") c = { A: pickD([0.5, 1.0], [0.3, 0.5, 0.7, 0.9], [0.35, 0.65, 0.85], p.A), T: pickD([2.0, 4.0], [1.6, 2.0, 2.5, 3.2], [1.4, 2.2, 2.8, 3.6], p.T) };
    else if (state.code === "SHM-S-04") c = { m: pickD([1, 2, 4], [1.5, 2, 3, 5], [1.8, 2.6, 4.2, 6.5], p.m), k1: pickD([40, 60, 80], [40, 60, 80, 100], [50, 70, 110, 140], p.k1), k2: pickD([40, 60, 80], [40, 60, 80, 120], [30, 70, 90, 150], p.k2) };
    else if (state.code === "SHM-P-03") c = { L: pickD([1.0, 2.0], [1.0, 1.5, 2.0, 2.5], [0.8, 1.4, 2.2, 3.2], p.L), aElev: pickD([2.0, -2.0], [-4.0, -2.0, 2.0, 4.0], [-5.5, -3.5, 3.5, 5.5], p.aElev) };
    else if (state.code === "SHM-G-03") c = { M: pickD([2, 4], [2, 3, 4, 5], [2.5, 3.5, 5.5, 7.0], p.M), k: pickD([50, 100], [50, 75, 100, 125], [60, 85, 115, 145], p.k), mu: pickD([0.3, 0.5], [0.25, 0.35, 0.45, 0.6], [0.2, 0.3, 0.5, 0.7], p.mu), A: pickD([0.1, 0.2], [0.08, 0.14, 0.2, 0.28], [0.11, 0.17, 0.25, 0.34], p.A) };
    else c = { m1: pickD([2, 4], [1.5, 2, 3, 4], [1.8, 2.6, 3.8, 5.2], p.m1), m2: pickD([2, 4], [1, 2, 3, 4], [1.4, 2.5, 3.6, 4.8], p.m2), k: pickD([40, 80, 100], [50, 80, 120, 160], [65, 95, 135, 185], p.k), A1: pickD([0.4, 0.6], [0.3, 0.4, 0.5, 0.6], [0.35, 0.48, 0.62, 0.75], p.A1) };

    def = buildProblem(state.code, c);
    state.totalTime = def.totalTime; state.t = 0; state.playing = false;
    renderControls(); updateTextAndQuiz(); updateReadouts(); draw();
  }

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts; state.t += dt;
    if (state.t >= state.totalTime) { state.t = state.totalTime; state.playing = false; state.lastTs = null; }
    updateReadouts(); draw();
    if (state.playing) requestAnimationFrame(tick);
  }

  els.playBtn.addEventListener("click", () => {
    if (state.playing) { state.playing = false; state.lastTs = null; updateReadouts(); return; }
    if (state.t >= state.totalTime) state.t = 0;
    state.playing = true; state.lastTs = null; updateReadouts(); requestAnimationFrame(tick);
  });
  els.resetBtn.addEventListener("click", () => { state.playing = false; state.t = 0; state.lastTs = null; updateReadouts(); draw(); });
  els.newBtn.addEventListener("click", randomizeForDifficulty);
  window.addEventListener("stem:difficulty-change", randomizeForDifficulty);
  els.secTabs.forEach((t) => t.addEventListener("click", () => {
    loadSection(t.dataset.shmSection);
    if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
  }));

  window.loadOscillationsProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("SHM-S-01");
})();
