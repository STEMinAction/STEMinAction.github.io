// STEMinAction — AP Physics 1 Unit 8: Fluids Interactive Lab
// Sections: Density & Pressure, Buoyancy (Archimedes), Continuity & Bernoulli Flow
(() => {
  const root = document.getElementById("unit-8-fluids");
  if (!root) return;

  const canvas = document.getElementById("fluCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;
  const P_ATM = 101300;

  const els = {
    secTabs: root.querySelectorAll("[data-flu-section]"),
    subBar: document.getElementById("fluSubBar"),
    codeBadge: document.getElementById("fluCodeBadge"),
    secBadge: document.getElementById("fluSecBadge"),
    title: document.getElementById("fluTitle"),
    prompt: document.getElementById("fluPrompt"),
    playBtn: document.getElementById("fluPlayBtn"),
    resetBtn: document.getElementById("fluResetBtn"),
    newBtn: document.getElementById("fluNewBtn"),
    controls: document.getElementById("fluControls"),
    telemetry: document.getElementById("fluTelemetry"),
    predGrid: document.getElementById("fluPredGrid"),
    eqBox: document.getElementById("fluEqBox"),
    quizPrompt: document.getElementById("fluQuizPrompt"),
    quizOpts: document.getElementById("fluQuizOpts"),
    quizFb: document.getElementById("fluQuizFb"),
    solDetails: document.getElementById("fluSolDetails"),
    solSummary: document.getElementById("fluSolSummary"),
    solBody: document.getElementById("fluSolBody"),
  };

  const SECTIONS = {
    pressure: {
      label: "Density & Hydrostatic Pressure",
      problems: [
        { code: "FLU-P-01", name: "Depth Pressure (P₀ + ρgh)" },
        { code: "FLU-P-02", name: "Hydraulic Lift (Pascal)" },
        { code: "FLU-P-03", name: "U-Tube Manometer (2 Fluids)" },
        { code: "FLU-P-04", name: "AP Style: Fluid Density Lab" },
      ],
    },
    buoyancy: {
      label: "Buoyancy & Archimedes",
      problems: [
        { code: "FLU-B-01", name: "Floating Submerged Fraction" },
        { code: "FLU-B-02", name: "Apparent Weight (Scale)" },
        { code: "FLU-B-03", name: "Sink vs. Float Dynamics" },
        { code: "FLU-B-04", name: "Boat Drops Anchor Paradox" },
      ],
    },
    flow: {
      label: "Continuity & Bernoulli",
      problems: [
        { code: "FLU-F-01", name: "Pipe Constriction (Venturi)" },
        { code: "FLU-F-02", name: "AP Style: Torricelli Range" },
        { code: "FLU-F-03", name: "Elevated Pipe Bernoulli" },
        { code: "FLU-F-04", name: "Airplane Wing Bernoulli Lift" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "pressure", code: "FLU-P-01", t: 0, totalTime: 3.0, playing: false, lastTs: null };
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

  function buildProblem(code, custom = null) {
    if (code === "FLU-P-01") {
      const p = custom || { rho: 1000, h: 15 };
      const pGauge = p.rho * G * p.h;
      const pAbs = P_ATM + pGauge;
      return {
        code,
        title: "Hydrostatic Depth Pressure (P = P₀ + ρgh)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "rho", label: "Fluid Density (ρ)", unit: "kg/m³", min: 700, max: 1400, step: 25 },
          { key: "h", label: "Depth (h)", unit: "m", min: 1, max: 40, step: 1 },
        ],
        promptHTML: `<p>A pressure sensor dives to depth <strong>h = ${p.h} m</strong> inside a fluid of density <strong>ρ = ${p.rho} kg/m&sup3;</strong> (open to atmosphere <strong>P₀ = 101.3 kPa</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) gauge pressure <strong>ρgh</strong>, and (b) total absolute pressure <strong>P = P₀ + ρgh</strong>.</p>`,
        quiz: {
          promptHTML: `Two tanks (one narrow cylinder, one wide pool) hold water to the <strong>exact same depth h = 10 m</strong>. Which has higher pressure at the bottom?`,
          options: [
            { label: "Wide pool (more total water)", correct: false },
            { label: "Narrow cylinder", correct: false },
            { label: "Exact same pressure!", correct: true },
            { label: "Depends on tank wall thickness", correct: false },
          ],
          correctMsg: "Hydrostatic paradox mastered! P = P₀ + ρgh depends ONLY on fluid density ρ and vertical depth h — never container shape or width!",
          wrongMsg: "Pressure at depth h is P = P₀ + ρgh — container width and total volume do NOT matter!",
        },
        solHTML: `<p class="mono-block">
          P<sub>gauge</sub> = ρgh = (${p.rho})(9.8)(${p.h}) = <strong>${(pGauge / 1000).toFixed(1)} kPa</strong><br />
          P<sub>abs</sub> = 101.3 + ${(pGauge / 1000).toFixed(1)} = <strong>${(pAbs / 1000).toFixed(1)} kPa</strong> (${(pAbs / P_ATM).toFixed(2)} atm)
        </p>`,
        telemetry: (prog) => {
          const curH = p.h * prog;
          const curP = P_ATM + p.rho * G * curH;
          return [
            { label: "Depth h(t)", val: `${curH.toFixed(1)} m` },
            { label: "Gauge ρgh", val: `${((p.rho * G * curH) / 1000).toFixed(1)} kPa` },
            { label: "Total P", val: `${(curP / 1000).toFixed(1)} kPa` },
          ];
        },
        preds: [
          { label: "Gauge Pressure", val: `${(pGauge / 1000).toFixed(1)} kPa` },
          { label: "Absolute P", val: `${(pAbs / 1000).toFixed(1)} kPa` },
        ],
        eq: `P = P₀ + ρgh = ${(pAbs / 1000).toFixed(1)} kPa`,
      };
    }

    if (code === "FLU-P-02") {
      const p = custom || { f1: 200, r1: 0.05, r2: 0.25 };
      const ratio = (p.r2 * p.r2) / (p.r1 * p.r1);
      const f2 = p.f1 * ratio;
      return {
        code,
        title: "Hydraulic Car Lift — Pascal's Principle (F₁/A₁ = F₂/A₂)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "f1", label: "Input Force (F₁)", unit: "N", min: 50, max: 600, step: 25 },
          { key: "r1", label: "Small Piston (r₁)", unit: "m", min: 0.02, max: 0.12, step: 0.01 },
          { key: "r2", label: "Large Piston (r₂)", unit: "m", min: 0.15, max: 0.5, step: 0.05 },
        ],
        promptHTML: `<p>You push down with <strong>F₁ = ${p.f1} N</strong> on a small piston (radius <strong>r₁ = ${p.r1} m</strong>) connected to a large car-lift piston (<strong>r₂ = ${p.r2} m</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> the multiplied output lift force <strong>F₂ = F₁ (r₂ / r₁)&sup2;</strong>!</p>`,
        quiz: {
          promptHTML: `If the large piston has <strong>5× the radius</strong> of the small piston, by what factor is the force multiplied?`,
          options: [
            { label: "5×", correct: false },
            { label: "10×", correct: false },
            { label: "25× (radius squared!)", correct: true },
            { label: "1/25×", correct: false },
          ],
          correctMsg: `Spot on! Area A = πr², so 5× radius means 5² = 25× area and 25× force (F₂ = ${f2.toFixed(0)} N)!`,
          wrongMsg: "Remember A = πr²! Force scales with AREA (r₂/r₁)², not just radius!",
        },
        solHTML: `<p class="mono-block">
          F₁ / (πr₁²) = F₂ / (πr₂²) → F₂ = F₁ · (r₂ / r₁)²<br />
          Area Multiplier = (${p.r2} / ${p.r1})² = <strong>${ratio.toFixed(1)}×</strong><br />
          F₂ = ${p.f1} × ${ratio.toFixed(1)} = <strong>${f2.toFixed(0)} N</strong>
        </p>`,
        telemetry: () => [
          { label: "Input F₁", val: `${p.f1} N` },
          { label: "Multiplier", val: `${ratio.toFixed(1)}×` },
          { label: "Output F₂", val: `${f2.toFixed(0)} N` },
        ],
        preds: [
          { label: "Lift Force F₂", val: `${f2.toFixed(0)} N` },
          { label: "Max Lift Mass", val: `${(f2 / G).toFixed(0)} kg` },
        ],
        eq: `F₂ = F₁(r₂/r₁)² = ${f2.toFixed(0)} N`,
      };
    }

    if (code === "FLU-B-01") {
      const p = custom || { rhoObj: 650, rhoFlu: 1000, vol: 0.04 };
      const fracSub = Math.min(1, p.rhoObj / p.rhoFlu);
      const fb = p.rhoFlu * (fracSub * p.vol) * G;
      return {
        code,
        title: "Floating Block — Submerged Fraction (V_sub / V = ρ_obj / ρ_fluid)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "rhoObj", label: "Block Density", unit: "kg/m³", min: 200, max: 1200, step: 25 },
          { key: "rhoFlu", label: "Fluid Density", unit: "kg/m³", min: 800, max: 1400, step: 25 },
          { key: "vol", label: "Block Volume (V)", unit: "m³", min: 0.01, max: 0.1, step: 0.01 },
        ],
        promptHTML: `<p>A block (<strong>ρ<sub>obj</sub> = ${p.rhoObj} kg/m&sup3;</strong>, volume <strong>${p.vol} m&sup3;</strong>) is placed in a tank of fluid (<strong>ρ<sub>f</sub> = ${p.rhoFlu} kg/m&sup3;</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> what percentage of the block sits underwater — and see what happens when <strong>ρ<sub>obj</sub> &gt; ρ<sub>f</sub></strong>!</p>`,
        quiz: {
          promptHTML: `An iceberg (ρ = 920 kg/m³) floats in seawater (ρ = 1025 kg/m³). Roughly what percentage of the iceberg is <strong>hidden underwater</strong>?`,
          options: [
            { label: "10%", correct: false },
            { label: "50%", correct: false },
            { label: "90% (920 / 1025)", correct: true },
            { label: "100%", correct: false },
          ],
          correctMsg: "Yes! V_sub / V_tot = ρ_ice / ρ_water ≈ 90% submerged — only the top 10% pokes out!",
          wrongMsg: "For any floating object, F_b = mg → V_sub / V = ρ_obj / ρ_fluid = 920 / 1025 ≈ 90%!",
        },
        solHTML: `<p class="mono-block">
          Floating Equilibrium: ρ<sub>f</sub> V<sub>sub</sub> g = ρ<sub>obj</sub> V g<br />
          Submerged Fraction = ρ<sub>obj</sub> / ρ<sub>f</sub> = <strong>${(fracSub * 100).toFixed(1)}%</strong><br />
          Status: <strong>${p.rhoObj > p.rhoFlu ? "SINKS! (ρ_obj > ρ_fluid)" : `Floats with ${(fracSub * 100).toFixed(1)}% submerged`}</strong>
        </p>`,
        telemetry: () => [
          { label: "Submerged %", val: `${(fracSub * 100).toFixed(1)}%` },
          { label: "Buoyant F_b", val: `${fb.toFixed(1)} N` },
          { label: "Weight mg", val: `${(p.rhoObj * p.vol * G).toFixed(1)} N` },
        ],
        preds: [
          { label: "Submerged %", val: `${(fracSub * 100).toFixed(1)}%` },
          { label: "Buoyant F_b", val: `${fb.toFixed(1)} N` },
        ],
        eq: `V_sub / V = ρ_obj / ρ_fluid = ${(fracSub * 100).toFixed(1)}%`,
      };
    }

    if (code === "FLU-B-02") {
      const p = custom || { m: 5.0, vol: 0.002, rhoFlu: 1000 };
      const fg = p.m * G;
      const fb = p.rhoFlu * p.vol * G;
      const fApp = Math.max(0, fg - fb);
      return {
        code,
        title: "Apparent Weight Underwater — Spring Scale Reading (F_T = mg − F_b)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m", label: "Metal Mass (m)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "vol", label: "Volume (V)", unit: "m³", min: 0.0005, max: 0.005, step: 0.0005 },
          { key: "rhoFlu", label: "Fluid Density", unit: "kg/m³", min: 800, max: 1400, step: 50 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> metal block (volume <strong>${p.vol} m&sup3;</strong>) hangs from a spring scale and is completely submerged in fluid (<strong>ρ = ${p.rhoFlu} kg/m&sup3;</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the buoyant force <strong>F<sub>b</sub> = ρVg</strong>, and (b) the apparent weight <strong>F<sub>scale</sub> = mg &minus; F<sub>b</sub></strong>!</p>`,
        quiz: {
          promptHTML: `If you lower a completely submerged metal block <strong>twice as deep</strong> underwater, how does the <strong>buoyant force F_b</strong> change?`,
          options: [
            { label: "Doubles", correct: false },
            { label: "Stays EXACTLY the same!", correct: true },
            { label: "Halves", correct: false },
            { label: "Drops to zero", correct: false },
          ],
          correctMsg: "Classic AP Fluids trap! Both top and bottom pressure increase by the same ΔP, so ΔP_bottom−top (and F_b = ρVg) stays constant with depth!",
          wrongMsg: "Once fully submerged, F_b = ρ_fluid · V · g does NOT depend on depth!",
        },
        solHTML: `<p class="mono-block">
          Weight in air: mg = <strong>${fg.toFixed(1)} N</strong><br />
          Buoyant force: F<sub>b</sub> = ρ<sub>f</sub>Vg = (${p.rhoFlu})(${p.vol})(9.8) = <strong>${fb.toFixed(1)} N</strong><br />
          Scale reading: F<sub>T</sub> = mg − F<sub>b</sub> = <strong>${fApp.toFixed(1)} N</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Weight mg", val: `${fg.toFixed(1)} N` },
          { label: "Buoyant F_b", val: `${(prog > 0.4 ? fb : 0).toFixed(1)} N` },
          { label: "Scale Reading", val: `${(prog > 0.4 ? fApp : fg).toFixed(1)} N` },
        ],
        preds: [
          { label: "Buoyant F_b", val: `${fb.toFixed(1)} N` },
          { label: "Apparent Weight", val: `${fApp.toFixed(1)} N` },
        ],
        eq: `F_scale = mg − ρ_f V g = ${fApp.toFixed(1)} N`,
      };
    }

    if (code === "FLU-B-03") {
      const p = custom || { rhoObj: 750, rhoFlu: 1000 };
      const aUp = ((p.rhoFlu - p.rhoObj) / p.rhoObj) * G;
      return {
        code,
        title: "Released Underwater — Net Buoyancy Acceleration",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "rhoObj", label: "Ball Density", unit: "kg/m³", min: 300, max: 1600, step: 50 },
          { key: "rhoFlu", label: "Fluid Density", unit: "kg/m³", min: 800, max: 1400, step: 50 },
        ],
        promptHTML: `<p>A ball of density <strong>${p.rhoObj} kg/m&sup3;</strong> is held underwater (<strong>ρ<sub>f</sub> = ${p.rhoFlu} kg/m&sup3;</strong>) and released from rest.</p>
          <p class="prompt-question"><strong>Find:</strong> its initial vertical acceleration <strong>a = ((ρ<sub>f</sub> − ρ<sub>obj</sub>) / ρ<sub>obj</sub>) · g</strong>!</p>`,
        quiz: {
          promptHTML: `A beach ball with density <strong>½ ρ_water</strong> is released from rest underwater. What is its initial upward acceleration (neglecting drag)?`,
          options: [
            { label: "0.5g upward", correct: false },
            { label: "1.0g upward (equal to g!)", correct: true },
            { label: "2.0g upward", correct: false },
            { label: "0 m/s²", correct: false },
          ],
          correctMsg: "Yes! F_b = 2mg upward minus mg downward = +mg net → a = +g upward!",
          wrongMsg: "Compute F_net = F_b − mg = (ρ_f − ρ_obj)Vg → a = ((1 − 0.5)/0.5)g = +1.0g upward!",
        },
        solHTML: `<p class="mono-block">
          F<sub>net</sub> = F<sub>b</sub> − mg = (ρ<sub>f</sub> − ρ<sub>obj</sub>)Vg = (ρ<sub>obj</sub>V)a<br />
          a = ((${p.rhoFlu} − ${p.rhoObj}) / ${p.rhoObj}) × 9.8 = <strong>${aUp >= 0 ? "+" : ""}${aUp.toFixed(2)} m/s²</strong> (${aUp >= 0 ? "Rises!" : "Sinks!"})
        </p>`,
        telemetry: () => [
          { label: "Density Ratio", val: `${(p.rhoObj / p.rhoFlu).toFixed(2)}` },
          { label: "Initial Accel", val: `${aUp >= 0 ? "+" : ""}${aUp.toFixed(2)} m/s²` },
          { label: "Motion", val: Math.abs(aUp) < 0.05 ? "Neutral!" : aUp > 0 ? "Shoots Up!" : "Sinks Down!" },
        ],
        preds: [
          { label: "Vertical Accel", val: `${aUp >= 0 ? "+" : ""}${aUp.toFixed(2)} m/s²` },
          { label: "Direction", val: aUp > 0 ? "Upward" : aUp < 0 ? "Downward" : "Neutral" },
        ],
        eq: `a = ((ρ_f − ρ_obj)/ρ_obj)g = ${aUp.toFixed(2)} m/s²`,
      };
    }

    if (code === "FLU-F-01") {
      const p = custom || { r1: 0.06, v1: 2.0, r2: 0.03, p1Kpa: 150 };
      const v2 = p.v1 * ((p.r1 * p.r1) / (p.r2 * p.r2));
      const p2Kpa = p.p1Kpa - (0.5 * 1000 * (v2 * v2 - p.v1 * p.v1)) / 1000;
      return {
        code,
        title: "Pipe Constriction (Venturi) — Continuity + Bernoulli's Principle",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "r1", label: "Wide Radius (r₁)", unit: "m", min: 0.04, max: 0.12, step: 0.01 },
          { key: "v1", label: "Wide Speed (v₁)", unit: "m/s", min: 0.5, max: 5.0, step: 0.5 },
          { key: "r2", label: "Narrow Radius (r₂)", unit: "m", min: 0.02, max: 0.06, step: 0.005 },
          { key: "p1Kpa", label: "Wide Pressure (P₁)", unit: "kPa", min: 110, max: 250, step: 10 },
        ],
        promptHTML: `<p>Water (ρ = 1000 kg/m&sup3;) flows at <strong>v₁ = ${p.v1} m/s</strong> and <strong>P₁ = ${p.p1Kpa} kPa</strong> through a horizontal pipe (<strong>r₁ = ${p.r1} m</strong>) that narrows to <strong>r₂ = ${p.r2} m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) narrow speed <strong>v₂</strong> via continuity, and (b) narrow pressure <strong>P₂</strong> via Bernoulli&rsquo;s equation!</p>`,
        quiz: {
          promptHTML: `As water enters the <strong>narrower</strong> section of a horizontal pipe, what happens to its <strong>speed v</strong> and <strong>pressure P</strong>?`,
          options: [
            { label: "Speed increases, Pressure increases", correct: false },
            { label: "Speed increases, Pressure DECREASES!", correct: true },
            { label: "Speed decreases, Pressure increases", correct: false },
            { label: "Both stay constant", correct: false },
          ],
          correctMsg: `Spot on! Continuity forces v₂ = ${v2.toFixed(1)} m/s up, and Bernoulli (P + ½ρv² = const) forces P₂ = ${p2Kpa.toFixed(1)} kPa DOWN!`,
          wrongMsg: "Classic AP Fluids rule: Narrow pipe → Faster fluid (A₁v₁ = A₂v₂) → LOWER internal pressure (Bernoulli)!",
        },
        solHTML: `<p class="mono-block">
          1. Continuity: v₂ = v₁(r₁/r₂)² = ${p.v1}(${(p.r1 / p.r2).toFixed(2)})² = <strong>${v2.toFixed(2)} m/s</strong><br />
          2. Bernoulli: P₂ = P₁ − ½ρ(v₂² − v₁²) = <strong>${p2Kpa.toFixed(1)} kPa</strong>
        </p>`,
        telemetry: () => [
          { label: "Wide (v₁, P₁)", val: `${p.v1} m/s · ${p.p1Kpa} kPa` },
          { label: "Narrow v₂", val: `${v2.toFixed(2)} m/s` },
          { label: "Narrow P₂", val: `${p2Kpa.toFixed(1)} kPa` },
        ],
        preds: [
          { label: "Narrow Speed v₂", val: `${v2.toFixed(2)} m/s` },
          { label: "Narrow Pressure", val: `${p2Kpa.toFixed(1)} kPa` },
        ],
        eq: `A₁v₁ = A₂v₂ · P₁ + ½ρv₁² = P₂ + ½ρv₂²`,
      };
    }

    if (code === "FLU-F-02") {
      const p = custom || { h: 5.0, yHole: 3.0 };
      const vExit = Math.sqrt(2 * G * p.h);
      const tFall = Math.sqrt((2 * p.yHole) / G);
      const range = vExit * tFall;
      return {
        code,
        title: "Torricelli Tank Leak (v = √(2gh)) + Horizontal Jet Range!",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "h", label: "Water Depth Above Hole (h)", unit: "m", min: 1, max: 15, step: 0.5 },
          { key: "yHole", label: "Hole Height Above Floor (y)", unit: "m", min: 1, max: 12, step: 0.5 },
        ],
        promptHTML: `<p>An open wide water tank has a small leak <strong>h = ${p.h} m</strong> below the water surface and <strong>y = ${p.yHole} m</strong> above the floor.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) exit speed <strong>v = √(2gh)</strong> from Bernoulli&rsquo;s equation, and (b) horizontal range <strong>R = 2√(h·y)</strong>!</p>`,
        quiz: {
          promptHTML: `Why does Torricelli&rsquo;s exit speed <strong>v = √(2gh)</strong> match the exact speed of a rock dropped from height h?`,
          options: [
            { label: "Water has no pressure", correct: false },
            { label: "Both top and hole are at P_atm, so Bernoulli simplifies to ρgh = ½ρv²!", correct: true },
            { label: "The hole area is huge", correct: false },
            { label: "Buoyancy pushes the water", correct: false },
          ],
          correctMsg: `Yes! P₁ = P₂ = P_atm cancels and v₁ ≈ 0, turning Bernoulli into pure energy conservation: v = √(2gh) = ${vExit.toFixed(2)} m/s!`,
          wrongMsg: "Both open surfaces share P_atm (canceling P), leaving ρgh = ½ρv² → v = √(2gh)!",
        },
        solHTML: `<p class="mono-block">
          1. Torricelli (Bernoulli): v = √(2gh) = √(19.6 × ${p.h}) = <strong>${vExit.toFixed(2)} m/s</strong><br />
          2. Fall time: t = √(2y/g) = ${tFall.toFixed(2)} s<br />
          3. Jet Range: R = v·t = 2√(h·y) = <strong>${range.toFixed(2)} m</strong>
        </p>`,
        telemetry: () => [
          { label: "Exit Speed v", val: `${vExit.toFixed(2)} m/s` },
          { label: "Fall Time t", val: `${tFall.toFixed(2)} s` },
          { label: "Jet Range R", val: `${range.toFixed(2)} m` },
        ],
        preds: [
          { label: "Exit Speed", val: `${vExit.toFixed(2)} m/s` },
          { label: "Landing Range", val: `${range.toFixed(2)} m` },
        ],
        eq: `v = √(2gh) = ${vExit.toFixed(2)} m/s · R = 2√(hy) = ${range.toFixed(2)} m`,
      };
    }

    if (code === "FLU-P-03") {
      const p = custom || { rhoOil: 800, hOil: 0.25, rhoWater: 1000 };
      const hWater = (p.rhoOil * p.hOil) / p.rhoWater;
      const diffCm = (p.hOil - hWater) * 100;
      return {
        code,
        title: "Open U-Tube Manometer — Balancing Two Immiscible Fluids",
        params: p,
        totalTime: 2.4,
        sliders: [
          { key: "rhoOil", label: "Oil Density (ρ₁)", unit: "kg/m³", min: 600, max: 950, step: 25 },
          { key: "hOil", label: "Oil Column Height (h₁)", unit: "m", min: 0.1, max: 0.5, step: 0.05 },
          { key: "rhoWater", label: "Water Density (ρ₂)", unit: "kg/m³", min: 980, max: 1400, step: 20 },
        ],
        promptHTML: `<p>An open U-tube contains water (<strong>ρ₂ = ${p.rhoWater} kg/m³</strong>). You pour a <strong>${(p.hOil * 100).toFixed(0)} cm</strong> column of lighter oil (<strong>ρ₁ = ${p.rhoOil} kg/m³</strong>) into the left arm.</p>
          <p class="prompt-question"><strong>Find:</strong> the matching height <strong>h₂</strong> of water above the oil–water interface on the right arm!</p>`,
        quiz: {
          promptHTML: `At the horizontal level of the <strong>oil–water interface</strong>, how do the pressures in the left and right arms compare?`,
          options: [
            { label: "They are EQUAL (P_left = P_right → ρ₁gh₁ = ρ₂gh₂)", correct: true },
            { label: "The taller oil column has greater pressure", correct: false },
            { label: "The denser water arm has greater pressure", correct: false },
            { label: "Pressure only depends on tube width", correct: false },
          ],
          correctMsg: `Spot on! Same continuous fluid at the same depth means equal pressure: ρ₁h₁ = ρ₂h₂ → h₂ = ${(hWater * 100).toFixed(1)} cm (oil stands ${diffCm.toFixed(1)} cm taller)!`,
          wrongMsg: "In a static connected liquid, equal depth means equal pressure! So ρ₁gh₁ = ρ₂gh₂.",
        },
        solHTML: `<p class="mono-block">
          1. Equal pressure at interface: P₀ + ρ₁gh₁ = P₀ + ρ₂gh₂<br />
          2. h₂ = (ρ₁ / ρ₂)·h₁ = (${p.rhoOil} / ${p.rhoWater}) × ${(p.hOil * 100).toFixed(0)} cm = <strong>${(hWater * 100).toFixed(1)} cm</strong><br />
          3. Oil top sits <strong>${diffCm.toFixed(1)} cm</strong> higher than water top!
        </p>`,
        telemetry: () => [
          { label: "Oil Column h₁", val: `${(p.hOil * 100).toFixed(1)} cm` },
          { label: "Water Column h₂", val: `${(hWater * 100).toFixed(1)} cm` },
          { label: "Height Diff Δh", val: `${diffCm.toFixed(1)} cm` },
        ],
        preds: [
          { label: "Water Height h₂", val: `${(hWater * 100).toFixed(1)} cm` },
          { label: "Top Difference Δh", val: `${diffCm.toFixed(1)} cm` },
        ],
        eq: `ρ₁h₁ = ρ₂h₂ → h₂ = ${(hWater * 100).toFixed(1)} cm`,
      };
    }

    if (code === "FLU-B-04") {
      const p = custom || { mAnchor: 40, rhoAnchor: 8000 };
      const vDisplacedBoat = p.mAnchor / 1000;
      const vDisplacedSunk = p.mAnchor / p.rhoAnchor;
      const ratio = vDisplacedBoat / vDisplacedSunk;
      return {
        code,
        title: "Famous AP Fluids Paradox — Throwing a Heavy Anchor Overboard!",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "mAnchor", label: "Anchor Mass (m)", unit: "kg", min: 10, max: 100, step: 5 },
          { key: "rhoAnchor", label: "Anchor Density (ρ)", unit: "kg/m³", min: 2000, max: 12000, step: 500 },
        ],
        promptHTML: `<p><strong>#1 AP Conceptual Trap:</strong> A boat floats in a small swimming pool carrying a dense <strong>${p.mAnchor} kg</strong> steel anchor (<strong>ρ = ${p.rhoAnchor} kg/m³</strong>). You toss the anchor overboard and it sinks to the bottom.</p>
          <p class="prompt-question"><strong>Predict:</strong> Does the pool&rsquo;s water level <strong>RISE, FALL, or STAY THE SAME</strong>?</p>`,
        quiz: {
          promptHTML: `When a heavy metal anchor is thrown from a floating boat and <strong>sinks to the bottom</strong>, the pool&rsquo;s water level:`,
          options: [
            { label: "FALLS — floating displaced its WEIGHT of water; sinking only displaces its VOLUME!", correct: true },
            { label: "RISES — the anchor pushes water out of the way", correct: false },
            { label: "STAYS THE SAME — total mass in the pool is unchanged", correct: false },
            { label: "RISES first and then returns to the exact same height", correct: false },
          ],
          correctMsg: `100% AP 5-Score Insight! In the boat it displaced ${(vDisplacedBoat * 1000).toFixed(1)} L (its weight); sunk on the bottom it only displaces ${(vDisplacedSunk * 1000).toFixed(1)} L (its volume) — ${ratio.toFixed(1)}× LESS water!`,
          wrongMsg: "Compare displaced water volumes! Floating: V = m/ρ_water. Sunk: V = m/ρ_anchor. Since ρ_anchor > ρ_water, less water is displaced when sunk → water level FALLS!",
        },
        solHTML: `<p class="mono-block">
          1. In boat (floating): displaces weight → V<sub>1</sub> = m / ρ<sub>w</sub> = <strong>${(vDisplacedBoat * 1000).toFixed(1)} L</strong><br />
          2. On bottom (sunk): displaces own volume → V<sub>2</sub> = m / ρ<sub>anchor</sub> = <strong>${(vDisplacedSunk * 1000).toFixed(1)} L</strong><br />
          3. Since V<sub>2</sub> &lt; V<sub>1</sub>, water level <strong>FALLS</strong> (displaces ${((vDisplacedBoat - vDisplacedSunk) * 1000).toFixed(1)} L less)!
        </p>`,
        telemetry: (prog) => {
          const dropped = prog >= 0.5;
          return [
            { label: "Displaced Vol", val: `${((dropped ? vDisplacedSunk : vDisplacedBoat) * 1000).toFixed(1)} L` },
            { label: "Water Level", val: dropped ? "DROPPED ↓" : "High (In Boat)" },
            { label: "Ratio V₁/V₂", val: `${ratio.toFixed(1)}×` },
          ];
        },
        preds: [
          { label: "Water Level", val: "FALLS ↓" },
          { label: "Vol Drop ΔV", val: `${((vDisplacedBoat - vDisplacedSunk) * 1000).toFixed(1)} L` },
        ],
        eq: `V_float = m/ρ_w > V_sunk = m/ρ_anchor → Water Level FALLS!`,
      };
    }

    if (code === "FLU-P-04") {
      const p = custom || { m: 2.0, areaCm2: 40, rhoFlu: 1200, depthCm: 15 };
      const areaM2 = p.areaCm2 / 10000;
      const depthM = p.depthCm / 100;
      const wt = p.m * G;
      const fbMax = p.rhoFlu * areaM2 * depthM * G;
      const tFinal = Math.max(0, wt - fbMax);
      const slopeAbs = p.rhoFlu * areaM2 * G; // N per meter submerged
      return {
        code,
        title: "AP Style (Experimental Design) — Measuring Unknown Fluid Density via Scale",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m", label: "Cylinder Mass (m)", unit: "kg", min: 0.5, max: 5, step: 0.25 },
          { key: "areaCm2", label: "Cross-Section Area (A)", unit: "cm²", min: 20, max: 80, step: 5 },
          { key: "rhoFlu", label: "Unknown Fluid Density (ρ)", unit: "kg/m³", min: 700, max: 1600, step: 50 },
          { key: "depthCm", label: "Submerged Depth (d)", unit: "cm", min: 5, max: 25, step: 1 },
        ],
        promptHTML: `<p><strong>AP Style (Lab Linearization):</strong> Students hang a metal cylinder (<strong>m = ${p.m} kg</strong>, cross-sectional area <strong>A = ${p.areaCm2} cm²</strong>) from a spring scale and lower it by depth <strong>d = ${p.depthCm} cm</strong> into an unknown liquid (<strong>ρ = ${p.rhoFlu} kg/m³</strong>), plotting scale reading <strong>F<sub>T</sub> vs. d</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the magnitude of the linear graph slope <strong>|ΔF<sub>T</sub> / Δd|</strong> and how students extract <strong>ρ<sub>fluid</sub></strong> from it!</p>`,
        quiz: {
          promptHTML: `Because <strong>F<sub>T</sub>(d) = mg − (ρ<sub>fluid</sub> A g) d</strong>, how do students calculate the unknown fluid density <strong>ρ<sub>fluid</sub></strong> from the slope magnitude <strong>|m<sub>slope</sub>|</strong> of the F<sub>T</sub> vs. d graph?`,
          options: [
            { label: "ρ_fluid = |slope| / (A · g)", correct: true },
            { label: "ρ_fluid = |slope| · A · g", correct: false },
            { label: "ρ_fluid = (y-intercept) / (A · g)", correct: false },
            { label: "ρ_fluid = |slope| / m", correct: false },
          ],
          correctMsg: `100% AP lab mastery! Since F_T = mg − (ρAg)d, the slope magnitude is ρAg = ${slopeAbs.toFixed(1)} N/m, so ρ_fluid = |slope| / (A·g) = ${p.rhoFlu} kg/m³!`,
          wrongMsg: "Write F_T = mg − F_B = mg − ρ_fluid·(A·d)·g! Comparing to y = b + mx gives |slope| = ρ_fluid·A·g → ρ_fluid = |slope|/(A·g).",
        },
        solHTML: `<p class="mono-block">
          1. Force balance while lowering: F<sub>T</sub> + F<sub>B</sub> = mg → F<sub>T</sub> = mg − ρ<sub>fluid</sub>·A·g·d<br />
          2. Slope magnitude: |slope| = ρ<sub>fluid</sub>·A·g = ${p.rhoFlu} × ${areaM2.toFixed(4)} × 9.8 = <strong>${slopeAbs.toFixed(1)} N/m</strong><br />
          3. Extract density: ρ<sub>fluid</sub> = |slope| / (A·g) = <strong>${p.rhoFlu} kg/m³</strong><br />
          4. Scale reading at d = ${p.depthCm} cm: F<sub>T</sub> = ${wt.toFixed(1)} − ${fbMax.toFixed(2)} = <strong>${tFinal.toFixed(2)} N</strong>
        </p>`,
        telemetry: (t) => {
          const prog = Math.min(1, t / 3.0);
          const curD = depthM * prog;
          const curFb = p.rhoFlu * areaM2 * curD * G;
          const curT = Math.max(0, wt - curFb);
          return [
            { label: "Depth d", val: `${(curD * 100).toFixed(1)} cm` },
            { label: "Scale F_T", val: `${curT.toFixed(2)} N` },
            { label: "|Slope| ρAg", val: `${slopeAbs.toFixed(1)} N/m` },
          ];
        },
        preds: [
          { label: "Graph |Slope|", val: `${slopeAbs.toFixed(1)} N/m` },
          { label: "Final Scale F_T", val: `${tFinal.toFixed(2)} N` },
        ],
        eq: `F_T(d) = mg − (ρ_fluid·A·g)d  ⇒  ρ_fluid = |slope| / (A·g)`,
      };
    }

    if (code === "FLU-F-04") {
      const p = custom || { vTop: 70, vBot: 55, area: 18 };
      const rhoAir = 1.22;
      const dP = 0.5 * rhoAir * (p.vTop * p.vTop - p.vBot * p.vBot);
      const lift = dP * p.area;
      return {
        code,
        title: "Airplane Wing Bernoulli Lift Force — Faster Air = Lower Pressure",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "vTop", label: "Top Airspeed (v_top)", unit: "m/s", min: 40, max: 110, step: 2 },
          { key: "vBot", label: "Bottom Airspeed (v_bot)", unit: "m/s", min: 30, max: 95, step: 2 },
          { key: "area", label: "Wing Area (A)", unit: "m²", min: 5, max: 40, step: 1 },
        ],
        promptHTML: `<p>Air (<strong>ρ = 1.22 kg/m³</strong>) streams over an airplane wing of area <strong>${p.area} m²</strong> at <strong>v<sub>top</sub> = ${p.vTop} m/s</strong> on top and <strong>v<sub>bot</sub> = ${p.vBot} m/s</strong> underneath.</p>
          <p class="prompt-question"><strong>Find:</strong> the Bernoulli pressure difference <strong>ΔP</strong> and upward aerodynamic lift force <strong>F<sub>lift</sub> = ΔP · A</strong>!</p>`,
        quiz: {
          promptHTML: `According to Bernoulli&rsquo;s Principle, where air flows <strong>FASTER</strong> over the curved top of a wing, the static air pressure is:`,
          options: [
            { label: "LOWER — creating a net upward pressure difference (lift!)", correct: true },
            { label: "HIGHER — pushing the wing upward from above", correct: false },
            { label: "EQUAL to the bottom pressure", correct: false },
            { label: "Zero (vacuum)", correct: false },
          ],
          correctMsg: `Spot on! Faster flow over the top lowers P_top, giving ΔP = ½ρ(v_top² − v_bot²) = ${dP.toFixed(0)} Pa and F_lift = ${(lift / 1000).toFixed(2)} kN!`,
          wrongMsg: "Bernoulli's equation P + ½ρv² = const tells us higher speed v means LOWER static pressure P!",
        },
        solHTML: `<p class="mono-block">
          1. ΔP = P<sub>bot</sub> − P<sub>top</sub> = ½ρ<sub>air</sub>(v<sub>top</sub>² − v<sub>bot</sub>²) = <strong>${dP.toFixed(0)} Pa</strong><br />
          2. Upward Lift: F<sub>lift</sub> = ΔP · A = ${dP.toFixed(0)} × ${p.area} = <strong>${(lift / 1000).toFixed(2)} kN</strong>
        </p>`,
        telemetry: () => [
          { label: "Pressure Diff ΔP", val: `${dP.toFixed(0)} Pa` },
          { label: "Lift Force", val: `${(lift / 1000).toFixed(2)} kN` },
          { label: "Max Plane Mass", val: `${Math.max(0, lift / G).toFixed(0)} kg` },
        ],
        preds: [
          { label: "Lift Force F_lift", val: `${(lift / 1000).toFixed(2)} kN` },
          { label: "Pressure Diff ΔP", val: `${dP.toFixed(0)} Pa` },
        ],
        eq: `F_lift = ½ρ_air(v_top² − v_bot²)·A = ${(lift / 1000).toFixed(2)} kN`,
      };
    }

    // FLU-F-03: Elevated Pipe Full Bernoulli
    const p = custom || { p1Kpa: 220, v1: 2.0, v2: 6.0, dy: 4.0 };
    const p2Kpa = p.p1Kpa - (0.5 * 1000 * (p.v2 * p.v2 - p.v1 * p.v1) + 1000 * G * p.dy) / 1000;
    return {
      code,
      title: "Full Bernoulli Equation — Elevated + Narrowing Pipe",
      params: p,
      totalTime: 3.0,
      sliders: [
        { key: "p1Kpa", label: "Lower Pressure (P₁)", unit: "kPa", min: 150, max: 350, step: 10 },
        { key: "v1", label: "Lower Speed (v₁)", unit: "m/s", min: 1, max: 6, step: 0.5 },
        { key: "v2", label: "Upper Speed (v₂)", unit: "m/s", min: 2, max: 12, step: 0.5 },
        { key: "dy", label: "Height Rise (Δy)", unit: "m", min: 1, max: 10, step: 0.5 },
      ],
      promptHTML: `<p>Water enters a ground-level pipe at <strong>P₁ = ${p.p1Kpa} kPa</strong> and <strong>v₁ = ${p.v1} m/s</strong>, then rises <strong>Δy = ${p.dy} m</strong> into a narrower upstairs pipe at <strong>v₂ = ${p.v2} m/s</strong>.</p>
        <p class="prompt-question"><strong>Find:</strong> the upstairs pressure <strong>P₂</strong> using the full Bernoulli equation!</p>`,
      quiz: {
        promptHTML: `When water flows <strong>uphill AND speeds up</strong> into a narrower pipe, what happens to its pressure P₂?`,
        options: [
          { label: "Increases significantly", correct: false },
          { label: "Drops due to BOTH elevation gain (ρgΔy) AND speed gain (½ρΔv²)!", correct: true },
          { label: "Stays constant", correct: false },
          { label: "Depends only on height", correct: false },
        ],
        correctMsg: `Exactly! Both climbing (ρgΔy) and speeding up (½ρΔv²) cost pressure energy → P₂ = ${p2Kpa.toFixed(1)} kPa!`,
        wrongMsg: "Bernoulli is conservation of energy per unit volume: gaining U_g (ρgΔy) AND KE (½ρΔv²) lowers P₂!",
      },
      solHTML: `<p class="mono-block">
        P₂ = P₁ − ½ρ(v₂² − v₁²) − ρgΔy<br />
        ΔP<sub>kin</sub> = −${((0.5 * 1000 * (p.v2 * p.v2 - p.v1 * p.v1)) / 1000).toFixed(1)} kPa · ΔP<sub>grav</sub> = −${((1000 * G * p.dy) / 1000).toFixed(1)} kPa<br />
        P₂ = <strong>${p2Kpa.toFixed(1)} kPa</strong>
      </p>`,
      telemetry: () => [
        { label: "Lower P₁", val: `${p.p1Kpa.toFixed(1)} kPa` },
        { label: "Upper P₂", val: `${p2Kpa.toFixed(1)} kPa` },
        { label: "Total Drop ΔP", val: `${(p.p1Kpa - p2Kpa).toFixed(1)} kPa` },
      ],
      preds: [
        { label: "Upstairs P₂", val: `${p2Kpa.toFixed(1)} kPa` },
        { label: "Height Term ρgΔy", val: `${((1000 * G * p.dy) / 1000).toFixed(1)} kPa` },
      ],
      eq: `P₁ + ½ρv₁² + ρgy₁ = P₂ + ½ρv₂² + ρgy₂`,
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

    if (state.code === "FLU-P-01") {
      // Water tank + diving pressure gauge
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(220, 85, 460, 275);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 4;
      ctx.strokeRect(220, 65, 460, 295);
      const depthPx = 18 + prog * Math.min(230, p.h * 5.6);
      const sy = 85 + depthPx;
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(450, sy, 20, 0, Math.PI * 2); ctx.fill();
      drawPill(`Depth h = ${(p.h * prog).toFixed(1)} m`, 450, sy - 34, "#c2410c");
      drawPill(`P = ${((P_ATM + p.rho * G * p.h * prog) / 1000).toFixed(1)} kPa`, 450, 42, "#1d4ed8");
      return;
    }

    if (state.code === "FLU-P-02") {
      // U-shaped hydraulic lift
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(200, 180 + prog * 35, 70, 140 - prog * 35);
      ctx.fillRect(200, 290, 500, 55);
      ctx.fillRect(520, 195 - prog * 22, 180, 125 + prog * 22);
      ctx.fillStyle = "#334155";
      ctx.fillRect(195, 165 + prog * 35, 80, 16);
      ctx.fillRect(515, 180 - prog * 22, 190, 16);
      drawPill(`Push F₁ = ${p.f1} N`, 235, 130, "#1d4ed8");
      const f2 = p.f1 * ((p.r2 * p.r2) / (p.r1 * p.r1));
      drawPill(`Lift F₂ = ${f2.toFixed(0)} N!`, 610, 130, "#047857");
      return;
    }

    if (state.code === "FLU-B-01" || state.code === "FLU-B-02" || state.code === "FLU-B-03") {
      // Tank with fluid
      const waterY = 140;
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(220, waterY, 460, 220);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 4; ctx.strokeRect(220, 80, 460, 280);
      const bh = 84;
      let by;
      if (state.code === "FLU-B-01") {
        const frac = Math.min(1, p.rhoObj / p.rhoFlu);
        by = p.rhoObj > p.rhoFlu ? 140 + prog * 136 : waterY - bh * (1 - frac);
        ctx.fillStyle = "#b45309"; ctx.fillRect(405, by, 90, bh);
        drawPill(p.rhoObj > p.rhoFlu ? "Sinks to bottom!" : `${(frac * 100).toFixed(0)}% Submerged`, 450, 50, p.rhoObj > p.rhoFlu ? "#b91c1c" : "#047857");
      } else if (state.code === "FLU-B-02") {
        by = 65 + prog * 155;
        ctx.strokeStyle = "#475569"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(450, 24); ctx.lineTo(450, by); ctx.stroke();
        ctx.fillStyle = "#475569"; ctx.fillRect(410, by, 80, 72);
        const fApp = Math.max(0, p.m * G - p.rhoFlu * p.vol * G);
        drawPill(`Scale: ${(prog > 0.4 ? fApp : p.m * G).toFixed(1)} N`, 630, 120, "#1d4ed8");
      } else {
        const rises = p.rhoFlu > p.rhoObj;
        const startY = 270;
        by = rises ? startY - prog * 125 : Math.min(315, startY + prog * 45);
        ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(450, by, 30, 0, Math.PI * 2); ctx.fill();
        drawPill(rises ? "F_b > mg → Accelerates UP!" : "mg > F_b → Sinks DOWN!", 450, 48, rises ? "#047857" : "#b91c1c");
      }
      return;
    }

    if (state.code === "FLU-F-01" || state.code === "FLU-F-03") {
      // Venturi or elevated pipe with moving fluid dots
      const yLeft = state.code === "FLU-F-03" ? 265 : 210;
      const yRight = state.code === "FLU-F-03" ? 135 : 210;
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.moveTo(80, yLeft - 52); ctx.lineTo(360, yLeft - 52); ctx.lineTo(520, yRight - 24); ctx.lineTo(820, yRight - 24);
      ctx.lineTo(820, yRight + 24); ctx.lineTo(520, yRight + 24); ctx.lineTo(360, yLeft + 52); ctx.lineTo(80, yLeft + 52);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#0369a1"; ctx.lineWidth = 3; ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const f = ((i / 8) + prog * 0.9) % 1;
        const x = 100 + f * 700;
        const y = x < 360 ? yLeft : x > 520 ? yRight : yLeft + ((x - 360) / 160) * (yRight - yLeft);
        ctx.fillStyle = "#0284c7"; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
      drawPill(`P₁ = ${p.p1Kpa} kPa (Slower)`, 210, yLeft - 72, "#1d4ed8");
      drawPill("Faster Flow → LOWER Pressure P₂!", 670, yRight - 46, "#b91c1c");
      return;
    }

    if (state.code === "FLU-P-03") {
      const hWater = (p.rhoOil * p.hOil) / p.rhoWater;
      const lx = 330, rx = 570, botY = 335, ifaceY = 260;
      const oilPx = p.hOil * 320, watPx = hWater * 320;
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 42; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(lx, 70); ctx.lineTo(lx, botY); ctx.lineTo(rx, botY); ctx.lineTo(rx, 70); ctx.stroke();
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 34;
      ctx.beginPath(); ctx.moveTo(lx, 70); ctx.lineTo(lx, botY); ctx.lineTo(rx, botY); ctx.lineTo(rx, 70); ctx.stroke();
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 32;
      ctx.beginPath(); ctx.moveTo(lx, ifaceY); ctx.lineTo(lx, botY); ctx.lineTo(rx, botY); ctx.lineTo(rx, ifaceY - watPx); ctx.stroke();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 32;
      ctx.beginPath(); ctx.moveTo(lx, ifaceY); ctx.lineTo(lx, ifaceY - oilPx); ctx.stroke();
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(260, ifaceY); ctx.lineTo(640, ifaceY); ctx.stroke(); ctx.setLineDash([]);
      drawPill(`Oil: ${(p.hOil * 100).toFixed(0)} cm (ρ=${p.rhoOil})`, lx - 125, ifaceY - oilPx / 2, "#b45309");
      drawPill(`Water: ${(hWater * 100).toFixed(1)} cm (ρ=${p.rhoWater})`, rx + 135, ifaceY - watPx / 2, "#0369a1");
      drawPill("Equal Pressure Interface: ρ₁h₁ = ρ₂h₂", 450, 36, "#dc2626");
      return;
    }

    if (state.code === "FLU-B-04") {
      const dropped = prog >= 0.45;
      const waterY = dropped ? 185 : 152;
      ctx.fillStyle = "rgba(56,189,248,0.38)"; ctx.fillRect(150, waterY, 600, 355 - waterY);
      ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, waterY); ctx.lineTo(750, waterY); ctx.stroke();
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 4; ctx.strokeRect(150, 85, 600, 270);
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(150, 152); ctx.lineTo(750, 152); ctx.stroke(); ctx.setLineDash([]);
      const boatY = waterY + (dropped ? -8 : 12);
      ctx.fillStyle = "#b45309";
      ctx.beginPath(); ctx.moveTo(350, boatY - 25); ctx.lineTo(550, boatY - 25); ctx.lineTo(520, boatY + 18); ctx.lineTo(380, boatY + 18); ctx.closePath(); ctx.fill();
      const ax = 450, ay = !dropped ? boatY - 12 : Math.min(335, boatY + ((prog - 0.45) / 0.35) * (335 - boatY));
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(ax, ay, 14, 0, Math.PI * 2); ctx.fill();
      drawPill(dropped ? "Anchor Sunk → Water Level DROPPED! ↓" : "Anchor in Boat → Displacing FULL Weight!", 450, 44, dropped ? "#047857" : "#1d4ed8");
      return;
    }

    if (state.code === "FLU-P-04") {
      const areaM2 = p.areaCm2 / 10000;
      const depthM = p.depthCm / 100;
      const wt = p.m * G;
      const curD = depthM * prog;
      const curFb = p.rhoFlu * areaM2 * curD * G;
      const curT = Math.max(0, wt - curFb);
      const slopeAbs = p.rhoFlu * areaM2 * G;

      // Left side: Tank + lowering cylinder + spring scale
      ctx.fillStyle = "#bae6fd"; ctx.fillRect(100, 195, 220, 165);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 3.5; ctx.strokeRect(100, 155, 220, 205);
      ctx.fillStyle = "#0f172a"; ctx.fillRect(185, 28, 50, 42);
      ctx.fillStyle = "#f8fafc"; ctx.font = "700 11px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${curT.toFixed(1)}N`, 210, 53);
      const cylTop = 128 + prog * 92;
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(210, 70); ctx.lineTo(210, cylTop); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.fillRect(182, cylTop, 56, 72);
      ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 2; ctx.strokeRect(182, cylTop, 56, 72);
      drawPill(`d = ${(curD * 100).toFixed(1)} cm`, 210, 342, "#0369a1");

      // Right side: Live linear F_T vs. d plot
      const gx = 430, gy = 70, gw = 390, gh = 260;
      ctx.fillStyle = "#ffffff"; ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      const maxF = Math.max(wt * 1.15, 10);
      const toGX = (dVal) => gx + (dVal / Math.max(0.05, depthM)) * (gw - 24);
      const toGY = (fVal) => gy + gh - (Math.max(0, fVal) / maxF) * (gh - 24);
      // Full dashed reference line
      ctx.strokeStyle = "rgba(37,99,235,0.28)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(toGX(0), toGY(wt)); ctx.lineTo(toGX(depthM), toGY(Math.max(0, wt - p.rhoFlu * areaM2 * depthM * G))); ctx.stroke();
      ctx.setLineDash([]);
      // Traced live data line
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(toGX(0), toGY(wt)); ctx.lineTo(toGX(curD), toGY(curT)); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(toGX(curD), toGY(curT), 6, 0, Math.PI * 2); ctx.fill();
      drawPill(`F_T vs. d  |  |slope| = ρAg = ${slopeAbs.toFixed(1)} N/m`, gx + gw / 2, gy + 24, "#1d4ed8");
      drawPill(`y-intercept = mg = ${wt.toFixed(1)} N`, gx + 115, gy + gh - 22, "#047857");
      return;
    }

    if (state.code === "FLU-F-04") {
      const dP = 0.5 * 1.22 * (p.vTop * p.vTop - p.vBot * p.vBot);
      const lift = dP * p.area;
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.moveTo(280, 225); ctx.quadraticCurveTo(430, 125, 640, 225); ctx.quadraticCurveTo(460, 242, 280, 225); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const tx = 80 + ((prog * 620 + i * 130) % 740);
        const ty = 135 - Math.exp(-Math.pow((tx - 450) / 140, 2)) * 28;
        ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.fill();
        const bx = 80 + ((prog * 440 + i * 130) % 740);
        ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.arc(bx, 268, 5, 0, Math.PI * 2); ctx.fill();
      }
      drawPill(`Faster Top Flow: ${p.vTop} m/s → LOWER Pressure`, 450, 56, "#1d4ed8");
      drawPill(`Slower Bottom Flow: ${p.vBot} m/s → HIGHER Pressure`, 450, 326, "#c2410c");
      drawPill(`Net Upward Lift F_lift = ${(lift / 1000).toFixed(2)} kN ↑`, 450, 366, "#047857");
      return;
    }

    // FLU-F-02: Torricelli Tank Leak + Parabolic Jet
    ctx.fillStyle = "#bae6fd"; ctx.fillRect(140, 85, 190, 200);
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 4; ctx.strokeRect(140, 65, 190, 220);
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(60, 355, 780, 14);
    const holeX = 330, holeY = 235;
    const rangePx = Math.min(460, 2 * Math.sqrt(p.h * p.yHole) * 28);
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = (i / 40) * Math.max(0.15, prog);
      const jx = holeX + f * rangePx;
      const jy = holeY + f * f * (355 - holeY);
      if (i === 0) ctx.moveTo(jx, jy); else ctx.lineTo(jx, jy);
    }
    ctx.stroke();
    drawPill(`v_exit = √(2gh) = ${Math.sqrt(2 * G * p.h).toFixed(1)} m/s`, 510, 185, "#0369a1");
    drawPill(`Range R = ${(2 * Math.sqrt(p.h * p.yHole)).toFixed(1)} m`, holeX + rangePx, 332, "#047857");
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.fluSection === secKey;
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
      const act = t.dataset.fluSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    renderSubBar(); renderControls(); updateTextAndQuiz(); updateReadouts(); draw();
  }

  function randomizeForDifficulty() {
    const p = def.params;
    let c = null;
    if (state.code === "FLU-P-01") c = { rho: pickD([1000], [800, 1000, 1025, 1200], [780, 920, 1140, 1360], p.rho), h: pickD([5, 10, 20], [8, 12, 15, 25], [13, 19, 27, 36], p.h) };
    else if (state.code === "FLU-P-02") c = { f1: pickD([100, 200], [150, 200, 300, 400], [175, 275, 380, 525], p.f1), r1: pickD([0.05, 0.1], [0.04, 0.05, 0.06, 0.08], [0.03, 0.05, 0.07, 0.09], p.r1), r2: pickD([0.2, 0.25], [0.2, 0.25, 0.3, 0.4], [0.22, 0.32, 0.42, 0.48], p.r2) };
    else if (state.code === "FLU-B-01") c = { rhoObj: pickD([500, 750], [600, 650, 800, 920], [420, 680, 890, 1120], p.rhoObj), rhoFlu: pickD([1000], [900, 1000, 1025, 1200], [850, 1025, 1150, 1320], p.rhoFlu), vol: pickD([0.02, 0.05], [0.02, 0.04, 0.06, 0.08], [0.015, 0.035, 0.065, 0.09], p.vol) };
    else if (state.code === "FLU-B-02") c = { m: pickD([4, 5, 10], [4, 5, 6, 8], [3.5, 5.8, 7.6, 10.5], p.m), vol: pickD([0.001, 0.002], [0.001, 0.002, 0.003], [0.0012, 0.0024, 0.0036, 0.0045], p.vol), rhoFlu: pickD([1000], [900, 1000, 1100, 1200], [850, 1025, 1180, 1350], p.rhoFlu) };
    else if (state.code === "FLU-B-03") c = { rhoObj: pickD([500, 800], [600, 750, 900, 1200], [450, 720, 1150, 1450], p.rhoObj), rhoFlu: pickD([1000], [900, 1000, 1100, 1200], [850, 1025, 1150, 1350], p.rhoFlu) };
    else if (state.code === "FLU-F-01") c = { r1: pickD([0.06, 0.08], [0.06, 0.08, 0.1], [0.07, 0.09, 0.11], p.r1), v1: pickD([1, 2], [1.5, 2, 2.5, 3], [1.8, 2.6, 3.4, 4.2], p.v1), r2: pickD([0.03, 0.04], [0.025, 0.03, 0.04], [0.022, 0.032, 0.042], p.r2), p1Kpa: pickD([150, 200], [140, 160, 180, 220], [135, 175, 215, 245], p.p1Kpa) };
    else if (state.code === "FLU-F-02") c = { h: pickD([5, 10], [3, 5, 8, 12], [4.5, 7.5, 11.5, 14.5], p.h), yHole: pickD([2, 5], [2, 3, 5, 8], [2.5, 4.5, 7.5, 10.5], p.yHole) };
    else if (state.code === "FLU-P-03") c = { rhoOil: pickD([750, 800], [700, 800, 850, 900], [675, 775, 825, 925], p.rhoOil), hOil: pickD([0.2, 0.4], [0.2, 0.25, 0.35, 0.45], [0.15, 0.3, 0.4, 0.5], p.hOil), rhoWater: pickD([1000], [1000, 1025, 1200], [1000, 1100, 1260, 1360], p.rhoWater) };
    else if (state.code === "FLU-P-04") c = { m: pickD([2, 3], [1.5, 2, 2.5, 3.5], [1.25, 2.25, 3.25, 4.5], p.m), areaCm2: pickD([40, 50], [30, 40, 50, 60], [25, 35, 55, 75], p.areaCm2), rhoFlu: pickD([1000, 1200], [800, 1000, 1200, 1400], [750, 950, 1150, 1450], p.rhoFlu), depthCm: pickD([10, 20], [12, 15, 18, 22], [11, 16, 21, 24], p.depthCm) };
    else if (state.code === "FLU-B-04") c = { mAnchor: pickD([20, 40, 60], [30, 40, 50, 80], [35, 55, 75, 95], p.mAnchor), rhoAnchor: pickD([4000, 8000], [5000, 7800, 8000, 10000], [3500, 6500, 8500, 11500], p.rhoAnchor) };
    else if (state.code === "FLU-F-04") c = { vTop: pickD([60, 80], [65, 70, 80, 90], [72, 84, 96, 106], p.vTop), vBot: pickD([40, 60], [50, 55, 65, 70], [54, 62, 74, 82], p.vBot), area: pickD([10, 20], [12, 18, 24, 30], [14, 22, 28, 36], p.area) };
    else c = { p1Kpa: pickD([200, 250], [200, 220, 260, 300], [215, 255, 295, 340], p.p1Kpa), v1: pickD([2, 3], [1.5, 2, 3, 4], [1.8, 2.8, 3.8, 5.2], p.v1), v2: pickD([4, 6], [5, 6, 8, 10], [5.5, 7.5, 9.5, 11.5], p.v2), dy: pickD([2, 5], [3, 4, 6, 8], [3.5, 5.5, 7.5, 9.5], p.dy) };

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
    loadSection(t.dataset.fluSection);
    if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
  }));

  window.loadFluidsProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("FLU-P-01");
})();
