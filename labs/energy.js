// STEMinAction — AP Physics 1 Unit 3: Work, Energy & Power Interactive Lab
// Sections: Work-Energy Theorem, Conservation & Coasters, Springs, Friction & Thermal, Power & Motors
(() => {
  const root = document.getElementById("unit-3-energy");
  if (!root) return;

  const canvas = document.getElementById("enCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-en-section]"),
    subBar: document.getElementById("enSubBar"),
    codeBadge: document.getElementById("enCodeBadge"),
    secBadge: document.getElementById("enSecBadge"),
    title: document.getElementById("enTitle"),
    prompt: document.getElementById("enPrompt"),
    playBtn: document.getElementById("enPlayBtn"),
    resetBtn: document.getElementById("enResetBtn"),
    newBtn: document.getElementById("enNewBtn"),
    controls: document.getElementById("enControls"),
    telemetry: document.getElementById("enTelemetry"),
    predGrid: document.getElementById("enPredGrid"),
    eqBox: document.getElementById("enEqBox"),
    quizPrompt: document.getElementById("enQuizPrompt"),
    quizOpts: document.getElementById("enQuizOpts"),
    quizFb: document.getElementById("enQuizFb"),
    solDetails: document.getElementById("enSolDetails"),
    solSummary: document.getElementById("enSolSummary"),
    solBody: document.getElementById("enSolBody"),
  };

  const SECTIONS = {
    work: {
      label: "Work-Energy Theorem",
      problems: [
        { code: "EN-W-01", name: "Skid-to-Stop Braking" },
        { code: "EN-W-02", name: "Baseball Catch Force" },
        { code: "EN-W-03", name: "F–x Graph Work Area" },
      ],
    },
    conservation: {
      label: "Conservation & Coasters",
      problems: [
        { code: "EN-C-01", name: "Roller Coaster Hills" },
        { code: "EN-C-02", name: "Loop-the-Loop (2.5R)" },
        { code: "EN-C-03", name: "Cliff Impact Speed" },
        { code: "EN-C-04", name: "AP FRQ: System Choice" },
      ],
    },
    springs: {
      label: "Springs & Elastic Energy",
      problems: [
        { code: "EN-S-01", name: "Vertical Spring Launcher" },
        { code: "EN-S-02", name: "Trampoline Compression" },
        { code: "EN-S-03", name: "AP FRQ: Ramp → Spring" },
      ],
    },
    thermal: {
      label: "Friction & Thermal",
      problems: [
        { code: "EN-F-01", name: "Skier Ramp + Level Glide" },
        { code: "EN-F-02", name: "Work Up a Rough Ramp" },
      ],
    },
    power: {
      label: "Power & Motors",
      problems: [
        { code: "EN-P-01", name: "Motor Lifting a Piano" },
        { code: "EN-P-02", name: "Water Pump Power (W)" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "work", code: "EN-W-01", t: 0, totalTime: 3.0, playing: false, lastTs: null };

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

  function drawPill(text, x, y, color = "#0f172a", bg = "rgba(255,255,255,0.93)", align = "center") {
    ctx.save();
    ctx.font = "700 11px 'JetBrains Mono', ui-monospace, monospace";
    const w = ctx.measureText(text).width + 12;
    const h = 20;
    let rx = align === "right" ? x - w : align === "left" ? x : x - w / 2;
    rx = Math.max(8, Math.min(LOGICAL_W - w - 8, rx));
    const ry = Math.max(8, Math.min(LOGICAL_H - h - 8, y - h / 2));
    ctx.fillStyle = bg;
    ctx.strokeStyle = "rgba(15,23,42,0.12)";
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(text, rx + 6, ry + h / 2 + 0.5);
    ctx.restore();
  }

  // Reusable live Energy Bar Chart widget drawn in the upper-right of the canvas
  function drawEnergyBars(bars, x = 675, y = 22) {
    const w = 205;
    const h = 112;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "700 10px 'Inter', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("LIVE ENERGY BARS", x + 10, y + 16);

    const maxVal = Math.max(1, ...bars.map((b) => b.max || b.val));
    const barW = Math.min(34, (w - 28) / bars.length - 8);
    bars.forEach((b, i) => {
      const bx = x + 14 + i * ((w - 28) / bars.length);
      const maxBarH = 62;
      const bh = Math.max(2, Math.min(maxBarH, (Math.max(0, b.val) / maxVal) * maxBarH));
      const baseY = y + 88;
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(bx, baseY - maxBarH, barW, maxBarH);
      ctx.fillStyle = b.color;
      ctx.fillRect(bx, baseY - bh, barW, bh);
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(b.label, bx + barW / 2, y + 102);
    });
    ctx.restore();
  }

  function buildProblem(code, custom = null) {
    if (code === "EN-W-01") {
      const p = custom || { d: 88, muK: 0.42 };
      const v0 = Math.sqrt(2 * p.muK * G * p.d);
      return {
        code,
        title: "Skid-to-Stop Braking — Find Initial Speed (Energetics)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "d", label: "Skid Distance (d)", unit: "m", min: 15, max: 160, step: 1 },
          { key: "muK", label: "Friction Coeff (μ_k)", unit: "", min: 0.15, max: 0.9, step: 0.02 },
        ],
        promptHTML: `<p>Investigators measure a car&rsquo;s skid marks to be <strong>${p.d} m</strong> long on wet asphalt (&mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> the car&rsquo;s speed <strong>v₀</strong> right before slamming the brakes using <strong>KE₁ + W<sub>nc</sub> = 0</strong>.</p>`,
        quiz: {
          promptHTML: `If a car drives <strong>twice as fast</strong> before locking its brakes, how much longer is its skid distance?`,
          options: [
            { label: "Same (1×)", correct: false },
            { label: "Twice as long (2×)", correct: false },
            { label: "4× as long", correct: true },
            { label: "√2× as long", correct: false },
          ],
          correctMsg: "Spot on! Since KE = ½mv² scales with v², doubling speed quadruples kinetic energy and requires 4× the skid distance!",
          wrongMsg: "Check ½mv² = μ_k mg d → d = v²/(2μ_k g). Doubling v makes v² four times larger → 4× skid distance!",
        },
        solHTML: `<p class="mono-block">
          ½mv₀² − μ<sub>k</sub>mgd = 0 (mass cancels!)<br />
          v₀ = √(2μ<sub>k</sub>gd) = √(2 × ${p.muK.toFixed(2)} × 9.8 × ${p.d}) = <strong>${v0.toFixed(1)} m/s</strong>
        </p>`,
      };
    }

    if (code === "EN-W-02") {
      const p = custom || { m: 0.14, v0: 35, dCm: 25 };
      const d = p.dCm / 100;
      const ke = 0.5 * p.m * p.v0 * p.v0;
      const fAvg = ke / d;
      return {
        code,
        title: "Stopping Force — Catching a Fastball",
        params: p,
        totalTime: 2.0,
        sliders: [
          { key: "m", label: "Ball Mass (m)", unit: "kg", min: 0.05, max: 0.5, step: 0.01 },
          { key: "v0", label: "Ball Speed (v₀)", unit: "m/s", min: 10, max: 50, step: 1 },
          { key: "dCm", label: "Glove Give (d)", unit: "cm", min: 5, max: 50, step: 1 },
        ],
        promptHTML: `<p>A <strong>${(p.m * 1000).toFixed(0)} g</strong> baseball moving at <strong>${p.v0} m/s</strong> pushes a fielder&rsquo;s glove backward <strong>${p.dCm} cm</strong> as it stops.</p>
          <p class="prompt-question"><strong>Find:</strong> the average force <strong>F<sub>avg</sub></strong> exerted to stop the ball!</p>`,
        quiz: {
          promptHTML: `Why do fielders pull their glove <strong>backward</strong> (increasing stopping distance d) when catching a hard line drive?`,
          options: [
            { label: "Increases kinetic energy", correct: false },
            { label: "Decreases average force F", correct: true },
            { label: "Increases average force F", correct: false },
            { label: "Changes the ball's mass", correct: false },
          ],
          correctMsg: `Yes! W = F·d = ΔKE is fixed, so increasing stopping distance d directly reduces the peak stinging force F (${fAvg.toFixed(0)} N)!`,
          wrongMsg: "Since F·d = ½mv₀², a larger stopping distance d means a smaller average force F!",
        },
        solHTML: `<p class="mono-block">
          KE₁ = ½(${p.m.toFixed(2)})(${p.v0})² = ${ke.toFixed(1)} J<br />
          F<sub>avg</sub> = KE₁ / d = ${ke.toFixed(1)} / ${d.toFixed(2)} = <strong>${fAvg.toFixed(0)} N</strong>
        </p>`,
      };
    }

    if (code === "EN-W-03") {
      const p = custom || { fPeak: 400, fNeg: -200 };
      // Trapezoid from 0..10m (peak fPeak) + triangle from 10..15m (down to fNeg)
      const wPos = 0.5 * (4 + 10) * p.fPeak; // 0..3 ramp up, 3..7 flat, 7..10 ramp down -> area = 0.5*(10+4)*fPeak
      const wNeg = 0.5 * 5 * p.fNeg;
      const wTot = wPos + wNeg;
      return {
        code,
        title: "Work from a Force vs. Position Graph (W = Area)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "fPeak", label: "Peak +Force", unit: "N", min: 100, max: 600, step: 20 },
          { key: "fNeg", label: "Min −Force", unit: "N", min: -400, max: 0, step: 20 },
        ],
        promptHTML: `<p>A varying horizontal force <strong>F<sub>x</sub>(x)</strong> pushes an object from <strong>x = 0 m</strong> to <strong>x = 15 m</strong>. Blue area adds energy (+W); orange area below zero removes energy (&minus;W).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) work from 0 to 10 m, and (b) net work from 0 to 15 m.</p>`,
        quiz: {
          promptHTML: `On a <strong>Force vs. Position (F–x)</strong> graph, what does the <strong>area under the curve</strong> equal?`,
          options: [
            { label: "Acceleration", correct: false },
            { label: "Work (ΔE)", correct: true },
            { label: "Power", correct: false },
            { label: "Velocity", correct: false },
          ],
          correctMsg: `Spot on! Area under F–x equals Work W (and net work equals ΔKE): +${wPos} J + (${wNeg} J) = ${wTot} J!`,
          wrongMsg: "Work is W = ∫ F dx, which is the signed area between the F–x graph and the x-axis.",
        },
        solHTML: `<p class="mono-block">
          0 → 10 m (trapezoid): W₁ = ½(10 + 4)(${p.fPeak}) = <strong>+${wPos.toFixed(0)} J</strong><br />
          10 → 15 m (triangle below axis): W₂ = ½(5)(${p.fNeg}) = <strong>${wNeg.toFixed(0)} J</strong><br />
          Total Work (0 → 15 m): W = <strong>${wTot.toFixed(0)} J</strong>
        </p>`,
      };
    }

    if (code === "EN-C-01") {
      const p = custom || { h1: 30, h2: 12, h3: 25 };
      const safeH2 = Math.min(p.h1 - 2, p.h2);
      const safeH3 = Math.min(p.h1 - 1, p.h3);
      const v2 = Math.sqrt(2 * G * (p.h1 - safeH2));
      const v3 = Math.sqrt(2 * G * (p.h1 - safeH3));
      return {
        code,
        title: "Roller Coaster Conservation of Energy (KE + U_g = const)",
        params: { h1: p.h1, h2: safeH2, h3: safeH3 },
        totalTime: 3.4,
        sliders: [
          { key: "h1", label: "Start Peak (h₁)", unit: "m", min: 20, max: 60, step: 1 },
          { key: "h2", label: "Valley Height (h₂)", unit: "m", min: 0, max: 25, step: 1 },
          { key: "h3", label: "Second Hill (h₃)", unit: "m", min: 5, max: 50, step: 1 },
        ],
        promptHTML: `<p>A frictionless roller coaster is released from rest at <strong>h₁ = ${p.h1} m</strong>, dips to a valley at <strong>h₂ = ${safeH2} m</strong>, and climbs a hill at <strong>h₃ = ${safeH3} m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the coaster&rsquo;s speed at the valley (<strong>v₂</strong>) and second hill (<strong>v₃</strong>) — notice mass isn&rsquo;t even given!</p>`,
        quiz: {
          promptHTML: `If you load the coaster car with <strong>twice as many passengers</strong> (2× mass, no friction), how does its speed at the valley change?`,
          options: [
            { label: "Doubles", correct: false },
            { label: "Increases ×√2", correct: false },
            { label: "Stays exactly the same", correct: true },
            { label: "Halves", correct: false },
          ],
          correctMsg: `Yes! mgh₁ = mgh₂ + ½mv₂² → mass cancels out completely! v₂ = √(2g(h₁ − h₂)) = ${v2.toFixed(1)} m/s.`,
          wrongMsg: "Mass m appears in every term of mgh₁ = mgh₂ + ½mv₂² and cancels out — speed is identical!",
        },
        solHTML: `<p class="mono-block">
          v₂ = √(2g(h₁ − h₂)) = √(19.6 × ${p.h1 - safeH2}) = <strong>${v2.toFixed(1)} m/s</strong><br />
          v₃ = √(2g(h₁ − h₃)) = √(19.6 × ${p.h1 - safeH3}) = <strong>${v3.toFixed(1)} m/s</strong>
        </p>`,
      };
    }

    if (code === "EN-C-02") {
      const p = custom || { r: 10, h: 25 };
      const hMin = 2.5 * p.r;
      const makesIt = p.h >= hMin;
      const vTop = p.h > 2 * p.r ? Math.sqrt(2 * G * (p.h - 2 * p.r)) : 0;
      const vCrit = Math.sqrt(G * p.r);
      return {
        code,
        title: "Loop-the-Loop — Minimum Release Height (h = 2.5 R)",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "r", label: "Loop Radius (R)", unit: "m", min: 4, max: 20, step: 1 },
          { key: "h", label: "Release Height (h)", unit: "m", min: 8, max: 55, step: 1 },
        ],
        promptHTML: `<p>A frictionless coaster car starts from rest at height <strong>h = ${p.h} m</strong> and enters a circular loop of radius <strong>R = ${p.r} m</strong> (top of loop = <strong>${2 * p.r} m</strong>).</p>
          <p class="prompt-question"><strong>Check:</strong> Is <strong>h &ge; 2.5R (${hMin.toFixed(1)} m)</strong> so it stays on the track at the top of the loop?</p>`,
        quiz: {
          promptHTML: `Why isn&rsquo;t releasing from <strong>h = 2R</strong> (the exact height of the loop&rsquo;s top) enough to make it around?`,
          options: [
            { label: "Friction stops it", correct: false },
            { label: "It reaches the top with v = 0 and falls!", correct: true },
            { label: "Gravity turns off", correct: false },
            { label: "It goes too fast", correct: false },
          ],
          correctMsg: `Spot on! At the top you still need v_top ≥ √(gR) to maintain circular motion, requiring an extra ½R of height → h_min = 2.5R!`,
          wrongMsg: "At h = 2R, all energy turns back to U_g (v = 0) at the top — you need extra speed v = √(gR), which requires h = 2.5R!",
        },
        solHTML: `<p class="mono-block">
          1. Dynamics at loop top (F<sub>N</sub> = 0): mg = mv²/R → v<sub>min</sub> = √(gR) = ${vCrit.toFixed(1)} m/s<br />
          2. Energy: mgh = mg(2R) + ½m(gR) → <strong>h<sub>min</sub> = 2.5R = ${hMin.toFixed(1)} m</strong><br />
          At h = ${p.h} m: <strong>${makesIt ? `Clears loop! (v_top = ${vTop.toFixed(1)} m/s)` : "Falls off before top!"}</strong>
        </p>`,
      };
    }

    if (code === "EN-C-03") {
      const p = custom || { h: 265, v0: 185, angle: 45 };
      const vFinal = Math.sqrt(p.v0 * p.v0 + 2 * G * p.h);
      return {
        code,
        title: "Cliff Projectile Impact Speed (Energy Shortcut!)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "h", label: "Cliff Height (h)", unit: "m", min: 20, max: 350, step: 5 },
          { key: "v0", label: "Launch Speed (v₀)", unit: "m/s", min: 10, max: 220, step: 5 },
          { key: "angle", label: "Launch Angle (θ)", unit: "°", min: -60, max: 75, step: 5 },
        ],
        promptHTML: `<p>A projectile is launched from a <strong>${p.h} m</strong> cliff at <strong>${p.v0} m/s</strong> at angle <strong>${p.angle}&deg;</strong>. Use conservation of energy (no trig needed!) to find its impact speed.</p>
          <p class="prompt-question"><strong>Watch:</strong> Change the launch angle slider — notice the impact speed <strong>never changes</strong>!</p>`,
        quiz: {
          promptHTML: `Two identical balls are thrown from the same cliff at <strong>20 m/s</strong> — one at +45&deg; upward and one at &minus;45&deg; downward. Which hits the ground faster?`,
          options: [
            { label: "+45° upward", correct: false },
            { label: "−45° downward", correct: false },
            { label: "Exact same impact speed!", correct: true },
            { label: "Depends on mass", correct: false },
          ],
          correctMsg: `Yes! Both start with identical ½mv₀² + mgh, so by energy conservation both hit at v_f = √(v₀² + 2gh) = ${vFinal.toFixed(1)} m/s!`,
          wrongMsg: "Energy is a scalar! Both start with the exact same KE₁ + U_g1, so both land with the exact same speed!",
        },
        solHTML: `<p class="mono-block">
          ½mv₀² + mgh = ½mv<sub>f</sub>² (no angles or vectors needed!)<br />
          v<sub>f</sub> = √(v₀² + 2gh) = √(${p.v0}² + 19.6×${p.h}) = <strong>${vFinal.toFixed(1)} m/s</strong>
        </p>`,
      };
    }

    if (code === "EN-S-01") {
      const p = custom || { k: 900, x: 0.15, m: 0.3 };
      const us = 0.5 * p.k * p.x * p.x;
      const hMax = us / (p.m * G);
      const vLaunch = Math.sqrt(Math.max(0, (2 * us) / p.m - 2 * G * p.x));
      return {
        code,
        title: "Vertical Spring Launcher (U_s → KE → U_g)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "k", label: "Spring Constant (k)", unit: "N/m", min: 200, max: 2000, step: 50 },
          { key: "x", label: "Compression (x)", unit: "m", min: 0.05, max: 0.35, step: 0.01 },
          { key: "m", label: "Ball Mass (m)", unit: "kg", min: 0.1, max: 1.5, step: 0.05 },
        ],
        promptHTML: `<p>A vertical spring (<strong>k = ${p.k} N/m</strong>) is compressed <strong>${p.x.toFixed(2)} m</strong> and launches a <strong>${p.m.toFixed(2)} kg</strong> ball straight upward.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) elastic energy <strong>U<sub>s</sub> = ½kx²</strong>, (b) launch speed, and (c) max height above the compressed start.</p>`,
        quiz: {
          promptHTML: `If you compress the spring <strong>twice as far (2x)</strong>, how much higher does the ball fly?`,
          options: [
            { label: "2× higher", correct: false },
            { label: "4× higher", correct: true },
            { label: "√2× higher", correct: false },
            { label: "Same height", correct: false },
          ],
          correctMsg: `Spot on! Elastic energy U_s = ½kx² scales with x², so 2× compression gives 4× energy and 4× max height!`,
          wrongMsg: "Check ½kx² = mgH → H = kx²/(2mg). Doubling x quadruples x² → 4× higher!",
        },
        solHTML: `<p class="mono-block">
          U<sub>s</sub> = ½(${p.k})(${p.x.toFixed(2)})² = <strong>${us.toFixed(2)} J</strong><br />
          v<sub>launch</sub> = √(2U<sub>s</sub>/m − 2gx) = <strong>${vLaunch.toFixed(2)} m/s</strong><br />
          H<sub>max</sub> = U<sub>s</sub> / (mg) = <strong>${hMax.toFixed(2)} m</strong>
        </p>`,
      };
    }

    if (code === "EN-S-02") {
      const p = custom || { m: 75, h: 3.0, v0: 5.0, k: 52000 };
      const eStart = 0.5 * p.m * p.v0 * p.v0 + p.m * G * p.h;
      const vHit = Math.sqrt(p.v0 * p.v0 + 2 * G * p.h);
      // ½kx² - mgx - eStart = 0
      const xMax = (p.m * G + Math.sqrt((p.m * G) ** 2 + 2 * p.k * eStart)) / p.k;
      return {
        code,
        title: "Trampoline Compression Landing (Spring Quadratic)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m", label: "Jumper Mass (m)", unit: "kg", min: 40, max: 110, step: 5 },
          { key: "h", label: "Drop Height (h)", unit: "m", min: 1.0, max: 8.0, step: 0.5 },
          { key: "v0", label: "Jump Speed (v₀)", unit: "m/s", min: 0, max: 10, step: 0.5 },
          { key: "k", label: "Trampoline k", unit: "N/m", min: 15000, max: 90000, step: 2000 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> gymnast jumps at <strong>${p.v0.toFixed(1)} m/s</strong> from a platform <strong>${p.h.toFixed(1)} m</strong> above a trampoline (<strong>k = ${(p.k / 1000).toFixed(0)} kN/m</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) speed hitting the trampoline, and (b) maximum depression <strong>x</strong>!</p>`,
        quiz: {
          promptHTML: `At the very <strong>lowest point</strong> of the trampoline stretch (instantaneous rest), where has all the mechanical energy gone?`,
          options: [
            { label: "100% Kinetic (KE)", correct: false },
            { label: "100% Elastic Spring (U_s)", correct: true },
            { label: "Destroyed", correct: false },
            { label: "100% Gravitational", correct: false },
          ],
          correctMsg: `Yes! Setting U_g = 0 at the bottom stretch means v = 0 and all energy is stored in the spring: ½kx² = mg(h+x) + ½mv₀²!`,
          wrongMsg: "At maximum compression v = 0 (no KE), so all energy is stored elastically in the stretched trampoline (½kx²).",
        },
        solHTML: `<p class="mono-block">
          1. Hit speed: v = √(v₀² + 2gh) = <strong>${vHit.toFixed(2)} m/s</strong><br />
          2. Max stretch (½kx² − mgx − E₁ = 0):<br />
          <strong>x = ${xMax.toFixed(2)} m</strong> (${(xMax * 100).toFixed(0)} cm)
        </p>`,
      };
    }

    if (code === "EN-F-01") {
      const p = custom || { angle: 20, L: 100, muK: 0.09 };
      const rad = (p.angle * Math.PI) / 180;
      const h = p.L * Math.sin(rad);
      const vSq = Math.max(0, 2 * G * p.L * (Math.sin(rad) - p.muK * Math.cos(rad)));
      const vBot = Math.sqrt(vSq);
      const dFlat = p.muK > 0 ? vSq / (2 * p.muK * G) : 0;
      return {
        code,
        title: "Skier Down Friction Ramp + Level Snow Glide",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "angle", label: "Slope Angle (θ)", unit: "°", min: 8, max: 35, step: 1 },
          { key: "L", label: "Slope Length (L)", unit: "m", min: 30, max: 160, step: 5 },
          { key: "muK", label: "Snow Friction (μ_k)", unit: "", min: 0.02, max: 0.25, step: 0.01 },
        ],
        promptHTML: `<p>A skier starts from rest down a <strong>${p.angle}&deg;</strong> slope <strong>${p.L} m</strong> long (&mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>), then glides along level snow with the same &mu;<sub>k</sub> until stopping.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) speed at the base of the slope (<strong>v<sub>base</sub></strong>), and (b) glide distance on the flat (<strong>d<sub>flat</sub></strong>).</p>`,
        quiz: {
          promptHTML: `On the level snow at the bottom, where does the skier&rsquo;s kinetic energy go as they glide to a stop?`,
          options: [
            { label: "Back to gravitational U_g", correct: false },
            { label: "Converted to thermal energy E_th", correct: true },
            { label: "Into spring energy", correct: false },
            { label: "Vanishes without trace", correct: false },
          ],
          correctMsg: `Spot on! Non-conservative kinetic friction does negative work (−μ_k mg d), converting KE into thermal energy E_th!`,
          wrongMsg: "Friction is non-conservative — it transforms mechanical energy (KE) into thermal energy (heat in the snow/skis).",
        },
        solHTML: `<p class="mono-block">
          1. Base speed: mg(L sinθ) − μ<sub>k</sub>mg cosθ·L = ½mv²<br />
          v<sub>base</sub> = <strong>${vBot.toFixed(1)} m/s</strong> (height h = ${h.toFixed(1)} m)<br />
          2. Level glide: ½mv² = μ<sub>k</sub>mg·d → <strong>d<sub>flat</sub> = ${dFlat.toFixed(0)} m</strong>
        </p>`,
      };
    }

    if (code === "EN-F-02") {
      const p = custom || { m: 1000, d: 300, angle: 17.5, muK: 0.25 };
      const rad = (p.angle * Math.PI) / 180;
      const wGrav = p.m * G * p.d * Math.sin(rad);
      const wFric = p.muK * p.m * G * Math.cos(rad) * p.d;
      const wMin = wGrav + wFric;
      return {
        code,
        title: "Minimum Work Pushing Up a Rough Incline",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m", label: "Mass (m)", unit: "kg", min: 50, max: 1500, step: 50 },
          { key: "d", label: "Ramp Distance (d)", unit: "m", min: 10, max: 400, step: 10 },
          { key: "angle", label: "Angle (θ)", unit: "°", min: 5, max: 35, step: 0.5 },
          { key: "muK", label: "Friction (μ_k)", unit: "", min: 0, max: 0.5, step: 0.05 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> car is pushed <strong>${p.d} m</strong> up a <strong>${p.angle}&deg;</strong> incline (&mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>) at constant speed.</p>
          <p class="prompt-question"><strong>Find:</strong> the minimum work required (<strong>W = &Delta;U<sub>g</sub> + |W<sub>f</sub>|</strong>).</p>`,
        quiz: {
          promptHTML: `Why does the problem say <strong>minimum</strong> work required to push the car up the incline?`,
          options: [
            { label: "Means pushing at constant speed (ΔKE = 0)", correct: true },
            { label: "Means gravity is zero", correct: false },
            { label: "Means pushing very fast", correct: false },
            { label: "Means no work is done", correct: false },
          ],
          correctMsg: "Exactly! Minimum work means you don't waste extra energy accelerating it (ΔKE = 0) — just overcome ΔU_g and friction!",
          wrongMsg: "'Minimum work' in AP Physics means constant speed (ΔKE = 0), so W_min = ΔU_g + E_th.",
        },
        solHTML: `<p class="mono-block">
          &Delta;U<sub>g</sub> = mgd sinθ = <strong>${(wGrav / 1000).toFixed(0)} kJ</strong><br />
          E<sub>th</sub> = μ<sub>k</sub>mgd cosθ = <strong>${(wFric / 1000).toFixed(0)} kJ</strong><br />
          W<sub>min</sub> = <strong>${(wMin / 1000).toFixed(0)} kJ</strong> (${(wMin / 1e6).toFixed(2)} MJ)
        </p>`,
      };
    }

    if (code === "EN-P-01") {
      const p = custom || { m: 285, h: 16, watts: 1750 };
      const work = p.m * G * p.h;
      const tLift = work / p.watts;
      return {
        code,
        title: "Motor Hoisting a Piano — Time from Power (P = W / t)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Piano Mass (m)", unit: "kg", min: 50, max: 500, step: 5 },
          { key: "h", label: "Lift Height (h)", unit: "m", min: 4, max: 35, step: 1 },
          { key: "watts", label: "Motor Power (P)", unit: "W", min: 500, max: 5000, step: 50 },
        ],
        promptHTML: `<p>A <strong>${p.watts} W</strong> electric motor lifts a <strong>${p.m} kg</strong> piano straight up to a window <strong>${p.h} m</strong> above the street at steady speed.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the work done against gravity, and (b) the time required <strong>t = mgh / P</strong>.</p>`,
        quiz: {
          promptHTML: `If you upgrade to a motor with <strong>2× the Power (Watts)</strong> lifting the same piano to the same floor, how does the <strong>Work</strong> done change?`,
          options: [
            { label: "Doubles", correct: false },
            { label: "Halves", correct: false },
            { label: "Stays the same (just twice as fast!)", correct: true },
            { label: "Quadruples", correct: false },
          ],
          correctMsg: "Spot on! Work W = mgh depends ONLY on mass and height — more power simply does the exact same work in half the time!",
          wrongMsg: "Don't mix up Work and Power! Work = mgh is unchanged; 2× Power just finishes in ½ the time.",
        },
        solHTML: `<p class="mono-block">
          W = mgh = ${p.m}(9.8)(${p.h}) = <strong>${(work / 1000).toFixed(2)} kJ</strong><br />
          t = W / P = ${work.toFixed(0)} / ${p.watts} = <strong>${tLift.toFixed(1)} s</strong>
        </p>`,
      };
    }

    if (code === "EN-C-04") {
      // 2021 Q3 / 2024 Q1 Style: System Choice (Block-Only vs Block+Earth)
      const p = custom || { m: 4, h: 10, includeEarth: 1 };
      const eVal = p.m * G * p.h;
      const withEarth = p.includeEarth >= 0.5;
      return {
        code,
        title: "AP FRQ Style (2021/2024) — System Choice & Energy Bar Charts",
        params: p,
        totalTime: 2.4,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 1, max: 15, step: 1 },
          { key: "h", label: "Drop Height (h)", unit: "m", min: 2, max: 25, step: 1 },
          { key: "includeEarth", label: "Earth in System (0=No, 1=Yes)", unit: "", min: 0, max: 1, step: 1 },
        ],
        promptHTML: `<p><strong>AP Energy Bar Chart Pattern:</strong> A <strong>${p.m} kg</strong> block slides down a frictionless ramp of height <strong>${p.h} m</strong>. Toggle Earth in/out of the system (0 vs 1) to see how the energy bars completely change!</p>
          <p class="prompt-question"><strong>Key AP Distinction:</strong> <strong>${withEarth ? "Block + Earth System" : "Block-Only System"}</strong> → ${withEarth ? "Gravity is INTERNAL (U_g → KE, W_ext = 0)" : "No U_g exists! Gravity does EXTERNAL positive work W_ext = +mgh → KE"}!</p>`,
        quiz: {
          promptHTML: `If your chosen system is the <strong>Block ONLY</strong> (excluding Earth), which bar starts non-zero when released from rest?`,
          options: [
            { label: "Gravitational U_g = mgh", correct: false },
            { label: "No internal energy (gravity does external work +W)", correct: true },
            { label: "Kinetic KE = mgh", correct: false },
            { label: "Thermal E_th", correct: false },
          ],
          correctMsg: "Spot on! Gravitational potential energy U_g ONLY exists when Earth is inside the system — otherwise gravity is an external force doing +W!",
          wrongMsg: "Classic AP FRQ scoring rule: U_g requires BOTH the object AND Earth in the system. For Block-Only, initial E = 0 and W_ext = +mgh!",
        },
        solHTML: `<p class="mono-block">
          Block + Earth: U<sub>g,i</sub> = ${eVal.toFixed(0)} J → K<sub>f</sub> = ${eVal.toFixed(0)} J (W<sub>ext</sub> = 0)<br />
          Block-Only: E<sub>i</sub> = 0 J, W<sub>ext</sub> = +${eVal.toFixed(0)} J → K<sub>f</sub> = ${eVal.toFixed(0)} J
        </p>`,
      };
    }

    if (code === "EN-S-03") {
      // 2025 Q2 Style: Block slides down ramp into horizontal spring with friction
      const p = custom || { m: 2.0, h: 3.0, k: 400, muK: 0.15, dRough: 2.0 };
      const eStart = p.m * G * p.h;
      const eLoss = p.muK * p.m * G * p.dRough;
      const eRem = Math.max(0, eStart - eLoss);
      const xComp = Math.sqrt((2 * eRem) / p.k);
      return {
        code,
        title: "AP FRQ Style (2025 Q2) — Ramp to Spring Compression w/ Friction",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 0.5, max: 8, step: 0.5 },
          { key: "h", label: "Ramp Height (h)", unit: "m", min: 1, max: 8, step: 0.5 },
          { key: "k", label: "Spring k", unit: "N/m", min: 100, max: 1000, step: 25 },
          { key: "muK", label: "Flat Friction (μ_k)", unit: "", min: 0, max: 0.4, step: 0.05 },
        ],
        promptHTML: `<p><strong>AP 2025 Q2 Pattern:</strong> A <strong>${p.m} kg</strong> block slides down a frictionless ramp of height <strong>${p.h} m</strong>, crosses a rough patch (<strong>d = 2.0 m, &mu;<sub>k</sub> = ${p.muK.toFixed(2)}</strong>), and compresses a horizontal spring (<strong>k = ${p.k} N/m</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> maximum spring compression <strong>x = &radic;[2(mgh &minus; &mu;<sub>k</sub>mgd) / k]</strong>!</p>`,
        quiz: {
          promptHTML: `If the rough patch friction <strong>&mu;<sub>k</sub></strong> increases, what happens to the maximum spring compression <strong>x</strong>?`,
          options: [
            { label: "Increases", correct: false },
            { label: "Decreases (more E_th lost)", correct: true },
            { label: "Stays the same", correct: false },
            { label: "Becomes infinite", correct: false },
          ],
          correctMsg: `Yes! More energy turns into thermal energy E_th (${eLoss.toFixed(1)} J), leaving less energy for the spring → smaller x (${(xComp * 100).toFixed(1)} cm)!`,
          wrongMsg: "By mgh = E_th + ½kx², higher friction increases E_th, leaving less elastic energy ½kx²!",
        },
        solHTML: `<p class="mono-block">
          U<sub>g</sub> = mgh = ${eStart.toFixed(1)} J · E<sub>th</sub> = μ<sub>k</sub>mgd = ${eLoss.toFixed(1)} J<br />
          ½kx² = ${eRem.toFixed(1)} J → <strong>x = ${(xComp * 100).toFixed(1)} cm</strong> (${xComp.toFixed(3)} m)
        </p>`,
      };
    }

    // EN-P-02: Water Pump Power Rating
    const p = custom || { kgPerMin: 8.0, h: 3.5 };
    const workPerMin = p.kgPerMin * G * p.h;
    const watts = workPerMin / 60;
    return {
      code,
      title: "Water Pump Output Power Rating (Watts)",
      params: p,
      totalTime: 2.5,
      sliders: [
        { key: "kgPerMin", label: "Flow Rate (kg/min)", unit: "kg/m", min: 2, max: 60, step: 1 },
        { key: "h", label: "Lift Height (h)", unit: "m", min: 1, max: 20, step: 0.5 },
      ],
      promptHTML: `<p>A water pump lifts <strong>${p.kgPerMin.toFixed(1)} kg</strong> of water every minute through a vertical height of <strong>${p.h.toFixed(1)} m</strong>.</p>
        <p class="prompt-question"><strong>Find:</strong> the pump&rsquo;s required output power in <strong>Watts (J/s)</strong>!</p>`,
      quiz: {
        promptHTML: `1 Watt (W) is equal to which combination of SI units?`,
        options: [
          { label: "1 J · s", correct: false },
          { label: "1 J / s", correct: true },
          { label: "1 N / m", correct: false },
          { label: "1 kg · m/s", correct: false },
        ],
        correctMsg: `Yes! 1 Watt = 1 Joule per second (always convert minutes to 60 seconds first → ${watts.toFixed(2)} W).`,
        wrongMsg: "Power is energy per unit time: 1 Watt = 1 Joule / second (J/s).",
      },
      solHTML: `<p class="mono-block">
        W per minute = mgh = ${p.kgPerMin.toFixed(1)}(9.8)(${p.h.toFixed(1)}) = ${workPerMin.toFixed(1)} J<br />
        P = W / 60 s = <strong>${watts.toFixed(2)} W</strong>
      </p>`,
    };
  }

  let def = buildProblem("EN-W-01");

  function renderSubBar() {
    const sec = SECTIONS[state.section];
    els.secBadge.textContent = sec.label;
    els.subBar.innerHTML = "";
    sec.problems.forEach((pr) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `prob-tab${pr.code === state.code ? " active" : ""}`;
      btn.innerHTML = `<span class="tab-code">${pr.code}</span><span class="tab-name">${pr.name}</span>`;
      btn.addEventListener("click", () => loadProblem(pr.code));
      els.subBar.appendChild(btn);
    });
  }

  function renderControls() {
    els.controls.innerHTML = "";
    def.sliders.forEach((s) => {
      const grp = document.createElement("div");
      grp.className = "slider-group";
      const row = document.createElement("div");
      row.className = "slider-label-row";
      row.innerHTML = `<label>${s.label}</label><div class="input-pill"><input type="number" step="any" value="${def.params[s.key]}" /><span>${s.unit}</span></div>`;
      const num = row.querySelector("input");
      const rng = document.createElement("input");
      rng.type = "range";
      rng.min = s.min;
      rng.max = s.max;
      rng.step = s.step;
      rng.value = Math.min(s.max, Math.max(s.min, def.params[s.key]));

      const applyVal = (v) => {
        if (!Number.isFinite(v)) return;
        const clamped = Math.max(s.min, Math.min(s.max * 3, v));
        def = buildProblem(state.code, { ...def.params, [s.key]: clamped });
        state.totalTime = def.totalTime;
        state.t = 0;
        state.playing = false;
        updateTextAndQuiz();
        updateReadouts();
        draw();
      };
      rng.addEventListener("input", () => { num.value = rng.value; applyVal(Number(rng.value)); });
      num.addEventListener("input", () => {
        if (num.value.trim() === "") return;
        rng.value = Math.min(s.max, Math.max(s.min, Number(num.value)));
        applyVal(Number(num.value));
      });
      grp.append(row, rng);
      els.controls.appendChild(grp);
    });
  }

  function updateTextAndQuiz() {
    const clean = window.stemCleanMathHTML || ((x) => x);
    els.codeBadge.textContent = def.code;
    els.title.textContent = def.title;
    els.prompt.innerHTML = clean(def.promptHTML);
    els.quizPrompt.innerHTML = clean(def.quiz.promptHTML);
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    const opts = window.stemShuffle ? window.stemShuffle(def.quiz.options) : def.quiz.options;
    opts.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = clean(opt.label);
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = clean(opt.correct ? def.quiz.correctMsg : def.quiz.wrongMsg);
      });
      els.quizOpts.appendChild(btn);
    });
    els.solDetails.open = false;
    els.solSummary.textContent = `Show Step-by-Step Solution (${def.code})`;
    els.solBody.innerHTML = clean(def.solHTML);
  }

  function updateReadouts() {
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Play";
    const p = def.params;
    let tItems = [];
    let pItems = [];
    let eq = "";

    if (state.code === "EN-W-01") {
      const v0 = Math.sqrt(2 * p.muK * G * p.d);
      tItems = [{ l: "Skid d", v: `${p.d} m`, c: "color-blue" }, { l: "μ_k", v: p.muK.toFixed(2), c: "color-orange" }, { l: "Init Speed v₀", v: `${v0.toFixed(1)} m/s`, c: "color-green" }];
      pItems = [{ l: "v₀ (m/s)", v: `${v0.toFixed(1)} m/s`, c: "color-green" }, { l: "v₀ (km/h)", v: `${(v0 * 3.6).toFixed(0)} km/h`, c: "color-blue" }];
      eq = `<div>½mv₀² = μ_k mg d → v₀ = √(2μ_k g d)</div>`;
    } else if (state.code === "EN-W-02") {
      const ke = 0.5 * p.m * p.v0 * p.v0;
      const f = ke / (p.dCm / 100);
      tItems = [{ l: "KE₁", v: `${ke.toFixed(1)} J`, c: "color-blue" }, { l: "Give d", v: `${p.dCm} cm`, c: "color-orange" }, { l: "F_avg", v: `${f.toFixed(0)} N`, c: "color-green" }];
      pItems = [{ l: "Avg Force", v: `${f.toFixed(0)} N`, c: "color-green" }, { l: "Work |W|", v: `${ke.toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>F_avg = ½mv₀² / d = ${f.toFixed(0)} N</div>`;
    } else if (state.code === "EN-W-03") {
      const wp = 7 * p.fPeak;
      const wn = 2.5 * p.fNeg;
      tItems = [{ l: "+Work (0–10m)", v: `+${wp} J`, c: "color-blue" }, { l: "−Work (10–15m)", v: `${wn} J`, c: "color-orange" }, { l: "Net Work", v: `${wp + wn} J`, c: "color-green" }];
      pItems = [{ l: "Net Work", v: `${wp + wn} J`, c: "color-green" }, { l: "0 → 10 m", v: `${wp} J`, c: "color-blue" }];
      eq = `<div>W_net = Area(+) + Area(−) = ${wp + wn} J</div>`;
    } else if (state.code === "EN-C-01") {
      const v2 = Math.sqrt(2 * G * (p.h1 - p.h2));
      const v3 = Math.sqrt(2 * G * (p.h1 - p.h3));
      tItems = [{ l: "Peak h₁", v: `${p.h1} m`, c: "color-orange" }, { l: "Valley v₂", v: `${v2.toFixed(1)} m/s`, c: "color-blue" }, { l: "Hill 3 v₃", v: `${v3.toFixed(1)} m/s`, c: "color-green" }];
      pItems = [{ l: "v₂ (valley)", v: `${v2.toFixed(1)} m/s`, c: "color-blue" }, { l: "v₃ (hill 3)", v: `${v3.toFixed(1)} m/s`, c: "color-green" }];
      eq = `<div>v = √(2g(h₁ − h))</div>`;
    } else if (state.code === "EN-C-02") {
      const hm = 2.5 * p.r;
      const ok = p.h >= hm;
      tItems = [{ l: "Release h", v: `${p.h} m`, c: "color-blue" }, { l: "Min h = 2.5R", v: `${hm.toFixed(1)} m`, c: "color-green" }, { l: "Loop?", v: ok ? "Clears!" : "Falls!", c: "color-orange" }];
      pItems = [{ l: "h_min", v: `${hm.toFixed(1)} m`, c: "color-green" }, { l: "v_top min", v: `${Math.sqrt(G * p.r).toFixed(1)} m/s`, c: "color-blue" }];
      eq = `<div>h_min = 2.5R = ${hm.toFixed(1)} m</div>`;
    } else if (state.code === "EN-C-03") {
      const vf = Math.sqrt(p.v0 * p.v0 + 2 * G * p.h);
      tItems = [{ l: "Launch v₀", v: `${p.v0} m/s`, c: "color-blue" }, { l: "Cliff h", v: `${p.h} m`, c: "color-orange" }, { l: "Impact v_f", v: `${vf.toFixed(1)} m/s`, c: "color-green" }];
      pItems = [{ l: "Impact Speed", v: `${vf.toFixed(1)} m/s`, c: "color-green" }, { l: "Angle Effect", v: "None!", c: "color-blue" }];
      eq = `<div>v_f = √(v₀² + 2gh) = ${vf.toFixed(1)} m/s</div>`;
    } else if (state.code === "EN-S-01") {
      const us = 0.5 * p.k * p.x * p.x;
      const hm = us / (p.m * G);
      const vl = Math.sqrt(Math.max(0, (2 * us) / p.m - 2 * G * p.x));
      tItems = [{ l: "Spring U_s", v: `${us.toFixed(2)} J`, c: "color-orange" }, { l: "Launch v", v: `${vl.toFixed(1)} m/s`, c: "color-blue" }, { l: "Max Height", v: `${hm.toFixed(2)} m`, c: "color-green" }];
      pItems = [{ l: "Launch Speed", v: `${vl.toFixed(2)} m/s`, c: "color-blue" }, { l: "Max Height", v: `${hm.toFixed(2)} m`, c: "color-green" }];
      eq = `<div>½kx² = mgH_max → H = ${hm.toFixed(2)} m</div>`;
    } else if (state.code === "EN-S-02") {
      const vh = Math.sqrt(p.v0 * p.v0 + 2 * G * p.h);
      const e1 = 0.5 * p.m * p.v0 * p.v0 + p.m * G * p.h;
      const xm = (p.m * G + Math.sqrt((p.m * G) ** 2 + 2 * p.k * e1)) / p.k;
      tItems = [{ l: "Hit Speed", v: `${vh.toFixed(2)} m/s`, c: "color-blue" }, { l: "Depression x", v: `${xm.toFixed(2)} m`, c: "color-green" }, { l: "Spring U_s", v: `${(0.5 * p.k * xm * xm).toFixed(0)} J`, c: "color-orange" }];
      pItems = [{ l: "Hit Speed", v: `${vh.toFixed(2)} m/s`, c: "color-blue" }, { l: "Max Stretch", v: `${(xm * 100).toFixed(0)} cm`, c: "color-green" }];
      eq = `<div>½kx² = mg(h + x) + ½mv₀²</div>`;
    } else if (state.code === "EN-F-01") {
      const rad = (p.angle * Math.PI) / 180;
      const vsq = Math.max(0, 2 * G * p.L * (Math.sin(rad) - p.muK * Math.cos(rad)));
      const vb = Math.sqrt(vsq);
      const df = p.muK > 0 ? vsq / (2 * p.muK * G) : 0;
      tItems = [{ l: "Base Speed", v: `${vb.toFixed(1)} m/s`, c: "color-blue" }, { l: "Flat Glide", v: `${df.toFixed(0)} m`, c: "color-green" }, { l: "μ_k", v: p.muK.toFixed(2), c: "color-orange" }];
      pItems = [{ l: "v_base", v: `${vb.toFixed(1)} m/s`, c: "color-blue" }, { l: "Level Glide", v: `${df.toFixed(0)} m`, c: "color-green" }];
      eq = `<div>U_g = E_th(ramp) + E_th(flat)</div>`;
    } else if (state.code === "EN-F-02") {
      const rad = (p.angle * Math.PI) / 180;
      const wg = p.m * G * p.d * Math.sin(rad);
      const wf = p.muK * p.m * G * Math.cos(rad) * p.d;
      tItems = [{ l: "ΔU_g", v: `${(wg / 1000).toFixed(0)} kJ`, c: "color-orange" }, { l: "Thermal E_th", v: `${(wf / 1000).toFixed(0)} kJ`, c: "color-blue" }, { l: "Total W_min", v: `${((wg + wf) / 1000).toFixed(0)} kJ`, c: "color-green" }];
      pItems = [{ l: "Total Work", v: `${((wg + wf) / 1000).toFixed(0)} kJ`, c: "color-green" }, { l: "In MJ", v: `${((wg + wf) / 1e6).toFixed(2)} MJ`, c: "color-blue" }];
      eq = `<div>W_min = mgd(sinθ + μ_k cosθ)</div>`;
    } else if (state.code === "EN-P-01") {
      const w = p.m * G * p.h;
      const tl = w / p.watts;
      tItems = [{ l: "Work mgh", v: `${(w / 1000).toFixed(1)} kJ`, c: "color-blue" }, { l: "Power P", v: `${p.watts} W`, c: "color-orange" }, { l: "Lift Time", v: `${tl.toFixed(1)} s`, c: "color-green" }];
      pItems = [{ l: "Lift Time", v: `${tl.toFixed(1)} s`, c: "color-green" }, { l: "Work Done", v: `${(w / 1000).toFixed(1)} kJ`, c: "color-blue" }];
      eq = `<div>t = mgh / P = ${tl.toFixed(1)} s</div>`;
    } else if (state.code === "EN-C-04") {
      const e = p.m * G * p.h;
      const we = p.includeEarth >= 0.5;
      tItems = [{ l: "System", v: we ? "Block+Earth" : "Block Only", c: "color-blue" }, { l: "W_ext", v: we ? "0 J" : `+${e.toFixed(0)} J`, c: "color-orange" }, { l: "Final KE", v: `${e.toFixed(0)} J`, c: "color-green" }];
      pItems = [{ l: "Final Speed", v: `${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, c: "color-green" }, { l: "Initial U_g", v: we ? `${e.toFixed(0)} J` : "None (ext)", c: "color-blue" }];
      eq = we ? `<div>U_g → KE (W_ext = 0)</div>` : `<div>E_i = 0, W_ext = +mgh → KE</div>`;
    } else if (state.code === "EN-S-03") {
      const es = p.m * G * p.h;
      const el = p.muK * p.m * G * p.dRough;
      const xc = Math.sqrt((2 * Math.max(0, es - el)) / p.k);
      tItems = [{ l: "Initial U_g", v: `${es.toFixed(1)} J`, c: "color-orange" }, { l: "Thermal E_th", v: `${el.toFixed(1)} J`, c: "color-blue" }, { l: "Spring x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Max Comp. x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring U_s", v: `${Math.max(0, es - el).toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>½kx² = mgh − μ_k mg d</div>`;
    } else {
      const w = (p.kgPerMin * G * p.h) / 60;
      tItems = [{ l: "Flow Rate", v: `${p.kgPerMin} kg/min`, c: "color-blue" }, { l: "Height h", v: `${p.h} m`, c: "color-orange" }, { l: "Output Power", v: `${w.toFixed(2)} W`, c: "color-green" }];
      pItems = [{ l: "Motor Rating", v: `${w.toFixed(2)} W`, c: "color-green" }, { l: "Work / min", v: `${(p.kgPerMin * G * p.h).toFixed(0)} J`, c: "color-blue" }];
      eq = `<div>P = (m/60) · g · h = ${w.toFixed(2)} W</div>`;
    }

    els.telemetry.innerHTML = tItems.map((i) => `<div class="telemetry-item"><span class="telemetry-label">${i.l}</span><span class="telemetry-value ${i.c}">${i.v}</span></div>`).join("");
    els.predGrid.innerHTML = pItems.map((i) => `<div class="pred-box"><span class="pred-label">${i.l}</span><span class="pred-value ${i.c}">${i.v}</span></div>`).join("");
    els.eqBox.innerHTML = eq;
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.fillStyle = "#f8fbff";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const p = def.params;
    const prog = Math.min(1, state.t / Math.max(0.1, state.totalTime));
    const decel = prog * (2 - prog);

    if (state.code === "EN-W-01") {
      // Skidding car with dark skid marks + live KE → E_th bars
      const roadY = 300;
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, roadY, LOGICAL_W, 100);
      const startX = 130;
      const stopX = 630;
      const cx = startX + (stopX - startX) * decel;
      // Skid marks behind tires
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(startX - 18, roadY + 2);
      ctx.lineTo(cx - 18, roadY + 2);
      ctx.stroke();

      // Car
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(cx - 34, roadY - 26, 68, 22, 6);
      ctx.fill();
      [cx - 18, cx + 18].forEach((wx) => {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(wx, roadY - 4, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      const keFrac = Math.max(0, 1 - decel);
      drawEnergyBars([
        { label: "KE", val: keFrac, max: 1, color: "#2563eb" },
        { label: "E_th", val: decel, max: 1, color: "#ea580c" },
        { label: "Tot", val: 1, max: 1, color: "#059669" },
      ]);
      drawPill(`Skid Distance d = ${p.d} m`, (startX + stopX) / 2, roadY + 42, "#0f172a");
      return;
    }

    if (state.code === "EN-W-02") {
      // Baseball hitting fielder's glove
      const midY = 230;
      const hitStart = 500;
      const ballX = prog < 0.55 ? 110 + (hitStart - 110) * (prog / 0.55) : hitStart + 72 * ((prog - 0.55) / 0.45);
      const gloveX = prog < 0.55 ? hitStart + 14 : hitStart + 14 + 72 * ((prog - 0.55) / 0.45);

      ctx.fillStyle = "#92400e";
      ctx.beginPath();
      ctx.roundRect(gloveX, midY - 44, 34, 88, 14);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ballX, midY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const stopFrac = prog < 0.55 ? 0 : (prog - 0.55) / 0.45;
      drawEnergyBars([
        { label: "KE", val: 1 - stopFrac, max: 1, color: "#2563eb" },
        { label: "|W|", val: stopFrac, max: 1, color: "#ea580c" },
      ]);
      drawPill(`Glove give d = ${p.dCm} cm`, hitStart + 50, midY + 72, "#047857");
      return;
    }

    if (state.code === "EN-W-03") {
      // Interactive F-x Work Area graph
      const gx = 80, gy = 48, gw = 750, gh = 290;
      const toX = (x) => gx + (x / 15) * gw;
      const toY = (f) => gy + gh - ((f - (-450)) / 1100) * gh;
      const zY = toY(0);

      const fAt = (x) => (x < 3 ? (x / 3) * p.fPeak : x < 7 ? p.fPeak : x < 10 ? p.fPeak * (1 - (x - 7) / 3) : x < 12.5 ? ((x - 10) / 2.5) * p.fNeg : p.fNeg * (1 - (x - 12.5) / 2.5));
      const curX = prog * 15;

      // Shaded signed work area
      const steps = 120;
      for (let i = 0; i < steps; i++) {
        const x1 = (i / steps) * curX;
        const x2 = ((i + 1) / steps) * curX;
        const fm = fAt((x1 + x2) / 2);
        ctx.fillStyle = fm >= 0 ? "rgba(37,99,235,0.24)" : "rgba(234,88,12,0.28)";
        ctx.beginPath();
        ctx.moveTo(toX(x1), zY);
        ctx.lineTo(toX(x1), toY(fAt(x1)));
        ctx.lineTo(toX(x2), toY(fAt(x2)));
        ctx.lineTo(toX(x2), zY);
        ctx.closePath();
        ctx.fill();
      }

      // Axes
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.moveTo(gx, zY);
      ctx.lineTo(gx + gw, zY);
      ctx.stroke();

      // Curve
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      [0, 3, 7, 10, 12.5, 15].forEach((x, idx) => {
        if (idx === 0) ctx.moveTo(toX(x), toY(fAt(x)));
        else ctx.lineTo(toX(x), toY(fAt(x)));
      });
      ctx.stroke();
      drawPill("x = 10 m (+Work)", toX(5), gy + 20, "#1d4ed8");
      drawPill("10 → 15 m (−Work)", toX(12.5), zY + 54, "#c2410c");
      return;
    }

    if (state.code === "EN-C-01") {
      // Roller coaster track h1 -> h2 -> h3
      const baseY = 350;
      const toY = (h) => baseY - (h / Math.max(35, p.h1 * 1.15)) * 270;
      const pts = [];
      for (let i = 0; i <= 100; i++) {
        const u = i / 100;
        let h;
        if (u < 0.5) {
          const f = u / 0.5;
          h = p.h1 - (p.h1 - p.h2) * (0.5 - 0.5 * Math.cos(Math.PI * f));
        } else if (state.code === "EN-C-04") {
      const e = p.m * G * p.h;
      const we = p.includeEarth >= 0.5;
      tItems = [{ l: "System", v: we ? "Block+Earth" : "Block Only", c: "color-blue" }, { l: "W_ext", v: we ? "0 J" : `+${e.toFixed(0)} J`, c: "color-orange" }, { l: "Final KE", v: `${e.toFixed(0)} J`, c: "color-green" }];
      pItems = [{ l: "Final Speed", v: `${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, c: "color-green" }, { l: "Initial U_g", v: we ? `${e.toFixed(0)} J` : "None (ext)", c: "color-blue" }];
      eq = we ? `<div>U_g → KE (W_ext = 0)</div>` : `<div>E_i = 0, W_ext = +mgh → KE</div>`;
    } else if (state.code === "EN-S-03") {
      const es = p.m * G * p.h;
      const el = p.muK * p.m * G * p.dRough;
      const xc = Math.sqrt((2 * Math.max(0, es - el)) / p.k);
      tItems = [{ l: "Initial U_g", v: `${es.toFixed(1)} J`, c: "color-orange" }, { l: "Thermal E_th", v: `${el.toFixed(1)} J`, c: "color-blue" }, { l: "Spring x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Max Comp. x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring U_s", v: `${Math.max(0, es - el).toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>½kx² = mgh − μ_k mg d</div>`;
    } else {
          const f = (u - 0.5) / 0.5;
          h = p.h2 + (p.h3 - p.h2) * (0.5 - 0.5 * Math.cos(Math.PI * f));
        }
        pts.push({ x: 80 + u * 560, y: toY(h), h });
      }
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      const cur = pts[Math.min(100, Math.round(prog * 100))];
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(cur.x, cur.y - 10, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      const ug = cur.h;
      const ke = Math.max(0, p.h1 - cur.h);
      drawEnergyBars([
        { label: "KE", val: ke, max: p.h1, color: "#2563eb" },
        { label: "U_g", val: ug, max: p.h1, color: "#ea580c" },
        { label: "E_tot", val: p.h1, max: p.h1, color: "#059669" },
      ]);
      drawPill(`h = ${cur.h.toFixed(1)} m`, cur.x, cur.y - 30, "#0f172a");
      return;
    }

    if (state.code === "EN-C-02") {
      // Loop-the-Loop coaster
      const baseY = 345;
      const scale = 250 / Math.max(p.h, 2.6 * p.r);
      const Rpx = p.r * scale;
      const loopCx = 460;
      const loopCy = baseY - Rpx;
      const startY = baseY - p.h * scale;
      const ok = p.h >= 2.5 * p.r;

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(90, startY);
      ctx.quadraticCurveTo(220, baseY, loopCx, baseY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(loopCx, loopCy, Rpx, 0, Math.PI * 2);
      ctx.stroke();

      let cx, cy, curH;
      if (prog < 0.4) {
        const f = prog / 0.4;
        cx = 90 + (loopCx - 90) * f;
        cy = startY + (baseY - startY) * (f * f);
        curH = (baseY - cy) / scale;
      } else if (state.code === "EN-C-04") {
      const e = p.m * G * p.h;
      const we = p.includeEarth >= 0.5;
      tItems = [{ l: "System", v: we ? "Block+Earth" : "Block Only", c: "color-blue" }, { l: "W_ext", v: we ? "0 J" : `+${e.toFixed(0)} J`, c: "color-orange" }, { l: "Final KE", v: `${e.toFixed(0)} J`, c: "color-green" }];
      pItems = [{ l: "Final Speed", v: `${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, c: "color-green" }, { l: "Initial U_g", v: we ? `${e.toFixed(0)} J` : "None (ext)", c: "color-blue" }];
      eq = we ? `<div>U_g → KE (W_ext = 0)</div>` : `<div>E_i = 0, W_ext = +mgh → KE</div>`;
    } else if (state.code === "EN-S-03") {
      const es = p.m * G * p.h;
      const el = p.muK * p.m * G * p.dRough;
      const xc = Math.sqrt((2 * Math.max(0, es - el)) / p.k);
      tItems = [{ l: "Initial U_g", v: `${es.toFixed(1)} J`, c: "color-orange" }, { l: "Thermal E_th", v: `${el.toFixed(1)} J`, c: "color-blue" }, { l: "Spring x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Max Comp. x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring U_s", v: `${Math.max(0, es - el).toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>½kx² = mgh − μ_k mg d</div>`;
    } else {
        const f = (prog - 0.4) / 0.6;
        const maxAng = ok ? Math.PI * 2 : Math.PI * 0.82;
        const ang = Math.PI / 2 - f * maxAng;
        cx = loopCx + Rpx * Math.cos(ang);
        cy = loopCy + Rpx * Math.sin(ang);
        curH = Math.max(0, (baseY - cy) / scale);
      }

      ctx.fillStyle = ok ? "#2563eb" : "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      drawEnergyBars([
        { label: "KE", val: Math.max(0, p.h - curH), max: p.h, color: "#2563eb" },
        { label: "U_g", val: curH, max: p.h, color: "#ea580c" },
      ]);
      drawPill(ok ? `Clears loop! h (${p.h}) ≥ 2.5R (${(2.5 * p.r).toFixed(0)})` : `Too low! Need h ≥ ${(2.5 * p.r).toFixed(0)} m`, 340, 34, ok ? "#047857" : "#b91c1c");
      return;
    }

    if (state.code === "EN-C-03") {
      // Cliff launch energy shortcut
      const groundY = 340;
      const cliffY = 140;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(0, cliffY, 170, groundY - cliffY);
      ctx.fillStyle = "#4eaa55";
      ctx.fillRect(0, groundY, LOGICAL_W, 60);

      const bx = 160 + 460 * prog;
      const rad = (p.angle * Math.PI) / 180;
      const arcBoost = Math.sin(rad) * 140 * prog * (1 - prog);
      const by = cliffY + (groundY - cliffY) * (prog * prog) - arcBoost;
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(bx, Math.min(groundY - 10, by), 11, 0, Math.PI * 2);
      ctx.fill();

      const curH = Math.max(0, ((groundY - by) / (groundY - cliffY)) * p.h);
      const eTot = 0.5 * p.v0 * p.v0 + G * p.h;
      const ug = G * curH;
      drawEnergyBars([
        { label: "KE", val: eTot - ug, max: eTot, color: "#2563eb" },
        { label: "U_g", val: ug, max: eTot, color: "#ea580c" },
        { label: "Tot", val: eTot, max: eTot, color: "#059669" },
      ]);
      return;
    }

    if (state.code === "EN-S-01" || state.code === "EN-S-02") {
      // Vertical spring launcher or trampoline compression
      const floorY = 350;
      const cx = 360;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(180, floorY, 360, 22);

      const isLaunch = state.code === "EN-S-01";
      const springComp = isLaunch ? Math.max(0, 1 - prog * 3.5) : Math.max(0, (prog - 0.5) * 2);
      const springTop = floorY - 85 + springComp * 48;

      // Coiled spring zig-zag
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, floorY);
      const coils = 7;
      for (let i = 1; i <= coils; i++) {
        const sy = floorY - (i / coils) * (floorY - springTop);
        ctx.lineTo(cx + (i % 2 === 0 ? -18 : 18), sy);
      }
      ctx.lineTo(cx, springTop);
      ctx.stroke();

      const ballY = isLaunch
        ? springTop - 16 - (prog > 0.28 ? Math.sin(((prog - 0.28) / 0.72) * Math.PI * 0.5) * 185 : 0)
        : prog < 0.5
        ? 68 + (springTop - 16 - 68) * ((prog / 0.5) ** 2)
        : springTop - 16;

      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(cx, ballY, 16, 0, Math.PI * 2);
      ctx.fill();

      const usFrac = springComp * springComp;
      const ugFrac = Math.max(0, (floorY - 95 - ballY) / 185);
      const keFrac = Math.max(0, 1 - usFrac - ugFrac);
      drawEnergyBars([
        { label: "U_s", val: usFrac, max: 1, color: "#059669" },
        { label: "KE", val: keFrac, max: 1, color: "#2563eb" },
        { label: "U_g", val: ugFrac, max: 1, color: "#ea580c" },
      ]);
      return;
    }

    if (state.code === "EN-F-01" || state.code === "EN-F-02") {
      // Skier / ramp with friction
      const baseY = 340;
      const rad = (p.angle * Math.PI) / 180;
      const topX = 110;
      const rampW = 260;
      const topY = baseY - rampW * Math.tan(rad);

      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(topX + rampW, baseY);
      ctx.lineTo(topX, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(topX + rampW, baseY);
      ctx.lineTo(840, baseY);
      ctx.stroke();

      let bx, by, ethFrac, ugFrac;
      if (state.code === "EN-F-01") {
        if (prog < 0.45) {
          const f = prog / 0.45;
          bx = topX + rampW * (f * f);
          by = topY + (baseY - topY) * (f * f);
          ugFrac = 1 - f * f;
          ethFrac = 0.22 * (f * f);
        } else if (state.code === "EN-C-04") {
      const e = p.m * G * p.h;
      const we = p.includeEarth >= 0.5;
      tItems = [{ l: "System", v: we ? "Block+Earth" : "Block Only", c: "color-blue" }, { l: "W_ext", v: we ? "0 J" : `+${e.toFixed(0)} J`, c: "color-orange" }, { l: "Final KE", v: `${e.toFixed(0)} J`, c: "color-green" }];
      pItems = [{ l: "Final Speed", v: `${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, c: "color-green" }, { l: "Initial U_g", v: we ? `${e.toFixed(0)} J` : "None (ext)", c: "color-blue" }];
      eq = we ? `<div>U_g → KE (W_ext = 0)</div>` : `<div>E_i = 0, W_ext = +mgh → KE</div>`;
    } else if (state.code === "EN-S-03") {
      const es = p.m * G * p.h;
      const el = p.muK * p.m * G * p.dRough;
      const xc = Math.sqrt((2 * Math.max(0, es - el)) / p.k);
      tItems = [{ l: "Initial U_g", v: `${es.toFixed(1)} J`, c: "color-orange" }, { l: "Thermal E_th", v: `${el.toFixed(1)} J`, c: "color-blue" }, { l: "Spring x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Max Comp. x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring U_s", v: `${Math.max(0, es - el).toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>½kx² = mgh − μ_k mg d</div>`;
    } else {
          const f = (prog - 0.45) / 0.55;
          const df = f * (2 - f);
          bx = topX + rampW + 310 * df;
          by = baseY;
          ugFrac = 0;
          ethFrac = 0.22 + 0.78 * df;
        }
      } else if (state.code === "EN-C-04") {
      const e = p.m * G * p.h;
      const we = p.includeEarth >= 0.5;
      tItems = [{ l: "System", v: we ? "Block+Earth" : "Block Only", c: "color-blue" }, { l: "W_ext", v: we ? "0 J" : `+${e.toFixed(0)} J`, c: "color-orange" }, { l: "Final KE", v: `${e.toFixed(0)} J`, c: "color-green" }];
      pItems = [{ l: "Final Speed", v: `${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, c: "color-green" }, { l: "Initial U_g", v: we ? `${e.toFixed(0)} J` : "None (ext)", c: "color-blue" }];
      eq = we ? `<div>U_g → KE (W_ext = 0)</div>` : `<div>E_i = 0, W_ext = +mgh → KE</div>`;
    } else if (state.code === "EN-S-03") {
      const es = p.m * G * p.h;
      const el = p.muK * p.m * G * p.dRough;
      const xc = Math.sqrt((2 * Math.max(0, es - el)) / p.k);
      tItems = [{ l: "Initial U_g", v: `${es.toFixed(1)} J`, c: "color-orange" }, { l: "Thermal E_th", v: `${el.toFixed(1)} J`, c: "color-blue" }, { l: "Spring x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Max Comp. x", v: `${(xc * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring U_s", v: `${Math.max(0, es - el).toFixed(1)} J`, c: "color-blue" }];
      eq = `<div>½kx² = mgh − μ_k mg d</div>`;
    } else {
        bx = topX + rampW * (1 - prog);
        by = baseY - (baseY - topY) * prog;
        ugFrac = prog * 0.65;
        ethFrac = prog * 0.35;
      }

      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(bx, by - 12, 11, 0, Math.PI * 2);
      ctx.fill();
      drawEnergyBars([
        { label: "U_g", val: ugFrac, max: 1, color: "#ea580c" },
        { label: "KE", val: Math.max(0, 1 - ugFrac - ethFrac), max: 1, color: "#2563eb" },
        { label: "E_th", val: ethFrac, max: 1, color: "#dc2626" },
      ]);
      return;
    }

    if (state.code === "EN-C-04") {
      // System Choice: Block-Only vs Block+Earth
      const baseY = 340, topX = 120, topY = 120, botX = 480;
      const we = p.includeEarth >= 0.5;
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(botX, baseY);
      ctx.lineTo(topX, baseY);
      ctx.closePath();
      ctx.fill();
      const bx = topX + (botX - topX) * (prog * prog);
      const by = topY + (baseY - topY) * (prog * prog);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(bx, by - 12, 12, 0, Math.PI * 2);
      ctx.fill();
      const keFrac = prog * prog;
      drawEnergyBars(
        we
          ? [{ label: "U_g", val: 1 - keFrac, max: 1, color: "#ea580c" }, { label: "KE", val: keFrac, max: 1, color: "#2563eb" }, { label: "W_ext", val: 0, max: 1, color: "#94a3b8" }]
          : [{ label: "U_g", val: 0, max: 1, color: "#94a3b8" }, { label: "W_ext", val: keFrac, max: 1, color: "#059669" }, { label: "KE", val: keFrac, max: 1, color: "#2563eb" }]
      );
      drawPill(we ? "System: Block + Earth (U_g → KE)" : "System: Block ONLY (W_ext → KE)", 340, 38, we ? "#1d4ed8" : "#047857");
      return;
    }

    if (state.code === "EN-S-03") {
      // 2025 Q2: Ramp → rough patch → horizontal spring compression
      const baseY = 335, topX = 95, topY = 140, footX = 295, wallX = 635;
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(footX, baseY);
      ctx.lineTo(topX, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(footX, baseY);
      ctx.lineTo(wallX, baseY);
      ctx.stroke();
      ctx.fillStyle = "#334155";
      ctx.fillRect(wallX, 245, 16, baseY - 245);
      // Rough patch highlight
      ctx.fillStyle = "rgba(234,88,12,0.28)";
      ctx.fillRect(footX + 10, baseY - 4, 150, 8);

      let bx, by, ugF = 0, ethF = 0, usF = 0;
      const lossRatio = Math.min(0.85, (p.muK * p.dRough) / Math.max(0.5, p.h));
      if (prog < 0.4) {
        const f = prog / 0.4;
        bx = topX + (footX - topX) * (f * f);
        by = topY + (baseY - topY) * (f * f);
        ugF = 1 - f * f;
      } else if (prog < 0.72) {
        const f = (prog - 0.4) / 0.32;
        bx = footX + 210 * f;
        by = baseY;
        ethF = lossRatio * f;
      } else {
        const f = (prog - 0.72) / 0.28;
        bx = footX + 210 + 70 * Math.sin(f * Math.PI * 0.5);
        by = baseY;
        ethF = lossRatio;
        usF = (1 - lossRatio) * Math.sin(f * Math.PI * 0.5);
      }

      // Horizontal spring from wall to bx+16 (when touching)
      const springLeft = Math.max(footX + 225, bx + 16);
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wallX, baseY - 16);
      for (let i = 1; i <= 7; i++) {
        const sx = wallX - (i / 7) * (wallX - springLeft);
        ctx.lineTo(sx, baseY - 16 + (i % 2 === 0 ? -9 : 9));
      }
      ctx.lineTo(springLeft, baseY - 16);
      ctx.stroke();

      ctx.fillStyle = "#2563eb";
      ctx.fillRect(bx - 16, by - 32, 32, 32);
      drawEnergyBars([
        { label: "U_g", val: ugF, max: 1, color: "#ea580c" },
        { label: "KE", val: Math.max(0, 1 - ugF - ethF - usF), max: 1, color: "#2563eb" },
        { label: "U_s", val: usF, max: 1, color: "#059669" },
        { label: "E_th", val: ethF, max: 1, color: "#dc2626" },
      ]);
      return;
    }

    // EN-P-01 & EN-P-02: Motor / Pump lifting
    const groundY = 345;
    const topY = 75;
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(0, groundY, LOGICAL_W, 55);
    ctx.fillStyle = "#334155";
    ctx.fillRect(360, 26, 180, 22);
    const loadY = groundY - 34 - prog * (groundY - topY - 40);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(450, 48);
    ctx.lineTo(450, loadY - 24);
    ctx.stroke();

    ctx.fillStyle = state.code === "EN-P-01" ? "#2563eb" : "#0284c7";
    ctx.beginPath();
    ctx.roundRect(410, loadY - 24, 80, 52, 8);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(state.code === "EN-P-01" ? `${p.m} kg` : `${p.kgPerMin} kg`, 450, loadY + 6);
    drawEnergyBars([
      { label: "U_g", val: prog, max: 1, color: "#059669" },
      { label: "Work", val: prog, max: 1, color: "#2563eb" },
    ]);
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.enSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    loadProblem(SECTIONS[secKey].problems[0].code);
  }

  function loadProblem(code) {
    const secKey = CODE_TO_SECTION[code];
    if (!secKey) return;
    state.section = secKey;
    state.code = code;
    state.t = 0;
    state.playing = false;
    state.lastTs = null;
    def = buildProblem(code);
    state.totalTime = def.totalTime;

    els.secTabs.forEach((t) => {
      const act = t.dataset.enSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    renderSubBar();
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
    state.t += dt;
    if (state.t >= state.totalTime) {
      state.t = state.totalTime;
      state.playing = false;
      state.lastTs = null;
    }
    updateReadouts();
    draw();
    if (state.playing) requestAnimationFrame(tick);
  }

  els.playBtn.addEventListener("click", () => {
    if (state.playing) { state.playing = false; state.lastTs = null; updateReadouts(); return; }
    if (state.t >= state.totalTime) state.t = 0;
    state.playing = true;
    state.lastTs = null;
    updateReadouts();
    requestAnimationFrame(tick);
  });

  els.resetBtn.addEventListener("click", () => { state.playing = false; state.t = 0; state.lastTs = null; updateReadouts(); draw(); });

  function randomizeForDifficulty() {
    const p = def.params;
    const pickD = (easyArr, medArr, hardArr, avoid) =>
      window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pick(medArr, avoid);
    let c = null;
    if (state.code === "EN-W-01") {
      c = { d: pickD([40, 50, 100], [40, 60, 88, 110, 140], [54, 78, 116, 152], p.d), muK: pickD([0.2, 0.5], [0.3, 0.42, 0.55, 0.7], [0.28, 0.46, 0.62, 0.78], p.muK) };
    } else if (state.code === "EN-W-02") {
      c = { m: pickD([0.1, 0.2], [0.1, 0.14, 0.2, 0.3], [0.12, 0.16, 0.24, 0.35], p.m), v0: pickD([20, 30, 40], [20, 28, 35, 42], [23, 31, 38, 46], p.v0), dCm: pickD([10, 20, 25], [12, 20, 25, 35], [14, 18, 28, 38], p.dCm) };
    } else if (state.code === "EN-W-03") {
      c = { fPeak: pickD([200, 400], [200, 300, 400, 500], [240, 360, 480, 560], p.fPeak), fNeg: pickD([0, -100], [-100, -200, -300], [-140, -240, -340], p.fNeg) };
    } else if (state.code === "EN-C-01") {
      c = { h1: pickD([30, 40, 50], [25, 30, 40, 50], [34, 42, 52, 58], p.h1), h2: pickD([0, 10], [5, 10, 12, 16], [6, 11, 15, 19], p.h2), h3: pickD([15, 20], [18, 22, 25, 32], [21, 27, 34, 41], p.h3) };
    } else if (state.code === "EN-C-02") {
      c = { r: pickD([4, 10], [6, 8, 10, 14], [7, 11, 13, 17], p.r), h: pickD([15, 25, 30], [16, 22, 25, 32, 40], [17, 26, 33, 43], p.h) };
    } else if (state.code === "EN-C-03") {
      c = { h: pickD([45, 80, 100], [80, 150, 265, 320], [115, 195, 275, 340], p.h), v0: pickD([20, 40, 60], [40, 90, 140, 185], [55, 115, 165, 210], p.v0), angle: pickD([0, 30, 45], [-30, 0, 30, 45, 60], [-45, -15, 25, 55, 70], p.angle) };
    } else if (state.code === "EN-S-01") {
      c = { k: pickD([400, 800, 1000], [500, 750, 900, 1400], [640, 960, 1250, 1650], p.k), x: pickD([0.1, 0.2], [0.1, 0.15, 0.2, 0.25], [0.12, 0.18, 0.24, 0.28], p.x), m: pickD([0.2, 0.5], [0.2, 0.3, 0.5, 0.8], [0.25, 0.38, 0.62, 0.85], p.m) };
    } else if (state.code === "EN-S-02") {
      c = { m: pickD([50, 60, 80], [55, 65, 75, 90], [58, 72, 84, 96], p.m), h: pickD([2, 4], [2, 3, 4.5, 6], [2.5, 3.8, 5.2, 6.8], p.h), v0: pickD([0, 2, 4], [2, 4, 5, 7], [3.5, 5.5, 6.8, 8.5], p.v0), k: pickD([40000, 50000], [30000, 45000, 52000, 70000], [34000, 48000, 62000, 78000], p.k) };
    } else if (state.code === "EN-F-01") {
      c = { angle: pickD([15, 30], [12, 16, 20, 26, 30], [14, 19, 24, 32], p.angle), L: pickD([50, 100], [60, 80, 100, 130], [65, 95, 125, 145], p.L), muK: pickD([0, 0.05], [0.05, 0.09, 0.12, 0.16], [0.08, 0.13, 0.18, 0.22], p.muK) };
    } else if (state.code === "EN-F-02") {
      c = { m: pickD([400, 500, 1000], [300, 600, 1000, 1200], [450, 750, 1150, 1400], p.m), d: pickD([100, 200], [100, 200, 300, 350], [140, 240, 320, 380], p.d), angle: pickD([15, 30], [10, 15, 17.5, 22], [12.5, 18.5, 23.5, 28], p.angle), muK: pickD([0.1, 0.2], [0.1, 0.2, 0.25, 0.35], [0.16, 0.24, 0.32, 0.4], p.muK) };
    } else if (state.code === "EN-P-01") {
      c = { m: pickD([100, 200, 300], [150, 220, 285, 360], [175, 265, 340, 420], p.m), h: pickD([10, 20], [10, 14, 16, 22], [12, 17, 23, 28], p.h), watts: pickD([1000, 2000], [1000, 1500, 1750, 2500], [1250, 1850, 2400, 3100], p.watts) };
    } else if (state.code === "EN-C-04") {
      c = { m: pickD([2, 5, 10], [2, 4, 6, 10], [3.5, 6.5, 9.2, 12.5], p.m), h: pickD([5, 10, 20], [5, 8, 10, 15, 20], [6.5, 11.5, 16.5, 22.5], p.h), includeEarth: p.includeEarth >= 0.5 ? 0 : 1 };
    } else if (state.code === "EN-S-03") {
      c = { m: pickD([1, 2, 4], [1, 2, 3, 5], [1.5, 2.8, 4.2, 6.0], p.m), h: pickD([2, 4, 5], [2, 3, 4.5, 6], [2.6, 3.8, 5.4, 7.2], p.h), k: pickD([200, 400, 800], [250, 400, 600, 800], [320, 520, 740, 960], p.k), muK: pickD([0], [0.1, 0.15, 0.2], [0.18, 0.24, 0.3], p.muK), dRough: 2.0 };
    } else {
      c = { kgPerMin: pickD([6, 12, 24], [6, 8, 12, 20, 30], [9, 15, 22, 34], p.kgPerMin), h: pickD([5, 10], [2.5, 3.5, 5, 8, 12], [3.2, 6.4, 9.5, 13.5], p.h) };
    }

    def = buildProblem(state.code, c);
    state.totalTime = def.totalTime;
    state.t = 0;
    state.playing = false;
    renderControls();
    updateTextAndQuiz();
    updateReadouts();
    draw();
  }

  els.newBtn.addEventListener("click", randomizeForDifficulty);
  window.addEventListener("stem:difficulty-change", randomizeForDifficulty);

  els.secTabs.forEach((t) =>
    t.addEventListener("click", () => {
      loadSection(t.dataset.enSection);
      if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
    })
  );

  window.loadEnergyProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("EN-W-01");
})();
