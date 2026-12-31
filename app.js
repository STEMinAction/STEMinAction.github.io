// STEMinAction — Interactive Soccer Kick Projectile Simulation (P1-KIN-01)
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
  const newNumbersBtn = document.getElementById("newNumbersBtn");
  const copyLinkBtn = document.getElementById("copyLinkBtn");
  const speedSelect = document.getElementById("speedSelect");
  const vectorsToggle = document.getElementById("vectorsToggle");
  const timeScrubber = document.getElementById("timeScrubber");

  const v0Slider = document.getElementById("v0Slider");
  const angleSlider = document.getElementById("angleSlider");
  const y0Slider = document.getElementById("y0Slider");
  const gravitySelect = document.getElementById("gravitySelect");

  const v0Input = document.getElementById("v0Input");
  const angleInput = document.getElementById("angleInput");
  const y0Input = document.getElementById("y0Input");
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

  // Problem Bank (4 original AP Physics 1 projectile variations)
  const PROBLEMS = {
    "P1-KIN-01": {
      code: "P1-KIN-01",
      title: "Soccer Free Kick Across the Pitch",
      params: { v0: 20, angle: 30, y0: 0, g: 10 },
      promptHTML: `
        <p>
          During a match, a soccer player sprints up and kicks a ball from level ground at a speed of
          <strong>20 m/s</strong> and an angle of <strong>30&deg;</strong> above the horizontal.
          Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> (a) the maximum height the ball reaches, (b) the total time in the air,
          and (c) the horizontal distance where the ball lands.
        </p>
      `,
      altPresets: [],
      quiz: {
        promptHTML: `At the very <strong>highest point</strong> of the ball&rsquo;s flight in P1-KIN-01, what is its speed?`,
        options: [
          { label: "0 m/s", correct: false },
          { label: "10.0 m/s", correct: false },
          { label: "17.3 m/s", correct: true },
          { label: "20.0 m/s", correct: false },
        ],
        correctMsg: "Correct! vᵧ hits 0 at the peak, but horizontal velocity vₓ = 20 cos(30°) ≈ 17.3 m/s never stops.",
        wrongMsg: "Not quite! At the peak only the vertical component vᵧ is 0 — horizontal velocity vₓ stays constant.",
      },
      solutionHTML: `
        <p><strong>1. Split initial velocity into components:</strong></p>
        <p class="mono-block">
          v₀ₓ = 20 cos(30°) = 10√3 ≈ 17.3 m/s<br />
          v₀ᵧ = 20 sin(30°) = 10.0 m/s
        </p>
        <p><strong>2. Maximum height (where vᵧ = 0):</strong></p>
        <p class="mono-block">
          0 = v₀ᵧ − g·t<sub>peak</sub> → t<sub>peak</sub> = 10 / 10 = 1.0 s<br />
          H<sub>max</sub> = 0 + 10(1) − ½(10)(1)² = <strong>5.0 m</strong>
        </p>
        <p><strong>3. Total flight time (when y = 0):</strong></p>
        <p class="mono-block">
          0 = 10T − 5T² → 5T(2 − T) = 0<br />
          Ignoring T = 0 (launch) → <strong>T = 2.0 s</strong>
        </p>
        <p><strong>4. Horizontal range:</strong></p>
        <p class="mono-block">
          R = v₀ₓ · T = 17.32 × 2.0 = 20√3 ≈ <strong>34.6 m</strong>
        </p>
      `,
    },
    "P1-KIN-02": {
      code: "P1-KIN-02",
      title: "Hit the Target — Find Launch Speed (v₀)",
      params: { v0: 20, angle: 45, y0: 0, g: 10 },
      promptHTML: `
        <p>
          A striker wants to drop a free kick into the back of a goal <strong>40 m</strong> away on level ground.
          She strikes the ball at an optimal angle of <strong>45&deg;</strong> above the horizontal.
          Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> (a) the required initial speed <strong>v₀</strong>, and (b) the total time in the air.
        </p>
      `,
      altPresets: [
        { label: "Too Weak (15 m/s)", params: { v0: 15, angle: 45, y0: 0, g: 10 } },
        { label: "Exact Answer (20 m/s)", params: { v0: 20, angle: 45, y0: 0, g: 10 }, active: true },
        { label: "Too Strong (25 m/s)", params: { v0: 25, angle: 45, y0: 0, g: 10 } },
      ],
      quiz: {
        promptHTML: `For a kick at <strong>45&deg;</strong> on level ground (g = 10 m/s&sup2;), what speed v₀ reaches <strong>R = 40 m</strong>?`,
        options: [
          { label: "10 m/s", correct: false },
          { label: "14.1 m/s", correct: false },
          { label: "20 m/s", correct: true },
          { label: "40 m/s", correct: false },
        ],
        correctMsg: "Spot on! R = v₀² sin(2θ)/g → 40 = v₀²(1)/10 → v₀² = 400 → v₀ = 20 m/s.",
        wrongMsg: "Hint: Use the level-ground range formula R = v₀² sin(2θ) / g with sin(90°) = 1.",
      },
      solutionHTML: `
        <p><strong>1. Use the level-ground range formula:</strong></p>
        <p class="mono-block">
          R = (v₀² · sin 2θ) / g
        </p>
        <p><strong>2. Plug in R = 40 m, θ = 45° (so 2θ = 90° and sin 90° = 1):</strong></p>
        <p class="mono-block">
          40 = (v₀² · 1) / 10<br />
          v₀² = 400 → <strong>v₀ = 20 m/s</strong>
        </p>
        <p><strong>3. Find the total flight time:</strong></p>
        <p class="mono-block">
          v₀ᵧ = 20 sin(45°) ≈ 14.14 m/s<br />
          T = 2v₀ᵧ / g = 28.28 / 10 ≈ <strong>2.83 s</strong>
        </p>
        <p><strong>4. Bonus check (max height):</strong></p>
        <p class="mono-block">
          H<sub>max</sub> = v₀ᵧ² / (2g) = 200 / 20 = <strong>10.0 m</strong>
        </p>
      `,
    },
    "P1-KIN-03": {
      code: "P1-KIN-03",
      title: "Same Range, Two Angles — Find Launch Angle (θ)",
      params: { v0: 25, angle: 36.87, y0: 0, g: 10 },
      promptHTML: `
        <p>
          A player kicks a ball across level ground at a fixed speed of <strong>25 m/s</strong> and wants it to land
          <strong>60 m</strong> away in the back of the goal. Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> the <strong>two</strong> possible launch angles <strong>θ</strong> that hit the exact same spot!
          <em>Use the buttons below to compare the low drive vs. the high lob.</em>
        </p>
      `,
      altPresets: [
        { label: "Low Drive (36.9° · T = 3.0 s)", params: { v0: 25, angle: 36.87, y0: 0, g: 10 }, active: true },
        { label: "High Lob (53.1° · T = 4.0 s)", params: { v0: 25, angle: 53.13, y0: 0, g: 10 } },
      ],
      quiz: {
        promptHTML: `If <strong>36.9&deg;</strong> lands at 60 m with v₀ = 25 m/s, what other angle lands at the <strong>exact same 60 m</strong>?`,
        options: [
          { label: "45.0°", correct: false },
          { label: "53.1°", correct: true },
          { label: "60.0°", correct: false },
          { label: "73.7°", correct: false },
        ],
        correctMsg: "Exactly! Complementary angles (θ and 90° − θ) always share the same level-ground range because sin(2θ) is identical!",
        wrongMsg: "Remember: complementary angles add to 90°! 90° − 36.9° = 53.1° gives the exact same range.",
      },
      solutionHTML: `
        <p><strong>1. Solve the range equation for sin(2θ):</strong></p>
        <p class="mono-block">
          R = (v₀² · sin 2θ) / g<br />
          60 = (625 · sin 2θ) / 10 → sin(2θ) = 600 / 625 = 0.96
        </p>
        <p><strong>2. Two angles share sin(2θ) = 0.96 on [0°, 180°]:</strong></p>
        <p class="mono-block">
          2θ₁ = arcsin(0.96) ≈ 73.74° → <strong>θ₁ ≈ 36.9°</strong> (3-4-5 triangle)<br />
          2θ₂ = 180° − 73.74° = 106.26° → <strong>θ₂ ≈ 53.1°</strong> (4-3-5 triangle)
        </p>
        <p><strong>3. Compare the two kicks (both hit R = 60.0 m!):</strong></p>
        <p class="mono-block">
          36.9°: v₀ₓ = 20 m/s, v₀ᵧ = 15 m/s → T = <strong>3.0 s</strong>, H<sub>max</sub> = 11.3 m<br />
          53.1°: v₀ₓ = 15 m/s, v₀ᵧ = 20 m/s → T = <strong>4.0 s</strong>, H<sub>max</sub> = 20.0 m
        </p>
      `,
    },
    "P1-KIN-04": {
      code: "P1-KIN-04",
      title: "Hillside Kick — Find Time & Range",
      params: { v0: 20, angle: 30, y0: 15, g: 10 },
      promptHTML: `
        <p>
          During practice on an elevated field, a player kicks a soccer ball from a hillside
          <strong>15 m</strong> above the lower pitch at <strong>20 m/s</strong> and <strong>30&deg;</strong> above horizontal.
          Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> (a) the maximum height above the lower pitch, (b) the total flight time <strong>T</strong>,
          and (c) the horizontal distance <strong>R</strong> where the ball lands.
        </p>
      `,
      altPresets: [
        { label: "Level Ground (y₀ = 0 m)", params: { v0: 20, angle: 30, y0: 0, g: 10 } },
        { label: "Hillside (y₀ = 15 m)", params: { v0: 20, angle: 30, y0: 15, g: 10 }, active: true },
      ],
      quiz: {
        promptHTML: `Compared to kicking at 20 m/s &amp; 30&deg; from level ground (y₀ = 0), how does the ball&rsquo;s <strong>horizontal velocity vₓ</strong> change?`,
        options: [
          { label: "Increases", correct: false },
          { label: "Decreases", correct: false },
          { label: "Stays the same", correct: true },
          { label: "Depends on y₀", correct: false },
        ],
        correctMsg: "Right! vₓ = 20 cos(30°) ≈ 17.3 m/s never changes — the hill only adds airtime, which increases range R!",
        wrongMsg: "Careful! Height y₀ gives the ball more time in the air (T goes from 2.0 s to 3.0 s), while horizontal velocity vₓ stays 17.3 m/s.",
      },
      solutionHTML: `
        <p><strong>1. Split initial velocity into components:</strong></p>
        <p class="mono-block">
          v₀ₓ = 20 cos(30°) = 10√3 ≈ 17.3 m/s<br />
          v₀ᵧ = 20 sin(30°) = 10.0 m/s
        </p>
        <p><strong>2. Maximum height above the lower pitch:</strong></p>
        <p class="mono-block">
          t<sub>peak</sub> = 10 / 10 = 1.0 s<br />
          H<sub>max</sub> = 15 + 10(1) − ½(10)(1)² = <strong>20.0 m</strong>
        </p>
        <p><strong>3. Total flight time (set y = 0 and factor):</strong></p>
        <p class="mono-block">
          0 = 15 + 10T − 5T² → T² − 2T − 3 = 0<br />
          (T − 3)(T + 1) = 0 → <strong>T = 3.0 s</strong>
        </p>
        <p><strong>4. Horizontal range:</strong></p>
        <p class="mono-block">
          R = v₀ₓ · T = 17.32 × 3.0 = 30√3 ≈ <strong>52.0 m</strong>
        </p>
      `,
    },
    "P1-KIN-05": {
      code: "P1-KIN-05",
      title: "Horizontal Launch from a Cliff (θ = 0°)",
      params: { v0: 15, angle: 0, y0: 20, g: 10 },
      promptHTML: `
        <p>
          A ball is kicked <strong>horizontally</strong> (<strong>&theta; = 0&deg;</strong>) off a cliff
          <strong>20 m</strong> above level ground at <strong>15 m/s</strong>.
          Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> (a) the fall time <strong>T</strong> (since v₀ᵧ = 0!), and (b) how far from the base of the cliff the ball lands.
        </p>
      `,
      altPresets: [
        { label: "Slow (10 m/s)", params: { v0: 10, angle: 0, y0: 20, g: 10 } },
        { label: "Default (15 m/s)", params: { v0: 15, angle: 0, y0: 20, g: 10 }, active: true },
        { label: "Fast (25 m/s)", params: { v0: 25, angle: 0, y0: 20, g: 10 } },
      ],
      quiz: {
        promptHTML: `If you kick horizontally <strong>twice as fast</strong> off the same 20 m cliff, how does the <strong>fall time T</strong> change?`,
        options: [
          { label: "Doubles (4.0 s)", correct: false },
          { label: "Halves (1.0 s)", correct: false },
          { label: "Stays the same (2.0 s)", correct: true },
          { label: "Increases ×√2", correct: false },
        ],
        correctMsg: "Yes! Horizontal speed does NOT affect vertical fall time: T = √(2y₀/g) = √(40/10) = 2.0 s every time!",
        wrongMsg: "Classic AP trap! With θ = 0°, v₀ᵧ = 0 — so T = √(2y₀/g) depends only on height y₀, never on v₀ₓ.",
      },
      solutionHTML: `
        <p><strong>1. Since θ = 0°, initial vertical velocity v₀ᵧ = 0:</strong></p>
        <p class="mono-block">
          v₀ₓ = 15 m/s · v₀ᵧ = 0 m/s
        </p>
        <p><strong>2. Vertical fall time:</strong></p>
        <p class="mono-block">
          y₀ = ½gT² → 20 = 5T² → T² = 4 → <strong>T = 2.0 s</strong>
        </p>
        <p><strong>3. Horizontal distance from base of cliff:</strong></p>
        <p class="mono-block">
          R = v₀ₓ · T = 15 × 2.0 = <strong>30.0 m</strong>
        </p>
      `,
    },
    "P1-KIN-06": {
      code: "P1-KIN-06",
      title: "AP Style (2021 Q1) — Ramp Jump Gap Clearance",
      params: { v0: 18, angle: 30, y0: 5, g: 10 },
      promptHTML: `
        <p>
          <strong>AP Style (Ramp Launch):</strong> A stunt cyclist launches off a <strong>5 m</strong> high ramp tilted at
          <strong>30&deg;</strong> with speed <strong>18 m/s</strong> to clear a water gap (use <strong>g = 10 m/s&sup2;</strong>).
        </p>
        <p class="prompt-question">
          <strong>Derive &amp; Check:</strong> (a) airtime <strong>T</strong> from the vertical quadratic, (b) total horizontal jump distance <strong>R</strong>,
          and (c) how doubling launch speed affects clearing a wider gap.
        </p>
      `,
      altPresets: [
        { label: "Too Slow (12 m/s)", params: { v0: 12, angle: 30, y0: 5, g: 10 } },
        { label: "Clears Gap (18 m/s)", params: { v0: 18, angle: 30, y0: 5, g: 10 }, active: true },
        { label: "High Speed (26 m/s)", params: { v0: 26, angle: 30, y0: 5, g: 10 } },
      ],
      quiz: {
        promptHTML: `If the ramp height <strong>y₀</strong> increases while launch speed and angle stay fixed, what happens to the horizontal jump distance <strong>R</strong>?`,
        options: [
          { label: "Increases (more airtime T)", correct: true },
          { label: "Decreases", correct: false },
          { label: "Stays the same", correct: false },
          { label: "Becomes zero", correct: false },
        ],
        correctMsg: "Spot on! Higher ramp y₀ increases airtime T while v₀ₓ stays constant, so R = v₀ₓ·T always increases!",
        wrongMsg: "More launch height y₀ gives extra fall time T while v₀ₓ is unchanged → larger horizontal jump R = v₀ₓ·T!",
      },
      solutionHTML: `
        <p><strong>1. Components:</strong></p>
        <p class="mono-block">v₀ₓ = 18 cos(30°) ≈ 15.6 m/s · v₀ᵧ = 18 sin(30°) = 9.0 m/s</p>
        <p><strong>2. Airtime from y(T) = 0:</strong></p>
        <p class="mono-block">0 = 5 + 9.0T − 5T² → T = (9 + √(81 + 100)) / 10 ≈ <strong>2.25 s</strong></p>
        <p><strong>3. Horizontal jump distance:</strong></p>
        <p class="mono-block">R = v₀ₓ · T = 15.6 × 2.25 ≈ <strong>35.0 m</strong></p>
      `,
    },
  };

  let activeProblemCode = "P1-KIN-01";
  let DEFAULT_PARAMS = { ...PROBLEMS[activeProblemCode].params };
  const RUNUP_DURATION = 0.72; // Pre-kick sprint duration (seconds)
  let cyclistRunupDuration = RUNUP_DURATION; // Speed-matched ramp runup duration for P1-KIN-06

  const state = {
    ...DEFAULT_PARAMS,
    t: 0,
    phase: "ready", // "ready" | "runup" | "flight" | "landed"
    runupProgress: 0, // 0..1
    playing: false,
    speed: 1,
    showVectors: true,
    lastFrameTs: null,
    ambientClock: 0,
  };

  let hasTrackedPlay = false;
  let metrics = computeMetrics(state);

  // Logical canvas dimensions (scaled for crisp Retina displays)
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
    gVal.textContent = `${state.g.toFixed(1)} m/s²`;

    predMaxH.textContent = `${metrics.maxHeight.toFixed(1)} m`;
    predPeakT.textContent = `at t = ${metrics.peakTime.toFixed(2)} s`;
    predTime.textContent = `${metrics.totalTime.toFixed(2)} s`;
    predImpactV.textContent = `impact |v| = ${metrics.impactSpeed.toFixed(1)} m/s`;
    predRange.textContent = `${metrics.range.toFixed(1)} m`;
    predCompSummary.textContent = `v₀ₓ = ${metrics.v0x.toFixed(1)} m/s · v₀ᵧ = ${metrics.v0y.toFixed(1)} m/s`;

    const halfG = (0.5 * state.g).toFixed(1);
    const y0Part = state.y0 > 0 ? `${state.y0} + ` : "";
    eqX.textContent = `x(t) = ${metrics.v0x.toFixed(1)}t`;
    eqY.textContent = `y(t) = ${y0Part}${metrics.v0y.toFixed(1)}t − ${halfG}t²`;

    timeScrubber.max = Math.max(0.1, metrics.totalTime).toFixed(2);
    timeScrubber.value = state.t.toFixed(2);
    timeReadout.textContent = state.t.toFixed(2);
    totalTimeScrubberLabel.textContent = `${metrics.totalTime.toFixed(2)} s`;

    const inst = getInstantState(state.t);
    liveX.textContent = `${inst.x.toFixed(1)} m`;
    liveY.textContent = `${inst.y.toFixed(1)} m`;
    liveVx.textContent = `${inst.vx.toFixed(1)} m/s`;
    liveVy.textContent = `${formatSigned(inst.vy)} m/s`;
    liveSpeed.textContent = `${inst.speed.toFixed(1)} m/s`;

    playPauseBtn.textContent = state.playing
      ? "❚❚ Pause"
      : state.phase === "landed" || state.t >= metrics.totalTime
      ? "↻ Replay"
      : "▶ Play";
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

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawPillLabel(text, x, y, textColor = "#0f172a", bgColor = "rgba(255, 255, 255, 0.9)", align = "center") {
    ctx.save();
    ctx.font = "700 11.5px 'JetBrains Mono', ui-monospace, monospace";
    const tw = ctx.measureText(text).width;
    const padX = 6;
    const h = 19;
    const w = tw + padX * 2;
    let rx = x - w / 2;
    if (align === "left") rx = x;
    else if (align === "right") rx = x - w;
    const ry = y - h / 2;

    drawRoundedRect(rx, ry, w, h, 5);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.1)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, rx + padX, ry + h / 2 + 0.5);
    ctx.restore();
  }

  function drawArrow(x1, y1, x2, y2, color, lineWidth = 2.5, label = "") {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;

    const headLen = Math.min(11, Math.max(7, len * 0.28));
    const ang = Math.atan2(dy, dx);

    ctx.save();
    // Subtle white halo behind arrow for crisp legibility over hills/clouds
    ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    ctx.lineWidth = lineWidth + 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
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
    ctx.restore();

    if (label) {
      const offsetX = Math.cos(ang) >= 0 ? 18 : -18;
      const offsetY = Math.sin(ang) >= 0 ? 14 : -13;
      drawPillLabel(label, x2 + offsetX, y2 + offsetY, color, "rgba(255, 255, 255, 0.92)", "center");
    }
  }

  function drawCloud(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.arc(20, -6, 24, 0, Math.PI * 2);
    ctx.arc(44, 0, 18, 0, Math.PI * 2);
    ctx.arc(22, 6, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawEnvironment(groundY, padLeft, plotW, padTop, plotH) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#bae0ff");
    sky.addColorStop(0.62, "#e3f2ff");
    sky.addColorStop(1, "#f7fbff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, groundY);

    // Warm sun + soft glow
    const sunX = 770;
    const sunY = 78;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 72);
    sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    sunGlow.addColorStop(0.35, "rgba(253, 224, 71, 0.42)");
    sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Gently drifting clouds
    const drift = (state.ambientClock * 8) % (LOGICAL_W + 220);
    drawCloud(((170 + drift) % (LOGICAL_W + 220)) - 110, 68, 0.88);
    drawCloud(((510 + drift * 0.65) % (LOGICAL_W + 220)) - 110, 96, 0.72);
    drawCloud(((720 + drift * 0.4) % (LOGICAL_W + 220)) - 110, 56, 0.56);

    // Distant rolling hills
    ctx.fillStyle = "#cfe3d4";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(160, groundY - 68, 360, groundY - 26);
    ctx.quadraticCurveTo(590, groundY - 82, 810, groundY - 30);
    ctx.lineTo(LOGICAL_W, groundY - 18);
    ctx.lineTo(LOGICAL_W, groundY);
    ctx.closePath();
    ctx.fill();

    // Subtle stadium stand silhouettes on horizon
    ctx.fillStyle = "rgba(100, 116, 139, 0.14)";
    ctx.fillRect(190, groundY - 40, 210, 40);
    ctx.fillStyle = "rgba(100, 116, 139, 0.2)";
    ctx.fillRect(184, groundY - 46, 222, 6);

    // Stadium floodlight poles (very subtle depth cue)
    ctx.strokeStyle = "rgba(71, 85, 105, 0.28)";
    ctx.lineWidth = 2;
    [160, 430].forEach((px) => {
      ctx.beginPath();
      ctx.moveTo(px, groundY - 28);
      ctx.lineTo(px, groundY - 78);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.fillRect(px - 7, groundY - 82, 14, 5);
    });

    // Closer manicured hill edge
    ctx.fillStyle = "#96cc99";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.quadraticCurveTo(220, groundY - 26, 480, groundY - 10);
    ctx.quadraticCurveTo(730, groundY - 30, LOGICAL_W, groundY - 8);
    ctx.lineTo(LOGICAL_W, groundY);
    ctx.closePath();
    ctx.fill();

    // Turf pitch surface + soil cross-section
    const turfH = 18;
    const stripeCount = 12;
    const stripeW = LOGICAL_W / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#4eaa55" : "#449b4a";
      ctx.fillRect(i * stripeW, groundY, stripeW + 1, turfH);
    }
    // Soil base beneath turf (clean backdrop for x-axis ticks & labels)
    const soilGrad = ctx.createLinearGradient(0, groundY + turfH, 0, LOGICAL_H);
    soilGrad.addColorStop(0, "#6d4c33");
    soilGrad.addColorStop(1, "#4f3624");
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, groundY + turfH, LOGICAL_W, LOGICAL_H - groundY - turfH);

    // Small decorative grass tufts along soil seam
    ctx.fillStyle = "#3f8e45";
    ctx.fillRect(0, groundY + turfH - 2, LOGICAL_W, 3);
  }

  function drawHillsidePlatform(groundY, launchX, launchY) {
    // Grassy elevated terrace beneath the player whenever y0 > 0
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(0, launchY);
    ctx.lineTo(launchX + 12, launchY);
    ctx.quadraticCurveTo(launchX + 26, launchY + 4, launchX + 34, launchY + 24);
    ctx.quadraticCurveTo(launchX + 46, groundY - 8, launchX + 64, groundY);
    ctx.closePath();
    const cliffGrad = ctx.createLinearGradient(0, launchY, 0, groundY);
    cliffGrad.addColorStop(0, "#8a6242");
    cliffGrad.addColorStop(1, "#5c3f29");
    ctx.fillStyle = cliffGrad;
    ctx.fill();

    // Lush green grass cap along the top of the terrace
    ctx.beginPath();
    ctx.moveTo(0, launchY);
    ctx.lineTo(launchX + 12, launchY);
    ctx.quadraticCurveTo(launchX + 20, launchY + 2, launchX + 24, launchY + 10);
    ctx.lineTo(0, launchY + 10);
    ctx.closePath();
    ctx.fillStyle = "#4eaa55";
    ctx.fill();
    ctx.restore();
  }

  function drawTrainingCone(x, groundY) {
    ctx.save();
    // Tiny shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, 11, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cone base
    ctx.fillStyle = "#c2410c";
    ctx.fillRect(x - 9, groundY - 2, 18, 4);

    // Cone body
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(x - 7, groundY - 2);
    ctx.lineTo(x + 7, groundY - 2);
    ctx.lineTo(x + 2, groundY - 19);
    ctx.lineTo(x - 2, groundY - 19);
    ctx.closePath();
    ctx.fill();

    // Reflective white stripe
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(x - 4.7, groundY - 8.5);
    ctx.lineTo(x + 4.7, groundY - 8.5);
    ctx.lineTo(x + 3.6, groundY - 12.5);
    ctx.lineTo(x - 3.6, groundY - 12.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDustPuff(x, y, progress, scale = 1) {
    if (progress <= 0 || progress >= 1) return;
    const alpha = (1 - progress) * 0.55;
    ctx.save();
    ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
    const spread = progress * 22 * scale;
    ctx.beginPath();
    ctx.arc(x - spread * 0.9, y - progress * 8 * scale, (4 + progress * 6) * scale, 0, Math.PI * 2);
    ctx.arc(x - spread * 0.45, y - progress * 14 * scale, (3 + progress * 5) * scale, 0, Math.PI * 2);
    ctx.arc(x - spread * 0.15, y - progress * 5 * scale, (3.5 + progress * 4) * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSoccerBall(cx, cy, radius, spinRad) {
    ctx.save();
    ctx.translate(cx, cy);

    // Clip to circle for crisp panels + 3D shading
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();

    // Base sphere shading
    const ballGrad = ctx.createRadialGradient(-radius * 0.35, -radius * 0.35, radius * 0.12, 0, 0, radius);
    ballGrad.addColorStop(0, "#ffffff");
    ballGrad.addColorStop(0.68, "#f1f5f9");
    ballGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = ballGrad;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

    // Rotating classic soccer panels
    ctx.rotate(spinRad);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 0.8;

    const drawPent = (px, py, pr, rot) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = rot + (i * Math.PI * 2) / 5;
        const vx = px + Math.cos(a) * pr;
        const vy = py + Math.sin(a) * pr;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    };

    // Center pentagon
    drawPent(0, 0, radius * 0.38, -Math.PI / 2);

    // Outer seam lines & partial outer pentagons
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.38, Math.sin(a) * radius * 0.38);
      ctx.lineTo(Math.cos(a) * radius * 0.78, Math.sin(a) * radius * 0.78);
      ctx.stroke();

      drawPent(Math.cos(a) * radius * 0.94, Math.sin(a) * radius * 0.94, radius * 0.32, a);
    }
    ctx.restore();

    // Subtle specular highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.32, -radius * 0.34, radius * 0.25, radius * 0.14, -0.6, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer rim
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawSegment(x1, y1, x2, y2, color, width) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCleat(x, y, kneeX, kneeY, shoeColor = "#0f172a") {
    const ang = Math.atan2(y - kneeY, x - kneeX);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.55, Math.min(0.45, ang - Math.PI / 2 + 0.1)));
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.ellipse(3.5, 0, 6.2, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, -1, 4.5, 1.4);
    ctx.restore();
  }

  function drawLeg(hipX, hipY, leg, skinColor, shoeColor) {
    // Non-overlapping segments: shorts cuff → skin thigh/knee/shin → cleat
    const cuffX = (hipX + leg.kx) * 0.5;
    const cuffY = (hipY + leg.ky) * 0.5;
    drawSegment(hipX, hipY, cuffX, cuffY, "#0f172a", 6.8);
    drawSegment(cuffX, cuffY, leg.kx, leg.ky, skinColor, 5.2);
    drawSegment(leg.kx, leg.ky, leg.fx, leg.fy, skinColor, 5.0);
    drawCleat(leg.fx, leg.fy, leg.kx, leg.ky, shoeColor);
  }

  function drawLimb(x1, y1, kneeX, kneeY, x2, y2, color, width) {
    drawSegment(x1, y1, kneeX, kneeY, color, width);
    drawSegment(kneeX, kneeY, x2, y2, color, width);
  }

  function drawSoccerPlayer(x, groundY, pose) {
    // pose: { lean, bobY, backLeg, frontLeg, backArm, frontArm } where angles are relative to straight down
    const hipX = x;
    const hipY = groundY - 26 + pose.bobY;

    const upperLeg = 14;
    const lowerLeg = 13.5;

    const calcLeg = (thighAng, kneeBend) => {
      const kx = hipX + Math.sin(thighAng) * upperLeg;
      const ky = hipY + Math.cos(thighAng) * upperLeg;
      const shinAng = thighAng - kneeBend;
      const fx = kx + Math.sin(shinAng) * lowerLeg;
      const fy = ky + Math.cos(shinAng) * lowerLeg;
      return { kx, ky, fx, fy };
    };

    const shoulderX = hipX + Math.sin(pose.lean) * 21;
    const shoulderY = hipY - Math.cos(pose.lean) * 21;

    const calcArm = (upperAng, elbowBend) => {
      const ex = shoulderX + Math.sin(upperAng) * 10.5;
      const ey = shoulderY + Math.cos(upperAng) * 10.5;
      const foreAng = upperAng + elbowBend;
      const hx = ex + Math.sin(foreAng) * 10;
      const hy = ey + Math.cos(foreAng) * 10;
      return { ex, ey, hx, hy };
    };

    const backLeg = calcLeg(pose.backLeg.thigh, pose.backLeg.knee);
    const frontLeg = calcLeg(pose.frontLeg.thigh, pose.frontLeg.knee);
    const backArm = calcArm(pose.backArm.upper, pose.backArm.elbow);
    const frontArm = calcArm(pose.frontArm.upper, pose.frontArm.elbow);

    ctx.save();
    // Ground contact shadow beneath player
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 1.5, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back arm
    drawLimb(shoulderX, shoulderY + 2, backArm.ex, backArm.ey, backArm.hx, backArm.hy, "#e2b188", 4.6);

    // Back leg (clean non-overlapping segments)
    drawLeg(hipX - 1, hipY, backLeg, "#e2b188", "#0f172a");

    // Torso (STEMinAction cobalt soccer jersey)
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(pose.lean);

    // Shorts
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(-7.5, -5, 15, 10, 3);
    ctx.fill();

    // Jersey
    ctx.fillStyle = "#2563eb";
    drawRoundedRect(-8, -24, 16, 20, 4.5);
    ctx.fill();

    // Crisp diagonal stripe on jersey
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(-2, -23, 4, 18);

    // Orange collar trim
    ctx.fillStyle = "#fb923c";
    ctx.fillRect(-6, -24, 12, 2.5);

    // Head
    ctx.fillStyle = "#f1c29b";
    ctx.beginPath();
    ctx.arc(1.2, -33.5, 7.6, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0.3, -35.6, 7.8, Math.PI * 0.92, Math.PI * 2.02);
    ctx.closePath();
    ctx.fill();

    // Focused eye looking toward pitch
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(5.1, -33.2, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Front leg (kicking leg, clean non-overlapping segments)
    drawLeg(hipX + 1, hipY, frontLeg, "#f1c29b", "#ea580c");

    // Front arm
    drawLimb(shoulderX, shoulderY + 2, frontArm.ex, frontArm.ey, frontArm.hx, frontArm.hy, "#f1c29b", 4.8);
    // Jersey sleeve
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 6.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 2);
    ctx.lineTo(lerp(shoulderX, frontArm.ex, 0.58), lerp(shoulderY + 2, frontArm.ey, 0.58));
    ctx.stroke();

    ctx.restore();
  }

  function lerp(a, b, t) {
    return a + (b - a) * Math.min(1, Math.max(0, t));
  }

  function computePlayerPose(launchX, launchGroundY) {
    // Player stands slightly behind x=0 (the ball spot) when kicking
    const kickStandX = launchX - 20;

    if (state.phase === "runup") {
      const p = state.runupProgress;
      const startX = launchX - 78;
      const px = lerp(startX, kickStandX, p);

      // Dynamic stride cycle that blends into kick wind-up on final 22%
      const stridePhase = p * Math.PI * 5.2;
      const swing = Math.sin(stridePhase);
      const bobY = -Math.abs(Math.cos(stridePhase)) * 3.8;

      if (p < 0.78) {
        return {
          x: px,
          groundY: launchGroundY,
          dust: p,
          pose: {
            lean: 0.28,
            bobY,
            frontLeg: { thigh: swing * 0.68, knee: Math.max(0.1, -swing * 0.75 + 0.35) },
            backLeg: { thigh: -swing * 0.68, knee: Math.max(0.1, swing * 0.75 + 0.35) },
            frontArm: { upper: -swing * 0.72, elbow: 0.9 },
            backArm: { upper: swing * 0.72, elbow: 0.9 },
          },
        };
      }

      // Wind-up right before strike
      const w = (p - 0.78) / 0.22;
      return {
        x: px,
        groundY: launchGroundY,
        dust: p,
        pose: {
          lean: lerp(0.28, 0.14, w),
          bobY: lerp(bobY, 0.5, w),
          frontLeg: { thigh: lerp(swing * 0.5, -0.78, w), knee: lerp(0.55, 0.85, w) },
          backLeg: { thigh: lerp(-swing * 0.5, 0.22, w), knee: lerp(0.4, 0.12, w) },
          frontArm: { upper: lerp(-0.5, -0.75, w), elbow: 0.55 },
          backArm: { upper: lerp(0.5, 0.72, w), elbow: 0.45 },
        },
      };
    }

    if (state.phase === "ready" || state.t === 0) {
      // Planted beside the ball, leg cocked back ready to kick
      return {
        x: kickStandX,
        groundY: launchGroundY,
        dust: 0,
        pose: {
          lean: 0.16,
          bobY: 0,
          frontLeg: { thigh: -0.72, knee: 0.78 },
          backLeg: { thigh: 0.2, knee: 0.1 },
          frontArm: { upper: -0.7, elbow: 0.5 },
          backArm: { upper: 0.68, elbow: 0.45 },
        },
      };
    }

    // Kick whip & follow-through (0 < t <= 0.48s), then relaxed watch pose
    const kickP = Math.min(1, state.t / 0.26);
    const relaxP = Math.max(0, Math.min(1, (state.t - 0.28) / 0.5));
    const kickTargetThigh = Math.min(1.18, 0.88 + (state.angle / 85) * 0.34);

    if (state.t < 0.28) {
      return {
        x: kickStandX + kickP * 4,
        groundY: launchGroundY,
        dust: 0,
        pose: {
          lean: lerp(0.16, -0.18, kickP),
          bobY: lerp(0, -1.5, kickP),
          frontLeg: { thigh: lerp(-0.72, kickTargetThigh, kickP), knee: lerp(0.78, 0.12, kickP) },
          backLeg: { thigh: lerp(0.2, -0.24, kickP), knee: lerp(0.1, 0.16, kickP) },
          frontArm: { upper: lerp(-0.7, -0.88, kickP), elbow: 0.35 },
          backArm: { upper: lerp(0.68, 0.85, kickP), elbow: 0.35 },
        },
      };
    }

    return {
      x: kickStandX + 4,
      groundY: launchGroundY,
      dust: 0,
      pose: {
        lean: lerp(-0.18, 0.02, relaxP),
        bobY: lerp(-1.5, 0, relaxP),
        frontLeg: { thigh: lerp(kickTargetThigh, 0.14, relaxP), knee: lerp(0.12, 0.06, relaxP) },
        backLeg: { thigh: lerp(-0.24, -0.12, relaxP), knee: lerp(0.16, 0.06, relaxP) },
        frontArm: { upper: lerp(-0.88, 0.15, relaxP), elbow: lerp(0.35, 0.25, relaxP) },
        backArm: { upper: lerp(0.85, -0.18, relaxP), elbow: lerp(0.35, 0.2, relaxP) },
      },
    };
  }

  function drawKickBurst(x, y, t) {
    if (t <= 0 || t > 0.3) return;
    const p = t / 0.3;
    const radius = 14 + p * 34;
    const alpha = (1 - p) * 0.85;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 3 * (1 - p * 0.5);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Small radiating action lines
    ctx.strokeStyle = `rgba(251, 146, 60, ${alpha})`;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.3;
      const r1 = 10 + p * 18;
      const r2 = r1 + 9 * (1 - p * 0.4);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
      ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGoalBack(goalFrontX, groundY, goalDepth, goalHeight, netRipple) {
    const topFrontX = goalFrontX;
    const topFrontY = groundY - goalHeight;
    const topBackX = goalFrontX + goalDepth * 0.72 + netRipple;
    const topBackY = topFrontY + 8;
    const bottomBackX = goalFrontX + goalDepth + netRipple * 1.25;
    const bottomBackY = groundY;

    ctx.save();
    // Subtle dark interior shade inside the goal mouth
    const shade = ctx.createLinearGradient(topFrontX, 0, bottomBackX, 0);
    shade.addColorStop(0, "rgba(15, 23, 42, 0.06)");
    shade.addColorStop(1, "rgba(15, 23, 42, 0.16)");
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(topFrontX, topFrontY);
    ctx.lineTo(topBackX, topBackY);
    ctx.lineTo(bottomBackX, bottomBackY);
    ctx.lineTo(topFrontX, groundY);
    ctx.closePath();
    ctx.fill();

    // Mesh net lines (crisp light white/gray grid inside the net frame)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.62)";
    ctx.lineWidth = 1;

    // Horizontal net cords
    const hRows = 6;
    for (let i = 1; i < hRows; i++) {
      const f = i / hRows;
      const lx = topFrontX;
      const ly = lerp(topFrontY, groundY, f);
      const rx = lerp(topBackX, bottomBackX, f);
      const ry = lerp(topBackY, bottomBackY, f);
      // Slight billow outward on impact
      const midX = lerp(lx, rx, 0.5) + netRipple * Math.sin(f * Math.PI);
      const midY = lerp(ly, ry, 0.5);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo(midX, midY, rx, ry);
      ctx.stroke();
    }

    // Vertical net cords
    const vCols = 6;
    for (let i = 1; i < vCols; i++) {
      const f = i / vCols;
      const tx = lerp(topFrontX, topBackX, f);
      const ty = lerp(topFrontY, topBackY, f);
      const bx = lerp(topFrontX, bottomBackX, f);
      const by = lerp(groundY, bottomBackY, f);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(bx + netRipple * f * 0.45, by);
      ctx.stroke();
    }

    // Back diagonal stanchion & ground bar
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(topFrontX, topFrontY);
    ctx.lineTo(topBackX, topBackY);
    ctx.lineTo(bottomBackX, bottomBackY);
    ctx.lineTo(topFrontX, groundY);
    ctx.stroke();
    ctx.restore();
  }

  function drawGoalFront(goalFrontX, groundY, goalHeight) {
    const topY = groundY - goalHeight;
    ctx.save();
    // Subtle dark outline so white goalpost pops clearly against bright sky
    ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(goalFrontX, groundY);
    ctx.lineTo(goalFrontX, topY);
    ctx.stroke();

    // Crisp white goalpost
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(goalFrontX, groundY);
    ctx.lineTo(goalFrontX, topY);
    ctx.stroke();

    // Crossbar end-cap circle (side view of the crossbar pipe)
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(goalFrontX, topY, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function computeKeeperPose(keeperBaseX, groundY) {
    const jumpWindow = Math.min(0.62, Math.max(0.32, metrics.totalTime * 0.34));
    const jumpStart = Math.max(0.12, metrics.totalTime - jumpWindow);

    if (state.phase === "runup" || state.phase === "ready" || state.t < jumpStart) {
      // Alert ready crouch inside goal mouth, bouncing gently during flight
      const bob = state.phase === "flight" ? Math.sin(state.t * 10) * 1.4 : 0;
      return {
        x: keeperBaseX,
        groundY,
        airY: 0,
        lean: -0.14, // slight lean left facing the striker
        bobY: 2.5 + bob,
        frontLeg: { thigh: -0.42, knee: -0.58 },
        backLeg: { thigh: 0.32, knee: -0.52 },
        frontArm: { upper: -1.15, elbow: -0.65 },
        backArm: { upper: -0.9, elbow: -0.55 },
      };
    }

    if (state.phase === "landed" || state.t >= metrics.totalTime) {
      // Just landed after missing — glancing back toward the ball in the net
      return {
        x: keeperBaseX - 5,
        groundY,
        airY: 0,
        lean: 0.12,
        bobY: 3.5,
        frontLeg: { thigh: -0.48, knee: -0.62 },
        backLeg: { thigh: 0.25, knee: -0.45 },
        frontArm: { upper: -0.25, elbow: -0.35 },
        backArm: { upper: 0.22, elbow: -0.28 },
      };
    }

    // Dramatic dive/jump reaching upward toward the incoming ball (still just short!)
    const jp = Math.min(1, Math.max(0, (state.t - jumpStart) / jumpWindow));
    const arc = Math.sin(jp * Math.PI);
    const maxJumpPx = 30;
    return {
      x: keeperBaseX - arc * 7,
      groundY,
      airY: arc * maxJumpPx,
      lean: lerp(-0.14, -0.38, arc),
      bobY: 0,
      frontLeg: { thigh: lerp(-0.42, -0.18, arc), knee: lerp(-0.58, -0.35, arc) },
      backLeg: { thigh: lerp(0.32, 0.45, arc), knee: lerp(-0.52, -0.28, arc) },
      frontArm: { upper: lerp(-1.15, -2.55, arc), elbow: lerp(-0.65, -0.12, arc) },
      backArm: { upper: lerp(-0.9, -2.25, arc), elbow: lerp(-0.55, -0.15, arc) },
    };
  }

  function drawGoalkeeper(keeper) {
    // Facing LEFT toward the incoming soccer ball (distinct amber jersey + white goalie gloves)
    const hipX = keeper.x;
    const hipY = keeper.groundY - 26 - keeper.airY + keeper.bobY;

    const upperLeg = 13.5;
    const lowerLeg = 13;

    const calcLeg = (thighAng, kneeBend) => {
      const kx = hipX + Math.sin(thighAng) * upperLeg;
      const ky = hipY + Math.cos(thighAng) * upperLeg;
      const shinAng = thighAng - kneeBend;
      const fx = kx + Math.sin(shinAng) * lowerLeg;
      const fy = ky + Math.cos(shinAng) * lowerLeg;
      return { kx, ky, fx, fy };
    };

    const shoulderX = hipX + Math.sin(keeper.lean) * 20;
    const shoulderY = hipY - Math.cos(keeper.lean) * 20;

    const calcArm = (upperAng, elbowBend) => {
      const ex = shoulderX + Math.sin(upperAng) * 10.5;
      const ey = shoulderY + Math.cos(upperAng) * 10.5;
      const foreAng = upperAng + elbowBend;
      const hx = ex + Math.sin(foreAng) * 10;
      const hy = ey + Math.cos(foreAng) * 10;
      return { ex, ey, hx, hy };
    };

    const backLeg = calcLeg(keeper.backLeg.thigh, keeper.backLeg.knee);
    const frontLeg = calcLeg(keeper.frontLeg.thigh, keeper.frontLeg.knee);
    const backArm = calcArm(keeper.backArm.upper, keeper.backArm.elbow);
    const frontArm = calcArm(keeper.frontArm.upper, keeper.frontArm.elbow);

    const drawGlove = (gx, gy) => {
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(gx, gy, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    ctx.save();
    // Ground shadow shrinks slightly while airborne
    const shScale = Math.max(0.55, 1 - keeper.airY / 65);
    const shAlpha = Math.max(0.1, 0.22 * shScale);
    ctx.fillStyle = `rgba(15, 23, 42, ${shAlpha})`;
    ctx.beginPath();
    ctx.ellipse(keeper.x, keeper.groundY + 1.5, 15 * shScale, 3.8 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back arm & glove
    drawLimb(shoulderX, shoulderY + 2, backArm.ex, backArm.ey, backArm.hx, backArm.hy, "#e2b188", 4.5);
    drawGlove(backArm.hx, backArm.hy);

    // Back leg
    drawLeg(hipX + 1, hipY, backLeg, "#e2b188", "#0f172a");

    // Torso (amber goalkeeper jersey)
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(keeper.lean);

    // Shorts
    ctx.fillStyle = "#1e293b";
    drawRoundedRect(-7.5, -5, 15, 10, 3);
    ctx.fill();

    // Jersey
    ctx.fillStyle = "#f59e0b";
    drawRoundedRect(-8, -23.5, 16, 19.5, 4.5);
    ctx.fill();

    // Subtle highlight stripe
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fillRect(-3, -22.5, 4, 17.5);

    // Head
    ctx.fillStyle = "#f1c29b";
    ctx.beginPath();
    ctx.arc(-1.2, -32.8, 7.4, 0, Math.PI * 2);
    ctx.fill();

    // Hair facing left
    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.arc(-0.3, -34.8, 7.6, Math.PI * 0.98, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();

    // Eye looking left toward ball
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-4.9, -32.4, 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Front leg
    drawLeg(hipX - 1, hipY, frontLeg, "#f1c29b", "#0f172a");

    // Front arm & sleeve (safe lerp!) & glove
    drawLimb(shoulderX, shoulderY + 2, frontArm.ex, frontArm.ey, frontArm.hx, frontArm.hy, "#f1c29b", 4.7);
    drawSegment(
      shoulderX,
      shoulderY + 2,
      lerp(shoulderX, frontArm.ex, 0.58),
      lerp(shoulderY + 2, frontArm.ey, 0.58),
      "#f59e0b",
      6.0
    );
    drawGlove(frontArm.hx, frontArm.hy);

    ctx.restore();
  }

  // Build & draw C1-continuous curved BMX stunt ramp for P1-KIN-06 whose lip tangent matches the exact parabola launch vector
  function drawStuntRamp(groundY, launchX, launchY, vxScreen, vyScreen) {
    const startX = 30; // Cyclist starting position on the flat approach deck (fully inside canvas)
    const safeVx = Math.max(1, vxScreen);
    const launchScreenAngle = Math.atan2(vyScreen, safeVx); // <= 0 on canvas
    const tanSlope = Math.max(0, -vyScreen / safeVx);
    const vLaunchPx = Math.max(40, Math.hypot(safeVx, vyScreen));

    // Determine curved kicker Bézier P0 -> P1 -> P2 with horizontal tangent at P0 and exact launch tangent at P2
    const P2 = { x: launchX, y: launchY };
    let P0, P1, deckY;
    let isGroundWheelie = false;

    if (tanSlope < 0.03) {
      // Horizontal launch off a flat elevated deck / cliff
      deckY = launchY;
      P0 = { x: startX, y: deckY };
      P1 = { x: lerp(startX, launchX, 0.5), y: deckY };
    } else if (groundY - launchY < 6) {
      // Ground-level launch: sleek flat runway with gentle kicker lip wheelie
      deckY = groundY;
      P0 = { x: startX, y: groundY };
      P1 = { x: lerp(startX, launchX, 0.5), y: groundY };
      isGroundWheelie = true;
    } else {
      // Curved BMX kicker transition rising tangentially from flat approach deckY up to (launchX, launchY)
      let dx2 = Math.min(54, (launchX - startX) * 0.46);
      if (launchY + dx2 * tanSlope > groundY) {
        dx2 = Math.max(10, (groundY - launchY) / tanSlope);
        deckY = groundY;
      } else {
        deckY = launchY + dx2 * tanSlope;
      }
      P1 = { x: launchX - dx2, y: deckY };
      const dx1 = Math.min(dx2, Math.max(14, (P1.x - startX) * 0.72));
      P0 = { x: Math.max(startX, P1.x - dx1), y: deckY };
    }

    // Build arc-length lookup table along flat lead-in (startX -> P0.x) + quadratic Bézier (P0 -> P1 -> P2)
    const flatLen = Math.max(0, P0.x - startX);
    const bezSteps = 48;
    const pts = [];
    if (flatLen > 0.5) {
      pts.push({ x: startX, y: deckY, angle: 0, s: 0 });
    }
    let accLen = flatLen;
    let prevX = P0.x;
    let prevY = P0.y;
    for (let i = 0; i <= bezSteps; i++) {
      const t = i / bezSteps;
      const omt = 1 - t;
      const bx = omt * omt * P0.x + 2 * omt * t * P1.x + t * t * P2.x;
      const by = omt * omt * P0.y + 2 * omt * t * P1.y + t * t * P2.y;
      const dtx = 2 * omt * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
      const dty = 2 * omt * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
      if (i > 0) accLen += Math.hypot(bx - prevX, by - prevY);
      const ang = i === bezSteps ? launchScreenAngle : (isGroundWheelie ? 0 : Math.atan2(dty, Math.max(0.001, dtx)));
      pts.push({ x: bx, y: by, angle: ang, s: accLen });
      prevX = bx;
      prevY = by;
    }
    const totalLen = Math.max(1, accLen);

    // Sample position & exact tangent angle by arc-length distance dist in [0, totalLen]
    function sampleAtDist(dist) {
      const clamped = Math.max(0, Math.min(totalLen, dist));
      if (clamped >= totalLen - 1e-6) {
        return { x: P2.x, y: P2.y, angle: launchScreenAngle };
      }
      if (clamped <= 1e-6) {
        return { x: pts[0].x, y: pts[0].y, angle: 0 };
      }
      // Binary search LUT
      let lo = 0;
      let hi = pts.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].s <= clamped) lo = mid;
        else hi = mid;
      }
      const a = pts[lo];
      const b = pts[hi];
      const span = Math.max(1e-6, b.s - a.s);
      const frac = (clamped - a.s) / span;
      let ang = lerp(a.angle, b.angle, frac);
      if (isGroundWheelie) {
        const p = clamped / totalLen;
        const w = Math.max(0, Math.min(1, (p - 0.58) / 0.42));
        ang = launchScreenAngle * (w * w * (3 - 2 * w));
      }
      return { x: lerp(a.x, b.x, frac), y: lerp(a.y, b.y, frac), angle: ang };
    }

    // Visual BMX/FMX curved kicker + steel trestle approach structure
    ctx.save();
    // 1. Subtle back railing on elevated approach deck (drawn behind bike)
    if (groundY - deckY > 14) {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, deckY - 12);
      ctx.lineTo(P0.x, deckY - 12);
      for (let rx = 8; rx <= P0.x; rx += 22) {
        ctx.moveTo(rx, deckY);
        ctx.lineTo(rx, deckY - 12);
      }
      ctx.stroke();
    }

    // 2. Solid steel/timber ramp body beneath flat deck + curved kicker
    if (groundY - launchY > 3) {
      const rampGrad = ctx.createLinearGradient(0, launchY, launchX, groundY);
      rampGrad.addColorStop(0, "#475569");
      rampGrad.addColorStop(1, "#1e293b");
      ctx.fillStyle = rampGrad;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(0, deckY);
      ctx.lineTo(P0.x, P0.y);
      ctx.quadraticCurveTo(P1.x, P1.y, P2.x, P2.y);
      ctx.lineTo(launchX, groundY);
      ctx.closePath();
      ctx.fill();

      // Diagonal truss struts & vertical support columns for authentic BMX trestle look
      ctx.strokeStyle = "rgba(148, 163, 184, 0.36)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      const postXs = [24, Math.max(44, P0.x), lerp(P0.x, launchX, 0.55)];
      postXs.forEach((px) => {
        if (px < launchX - 8) {
          // Estimate surface y at px
          let sy = deckY;
          if (px > P0.x && P2.x > P0.x) {
            const ft = (px - P0.x) / (P2.x - P0.x);
            sy = (1 - ft) * (1 - ft) * P0.y + 2 * (1 - ft) * ft * P1.y + ft * ft * P2.y;
          }
          if (groundY - sy > 8) {
            ctx.moveTo(px, sy + 2);
            ctx.lineTo(px, groundY);
          }
        }
      });
      // Cross braces inside main kicker bay
      const braceX = Math.max(24, P0.x);
      if (groundY - deckY > 14 && launchX - braceX > 24) {
        ctx.moveTo(braceX, deckY + 4);
        ctx.lineTo(launchX, groundY);
        ctx.moveTo(braceX, groundY);
        ctx.lineTo(launchX, lerp(launchY, groundY, 0.42));
      }
      ctx.stroke();

      // Vertical takeoff face edge
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(launchX, launchY + 2);
      ctx.lineTo(launchX, groundY);
      ctx.stroke();
    } else if (isGroundWheelie) {
      // Low-profile ground takeoff kicker pad right before launchX
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(launchX - 30, groundY + 1);
      ctx.quadraticCurveTo(launchX - 10, groundY, launchX, launchY - 2);
      ctx.lineTo(launchX, groundY + 2);
      ctx.closePath();
      ctx.fill();
    }

    // 3. Smooth continuous orange/amber riding deck surface matching the exact path
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, deckY);
    ctx.lineTo(P0.x, P0.y);
    ctx.quadraticCurveTo(P1.x, P1.y, P2.x, P2.y);
    ctx.stroke();

    // Subtle dark asphalt/grip top highlight
    ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, deckY + 2.2);
    ctx.lineTo(P0.x, P0.y + 2.2);
    ctx.quadraticCurveTo(P1.x, P1.y + 2.2, P2.x, P2.y + 2.2);
    ctx.stroke();
    ctx.restore();

    // Exact C1 speed-matched runup duration for constant-acceleration s(u) = totalLen * u^2 (ds/dt at u=1 === vLaunchPx)
    const speedMatchedDur = Math.max(0.35, Math.min(1.25, (2 * totalLen) / vLaunchPx));
    cyclistRunupDuration = speedMatchedDur;

    return {
      totalLen,
      launchScreenAngle,
      vLaunchPx,
      runupDur: speedMatchedDur,
      sampleAtDist,
    };
  }

  // Draw shimmering water gap + landing deck with checkered flag for P1-KIN-06
  function drawWaterGapAndDeck(groundY, launchX, gapEndX, plotRight) {
    const waterStart = launchX + 4;
    const waterW = Math.max(36, gapEndX - waterStart);

    ctx.save();
    // Water pool recessed into ground level
    const wGrad = ctx.createLinearGradient(0, groundY - 2, 0, groundY + 26);
    wGrad.addColorStop(0, "#38bdf8");
    wGrad.addColorStop(0.45, "#0284c7");
    wGrad.addColorStop(1, "#0369a1");
    ctx.fillStyle = wGrad;
    ctx.fillRect(waterStart, groundY - 2, waterW, 24);

    // Animated white water wave crests
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 1.6;
    const waveShift = (state.ambientClock * 22) % 28;
    for (let wx = waterStart + 6 + waveShift; wx < waterStart + waterW - 14; wx += 28) {
      ctx.beginPath();
      ctx.moveTo(wx, groundY + 5);
      ctx.quadraticCurveTo(wx + 7, groundY + 1.5, wx + 14, groundY + 5);
      ctx.stroke();
    }

    // Concrete retaining walls on both sides of water gap
    ctx.fillStyle = "#475569";
    ctx.fillRect(waterStart - 4, groundY - 3, 6, 25);
    ctx.fillRect(gapEndX - 2, groundY - 3, 7, 25);

    // Landing deck & runway on right of water gap
    const deckW = Math.max(50, plotRight - gapEndX + 46);
    ctx.fillStyle = "#334155";
    ctx.fillRect(gapEndX + 2, groundY - 4, deckW, 9);
    ctx.fillStyle = "#f8fafc";
    for (let dx = gapEndX + 12; dx < gapEndX + deckW - 16; dx += 24) {
      ctx.fillRect(dx, groundY - 1, 12, 2.5);
    }

    // Checkered finish flag at landing deck edge
    const flagX = gapEndX + 10;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(flagX, groundY - 4);
    ctx.lineTo(flagX, groundY - 54);
    ctx.stroke();
    const cell = 6;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#0f172a" : "#ffffff";
        ctx.fillRect(flagX + 1 + c * cell, groundY - 54 + r * cell, cell, cell);
      }
    }
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(flagX + 1, groundY - 54, 4 * cell, 3 * cell);

    // Water label
    ctx.fillStyle = "rgba(224, 242, 254, 0.92)";
    ctx.font = "700 10px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    if (waterW > 65) {
      ctx.fillText("WATER GAP", waterStart + waterW / 2, groundY + 15);
    }
    ctx.restore();
  }

  // Draw detailed stunt cyclist on a BMX/mountain bike (wheels + spokes + frame + crouched rider with helmet)
  function drawStuntCyclist(cx, cy, pitchRad, wheelSpin, pedalPhase) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pitchRad);

    const wr = 10.5; // wheel radius
    const rearX = -15, rearY = 4;
    const frontX = 15, frontY = 4;
    const crankX = -2, crankY = 3;
    const seatX = -8, seatY = -11;
    const stemX = 10, stemY = -12;

    // Helper for spinning spoked wheel
    const drawWheel = (wx, wy) => {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, wr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 6; i++) {
        const a = wheelSpin + (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (wr - 1.5), Math.sin(a) * (wr - 1.5));
        ctx.stroke();
      }
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawWheel(rearX, rearY);
    drawWheel(frontX, frontY);

    // Bike diamond frame (bright stunt orange/red)
    ctx.strokeStyle = "#ea580c";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(rearX, rearY);
    ctx.lineTo(crankX, crankY);
    ctx.lineTo(stemX, stemY);
    ctx.lineTo(seatX, seatY);
    ctx.closePath();
    ctx.moveTo(seatX, seatY);
    ctx.lineTo(crankX, crankY);
    ctx.moveTo(stemX, stemY);
    ctx.lineTo(frontX, frontY);
    ctx.stroke();

    // Seat & handlebars
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(seatX - 4, seatY - 1);
    ctx.lineTo(seatX + 3, seatY - 1);
    ctx.moveTo(stemX, stemY);
    ctx.lineTo(stemX + 3, stemY - 5);
    ctx.lineTo(stemX - 2, stemY - 5);
    ctx.stroke();

    // Rider pedaling legs
    const px = crankX + Math.cos(pedalPhase) * 4.5;
    const py = crankY + Math.sin(pedalPhase) * 4.5;
    const hipX = seatX + 1, hipY = seatY - 4;
    const kneeX = (hipX + px) / 2 + 4.5;
    const kneeY = (hipY + py) / 2 - 2.5;
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Rider torso leaning forward in athletic stunt tuck
    const shX = hipX + 12;
    const shY = hipY - 12;
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(shX, shY);
    ctx.stroke();

    // Rider arms gripping handlebars
    ctx.strokeStyle = "#f1c29b";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.lineTo(stemX + 2, stemY - 4);
    ctx.stroke();

    // Rider head + aerodynamic stunt helmet + visor
    const headX = shX + 5;
    const headY = shY - 6;
    ctx.fillStyle = "#f1c29b";
    ctx.beginPath();
    ctx.arc(headX, headY, 5.2, 0, Math.PI * 2);
    ctx.fill();

    // Red/white stunt helmet
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(headX - 0.5, headY - 1.2, 6.2, Math.PI * 0.92, Math.PI * 2.1);
    ctx.closePath();
    ctx.fill();
    // Visor
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(headX + 2.5, headY - 2.2, 4.5, 2.4);

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    const isCyclistMode = activeProblemCode === "P1-KIN-06";
    const padLeft = isCyclistMode ? 148 : 108; // Extra runway on the left for smooth curved BMX kicker or soccer sprint
    const padRight = 46;
    const padTop = 44;
    const padBottom = 56;
    const plotW = LOGICAL_W - padLeft - padRight;
    const plotH = LOGICAL_H - padTop - padBottom;

    // Fit full trajectory with nice headroom
    const maxWorldX = Math.max(12, metrics.range * 1.16);
    const maxWorldY = Math.max(8, metrics.maxHeight * 1.48);

    const toX = (wx) => padLeft + (wx / maxWorldX) * plotW;
    const toY = (wy) => padTop + plotH - (wy / maxWorldY) * plotH;
    const groundY = toY(0);

    // 1. Real-life sky, clouds, hills, stadium pitch
    drawEnvironment(groundY, padLeft, plotW, padTop, plotH);

    // 2. Subtle physics coordinate grid overlay
    const xStep = pickNiceStep(maxWorldX, 7);
    const yStep = pickNiceStep(maxWorldY, 5);

    ctx.save();
    ctx.strokeStyle = "rgba(30, 64, 175, 0.08)";
    ctx.lineWidth = 1;
    ctx.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";

    for (let x = 0; x <= maxWorldX; x += xStep) {
      const cx = toX(x);
      ctx.beginPath();
      ctx.moveTo(cx, padTop);
      ctx.lineTo(cx, groundY);
      ctx.stroke();

      // Tiny white yard tick on turf edge
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.beginPath();
      ctx.moveTo(cx, groundY);
      ctx.lineTo(cx, groundY + 6);
      ctx.stroke();
      ctx.strokeStyle = "rgba(30, 64, 175, 0.08)";

      ctx.fillStyle = "rgba(248, 250, 252, 0.9)";
      ctx.textAlign = "center";
      ctx.fillText(`${Math.round(x)}`, cx, groundY + 30);
    }

    for (let y = 0; y <= maxWorldY; y += yStep) {
      const cy = toY(y);
      if (y > 0) {
        ctx.beginPath();
        ctx.moveTo(padLeft, cy);
        ctx.lineTo(padLeft + plotW, cy);
        ctx.stroke();
      }
      ctx.fillStyle = "#334155";
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(y)}`, padLeft - 10, cy + 4);
    }

    // Axis titles
    ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
    ctx.font = "600 12px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Horizontal distance x (m)", padLeft + plotW / 2, LOGICAL_H - 10);

    ctx.save();
    ctx.translate(22, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = "#334155";
    ctx.fillText("Height y (m)", 0, 0);
    ctx.restore();
    ctx.restore();

    // 3. Stunt ramp (for P1-KIN-06) OR elevated grassy hillside when y0 > 0
    const launchX = toX(0);
    const launchY = toY(state.y0);
    const vxScreen = (metrics.v0x / maxWorldX) * plotW;
    const vyScreen = -(metrics.v0y / maxWorldY) * plotH;
    let rampGeom = null;
    if (isCyclistMode) {
      rampGeom = drawStuntRamp(groundY, launchX, launchY, vxScreen, vyScreen);
    } else if (state.y0 > 0) {
      drawHillsidePlatform(groundY, launchX, launchY);
    }

    // 4. Angle arc indicator at launch spot (θ)
    if (state.angle > 0) {
      ctx.save();
      const arcR = 32;
      const rad = (state.angle * Math.PI) / 180;
      ctx.strokeStyle = "rgba(15, 23, 42, 0.4)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(launchX, launchY);
      ctx.lineTo(launchX + arcR + 14, launchY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(launchX, launchY, arcR, -rad, 0);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "700 10.5px 'JetBrains Mono', ui-monospace, monospace";
      ctx.fillText(`${state.angle}°`, launchX + arcR + 6, launchY - 6);
      ctx.restore();
    }

    // 5. Predicted full trajectory (dashed blue curve)
    ctx.save();
    ctx.strokeStyle = "rgba(37, 99, 235, 0.62)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 6]);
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

    // 6. Traveled trajectory (solid blue curve)
    const inst = getInstantState(state.t);
    ctx.save();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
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

    // 7. Apex marker (Hmax)
    if (state.angle > 0) {
      const ax = toX(metrics.peakX);
      const ay = toY(metrics.maxHeight);
      ctx.save();
      ctx.strokeStyle = "rgba(5, 150, 105, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax, groundY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "#059669";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawPillLabel(`Hmax = ${metrics.maxHeight.toFixed(1)} m`, ax, Math.max(24, ay - 18), "#047857");
    }

    const landX = toX(metrics.range);

    if (isCyclistMode) {
      // 8A. Stunt Water Gap + Landing Deck (gap width ~ 25 m so 12 m/s splashes & 18+ m/s clears!)
      const gapWidthMeters = Math.min(25, Math.max(12, computeMetrics(DEFAULT_PARAMS).range * 0.72));
      const gapEndX = toX(gapWidthMeters);
      const clearedGap = metrics.range >= gapWidthMeters;
      drawWaterGapAndDeck(groundY, launchX, gapEndX, padLeft + plotW);

      // Exact landing spot marker dot (for R readout)
      ctx.save();
      ctx.fillStyle = "#1d4ed8";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(landX, groundY + 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawPillLabel(`R = ${metrics.range.toFixed(1)} m`, landX, groundY + 46, "#1d4ed8", "rgba(255, 255, 255, 0.94)");

      // 9A. Compute C1-continuous stunt cyclist pose (accelerates along curved kicker, launches seamlessly onto parabola!)
      const BIKE_H = 14.5; // Exact tire-bottom distance from bike local origin (rearY=4 + wheelRadius=10.5)
      let cycX, cycY, cycPitch, wheelSpin, pedalPhase;
      if (state.phase === "ready") {
        const pt = rampGeom.sampleAtDist(0);
        cycPitch = pt.angle;
        cycX = pt.x + Math.sin(cycPitch) * BIKE_H;
        cycY = pt.y - Math.cos(cycPitch) * BIKE_H;
        wheelSpin = 0;
        pedalPhase = 0;
      } else if (state.phase === "runup") {
        const u = Math.max(0, Math.min(1, state.runupProgress));
        // Constant-acceleration kinematics s(u) = L * u^2 -> starts from rest (v=0) and hits EXACT launch speed at lip (u=1)
        const dist = rampGeom.totalLen * u * u;
        const pt = rampGeom.sampleAtDist(dist);
        cycPitch = pt.angle;
        cycX = pt.x + Math.sin(cycPitch) * BIKE_H;
        cycY = pt.y - Math.cos(cycPitch) * BIKE_H;
        wheelSpin = dist / 10.5; // True no-slip rolling: theta = s / r
        pedalPhase = dist / 13.5;
        if (u > 0.15) {
          drawDustPuff(pt.x - Math.cos(cycPitch) * 18, pt.y - Math.sin(cycPitch) * 18, (u * 2.4) % 1, 0.72);
        }
      } else {
        // Flight & landed: exact screen-space tangent angle matches rampGeom.launchScreenAngle at t = 0!
        const curVxScreen = (inst.vx / maxWorldX) * plotW;
        const curVyScreen = -(inst.vy / maxWorldY) * plotH;
        const velScreenAngle = Math.atan2(curVyScreen, Math.max(1, curVxScreen));

        if (state.phase === "landed") {
          cycPitch = clearedGap ? 0 : Math.min(0.45, Math.max(-0.2, velScreenAngle * 0.55));
        } else if (clearedGap) {
          // Smooth BMX rider flare: level both wheels gently in the final ~0.22s before touching down on the deck
          const flareWindow = Math.min(0.24, metrics.totalTime * 0.28);
          const remaining = Math.max(0, metrics.totalTime - inst.t);
          const flareRaw = flareWindow > 0 ? Math.max(0, Math.min(1, 1 - remaining / flareWindow)) : 0;
          const flareEase = flareRaw * flareRaw * (3 - 2 * flareRaw);
          cycPitch = lerp(velScreenAngle, 0, flareEase);
        } else {
          cycPitch = velScreenAngle;
        }

        const baseX = toX(inst.x);
        const baseY = toY(inst.y);
        cycX = baseX + Math.sin(cycPitch) * BIKE_H;
        cycY = baseY - Math.cos(cycPitch) * BIKE_H;
        // Continuous wheel spin & calm tucked midair leg posture (no frantic air-pedaling!)
        wheelSpin = rampGeom.totalLen / 10.5 + inst.t * (rampGeom.vLaunchPx / 10.5) * 0.92;
        pedalPhase = rampGeom.totalLen / 13.5 + Math.sin(inst.t * 2.6) * 0.14;
      }

      // Ground shadow beneath cyclist
      const heightRatio = Math.min(1, inst.y / Math.max(5, metrics.maxHeight * 1.15));
      if (state.phase !== "runup" && state.phase !== "ready") {
        ctx.save();
        ctx.fillStyle = `rgba(15, 23, 42, ${0.3 * (1 - heightRatio * 0.72)})`;
        ctx.beginPath();
        ctx.ellipse(cycX, groundY + 1.5, 22 * (1 - heightRatio * 0.4), 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (inst.y > 0.3) {
          ctx.save();
          ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(cycX, cycY + 15);
          ctx.lineTo(cycX, groundY);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Velocity vectors: anchored at launch lip in ready state, and at cyclist's center of mass in flight/landed
      if (state.showVectors && state.phase !== "runup") {
        const vecScale = 2.55;
        const vecOriginX = state.phase === "ready" ? launchX : cycX;
        const vecOriginY = state.phase === "ready" ? launchY : cycY;
        const vxEnd = vecOriginX + inst.vx * vecScale;
        const vyEnd = vecOriginY - inst.vy * vecScale;
        drawArrow(vecOriginX, vecOriginY, vxEnd, vecOriginY, "#2563eb", 2.4, "vₓ");
        drawArrow(vecOriginX, vecOriginY, vecOriginX, vyEnd, "#ea580c", 2.4, "vᵧ");
        drawArrow(vecOriginX, vecOriginY, vxEnd, vyEnd, "#0f172a", 2.7, "v");
      }

      // Draw stunt cyclist!
      drawStuntCyclist(cycX, cycY, cycPitch, wheelSpin, pedalPhase);

      // Landing splash or celebratory GAP CLEARED badge
      if (state.phase === "landed") {
        if (clearedGap) {
          drawDustPuff(landX - 10, groundY, Math.min(0.85, (state.ambientClock % 1.2) / 1.2) * 0.45 + 0.2, 0.75);
          drawPillLabel("GAP CLEARED!", landX, groundY - 56, "#047857", "rgba(236, 253, 245, 0.96)");
        } else {
          // Blue water splash arcs
          ctx.save();
          ctx.fillStyle = "rgba(186, 230, 253, 0.9)";
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.arc(landX + k * 9, groundY - 6 - (2 - Math.abs(k)) * 6, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawPillLabel("SPLASH! Need more speed", landX, groundY - 46, "#dc2626", "rgba(254, 242, 242, 0.96)");
        }
      }
    } else {
      // 8B. Soccer goal (back net behind keeper & ball) + range label
      const goalHeight = 102;
      const goalDepth = 64;
      const goalFrontX = Math.max(launchX + 48, landX - goalDepth + 12);
      const netRipple = state.phase === "landed" ? 6 : 0;

      drawGoalBack(goalFrontX, groundY, goalDepth, goalHeight, netRipple);

      // Goalkeeper stands slightly off the goal line (like a real game) and jumps to block
      const keeperBaseX = Math.max(launchX + 34, goalFrontX - 24);
      const keeper = computeKeeperPose(keeperBaseX, groundY);
      drawGoalkeeper(keeper);

      // Exact landing spot marker dot on goal line (for R readout)
      ctx.save();
      ctx.fillStyle = "#1d4ed8";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(landX, groundY + 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawPillLabel(`R = ${metrics.range.toFixed(1)} m`, landX, groundY + 46, "#1d4ed8", "rgba(255, 255, 255, 0.94)");

      // 9B. Running / kicking soccer player
      const playerData = computePlayerPose(launchX, launchY);
      if (state.phase === "runup") {
        drawDustPuff(playerData.x - 10, playerData.groundY, (playerData.dust * 2.2) % 1, 0.9);
      }
      drawSoccerPlayer(playerData.x, playerData.groundY, playerData.pose);

      // 10B. Ball ground shadow (shrinks & fades as the ball rises)
      const ballRadius = 10.5;
      const ballX = toX(inst.x);
      const groundLift = Math.max(0, 1 - inst.y / 1.8) * (ballRadius * 0.72);
      const ballY = toY(inst.y) - groundLift;
      const heightRatio = Math.min(1, inst.y / Math.max(5, metrics.maxHeight * 1.15));
      const shadowAlpha = 0.32 * (1 - heightRatio * 0.72);
      const shadowRx = ballRadius * (1.15 - heightRatio * 0.45);
      ctx.save();
      ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(ballX, groundY + 1.5, shadowRx, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle vertical height guide line beneath the flying ball
      if (inst.y > 0.3) {
        ctx.save();
        ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(ballX, ballY + ballRadius);
        ctx.lineTo(ballX, groundY);
        ctx.stroke();
        ctx.restore();
      }

      // Brief kick impact burst right after t = 0
      if (state.phase !== "runup" && state.t > 0 && state.t < 0.3) {
        drawKickBurst(launchX, launchY - ballRadius * 0.72, state.t);
      }

      // Brief landing puff
      if (state.phase === "landed") {
        drawDustPuff(landX, groundY, Math.min(0.85, (state.ambientClock % 1.2) / 1.2) * 0.45 + 0.2, 0.75);
      }

      // 11B. Velocity vector arrows (kept crisp above pitch/sky)
      if (state.showVectors) {
        const vecScale = 2.55;
        const vxEnd = ballX + inst.vx * vecScale;
        const vyEnd = ballY - inst.vy * vecScale;
        drawArrow(ballX, ballY, vxEnd, ballY, "#2563eb", 2.4, "vₓ");
        drawArrow(ballX, ballY, ballX, vyEnd, "#ea580c", 2.4, "vᵧ");
        drawArrow(ballX, ballY, vxEnd, vyEnd, "#0f172a", 2.7, "v");
      }

      // 12B. Spinning realistic soccer ball
      const ballSpin = inst.t * (metrics.v0x * 0.55);
      drawSoccerBall(ballX, ballY, ballRadius, ballSpin);

      // Goal front goalpost (drawn after ball so crossbar depth reads cleanly)
      drawGoalFront(goalFrontX, groundY, goalHeight);

      // Celebratory GOAL! badge once the ball lands inside the net
      if (state.phase === "landed") {
        drawPillLabel("GOAL!", goalFrontX + goalDepth * 0.36, groundY - goalHeight - 16, "#047857", "rgba(236, 253, 245, 0.96)");
      }
    }

    // 13. Top-right live status pill
    const statusText =
      state.phase === "runup"
        ? `${isCyclistMode ? "Ramp Approach" : "Run-up"}  |  g = ${state.g.toFixed(1)} m/s²`
        : `t = ${inst.t.toFixed(2)}s  |  g = ${state.g.toFixed(1)} m/s²`;
    drawPillLabel(statusText, LOGICAL_W - 18, 22, "#0f172a", "rgba(255, 255, 255, 0.92)", "right");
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
    const dtReal = Math.min(0.05, (ts - state.lastFrameTs) / 1000);
    const dt = dtReal * state.speed;
    state.lastFrameTs = ts;
    state.ambientClock += dt;

    if (state.phase === "runup") {
      const activeRunupDur = activeProblemCode === "P1-KIN-06" ? cyclistRunupDuration : RUNUP_DURATION;
      state.runupProgress += dt / activeRunupDur;
      if (state.runupProgress >= 1) {
        const overflowT = (state.runupProgress - 1) * activeRunupDur;
        state.runupProgress = 1;
        state.phase = "flight";
        state.t = activeProblemCode === "P1-KIN-06" ? Math.max(0, overflowT) : Math.max(0.001, overflowT);
      }
      render();
      requestAnimationFrame(tick);
      return;
    }

    state.t += dt;
    if (state.t >= metrics.totalTime) {
      state.t = metrics.totalTime;
      state.phase = "landed";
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

    // Start from the sprint run-up when playing from the beginning or replaying
    if (state.phase === "ready" || state.phase === "landed" || state.t >= metrics.totalTime || state.t === 0) {
      state.t = 0;
      state.runupProgress = 0;
      state.phase = "runup";
    } else {
      state.phase = "flight";
    }

    state.playing = true;
    state.lastFrameTs = null;
    if (!hasTrackedPlay) {
      hasTrackedPlay = true;
      trackEvent(`sim-play-${activeProblemCode.toLowerCase()}`, `Played ${activeProblemCode} Simulation`);
    }
    render();
    requestAnimationFrame(tick);
  }

  function resetTime() {
    state.playing = false;
    state.t = 0;
    state.runupProgress = 0;
    state.phase = "ready";
    state.lastFrameTs = null;
    render();
  }

  function recomputeAndReset() {
    metrics = computeMetrics(state);
    state.t = 0;
    state.runupProgress = 0;
    state.phase = "ready";
    state.playing = false;
    state.lastFrameTs = null;
    render();
  }

  function applyParamChange() {
    state.v0 = Number(v0Slider.value);
    state.angle = Number(angleSlider.value);
    state.y0 = Number(y0Slider.value);
    state.g = Number(gravitySelect.value);
    v0Input.value = state.v0;
    angleInput.value = state.angle;
    y0Input.value = state.y0;
    recomputeAndReset();
  }

  function bindNumberInput(inputEl, sliderEl, key, minVal, maxVal) {
    const syncSlider = (val) => {
      const sMin = Number(sliderEl.min);
      const sMax = Number(sliderEl.max);
      sliderEl.value = Math.min(sMax, Math.max(sMin, val));
    };

    inputEl.addEventListener("input", () => {
      const raw = inputEl.value.trim();
      if (raw === "") return;
      const num = Number(raw);
      if (!Number.isFinite(num)) return;
      const clamped = Math.min(maxVal, Math.max(minVal, num));
      state[key] = clamped;
      syncSlider(clamped);
      recomputeAndReset();
    });

    const finalize = () => {
      const num = Number(inputEl.value);
      const clamped = Number.isFinite(num)
        ? Math.min(maxVal, Math.max(minVal, num))
        : DEFAULT_PARAMS[key];
      state[key] = clamped;
      inputEl.value = clamped;
      syncSlider(clamped);
      recomputeAndReset();
    };

    inputEl.addEventListener("change", finalize);
    inputEl.addEventListener("blur", finalize);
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
    state.phase = state.t === 0 ? "ready" : state.t >= metrics.totalTime ? "landed" : "flight";
    render();
  });

  [v0Slider, angleSlider, y0Slider].forEach((el) => {
    el.addEventListener("input", applyParamChange);
  });

  gravitySelect.addEventListener("input", () => {
    state.g = Number(gravitySelect.value);
    recomputeAndReset();
  });

  bindNumberInput(v0Input, v0Slider, "v0", 0.5, 200);
  bindNumberInput(angleInput, angleSlider, "angle", 0, 89);
  bindNumberInput(y0Input, y0Slider, "y0", 0, 200);

  // Problem UI switcher elements
  const problemCodeBadge = document.getElementById("problemCodeBadge");
  const problemTitle = document.getElementById("problemTitle");
  const problemPromptBody = document.getElementById("problemPromptBody");
  const altActions = document.getElementById("altActions");
  const quizPrompt = document.getElementById("quizPrompt");
  const quizOptions = document.getElementById("quizOptions");
  const quizFeedback = document.getElementById("quizFeedback");
  const solutionDetails = document.getElementById("solutionDetails");
  const solutionSummary = document.getElementById("solutionSummary");
  const solutionBody = document.getElementById("solutionBody");
  const problemTabs = document.querySelectorAll(".prob-tab");

  function setParamsObject(params) {
    state.v0 = params.v0;
    state.angle = params.angle;
    state.y0 = params.y0;
    state.g = params.g;
    v0Slider.value = Math.min(Number(v0Slider.max), Math.max(Number(v0Slider.min), params.v0));
    angleSlider.value = Math.min(Number(angleSlider.max), Math.max(Number(angleSlider.min), params.angle));
    y0Slider.value = Math.min(Number(y0Slider.max), Math.max(Number(y0Slider.min), params.y0));
    gravitySelect.value = String(params.g);
    v0Input.value = params.v0;
    angleInput.value = params.angle;
    y0Input.value = params.y0;
    recomputeAndReset();
  }

  function loadProblem(code, updateHash = false) {
    const prob = PROBLEMS[code];
    if (!prob) return;

    activeProblemCode = code;
    DEFAULT_PARAMS = { ...prob.params };
    hasTrackedPlay = false;

    // Update active tab styling
    // Expose global loader for topic router & library cards
  window.loadProjectileProblem = (code, updateHash = false) => loadProblem(code, updateHash);

  problemTabs.forEach((tab) => {
      const isActive = tab.dataset.problem === code;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    // Update header, prompt & reset button text
    problemCodeBadge.textContent = prob.code;
    problemTitle.textContent = prob.title;
    problemPromptBody.innerHTML = prob.promptHTML;
    presetBtn.textContent = `Reset to ${prob.code}`;

    // Render quick comparison / preset buttons when provided
    altActions.innerHTML = "";
    if (prob.altPresets && prob.altPresets.length) {
      altActions.hidden = false;
      prob.altPresets.forEach((preset) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `alt-pill${preset.active ? " active" : ""}`;
        btn.textContent = preset.label;
        btn.addEventListener("click", () => {
          altActions.querySelectorAll(".alt-pill").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          setParamsObject(preset.params);
        });
        altActions.appendChild(btn);
      });
    } else {
      altActions.hidden = true;
    }

    // Render Quick Check quiz (shuffled so correct answer isn't stuck in one slot!)
    quizPrompt.innerHTML = prob.quiz.promptHTML;
    quizFeedback.textContent = "";
    quizOptions.innerHTML = "";
    const shuffledOpts = window.stemShuffle ? window.stemShuffle(prob.quiz.options) : prob.quiz.options;
    shuffledOpts.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        quizOptions.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        quizFeedback.textContent = opt.correct ? prob.quiz.correctMsg : prob.quiz.wrongMsg;
        trackEvent(`quiz-answer-${code.toLowerCase()}`, `Answered ${code} Quick Check`);
      });
      quizOptions.appendChild(btn);
    });

    // Update solution (collapsed when switching so students can try first)
    solutionDetails.open = false;
    solutionSummary.textContent = `Show Step-by-Step Solution (${prob.code})`;
    solutionBody.innerHTML = prob.solutionHTML;

    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#${code.toLowerCase()}`);
    }

    setParamsObject(prob.params);
  }

  // Random problem generator (fresh study numbers tailored to each AP archetype)
  function pickRandom(arr, avoid) {
    const filtered = avoid === undefined ? arr : arr.filter((v) => v !== avoid);
    const pool = filtered.length ? filtered : arr;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function buildUniqueOptions(correctLabel, candidates, suffix) {
    const set = new Set([correctLabel]);
    for (const val of candidates) {
      if (set.size >= 4) break;
      const lbl = `${val}${suffix}`;
      if (lbl !== correctLabel) set.add(lbl);
    }
    const opts = Array.from(set).map((label) => ({ label, correct: label === correctLabel }));
    // Sort numerically so choices look clean like an AP multiple-choice question
    opts.sort((a, b) => parseFloat(a.label) - parseFloat(b.label));
    return opts;
  }

  function generateRandomProblem(code) {
    const g = 10;
    const prev = PROBLEMS[code].params;
    const pickD = (easyArr, medArr, hardArr, avoid) =>
      window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pickRandom(medArr, avoid);

    if (code === "P1-KIN-01") {
      const v0 = pickD([10, 15, 20, 25], [14, 16, 18, 20, 22, 24, 25, 28], [13.5, 17.8, 21.4, 26.5, 31.2, 34.5], prev.v0);
      const angle = pickD([30, 45, 60], [25, 30, 37, 45, 53, 60], [22.5, 28.4, 38.2, 51.6, 63.5, 68.2], prev.angle);
      const m = computeMetrics({ v0, angle, y0: 0, g });
      const correctVx = m.v0x.toFixed(1);
      return {
        ...PROBLEMS[code],
        params: { v0, angle, y0: 0, g },
        promptHTML: `
          <p>
            During a match, a soccer player sprints up and kicks a ball from level ground at a speed of
            <strong>${v0} m/s</strong> and an angle of <strong>${angle}&deg;</strong> above the horizontal.
            Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
          </p>
          <p class="prompt-question">
            <strong>Find:</strong> (a) the maximum height the ball reaches, (b) the total time in the air,
            and (c) the horizontal distance where the ball lands.
          </p>
        `,
        altPresets: [],
        quiz: {
          promptHTML: `At the very <strong>highest point</strong> of the ball&rsquo;s flight (${v0} m/s, ${angle}&deg;), what is its speed?`,
          options: buildUniqueOptions(
            `${correctVx} m/s`,
            ["0.0", m.v0y.toFixed(1), v0.toFixed(1), (m.v0x * 0.5).toFixed(1)],
            " m/s"
          ),
          correctMsg: `Correct! vᵧ hits 0 at the peak, so speed equals the constant horizontal component vₓ = ${v0} cos(${angle}°) ≈ ${correctVx} m/s.`,
          wrongMsg: `Not quite! At the peak vᵧ = 0, but horizontal speed vₓ = ${v0} cos(${angle}°) ≈ ${correctVx} m/s stays constant.`,
        },
        solutionHTML: `
          <p><strong>1. Split initial velocity into components:</strong></p>
          <p class="mono-block">
            v₀ₓ = ${v0} cos(${angle}°) ≈ ${m.v0x.toFixed(1)} m/s<br />
            v₀ᵧ = ${v0} sin(${angle}°) ≈ ${m.v0y.toFixed(1)} m/s
          </p>
          <p><strong>2. Maximum height (where vᵧ = 0):</strong></p>
          <p class="mono-block">
            t<sub>peak</sub> = v₀ᵧ / g = ${m.v0y.toFixed(1)} / 10 ≈ ${m.peakTime.toFixed(2)} s<br />
            H<sub>max</sub> = v₀ᵧ² / (2g) ≈ <strong>${m.maxHeight.toFixed(1)} m</strong>
          </p>
          <p><strong>3. Total flight time (level ground):</strong></p>
          <p class="mono-block">
            T = 2 · t<sub>peak</sub> ≈ <strong>${m.totalTime.toFixed(2)} s</strong>
          </p>
          <p><strong>4. Horizontal range:</strong></p>
          <p class="mono-block">
            R = v₀ₓ · T = ${m.v0x.toFixed(1)} × ${m.totalTime.toFixed(2)} ≈ <strong>${m.range.toFixed(1)} m</strong>
          </p>
        `,
      };
    }

    if (code === "P1-KIN-02") {
      const v0 = pickD([10, 15, 20, 25], [14, 16, 18, 20, 22, 24, 25, 28], [13.6, 17.4, 21.8, 26.2, 29.5, 33.4], prev.v0);
      const angle = pickD([30, 45, 60], [30, 35, 40, 45, 50, 55, 60], [23.5, 32.8, 41.2, 52.6, 61.4, 67.5], prev.angle);
      const m = computeMetrics({ v0, angle, y0: 0, g });
      const targetR = m.range.toFixed(1);
      const sin2t = Math.sin(((2 * angle) * Math.PI) / 180);
      const weak = Math.max(5, v0 - 5);
      const strong = v0 + 5;
      return {
        ...PROBLEMS[code],
        params: { v0, angle, y0: 0, g },
        promptHTML: `
          <p>
            A striker wants to drop a free kick into the back of a goal <strong>${targetR} m</strong> away on level ground.
            She strikes the ball at an angle of <strong>${angle}&deg;</strong> above the horizontal.
            Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
          </p>
          <p class="prompt-question">
            <strong>Find:</strong> (a) the required initial speed <strong>v₀</strong>, and (b) the total time in the air.
          </p>
        `,
        altPresets: [
          { label: `Too Weak (${weak} m/s)`, params: { v0: weak, angle, y0: 0, g } },
          { label: `Exact Answer (${v0} m/s)`, params: { v0, angle, y0: 0, g }, active: true },
          { label: `Too Strong (${strong} m/s)`, params: { v0: strong, angle, y0: 0, g } },
        ],
        quiz: {
          promptHTML: `To reach <strong>R = ${targetR} m</strong> at <strong>${angle}&deg;</strong> (g = 10 m/s&sup2;), what launch speed <strong>v₀</strong> is needed?`,
          options: buildUniqueOptions(
            `${v0} m/s`,
            [Math.max(5, v0 - 6), Math.max(6, v0 - 3), v0 + 4, v0 + 8],
            " m/s"
          ),
          correctMsg: `Spot on! v₀ = √(gR / sin 2θ) = √(${(g * m.range).toFixed(1)} / ${sin2t.toFixed(3)}) ≈ ${v0} m/s.`,
          wrongMsg: `Hint: Solve R = v₀² sin(2θ) / g for v₀ → v₀ = √(10 × ${targetR} / sin ${2 * angle}°).`,
        },
        solutionHTML: `
          <p><strong>1. Use the level-ground range formula:</strong></p>
          <p class="mono-block">
            R = (v₀² · sin 2θ) / g → v₀ = √(gR / sin 2θ)
          </p>
          <p><strong>2. Substitute R = ${targetR} m, θ = ${angle}° (sin ${2 * angle}° ≈ ${sin2t.toFixed(3)}):</strong></p>
          <p class="mono-block">
            v₀² = (10 × ${targetR}) / ${sin2t.toFixed(3)} ≈ ${(v0 * v0).toFixed(0)}<br />
            <strong>v₀ ≈ ${v0} m/s</strong>
          </p>
          <p><strong>3. Find total flight time:</strong></p>
          <p class="mono-block">
            v₀ᵧ = ${v0} sin(${angle}°) ≈ ${m.v0y.toFixed(1)} m/s<br />
            T = 2v₀ᵧ / g ≈ <strong>${m.totalTime.toFixed(2)} s</strong>
          </p>
          <p><strong>4. Bonus check (max height):</strong></p>
          <p class="mono-block">
            H<sub>max</sub> = v₀ᵧ² / (2g) ≈ <strong>${m.maxHeight.toFixed(1)} m</strong>
          </p>
        `,
      };
    }

    if (code === "P1-KIN-03") {
      const v0 = pickD([15, 20, 25, 30], [18, 20, 22, 24, 25, 28, 30], [17.5, 21.6, 26.4, 29.2, 33.5], prev.v0);
      const lowAngle = pickD([30, 35, 40], [20, 25, 30, 32, 35, 37, 40], [18.5, 23.4, 28.6, 33.8, 38.2], prev.angle);
      const highAngle = Number((90 - lowAngle).toFixed(1));
      const mLow = computeMetrics({ v0, angle: lowAngle, y0: 0, g });
      const mHigh = computeMetrics({ v0, angle: highAngle, y0: 0, g });
      const targetR = mLow.range.toFixed(1);
      const sin2t = Math.sin(((2 * lowAngle) * Math.PI) / 180);
      return {
        ...PROBLEMS[code],
        params: { v0, angle: lowAngle, y0: 0, g },
        promptHTML: `
          <p>
            A player kicks a ball across level ground at a fixed speed of <strong>${v0} m/s</strong> and wants it to land
            <strong>${targetR} m</strong> away in the back of the goal. Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
          </p>
          <p class="prompt-question">
            <strong>Find:</strong> the <strong>two</strong> possible launch angles <strong>θ</strong> that hit the exact same spot!
            <em>Compare the low drive and high lob below.</em>
          </p>
        `,
        altPresets: [
          { label: `Low Drive (${lowAngle}° · T = ${mLow.totalTime.toFixed(2)} s)`, params: { v0, angle: lowAngle, y0: 0, g }, active: true },
          { label: `High Lob (${highAngle}° · T = ${mHigh.totalTime.toFixed(2)} s)`, params: { v0, angle: highAngle, y0: 0, g } },
        ],
        quiz: {
          promptHTML: `If <strong>${lowAngle}&deg;</strong> lands at ${targetR} m with v₀ = ${v0} m/s, what other angle hits the <strong>exact same spot</strong>?`,
          options: buildUniqueOptions(
            `${highAngle}°`,
            [45, Math.min(89, 2 * lowAngle), Math.min(89, highAngle + 7), Math.max(10, highAngle - 9)],
            "°"
          ),
          correctMsg: `Exactly! Complementary angles (${lowAngle}° and 90° − ${lowAngle}° = ${highAngle}°) always share the exact same range.`,
          wrongMsg: `Remember: complementary angles add to 90°! 90° − ${lowAngle}° = ${highAngle}° hits the exact same ${targetR} m.`,
        },
        solutionHTML: `
          <p><strong>1. Solve the range equation for sin(2θ):</strong></p>
          <p class="mono-block">
            sin(2θ) = (g · R) / v₀² = (10 × ${targetR}) / ${v0 * v0} ≈ ${sin2t.toFixed(3)}
          </p>
          <p><strong>2. Two complementary angles share the same sin(2θ):</strong></p>
          <p class="mono-block">
            2θ₁ ≈ ${2 * lowAngle}° → <strong>θ₁ ≈ ${lowAngle}°</strong><br />
            2θ₂ ≈ ${180 - 2 * lowAngle}° → <strong>θ₂ ≈ ${highAngle}°</strong> (90° − ${lowAngle}°)
          </p>
          <p><strong>3. Compare both kicks (both hit R = ${targetR} m!):</strong></p>
          <p class="mono-block">
            ${lowAngle}°: T = <strong>${mLow.totalTime.toFixed(2)} s</strong>, H<sub>max</sub> = ${mLow.maxHeight.toFixed(1)} m<br />
            ${highAngle}°: T = <strong>${mHigh.totalTime.toFixed(2)} s</strong>, H<sub>max</sub> = ${mHigh.maxHeight.toFixed(1)} m
          </p>
        `,
      };
    }

    if (code === "P1-KIN-05") {
      const v0 = pickD([10, 15, 20, 25], [10, 12, 15, 18, 20, 22, 25], [11.5, 16.4, 21.8, 27.5, 32.4], prev.v0);
      const y0 = pickD([5, 20, 45], [10, 15, 20, 25, 30, 35, 45], [12.5, 18.4, 27.2, 36.8, 48.5], prev.y0);
      const m = computeMetrics({ v0, angle: 0, y0, g });
      const tStr = m.totalTime.toFixed(2);
      const slow = Math.max(4, v0 - 5);
      const fast = v0 + 8;
      return {
        ...PROBLEMS[code],
        params: { v0, angle: 0, y0, g },
        promptHTML: `
          <p>
            A ball is kicked <strong>horizontally</strong> (<strong>&theta; = 0&deg;</strong>) off a cliff
            <strong>${y0} m</strong> above level ground at <strong>${v0} m/s</strong>.
            Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
          </p>
          <p class="prompt-question">
            <strong>Find:</strong> (a) the fall time <strong>T</strong>, and (b) how far from the base of the cliff it lands.
          </p>
        `,
        altPresets: [
          { label: `Slow (${slow} m/s)`, params: { v0: slow, angle: 0, y0, g } },
          { label: `Default (${v0} m/s)`, params: { v0, angle: 0, y0, g }, active: true },
          { label: `Fast (${fast} m/s)`, params: { v0: fast, angle: 0, y0, g } },
        ],
        quiz: {
          promptHTML: `If you kick horizontally <strong>twice as fast</strong> off this ${y0} m cliff, what is the <strong>fall time T</strong>?`,
          options: buildUniqueOptions(
            `${tStr} s`,
            [(m.totalTime * 2).toFixed(2), (m.totalTime * 0.5).toFixed(2), (m.totalTime * 1.41).toFixed(2)],
            " s"
          ),
          correctMsg: `Yes! Horizontal speed does NOT affect fall time: T = √(2×${y0}/10) = ${tStr} s every time!`,
          wrongMsg: `With θ = 0°, v₀ᵧ = 0 — so T = √(2y₀/g) = ${tStr} s depends only on height ${y0} m.`,
        },
        solutionHTML: `
          <p><strong>1. Since θ = 0°, vertical launch speed v₀ᵧ = 0:</strong></p>
          <p class="mono-block">v₀ₓ = ${v0} m/s · v₀ᵧ = 0 m/s</p>
          <p><strong>2. Vertical fall time:</strong></p>
          <p class="mono-block">${y0} = ½(10)T² → T = √(${2 * y0}/10) ≈ <strong>${tStr} s</strong></p>
          <p><strong>3. Horizontal range:</strong></p>
          <p class="mono-block">R = v₀ₓ · T = ${v0} × ${tStr} ≈ <strong>${m.range.toFixed(1)} m</strong></p>
        `,
      };
    }

    if (code === "P1-KIN-06") {
      const v0 = pickD([15, 20, 25], [14, 16, 18, 20, 22, 24, 26], [15.8, 19.4, 23.6, 27.5, 31.2], prev.v0);
      const angle = pickD([30, 45], [20, 25, 30, 35, 40, 45], [22.5, 27.8, 34.6, 41.5, 52.4], prev.angle);
      const y0 = pickD([5, 10], [4, 5, 8, 10, 12], [6.5, 9.2, 13.8, 17.5], prev.y0);
      const m = computeMetrics({ v0, angle, y0, g });
      const rStr = m.range.toFixed(1);
      return {
        ...PROBLEMS[code],
        params: { v0, angle, y0, g },
        promptHTML: `
          <p>
            <strong>AP Style (Ramp Launch):</strong> A stunt cyclist launches off a <strong>${y0} m</strong> high ramp tilted at
            <strong>${angle}&deg;</strong> with speed <strong>${v0} m/s</strong> to clear a water gap (use <strong>g = 10 m/s&sup2;</strong>).
          </p>
          <p class="prompt-question">
            <strong>Find:</strong> (a) airtime <strong>T</strong>, and (b) maximum gap width <strong>R</strong> cleared.
          </p>
        `,
        altPresets: [
          { label: `Too Slow (${Math.max(6, v0 - 6)} m/s)`, params: { v0: Math.max(6, v0 - 6), angle, y0, g } },
          { label: `Clears Gap (${v0} m/s)`, params: { v0, angle, y0, g }, active: true },
          { label: `High Speed (${v0 + 7} m/s)`, params: { v0: v0 + 7, angle, y0, g } },
        ],
        quiz: {
          promptHTML: `What horizontal gap distance <strong>R</strong> does the cyclist clear at ${v0} m/s, ${angle}&deg;, y₀ = ${y0} m?`,
          options: buildUniqueOptions(`${rStr} m`, [(m.range * 0.72).toFixed(1), (m.range * 0.86).toFixed(1), (m.range * 1.18).toFixed(1)], " m"),
          correctMsg: `Nailed it! T = ${m.totalTime.toFixed(2)} s and v₀ₓ = ${m.v0x.toFixed(1)} m/s → R = ${rStr} m.`,
          wrongMsg: `Find T from ${y0} + ${m.v0y.toFixed(1)}T − 5T² = 0 (${m.totalTime.toFixed(2)} s), then R = v₀ₓ·T = ${rStr} m.`,
        },
        solutionHTML: `
          <p class="mono-block">
            v₀ₓ = ${m.v0x.toFixed(1)} m/s · v₀ᵧ = ${m.v0y.toFixed(1)} m/s<br />
            T = (${m.v0y.toFixed(1)} + √(${(m.v0y * m.v0y).toFixed(1)} + ${20 * y0})) / 10 = <strong>${m.totalTime.toFixed(2)} s</strong><br />
            R = v₀ₓ · T = <strong>${rStr} m</strong>
          </p>
        `,
      };
    }

    // P1-KIN-04: Hillside kick
    const v0 = pickD([10, 15, 20], [15, 16, 18, 20, 22, 24, 25, 28], [14.5, 18.6, 23.4, 27.8, 31.5], prev.v0);
    const angle = pickD([30, 45], [20, 25, 30, 35, 37, 40, 45, 50], [21.5, 28.4, 36.2, 47.8, 56.5], prev.angle);
    const y0 = pickD([5, 10, 15, 20], [8, 10, 12, 15, 18, 20, 25], [7.5, 13.2, 19.6, 26.4, 32.5], prev.y0);
    const m = computeMetrics({ v0, angle, y0, g });
    const tStr = m.totalTime.toFixed(2);
    return {
      ...PROBLEMS[code],
      params: { v0, angle, y0, g },
      promptHTML: `
        <p>
          During practice on an elevated field, a player kicks a soccer ball from a hillside
          <strong>${y0} m</strong> above the lower pitch at <strong>${v0} m/s</strong> and <strong>${angle}&deg;</strong> above horizontal.
          Neglect air resistance and use <strong>g = 10 m/s&sup2;</strong>.
        </p>
        <p class="prompt-question">
          <strong>Find:</strong> (a) the maximum height above the lower pitch, (b) the total flight time <strong>T</strong>,
          and (c) the horizontal distance <strong>R</strong> where the ball lands.
        </p>
      `,
      altPresets: [
        { label: "Level Ground (y₀ = 0 m)", params: { v0, angle, y0: 0, g } },
        { label: `Hillside (y₀ = ${y0} m)`, params: { v0, angle, y0, g }, active: true },
      ],
      quiz: {
        promptHTML: `For this hillside kick (y₀ = ${y0} m, v₀ = ${v0} m/s, θ = ${angle}&deg;), what is the total flight time <strong>T</strong>?`,
        options: buildUniqueOptions(
          `${tStr} s`,
          [
            Math.max(0.5, m.totalTime - 0.85).toFixed(2),
            Math.max(0.4, m.peakTime * 2).toFixed(2),
            (m.totalTime + 0.75).toFixed(2),
            (m.totalTime + 1.4).toFixed(2),
          ],
          " s"
        ),
        correctMsg: `Nailed it! Setting y(T) = 0 and solving ${y0} + ${m.v0y.toFixed(1)}T − 5T² = 0 gives T ≈ ${tStr} s.`,
        wrongMsg: `Try solving ${y0} + ${m.v0y.toFixed(1)}T − 5T² = 0 with the quadratic formula → T ≈ ${tStr} s.`,
      },
      solutionHTML: `
        <p><strong>1. Split initial velocity into components:</strong></p>
        <p class="mono-block">
          v₀ₓ = ${v0} cos(${angle}°) ≈ ${m.v0x.toFixed(1)} m/s<br />
          v₀ᵧ = ${v0} sin(${angle}°) ≈ ${m.v0y.toFixed(1)} m/s
        </p>
        <p><strong>2. Maximum height above the lower pitch:</strong></p>
        <p class="mono-block">
          t<sub>peak</sub> = ${m.v0y.toFixed(1)} / 10 ≈ ${m.peakTime.toFixed(2)} s<br />
          H<sub>max</sub> = ${y0} + v₀ᵧ² / (2g) ≈ <strong>${m.maxHeight.toFixed(1)} m</strong>
        </p>
        <p><strong>3. Total flight time (quadratic formula with y = 0):</strong></p>
        <p class="mono-block">
          0 = ${y0} + ${m.v0y.toFixed(1)}T − 5T²<br />
          T = (v₀ᵧ + √(v₀ᵧ² + 2g·y₀)) / g ≈ <strong>${tStr} s</strong>
        </p>
        <p><strong>4. Horizontal range:</strong></p>
        <p class="mono-block">
          R = v₀ₓ · T = ${m.v0x.toFixed(1)} × ${tStr} ≈ <strong>${m.range.toFixed(1)} m</strong>
        </p>
      `,
    };
  }

  newNumbersBtn.addEventListener("click", () => {
    PROBLEMS[activeProblemCode] = generateRandomProblem(activeProblemCode);
    loadProblem(activeProblemCode, false);
    trackEvent(`new-numbers-${activeProblemCode.toLowerCase()}`, `Randomized ${activeProblemCode}`);
  });

  window.addEventListener("stem:difficulty-change", () => {
    PROBLEMS[activeProblemCode] = generateRandomProblem(activeProblemCode);
    loadProblem(activeProblemCode, false);
  });

  // Expose global loader for topic router & library cards
  window.loadProjectileProblem = (code, updateHash = false) => loadProblem(code, updateHash);

  problemTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const code = tab.dataset.problem;
      if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") {
        PROBLEMS[code] = generateRandomProblem(code);
      }
      loadProblem(code, true);
    });
  });

  // Clicking a Live card in the Problem Library loads that problem and scrolls smoothly
  document.querySelectorAll("[data-load-problem]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      const code = card.dataset.loadProblem;
      loadProblem(code, true);
      const simEl = document.getElementById("p1-kin-01");
      if (simEl && simEl.scrollIntoView) {
        simEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  presetBtn.addEventListener("click", () => {
    setParamsObject(DEFAULT_PARAMS);
    // Re-highlight default alt pill if present
    const prob = PROBLEMS[activeProblemCode];
    if (prob && prob.altPresets && prob.altPresets.length) {
      const pills = altActions.querySelectorAll(".alt-pill");
      prob.altPresets.forEach((p, i) => {
        if (pills[i]) pills[i].classList.toggle("active", Boolean(p.active));
      });
    }
  });

  // Copy direct problem link (includes current problem code!)
  copyLinkBtn.addEventListener("click", async () => {
    const url = `${window.location.origin}${window.location.pathname}#${activeProblemCode.toLowerCase()}`;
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

  // Track solution reveal
  solutionDetails.addEventListener("toggle", () => {
    if (solutionDetails.open) {
      trackEvent(`solution-open-${activeProblemCode.toLowerCase()}`, `Opened ${activeProblemCode} Solution`);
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

  // Initialize (load problem from URL hash if shared from TikTok, e.g. #p1-kin-03)
  setupCanvasDPI();
  window.addEventListener("resize", () => {
    setupCanvasDPI();
    draw();
  });
  const hashCode = (window.location.hash || "").replace("#", "").toUpperCase();
  loadProblem(PROBLEMS[hashCode] ? hashCode : "P1-KIN-01", false);
})();
