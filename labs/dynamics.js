// STEMinAction — AP Physics 1 Unit 2: Dynamics Interactive Lab
// Sections: Vertical & Tension (4a/4b), 2D Net Force (4b), Friction & Contact (4c),
//           Inclined Ramps (4c), Pulley / Modified Atwood Systems (4c)
(() => {
  const root = document.getElementById("unit-2-dynamics");
  if (!root) return;

  const canvas = document.getElementById("dynCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-dyn-section]"),
    subBar: document.getElementById("dynSubBar"),
    codeBadge: document.getElementById("dynCodeBadge"),
    secBadge: document.getElementById("dynSecBadge"),
    title: document.getElementById("dynTitle"),
    prompt: document.getElementById("dynPrompt"),
    playBtn: document.getElementById("dynPlayBtn"),
    resetBtn: document.getElementById("dynResetBtn"),
    newBtn: document.getElementById("dynNewBtn"),
    controls: document.getElementById("dynControls"),
    telemetry: document.getElementById("dynTelemetry"),
    predGrid: document.getElementById("dynPredGrid"),
    eqBox: document.getElementById("dynEqBox"),
    quizPrompt: document.getElementById("dynQuizPrompt"),
    quizOpts: document.getElementById("dynQuizOpts"),
    quizFb: document.getElementById("dynQuizFb"),
    solDetails: document.getElementById("dynSolDetails"),
    solSummary: document.getElementById("dynSolSummary"),
    solBody: document.getElementById("dynSolBody"),
  };

  const SECTIONS = {
    vertical: {
      label: "Vertical & Tension",
      problems: [
        { code: "DYN-V-01", name: "Elevator / Bucket Tension" },
        { code: "DYN-V-02", name: "Chopper + Car System" },
        { code: "DYN-V-03", name: "Pulley Table Relief" },
        { code: "DYN-V-04", name: "AP Style: Spring Scale Lab" },
      ],
    },
    netforce: {
      label: "2D Net Force",
      problems: [
        { code: "DYN-F-01", name: "2D Force Vectors (ΣF=ma)" },
        { code: "DYN-F-02", name: "Balanced vs. Unbalanced" },
      ],
    },
    friction: {
      label: "Friction & Contact",
      problems: [
        { code: "DYN-FR-01", name: "Static vs. Kinetic Friction" },
        { code: "DYN-FR-02", name: "Truck Braking Crate" },
        { code: "DYN-FR-03", name: "Two Contacting Crates" },
      ],
    },
    ramps: {
      label: "Inclined Ramps",
      problems: [
        { code: "DYN-R-01", name: "Frictionless Ramp Slide" },
        { code: "DYN-R-02", name: "Pull Up Ramp w/ Friction" },
        { code: "DYN-R-03", name: "Critical Slip Angle" },
      ],
    },
    pulleys: {
      label: "Pulley Systems",
      problems: [
        { code: "DYN-P-01", name: "Modified Atwood w/ Friction" },
        { code: "DYN-P-02", name: "Vertical Atwood Machine" },
        { code: "DYN-P-03", name: "AP Style: Spring + Pulley" },
      ],
    },
    circular: {
      label: "Circular Motion",
      problems: [
        { code: "DYN-C-01", name: "Vertical Loop Tension" },
        { code: "DYN-C-02", name: "Flat Curve Max Speed" },
        { code: "DYN-C-03", name: "Car Over a Hilltop" },
        { code: "DYN-C-04", name: "Gravitron / Space Station" },
        { code: "DYN-C-05", name: "AP Style: Loop F_N Compare" },
      ],
    },
    gravitation: {
      label: "Gravitation & Orbits",
      problems: [
        { code: "DYN-G-01", name: "Satellite Circular Orbit" },
        { code: "DYN-G-02", name: "Planet Gravity Scaling" },
        { code: "DYN-G-03", name: "Zero-Gravity Point" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => {
      CODE_TO_SECTION[p.code] = sec;
    });
  });

  const state = {
    section: "vertical",
    code: "DYN-V-01",
    t: 0,
    totalTime: 3.0,
    playing: false,
    lastTs: null,
    params: {},
  };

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
    ctx.lineWidth = 1;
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

  function drawForceArrow(x1, y1, x2, y2, color, label = "", labelOffset = { x: 0, y: -14 }) {
    const cx2 = Math.max(14, Math.min(LOGICAL_W - 14, x2));
    const cy2 = Math.max(14, Math.min(LOGICAL_H - 14, y2));
    const dx = cx2 - x1;
    const dy = cy2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 5.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(cx2, cy2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(cx2, cy2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx2, cy2);
    ctx.lineTo(cx2 - 9 * Math.cos(ang - 0.45), cy2 - 9 * Math.sin(ang - 0.45));
    ctx.lineTo(cx2 - 9 * Math.cos(ang + 0.45), cy2 - 9 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (label) {
      drawPill(label, cx2 + labelOffset.x, cy2 + labelOffset.y, color);
    }
  }

  function buildProblem(code, custom = null) {
    if (code === "DYN-V-01") {
      const p = custom || { m: 10, tension: 63 };
      const fg = p.m * G;
      const fNet = p.tension - fg;
      const a = fNet / p.m;
      const dir = Math.abs(a) < 0.05 ? "Balanced (a = 0)" : a > 0 ? "Accelerates UP" : "Accelerates DOWN";
      return {
        code,
        title: "Vertical Tension — Lowering / Lifting a Bucket",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m", label: "Mass (m)", unit: "kg", min: 2, max: 30, step: 0.5 },
          { key: "tension", label: "Rope Tension (F_T)", unit: "N", min: 0, max: 400, step: 1 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> bucket hangs from a rope with an upward tension of <strong>${p.tension} N</strong> (use g = 9.8 m/s&sup2;).</p>
          <p class="prompt-question"><strong>Find:</strong> the net force <strong>&Sigma;F<sub>y</sub></strong>, the acceleration <strong>a</strong>, and whether it accelerates upward or downward.</p>`,
        quiz: {
          promptHTML: `If rope tension (<strong>${p.tension} N</strong>) is <strong>${p.tension < fg ? "less than" : p.tension > fg ? "greater than" : "equal to"}</strong> gravity (<strong>${fg.toFixed(1)} N</strong>), which way does the bucket accelerate?`,
          options: [
            { label: "Upward", correct: a > 0.05 },
            { label: "Downward", correct: a < -0.05 },
            { label: "Zero (balanced)", correct: Math.abs(a) <= 0.05 },
            { label: "Sideways", correct: false },
          ],
          correctMsg: `Spot on! ΣF = F_T − mg = ${fNet.toFixed(1)} N → a = ${a.toFixed(2)} m/s² (${dir}).`,
          wrongMsg: `Compare F_T (${p.tension} N) with F_g = mg (${fg.toFixed(1)} N): the stronger vertical force wins!`,
        },
        solHTML: `<p class="mono-block">
          F<sub>g</sub> = mg = ${p.m}(9.8) = ${fg.toFixed(1)} N (down)<br />
          &Sigma;F<sub>y</sub> = F<sub>T</sub> − F<sub>g</sub> = ${p.tension} − ${fg.toFixed(1)} = <strong>${fNet.toFixed(1)} N</strong><br />
          a = &Sigma;F<sub>y</sub> / m = <strong>${a.toFixed(2)} m/s²</strong> (${dir})
        </p>`,
      };
    }

    if (code === "DYN-V-02") {
      const p = custom || { m1: 6500, m2: 1200, a: 0.6 };
      const mTot = p.m1 + p.m2;
      const fLift = mTot * (G + p.a);
      const tCable = p.m2 * (G + p.a);
      return {
        code,
        title: "Two-Object Vertical System — Helicopter Lifting a Car",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m1", label: "Helicopter Mass (m₁)", unit: "kg", min: 2000, max: 10000, step: 100 },
          { key: "m2", label: "Car Mass (m₂)", unit: "kg", min: 400, max: 3000, step: 50 },
          { key: "a", label: "Upward Accel (a)", unit: "m/s²", min: 0, max: 4.0, step: 0.1 },
        ],
        promptHTML: `<p>A <strong>${p.m1} kg</strong> helicopter accelerates upward at <strong>${p.a.toFixed(1)} m/s&sup2;</strong> while lifting a <strong>${p.m2} kg</strong> car by a cable.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the total rotor lift force <strong>F<sub>lift</sub></strong> on the system, and (b) the cable tension <strong>F<sub>T</sub></strong> holding the car.</p>`,
        quiz: {
          promptHTML: `When accelerating <strong>upward</strong>, how does the cable tension <strong>F<sub>T</sub></strong> compare to the car&rsquo;s weight <strong>m₂g</strong>?`,
          options: [
            { label: "F_T > m₂g", correct: p.a > 0 },
            { label: "F_T = m₂g", correct: p.a === 0 },
            { label: "F_T < m₂g", correct: false },
            { label: "F_T = 0", correct: false },
          ],
          correctMsg: "Yes! To accelerate upward, the upward tension must beat downward gravity so there is a net upward force.",
          wrongMsg: "Use ΣF = m₂a → F_T = m₂(g + a). Any upward acceleration means F_T must be greater than m₂g!",
        },
        solHTML: `<p class="mono-block">
          1. System (m₁ + m₂ = ${mTot} kg):<br />
          F<sub>lift</sub> = (m₁ + m₂)(g + a) = ${mTot}(${(G + p.a).toFixed(1)}) = <strong>${(fLift / 1000).toFixed(1)} kN</strong><br />
          2. Bottom object (car m₂ = ${p.m2} kg):<br />
          F<sub>T</sub> = m₂(g + a) = ${p.m2}(${(G + p.a).toFixed(1)}) = <strong>${(tCable / 1000).toFixed(2)} kN</strong>
        </p>`,
      };
    }

    if (code === "DYN-V-03") {
      const p = custom || { w1: 70, w2: 30 };
      const fn = Math.max(0, p.w1 - p.w2);
      const lifted = p.w2 > p.w1;
      return {
        code,
        title: "Normal Force Relief — Table Box Tied Over a Pulley",
        params: p,
        totalTime: 2.0,
        sliders: [
          { key: "w1", label: "Table Box Weight (W₁)", unit: "N", min: 20, max: 120, step: 5 },
          { key: "w2", label: "Hanging Weight (W₂)", unit: "N", min: 0, max: 120, step: 5 },
        ],
        promptHTML: `<p>A box weighing <strong>${p.w1} N</strong> sits on a table. A rope tied vertically to its top runs over a pulley to a hanging weight of <strong>${p.w2} N</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the normal force <strong>F<sub>N</sub></strong> that the table exerts upward on the box!</p>`,
        quiz: {
          promptHTML: `What happens to the table&rsquo;s normal force <strong>F<sub>N</sub></strong> if the hanging weight exceeds the box&rsquo;s weight (W₂ &gt; W₁)?`,
          options: [
            { label: "F_N becomes negative", correct: false },
            { label: "F_N drops to 0 N (lifts off)", correct: true },
            { label: "F_N equals W₁ + W₂", correct: false },
            { label: "F_N stays W₁", correct: false },
          ],
          correctMsg: "Exactly! A table can only push up, never pull down — once W₂ ≥ W₁, F_N = 0 N and the box lifts off!",
          wrongMsg: "Normal force can never be negative. Once upward tension beats W₁, contact breaks and F_N = 0 N.",
        },
        solHTML: `<p class="mono-block">
          At rest: F<sub>N</sub> + F<sub>T</sub> = W₁ → F<sub>N</sub> = W₁ − W₂<br />
          ${lifted ? `Since W₂ (${p.w2} N) > W₁ (${p.w1} N), the box lifts off → <strong>F<sub>N</sub> = 0 N</strong>` : `F<sub>N</sub> = ${p.w1} − ${p.w2} = <strong>${fn.toFixed(1)} N</strong>`}
        </p>`,
      };
    }

    if (code === "DYN-F-01") {
      const p = custom || { m: 27, f1: 10.2, ang1: 0, f2: 16.0, ang2: 90 };
      const r1 = (p.ang1 * Math.PI) / 180;
      const r2 = (p.ang2 * Math.PI) / 180;
      const fx = p.f1 * Math.cos(r1) + p.f2 * Math.cos(r2);
      const fy = p.f1 * Math.sin(r1) + p.f2 * Math.sin(r2);
      const fNet = Math.hypot(fx, fy);
      const a = fNet / p.m;
      const ang = (Math.atan2(fy, fx) * 180) / Math.PI;
      return {
        code,
        title: "2D Net Force & Acceleration (Frictionless Tabletop)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m", label: "Mass (m)", unit: "kg", min: 5, max: 50, step: 1 },
          { key: "f1", label: "Force F₁", unit: "N", min: 2, max: 40, step: 0.2 },
          { key: "ang1", label: "Angle θ₁", unit: "°", min: 0, max: 355, step: 5 },
          { key: "f2", label: "Force F₂", unit: "N", min: 2, max: 40, step: 0.2 },
          { key: "ang2", label: "Angle θ₂", unit: "°", min: 0, max: 355, step: 5 },
        ],
        promptHTML: `<p>Two horizontal forces <strong>F₁ = ${p.f1} N at ${p.ang1}&deg;</strong> and <strong>F₂ = ${p.f2} N at ${p.ang2}&deg;</strong> pull on a <strong>${p.m} kg</strong> puck on a frictionless tabletop.</p>
          <p class="prompt-question"><strong>Find:</strong> the resultant force <strong>F<sub>net</sub></strong> and acceleration <strong>a = F<sub>net</sub> / m</strong>.</p>`,
        quiz: {
          promptHTML: `What direction does the puck&rsquo;s <strong>acceleration vector a</strong> always point?`,
          options: [
            { label: "Along F₁", correct: false },
            { label: "Along F₂", correct: false },
            { label: "Same direction as F_net", correct: true },
            { label: "Opposite to F_net", correct: false },
          ],
          correctMsg: `Correct! Newton's 2nd Law (a = F_net / m) guarantees acceleration always points in the exact direction of F_net (${ang.toFixed(1)}°).`,
          wrongMsg: "By Newton's 2nd Law, acceleration always points in the exact same direction as the net force F_net.",
        },
        solHTML: `<p class="mono-block">
          &Sigma;F<sub>x</sub> = ${fx.toFixed(2)} N · &Sigma;F<sub>y</sub> = ${fy.toFixed(2)} N<br />
          |F<sub>net</sub>| = √(&Sigma;F<sub>x</sub>² + &Sigma;F<sub>y</sub>²) = <strong>${fNet.toFixed(1)} N</strong> at <strong>${ang.toFixed(1)}°</strong><br />
          |a| = |F<sub>net</sub>| / m = ${fNet.toFixed(1)} / ${p.m} = <strong>${a.toFixed(2)} m/s²</strong>
        </p>`,
      };
    }

    if (code === "DYN-F-02") {
      const p = custom || { fRight: 25, fLeft: 25, m: 5 };
      const fNet = p.fRight - p.fLeft;
      const a = fNet / p.m;
      const balanced = Math.abs(fNet) < 0.01;
      return {
        code,
        title: "Balanced vs. Unbalanced Forces (Newton's 1st & 2nd Laws)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "fRight", label: "Right Force (F_R)", unit: "N", min: 0, max: 60, step: 1 },
          { key: "fLeft", label: "Left Force (F_L)", unit: "N", min: 0, max: 60, step: 1 },
          { key: "m", label: "Mass (m)", unit: "kg", min: 1, max: 20, step: 1 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> block is pulled right with <strong>${p.fRight} N</strong> and left with <strong>${p.fLeft} N</strong>.</p>
          <p class="prompt-question"><strong>Determine:</strong> whether forces are <strong>balanced or unbalanced</strong> and whether velocity changes!</p>`,
        quiz: {
          promptHTML: `If forces on an object are <strong>balanced (&Sigma;F = 0)</strong>, what must be true about its motion?`,
          options: [
            { label: "It must be at rest", correct: false },
            { label: "Velocity is constant (a = 0)", correct: true },
            { label: "It slows down", correct: false },
            { label: "It speeds up", correct: false },
          ],
          correctMsg: "Yes! Balanced forces mean a = 0 — either at rest OR moving at constant velocity!",
          wrongMsg: "Careful! Balanced forces (ΣF = 0) mean constant velocity (could be 0 OR moving steadily).",
        },
        solHTML: `<p class="mono-block">
          &Sigma;F<sub>x</sub> = ${p.fRight} − ${p.fLeft} = <strong>${fNet.toFixed(1)} N</strong><br />
          State: <strong>${balanced ? "Balanced → a = 0 (constant velocity)" : `Unbalanced → a = ${a.toFixed(2)} m/s²`}</strong>
        </p>`,
      };
    }

    if (code === "DYN-FR-01") {
      const p = custom || { m: 5, fApp: 40, muS: 0.82, muK: 0.74 };
      const fn = p.m * G;
      const fsMax = p.muS * fn;
      const moving = p.fApp > fsMax;
      const fk = p.muK * fn;
      const fFric = moving ? fk : p.fApp;
      const a = moving ? (p.fApp - fk) / p.m : 0;
      return {
        code,
        title: "Static vs. Kinetic Friction — Breaking Free",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Box Mass (m)", unit: "kg", min: 2, max: 40, step: 1 },
          { key: "fApp", label: "Applied Pull (F_app)", unit: "N", min: 0, max: 250, step: 1 },
          { key: "muS", label: "Static Coeff (μ_s)", unit: "", min: 0.1, max: 1.0, step: 0.02 },
          { key: "muK", label: "Kinetic Coeff (μ_k)", unit: "", min: 0.05, max: 0.9, step: 0.02 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> box rests on a concrete floor (&mu;<sub>s</sub> = <strong>${p.muS.toFixed(2)}</strong>, &mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>). You pull horizontally with <strong>${p.fApp} N</strong>.</p>
          <p class="prompt-question"><strong>Check:</strong> Does it overcome max static friction (<strong>f<sub>s,max</sub> = ${fsMax.toFixed(1)} N</strong>)? If so, find its acceleration!</p>`,
        quiz: {
          promptHTML: `If you pull a box with <strong>20 N</strong> and <strong>f<sub>s,max</sub> = 40 N</strong>, what is the actual friction force acting on the box?`,
          options: [
            { label: "40 N", correct: false },
            { label: "20 N", correct: true },
            { label: "0 N", correct: false },
            { label: "60 N", correct: false },
          ],
          correctMsg: "Spot on! Static friction only pushes back as hard as needed to stop sliding (f_s = F_app = 20 N, never more!).",
          wrongMsg: "Classic AP trap! f_s,max = μ_s F_N is only the MAXIMUM. While at rest, f_s simply matches F_app (20 N).",
        },
        solHTML: `<p class="mono-block">
          F<sub>N</sub> = mg = ${fn.toFixed(1)} N<br />
          f<sub>s,max</sub> = μ<sub>s</sub>F<sub>N</sub> = ${fsMax.toFixed(1)} N<br />
          ${moving ? `F<sub>app</sub> > f<sub>s,max</sub> → Slides! f<sub>k</sub> = ${fk.toFixed(1)} N → <strong>a = ${a.toFixed(2)} m/s²</strong>` : `F<sub>app</sub> ≤ f<sub>s,max</sub> → Stays at rest! f<sub>s</sub> = ${fFric.toFixed(1)} N, <strong>a = 0</strong>`}
        </p>`,
      };
    }

    if (code === "DYN-FR-02") {
      const p = custom || { muS: 0.75, aBrake: 6.0 };
      const aMax = p.muS * G;
      const slides = p.aBrake > aMax;
      return {
        code,
        title: "Flatbed Truck Braking — Max Safe Deceleration",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "muS", label: "Static Friction (μ_s)", unit: "", min: 0.1, max: 1.0, step: 0.05 },
          { key: "aBrake", label: "Truck Braking |a|", unit: "m/s²", min: 1.0, max: 11.0, step: 0.2 },
        ],
        promptHTML: `<p>A flatbed truck driving right carries a heavy crate (&mu;<sub>s</sub> = <strong>${p.muS.toFixed(2)}</strong>) and brakes at <strong>${p.aBrake.toFixed(1)} m/s&sup2;</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the maximum safe braking rate <strong>a<sub>max</sub> = &mu;<sub>s</sub>g</strong> before the crate slides into the cab!</p>`,
        quiz: {
          promptHTML: `As the truck brakes while moving <strong>right</strong>, which direction does static friction push the crate so it slows down with the truck?`,
          options: [
            { label: "Right (forward)", correct: false },
            { label: "Left (backward)", correct: true },
            { label: "Upward", correct: false },
            { label: "No friction acts", correct: false },
          ],
          correctMsg: "Yes! Without friction the crate would slide forward into the cab, so friction pulls LEFT to decelerate it with the truck.",
          wrongMsg: "Think: without friction the crate keeps moving forward relative to the truck. Friction opposes that sliding → points LEFT!",
        },
        solHTML: `<p class="mono-block">
          f<sub>s,max</sub> = μ<sub>s</sub>mg = m·a<sub>max</sub> (mass cancels!)<br />
          a<sub>max</sub> = μ<sub>s</sub>g = ${p.muS.toFixed(2)}(9.8) = <strong>${aMax.toFixed(2)} m/s²</strong><br />
          Status at ${p.aBrake.toFixed(1)} m/s²: <strong>${slides ? "CRATE SLIDES FORWARD!" : "Safe — crate stays put"}</strong>
        </p>`,
      };
    }

    if (code === "DYN-FR-03") {
      const p = custom || { m1: 75, m2: 110, fApp: 730, muK: 0.15 };
      const mTot = p.m1 + p.m2;
      const fFricTot = p.muK * mTot * G;
      const a = Math.max(0, (p.fApp - fFricTot) / mTot);
      const f12 = p.m2 * a + p.muK * p.m2 * G;
      return {
        code,
        title: "Two Contacting Crates — Internal Force (Newton's 3rd Law)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m1", label: "Crate 1 Mass (m₁)", unit: "kg", min: 20, max: 150, step: 5 },
          { key: "m2", label: "Crate 2 Mass (m₂)", unit: "kg", min: 20, max: 150, step: 5 },
          { key: "fApp", label: "Push Force (F_app)", unit: "N", min: 100, max: 1200, step: 10 },
          { key: "muK", label: "Friction (μ_k)", unit: "", min: 0, max: 0.5, step: 0.01 },
        ],
        promptHTML: `<p>A <strong>${p.fApp} N</strong> horizontal force pushes Crate 1 (<strong>${p.m1} kg</strong>) directly against Crate 2 (<strong>${p.m2} kg</strong>) across a floor (&mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the system acceleration <strong>a</strong>, and (b) the internal contact force <strong>F<sub>1-on-2</sub></strong>.</p>`,
        quiz: {
          promptHTML: `How does the magnitude of <strong>F<sub>2-on-1</sub></strong> (Crate 2 pushing back on Crate 1) compare to <strong>F<sub>1-on-2</sub></strong>?`,
          options: [
            { label: "Larger", correct: false },
            { label: "Smaller", correct: false },
            { label: "Exactly equal", correct: true },
            { label: "Zero", correct: false },
          ],
          correctMsg: `Yes! By Newton's 3rd Law, F₁→₂ and F₂→₁ are an action-reaction pair: equal magnitude (${f12.toFixed(0)} N), opposite directions!`,
          wrongMsg: "Newton's 3rd Law: two touching objects always exert equal and opposite contact forces on each other.",
        },
        solHTML: `<p class="mono-block">
          1. System (m<sub>tot</sub> = ${mTot} kg):<br />
          a = (F<sub>app</sub> − μ<sub>k</sub>m<sub>tot</sub>g) / m<sub>tot</sub> = <strong>${a.toFixed(2)} m/s²</strong><br />
          2. Isolate Crate 2 (${p.m2} kg):<br />
          F<sub>1→2</sub> = m₂(a + μ<sub>k</sub>g) = <strong>${f12.toFixed(0)} N</strong> (and F<sub>2→1</sub> = −${f12.toFixed(0)} N)
        </p>`,
      };
    }

    if (code === "DYN-R-01") {
      const p = custom || { m: 5, angle: 20 };
      const rad = (p.angle * Math.PI) / 180;
      const fg = p.m * G;
      const fn = fg * Math.cos(rad);
      const fgPar = fg * Math.sin(rad);
      const a = G * Math.sin(rad);
      return {
        code,
        title: "Frictionless Inclined Plane (a = g sin θ)",
        params: p,
        totalTime: 2.4,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 1, max: 30, step: 1 },
          { key: "angle", label: "Ramp Angle (θ)", unit: "°", min: 5, max: 50, step: 1 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> block slides without friction down a ramp inclined at <strong>${p.angle}&deg;</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the normal force <strong>F<sub>N</sub> = mg cos&theta;</strong>, and (b) the down-ramp acceleration <strong>a = g sin&theta;</strong>.</p>`,
        quiz: {
          promptHTML: `On an inclined ramp, how does the normal force <strong>F<sub>N</sub></strong> compare to gravity <strong>F<sub>g</sub></strong>?`,
          options: [
            { label: "F_N > F_g", correct: false },
            { label: "F_N = F_g", correct: false },
            { label: "F_N < F_g", correct: true },
            { label: "F_N = 0", correct: false },
          ],
          correctMsg: `Correct! Only the perpendicular component mg cos(${p.angle}°) presses into the ramp, so F_N = ${fn.toFixed(1)} N < F_g (${fg.toFixed(1)} N).`,
          wrongMsg: "Tilt the axes with the ramp: F_N balances only mg cos(θ), which is always LESS than mg on a slope!",
        },
        solHTML: `<p class="mono-block">
          F<sub>N</sub> = mg cos(${p.angle}°) = <strong>${fn.toFixed(1)} N</strong><br />
          F<sub>g∥</sub> = mg sin(${p.angle}°) = ${fgPar.toFixed(1)} N<br />
          a = g sin(${p.angle}°) = <strong>${a.toFixed(2)} m/s²</strong> (independent of mass!)
        </p>`,
      };
    }

    if (code === "DYN-R-02") {
      const p = custom || { m: 35, angle: 10, muK: 0.3 };
      const rad = (p.angle * Math.PI) / 180;
      const fn = p.m * G * Math.cos(rad);
      const fk = p.muK * fn;
      const fgPar = p.m * G * Math.sin(rad);
      const fReq = fgPar + fk;
      return {
        code,
        title: "Pulling Up a Ramp at Steady Speed (With Friction)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m", label: "Crate Mass (m)", unit: "kg", min: 5, max: 60, step: 1 },
          { key: "angle", label: "Ramp Angle (θ)", unit: "°", min: 5, max: 40, step: 1 },
          { key: "muK", label: "Kinetic Friction (μ_k)", unit: "", min: 0, max: 0.6, step: 0.02 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> crate is pulled up a <strong>${p.angle}&deg;</strong> ramp at a <strong>constant speed</strong> (&mu;<sub>k</sub> = <strong>${p.muK.toFixed(2)}</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> the required pulling force <strong>F<sub>app</sub> = mg sin&theta; + &mu;<sub>k</sub>mg cos&theta;</strong>.</p>`,
        quiz: {
          promptHTML: `When pulling a crate <strong>up</strong> a ramp, which direction does kinetic friction <strong>f<sub>k</sub></strong> point?`,
          options: [
            { label: "Up the ramp", correct: false },
            { label: "Down the ramp", correct: true },
            { label: "Straight down", correct: false },
            { label: "Perpendicular to ramp", correct: false },
          ],
          correctMsg: `Yes! Friction opposes the crate's upward slide, so BOTH mg sinθ (${fgPar.toFixed(1)} N) and f_k (${fk.toFixed(1)} N) pull down the ramp!`,
          wrongMsg: "Kinetic friction always opposes the direction of sliding — moving UP the ramp means f_k points DOWN the ramp.",
        },
        solHTML: `<p class="mono-block">
          F<sub>N</sub> = mg cos(${p.angle}°) = ${fn.toFixed(1)} N<br />
          f<sub>k</sub> = μ<sub>k</sub>F<sub>N</sub> = ${fk.toFixed(1)} N · mg sin(${p.angle}°) = ${fgPar.toFixed(1)} N<br />
          Constant speed (a = 0) → F<sub>app</sub> = ${fgPar.toFixed(1)} + ${fk.toFixed(1)} = <strong>${fReq.toFixed(1)} N</strong>
        </p>`,
      };
    }

    if (code === "DYN-R-03") {
      const p = custom || { muS: 0.45, angle: 20 };
      const critDeg = (Math.atan(p.muS) * 180) / Math.PI;
      const slides = p.angle > critDeg;
      return {
        code,
        title: "Critical Slip Angle on a Ramp (θ_crit = arctan μ_s)",
        params: p,
        totalTime: 2.2,
        sliders: [
          { key: "muS", label: "Static Friction (μ_s)", unit: "", min: 0.1, max: 1.0, step: 0.05 },
          { key: "angle", label: "Ramp Angle (θ)", unit: "°", min: 5, max: 50, step: 1 },
        ],
        promptHTML: `<p>A shoe rests on a ramp (&mu;<sub>s</sub> = <strong>${p.muS.toFixed(2)}</strong>) tilted at <strong>${p.angle}&deg;</strong>. Increase &theta; until it breaks free!</p>
          <p class="prompt-question"><strong>Find:</strong> the critical slip angle <strong>&theta;<sub>crit</sub> = arctan(&mu;<sub>s</sub>)</strong>.</p>`,
        quiz: {
          promptHTML: `If you double the mass of the block on the ramp, how does the <strong>critical slip angle &theta;<sub>crit</sub></strong> change?`,
          options: [
            { label: "Doubles", correct: false },
            { label: "Halves", correct: false },
            { label: "Stays the same", correct: true },
            { label: "Becomes 45°", correct: false },
          ],
          correctMsg: `Right! In mg sinθ = μ_s mg cosθ, both m and g cancel → tan(θ_crit) = μ_s → θ_crit = ${critDeg.toFixed(1)}°!`,
          wrongMsg: "Set mg sinθ = μ_s mg cosθ — mass cancels out completely! θ_crit depends only on μ_s.",
        },
        solHTML: `<p class="mono-block">
          Slip threshold: mg sinθ = μ<sub>s</sub>mg cosθ → tanθ = μ<sub>s</sub><br />
          &theta;<sub>crit</sub> = arctan(${p.muS.toFixed(2)}) = <strong>${critDeg.toFixed(1)}°</strong><br />
          At ${p.angle}°: <strong>${slides ? "SLIDES DOWN!" : "Holds steady (static friction wins)"}</strong>
        </p>`,
      };
    }

    if (code === "DYN-P-01") {
      const p = custom || { m1: 28, m2: 13, muS: 0.45, muK: 0.32 };
      const fsMax = p.muS * p.m1 * G;
      const w2 = p.m2 * G;
      const moving = w2 > fsMax;
      const fk = p.muK * p.m1 * G;
      const a = moving ? Math.max(0, (w2 - fk) / (p.m1 + p.m2)) : 0;
      const tension = p.m2 * (G - a);
      return {
        code,
        title: "Modified Atwood Machine (Table Block + Hanging Weight)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m1", label: "Table Block (m₁)", unit: "kg", min: 5, max: 50, step: 1 },
          { key: "m2", label: "Hanging Mass (m₂)", unit: "kg", min: 1, max: 35, step: 0.5 },
          { key: "muS", label: "Static Coeff (μ_s)", unit: "", min: 0.1, max: 0.8, step: 0.02 },
          { key: "muK", label: "Kinetic Coeff (μ_k)", unit: "", min: 0.0, max: 0.7, step: 0.02 },
        ],
        promptHTML: `<p>A <strong>${p.m1} kg</strong> block on a table (&mu;<sub>s</sub> = ${p.muS.toFixed(2)}, &mu;<sub>k</sub> = ${p.muK.toFixed(2)}) is tied over a pulley to a hanging <strong>${p.m2} kg</strong> pail.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) minimum m₂ to start motion (<strong>${(p.muS * p.m1).toFixed(1)} kg</strong>), (b) acceleration <strong>a</strong>, and (c) cord tension <strong>F<sub>T</sub></strong>.</p>`,
        quiz: {
          promptHTML: `When the system accelerates, how does the acceleration <strong>a</strong> compare to <strong>g (9.8 m/s&sup2;)</strong>?`,
          options: [
            { label: "Greater than 9.8", correct: false },
            { label: "Equal to 9.8", correct: false },
            { label: "Less than 9.8", correct: true },
            { label: "Depends on cord length", correct: false },
          ],
          correctMsg: `Correct! Only m₂g pulls the system, while it has to accelerate BOTH masses (m₁ + m₂) AND overcome friction → a = ${a.toFixed(2)} m/s² < 9.8!`,
          wrongMsg: "Gravity pulls only m₂, yet both m₁ and m₂ must accelerate (plus friction opposes!) — so a is always < 9.8 m/s².",
        },
        solHTML: `<p class="mono-block">
          Start threshold: m₂ &gt; μ<sub>s</sub>m₁ = ${(p.muS * p.m1).toFixed(1)} kg<br />
          ${moving ? `Moving! a = (m₂g − μ<sub>k</sub>m₁g) / (m₁ + m₂) = <strong>${a.toFixed(2)} m/s²</strong><br />Tension F<sub>T</sub> = m₂(g − a) = <strong>${tension.toFixed(1)} N</strong>` : `At rest (m₂g = ${w2.toFixed(1)} N ≤ f<sub>s,max</sub> = ${fsMax.toFixed(1)} N) → <strong>a = 0</strong>, F<sub>T</sub> = ${w2.toFixed(1)} N`}
        </p>`,
      };
    }

    if (code === "DYN-P-02") {
      // DYN-P-02: Vertical Atwood Machine
      const p = custom || { m1: 4, m2: 6 };
      const a = ((p.m2 - p.m1) * G) / (p.m1 + p.m2);
      const tension = p.m1 * (G + a);
      return {
        code,
        title: "Classic Vertical Atwood Machine",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m1", label: "Left Mass (m₁)", unit: "kg", min: 1, max: 20, step: 0.5 },
          { key: "m2", label: "Right Mass (m₂)", unit: "kg", min: 1, max: 20, step: 0.5 },
        ],
        promptHTML: `<p>Masses <strong>m₁ = ${p.m1} kg</strong> (left) and <strong>m₂ = ${p.m2} kg</strong> (right) hang on opposite sides of a frictionless pulley.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the system acceleration <strong>a</strong>, and (b) the rope tension <strong>F<sub>T</sub></strong>.</p>`,
        quiz: {
          promptHTML: `If <strong>m₂ &gt; m₁</strong>, where does the rope tension <strong>F<sub>T</sub></strong> lie?`,
          options: [
            { label: "Less than m₁g", correct: false },
            { label: "Between m₁g and m₂g", correct: true },
            { label: "Greater than m₂g", correct: false },
            { label: "Equal to (m₁ + m₂)g", correct: false },
          ],
          correctMsg: `Spot on! Tension must beat m₁g to lift m₁ up, yet stay below m₂g so m₂ accelerates down (${tension.toFixed(1)} N)!`,
          wrongMsg: "Think: m₁ accelerates UP (so F_T > m₁g) and m₂ accelerates DOWN (so F_T < m₂g) → always in between!",
        },
        solHTML: `<p class="mono-block">
          a = (m₂ − m₁)g / (m₁ + m₂) = <strong>${a.toFixed(2)} m/s²</strong><br />
          F<sub>T</sub> = m₁(g + a) = <strong>${tension.toFixed(1)} N</strong>
        </p>`,
      };
    }

    if (code === "DYN-C-01") {
      const p = custom || { m: 0.3, r: 0.85, v: 4.15 };
      const fc = (p.m * p.v * p.v) / p.r;
      const fg = p.m * G;
      const tTop = Math.max(0, fc - fg);
      const tBot = fc + fg;
      const vMin = Math.sqrt(G * p.r);
      return {
        code,
        title: "Vertical Loop String Tension (Top vs. Bottom)",
        params: p,
        totalTime: 4.0,
        sliders: [
          { key: "m", label: "Ball Mass (m)", unit: "kg", min: 0.1, max: 2.0, step: 0.05 },
          { key: "r", label: "String Radius (r)", unit: "m", min: 0.4, max: 2.5, step: 0.05 },
          { key: "v", label: "Speed (v)", unit: "m/s", min: 2.0, max: 12.0, step: 0.05 },
        ],
        promptHTML: `<p>A <strong>${p.m.toFixed(2)} kg</strong> ball spins in a vertical circle of radius <strong>${p.r.toFixed(2)} m</strong> at speed <strong>${p.v.toFixed(2)} m/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) string tension at the <strong>top</strong>, and (b) string tension at the <strong>bottom</strong> of the loop.</p>`,
        quiz: {
          promptHTML: `Where is the string tension <strong>largest</strong> in a vertical circle?`,
          options: [
            { label: "At the top", correct: false },
            { label: "At the bottom", correct: true },
            { label: "Same everywhere", correct: false },
            { label: "Zero at the bottom", correct: false },
          ],
          correctMsg: `Yes! At the bottom, tension must BOTH fight gravity AND pull inward: T_bot = mv²/r + mg = ${tBot.toFixed(2)} N!`,
          wrongMsg: "At the bottom, tension fights gravity AND supplies centripetal force (mv²/r + mg), making it much larger than at the top.",
        },
        solHTML: `<p class="mono-block">
          F<sub>c</sub> = mv²/r = ${fc.toFixed(2)} N · F<sub>g</sub> = mg = ${fg.toFixed(2)} N<br />
          Top (both pull down/in): T<sub>top</sub> = mv²/r − mg = <strong>${tTop.toFixed(2)} N</strong><br />
          Bottom (T up, mg down): T<sub>bot</sub> = mv²/r + mg = <strong>${tBot.toFixed(2)} N</strong><br />
          Min speed to keep string taut at top: √(gr) = <strong>${vMin.toFixed(2)} m/s</strong>
        </p>`,
      };
    }

    if (code === "DYN-C-02") {
      const p = custom || { r: 70, muS: 0.8, v: 20 };
      const vMax = Math.sqrt(p.muS * G * p.r);
      const skids = p.v > vMax;
      return {
        code,
        title: "Flat Road Curve — Max Safe Speed (v_max = √μ_s g r)",
        params: p,
        totalTime: 3.5,
        sliders: [
          { key: "r", label: "Curve Radius (r)", unit: "m", min: 20, max: 160, step: 5 },
          { key: "muS", label: "Tire Friction (μ_s)", unit: "", min: 0.15, max: 1.1, step: 0.05 },
          { key: "v", label: "Car Speed (v)", unit: "m/s", min: 5, max: 40, step: 1 },
        ],
        promptHTML: `<p>A car rounds a flat circular curve of radius <strong>${p.r} m</strong> (&mu;<sub>s</sub> = <strong>${p.muS.toFixed(2)}</strong>) at <strong>${p.v} m/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the maximum safe speed <strong>v<sub>max</sub> = &radic;(&mu;<sub>s</sub>gr)</strong> before the tires skid!</p>`,
        quiz: {
          promptHTML: `How does doubling the <strong>mass</strong> of the car affect the maximum safe turning speed on a flat curve?`,
          options: [
            { label: "Increases v_max", correct: false },
            { label: "Decreases v_max", correct: false },
            { label: "No effect (mass cancels)", correct: true },
            { label: "Doubles v_max", correct: false },
          ],
          correctMsg: `Spot on! μ_s mg = mv²/r → mass cancels out completely! v_max = √(μ_s g r) = ${vMax.toFixed(1)} m/s.`,
          wrongMsg: "Set f_s,max = F_c → μ_s mg = mv²/r. Mass m appears on both sides and cancels out!",
        },
        solHTML: `<p class="mono-block">
          Inward static friction provides F<sub>c</sub>: μ<sub>s</sub>mg = mv²/r<br />
          v<sub>max</sub> = √(μ<sub>s</sub>gr) = √(${p.muS.toFixed(2)} × 9.8 × ${p.r}) = <strong>${vMax.toFixed(1)} m/s</strong><br />
          At ${p.v} m/s: <strong>${skids ? "SKIDS TANGENTIALLY!" : "Safe turn!"}</strong>
        </p>`,
      };
    }

    if (code === "DYN-C-03") {
      const p = custom || { m: 70, r: 100, v: 20 };
      const fg = p.m * G;
      const fc = (p.m * p.v * p.v) / p.r;
      const fn = Math.max(0, fg - fc);
      const vZero = Math.sqrt(G * p.r);
      return {
        code,
        title: "Car Cresting a Hilltop — Weightless Speed (F_N = 0)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Driver Mass (m)", unit: "kg", min: 40, max: 120, step: 5 },
          { key: "r", label: "Hill Radius (r)", unit: "m", min: 30, max: 180, step: 5 },
          { key: "v", label: "Car Speed (v)", unit: "m/s", min: 5, max: 45, step: 1 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> driver crosses the rounded top of a hill (radius <strong>${p.r} m</strong>) at <strong>${p.v} m/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the seat normal force <strong>F<sub>N</sub></strong> on the driver, and (b) the speed where <strong>F<sub>N</sub> = 0</strong> (airborne!).</p>`,
        quiz: {
          promptHTML: `As the car drives <strong>faster</strong> over the top of a hill, what happens to the upward normal force <strong>F<sub>N</sub></strong>?`,
          options: [
            { label: "Increases", correct: false },
            { label: "Decreases toward 0", correct: true },
            { label: "Stays equal to mg", correct: false },
            { label: "Points downward", correct: false },
          ],
          correctMsg: `Right! F_N = mg − mv²/r shrinks as v increases, hitting 0 N (weightless!) at v = √(gr) = ${vZero.toFixed(1)} m/s.`,
          wrongMsg: "At the crest, mg points inward and F_N points outward: mg − F_N = mv²/r → F_N = mg − mv²/r decreases!",
        },
        solHTML: `<p class="mono-block">
          Inward (down) is positive: mg − F<sub>N</sub> = mv²/r<br />
          F<sub>N</sub> = m(g − v²/r) = <strong>${fn.toFixed(0)} N</strong><br />
          Airborne (F<sub>N</sub> = 0): v = √(gr) = <strong>${vZero.toFixed(1)} m/s</strong>
        </p>`,
      };
    }

    if (code === "DYN-C-04") {
      const p = custom || { r: 5.0, freq: 0.5 };
      const v = 2 * Math.PI * p.r * p.freq;
      const ac = (v * v) / p.r;
      const muMin = G / ac;
      const period = 1 / p.freq;
      return {
        code,
        title: "Gravitron / Rotating Space Station (Wall Normal Force)",
        params: p,
        totalTime: 3.5,
        sliders: [
          { key: "r", label: "Room Radius (r)", unit: "m", min: 2, max: 20, step: 0.5 },
          { key: "freq", label: "Spin Rate (f)", unit: "rev/s", min: 0.2, max: 1.2, step: 0.05 },
        ],
        promptHTML: `<p>A cylindrical Gravitron room of radius <strong>${p.r.toFixed(1)} m</strong> spins at <strong>${p.freq.toFixed(2)} rev/s</strong> (period T = ${period.toFixed(2)} s) when the floor drops away.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) inward centripetal acceleration <strong>a<sub>c</sub></strong>, and (b) minimum static friction <strong>&mu;<sub>s,min</sub></strong> so riders don&rsquo;t slip down.</p>`,
        quiz: {
          promptHTML: `Which real force pushes <strong>inward</strong> to keep riders moving in a circle inside the spinning Gravitron?`,
          options: [
            { label: "Centrifugal force", correct: false },
            { label: "Wall Normal Force (F_N)", correct: true },
            { label: "Static friction (f_s)", correct: false },
            { label: "Gravity (mg)", correct: false },
          ],
          correctMsg: "Spot on! The wall pushes INWARD (F_N = mv²/r) to turn you in a circle, while upward static friction f_s balances mg!",
          wrongMsg: "There is no real 'centrifugal force' pushing out — the wall's inward Normal Force F_N provides the centripetal force!",
        },
        solHTML: `<p class="mono-block">
          v = 2πrf = ${v.toFixed(2)} m/s → a<sub>c</sub> = v²/r = <strong>${ac.toFixed(1)} m/s²</strong> (${(ac / G).toFixed(2)} g)<br />
          Vertical: f<sub>s</sub> = mg ≤ μ<sub>s</sub>F<sub>N</sub> = μ<sub>s</sub>(m·a<sub>c</sub>)<br />
          μ<sub>s,min</sub> = g / a<sub>c</sub> = <strong>${muMin.toFixed(2)}</strong>
        </p>`,
      };
    }

    if (code === "DYN-G-01") {
      const p = custom || { altKm: 3600 };
      const GM = 6.67e-11 * 5.98e24;
      const rE = 6.38e6;
      const r = rE + p.altKm * 1000;
      const v = Math.sqrt(GM / r);
      const gEff = GM / (r * r);
      const periodMin = (2 * Math.PI * r) / v / 60;
      return {
        code,
        title: "Satellite Circular Orbit (v = √GM / r)",
        params: p,
        totalTime: 4.5,
        sliders: [
          { key: "altKm", label: "Altitude (h)", unit: "km", min: 200, max: 20000, step: 200 },
        ],
        promptHTML: `<p>A satellite orbits Earth in a stable circular orbit at altitude <strong>h = ${p.altKm} km</strong> above Earth&rsquo;s surface (R<sub>E</sub> = 6,380 km).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) orbital radius <strong>r = R<sub>E</sub> + h</strong>, (b) orbital speed <strong>v</strong>, and (c) effective gravity <strong>g<sub>eff</sub></strong>.</p>`,
        quiz: {
          promptHTML: `If a satellite moves to a <strong>higher</strong> circular orbit (larger radius r), how does its orbital speed <strong>v</strong> change?`,
          options: [
            { label: "Increases", correct: false },
            { label: "Decreases", correct: true },
            { label: "Stays the same", correct: false },
            { label: "Becomes zero", correct: false },
          ],
          correctMsg: `Correct! Since v = √(GM/r), higher altitude means weaker gravity and slower orbital speed (${(v / 1000).toFixed(2)} km/s here).`,
          wrongMsg: "Check v = √(GM / r): r is in the denominator, so higher orbits move SLOWER!",
        },
        solHTML: `<p class="mono-block">
          r = R<sub>E</sub> + h = ${(r / 1e6).toFixed(2)} × 10⁶ m<br />
          v = √(GM<sub>E</sub> / r) = <strong>${(v / 1000).toFixed(2)} km/s</strong> (${Math.round(v)} m/s)<br />
          g<sub>eff</sub> = GM<sub>E</sub> / r² = <strong>${gEff.toFixed(2)} m/s²</strong> · Period T = ${periodMin.toFixed(0)} min
        </p>`,
      };
    }

    if (code === "DYN-G-02") {
      const p = custom || { mRatio: 1.0, rRatio: 2.5, ballM: 2.1 };
      const gNew = (G * p.mRatio) / (p.rRatio * p.rRatio);
      const wEarth = p.ballM * G;
      const wNew = p.ballM * gNew;
      return {
        code,
        title: "Planet Surface Gravity Scaling (g' = g · M'/R'²)",
        params: p,
        totalTime: 2.0,
        sliders: [
          { key: "mRatio", label: "Mass Ratio (M'/M_E)", unit: "×M_E", min: 0.1, max: 5.0, step: 0.1 },
          { key: "rRatio", label: "Radius Ratio (R'/R_E)", unit: "×R_E", min: 0.4, max: 4.0, step: 0.1 },
          { key: "ballM", label: "Test Ball Mass", unit: "kg", min: 0.5, max: 10, step: 0.1 },
        ],
        promptHTML: `<p>An exoplanet has <strong>${p.mRatio.toFixed(1)}×</strong> Earth&rsquo;s mass and <strong>${p.rRatio.toFixed(1)}×</strong> Earth&rsquo;s radius. A <strong>${p.ballM.toFixed(1)} kg</strong> brass ball is brought there.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the planet&rsquo;s surface gravity <strong>g&prime;</strong>, and (b) the ball&rsquo;s mass vs. weight on the new planet.</p>`,
        quiz: {
          promptHTML: `When the <strong>${p.ballM.toFixed(1)} kg</strong> ball is carried to the new planet, what happens to its <strong>mass</strong>?`,
          options: [
            { label: "Increases with g'", correct: false },
            { label: "Decreases with g'", correct: false },
            { label: "Stays exactly " + p.ballM.toFixed(1) + " kg", correct: true },
            { label: "Becomes zero", correct: false },
          ],
          correctMsg: `Spot on! Mass never changes (${p.ballM.toFixed(1)} kg everywhere) — only WEIGHT changes (${wEarth.toFixed(1)} N → ${wNew.toFixed(1)} N)!`,
          wrongMsg: "Mass is intrinsic matter (stays constant everywhere). Only weight F_g = mg' changes with gravity!",
        },
        solHTML: `<p class="mono-block">
          g' = g<sub>E</sub> · (M'/M<sub>E</sub>) / (R'/R<sub>E</sub>)² = 9.8 × ${p.mRatio.toFixed(1)} / ${(p.rRatio * p.rRatio).toFixed(2)} = <strong>${gNew.toFixed(2)} m/s²</strong><br />
          Mass = <strong>${p.ballM.toFixed(1)} kg</strong> (unchanged) · Weight = ${p.ballM.toFixed(1)}(${gNew.toFixed(2)}) = <strong>${wNew.toFixed(1)} N</strong>
        </p>`,
      };
    }

    if (code === "DYN-V-04") {
      // 2025 Q3 Style: Spring scale measuring unknown mass during vertical acceleration
      const p = custom || { m: 2.5, a: 2.2 };
      const scaleN = p.m * (G + p.a);
      return {
        code,
        title: "AP Style (2025 Q3) — Spring Scale Experimental Mass",
        params: p,
        totalTime: 2.4,
        sliders: [
          { key: "m", label: "Unknown Mass (m)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
          { key: "a", label: "Vertical Accel (a)", unit: "m/s²", min: -5, max: 6, step: 0.2 },
        ],
        promptHTML: `<p><strong>AP Experimental Design Pattern:</strong> An unknown mass (<strong>${p.m.toFixed(1)} kg</strong>) hangs from a calibrated spring scale accelerating vertically at <strong>${p.a >= 0 ? "+" : ""}${p.a.toFixed(1)} m/s&sup2;</strong>.</p>
          <p class="prompt-question"><strong>Analyze:</strong> A spring scale reads tension <strong>F<sub>scale</sub> = m(g + a) = ${scaleN.toFixed(1)} N</strong> — plot <strong>F<sub>scale</sub> vs. a</strong> so the slope equals the exact unknown mass <strong>m</strong>!</p>`,
        quiz: {
          promptHTML: `If students plot <strong>Spring Scale Reading (F<sub>scale</sub>)</strong> vs. <strong>upward acceleration (a)</strong>, what does the <strong>slope</strong> equal?`,
          options: [
            { label: "Gravity g", correct: false },
            { label: "Unknown mass m", correct: true },
            { label: "Weight mg", correct: false },
            { label: "1 / m", correct: false },
          ],
          correctMsg: `Spot on! F_scale = m·a + mg is linear (y = mx + b): slope = m (${p.m.toFixed(1)} kg) and y-intercept = mg!`,
          wrongMsg: "Rearrange F_scale − mg = ma → F_scale = (m)·a + mg. The slope is the unknown mass m!",
        },
        solHTML: `<p class="mono-block">
          &Sigma;F<sub>y</sub> = F<sub>scale</sub> − mg = ma → F<sub>scale</sub> = m·a + mg<br />
          At a = ${p.a.toFixed(1)} m/s²: F<sub>scale</sub> = <strong>${scaleN.toFixed(1)} N</strong> (y-intercept at a = 0 is ${(p.m * G).toFixed(1)} N)
        </p>`,
      };
    }

    if (code === "DYN-P-03") {
      // 2022 Q1 Style: Multi-block spring + friction table + hanging mass system
      const p = custom || { m1: 4, m2: 3, k: 120, muS: 0.25 };
      const fsMax = p.muS * p.m1 * G;
      const w2 = p.m2 * G;
      const xEq = Math.max(0, (w2 - fsMax) / p.k);
      return {
        code,
        title: "AP Style (2022 Q1) — Spring + Pulley + Friction System",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "m1", label: "Table Block (m₁)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "m2", label: "Hanging Block (m₂)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "k", label: "Spring Constant (k)", unit: "N/m", min: 40, max: 300, step: 10 },
          { key: "muS", label: "Static Friction (μ_s)", unit: "", min: 0, max: 0.6, step: 0.05 },
        ],
        promptHTML: `<p><strong>AP Multi-Part Style:</strong> Block m₁ (<strong>${p.m1} kg</strong>) on a rough table (&mu;<sub>s</sub> = ${p.muS.toFixed(2)}) is tied left to a wall spring (<strong>k = ${p.k} N/m</strong>) and right over a pulley to hanging mass m₂ (<strong>${p.m2} kg</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> the minimum spring stretch <strong>x</strong> needed to hold the two-block system in equilibrium!</p>`,
        quiz: {
          promptHTML: `If the table becomes <strong>smoother</strong> (smaller &mu;<sub>s</sub>), how does the required equilibrium spring stretch <strong>x</strong> change?`,
          options: [
            { label: "Increases (spring must pull harder)", correct: true },
            { label: "Decreases", correct: false },
            { label: "Stays the same", correct: false },
            { label: "Drops to zero", correct: false },
          ],
          correctMsg: `Yes! Since kx + f_s = m₂g, less friction means the spring must supply more leftward force → larger stretch x (${(xEq * 100).toFixed(1)} cm)!`,
          wrongMsg: "Look at the equilibrium balance: kx = m₂g − μ_s m₁g. Decreasing μ_s increases the required spring force kx!",
        },
        solHTML: `<p class="mono-block">
          Equilibrium for system: m₂g = kx + f<sub>s,max</sub> = kx + μ<sub>s</sub>m₁g<br />
          x = (m₂g − μ<sub>s</sub>m₁g) / k = (${w2.toFixed(1)} − ${fsMax.toFixed(1)}) / ${p.k} = <strong>${(xEq * 100).toFixed(1)} cm</strong>
        </p>`,
      };
    }

    if (code === "DYN-C-05") {
      // 2024 Q1 Style: Track Loop Bottom vs Top Normal Force Comparison
      const p = custom || { m: 2.0, r: 4.0, vBot: 16 };
      const vTopSq = p.vBot * p.vBot - 4 * G * p.r;
      const clears = vTopSq >= G * p.r;
      const fnBot = p.m * (G + (p.vBot * p.vBot) / p.r);
      const fnTop = clears ? p.m * (vTopSq / p.r - G) : 0;
      const diff = fnBot - fnTop;
      return {
        code,
        title: "AP Style (2024 Q1) — Loop Track Normal Force (Top vs. Bottom)",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
          { key: "r", label: "Loop Radius (R)", unit: "m", min: 2, max: 10, step: 0.5 },
          { key: "vBot", label: "Bottom Speed (v_bot)", unit: "m/s", min: 10, max: 28, step: 1 },
        ],
        promptHTML: `<p><strong>AP Quantitative/Qualitative Style:</strong> A <strong>${p.m} kg</strong> cart enters a frictionless vertical circular loop (<strong>R = ${p.r} m</strong>) at <strong>v<sub>bot</sub> = ${p.vBot} m/s</strong>.</p>
          <p class="prompt-question"><strong>Derive &amp; Compare:</strong> Compare the track normal force at the bottom (<strong>F<sub>N,bot</sub></strong>) vs. top (<strong>F<sub>N,top</sub></strong>) — remarkably, <strong>F<sub>N,bot</sub> &minus; F<sub>N,top</sub> = 6mg</strong> always!</p>`,
        quiz: {
          promptHTML: `For ANY cart that clears a frictionless vertical loop, what is the exact difference <strong>F<sub>N,bot</sub> &minus; F<sub>N,top</sub></strong>?`,
          options: [
            { label: "2mg", correct: false },
            { label: "4mg", correct: false },
            { label: "6mg", correct: true },
            { label: "Depends on R", correct: false },
          ],
          correctMsg: `Classic AP result! 2mg comes from gravity flipping direction + 4mg from energy loss (v_bot² − v_top² = 4gR) → exact 6mg (${(6 * p.m * G).toFixed(1)} N)!`,
          wrongMsg: "Combine F_N,bot = mg + mv_bot²/R and F_N,top = mv_top²/R − mg with v_bot² − v_top² = 4gR → exact difference is 6mg!",
        },
        solHTML: `<p class="mono-block">
          Bottom: F<sub>N,bot</sub> = mg + mv<sub>bot</sub>²/R = <strong>${fnBot.toFixed(1)} N</strong><br />
          Top (v<sub>top</sub>² = v<sub>bot</sub>² − 4gR): F<sub>N,top</sub> = <strong>${clears ? `${fnTop.toFixed(1)} N` : "Falls off!"}</strong><br />
          ${clears ? `Difference: F<sub>N,bot</sub> − F<sub>N,top</sub> = <strong>${diff.toFixed(1)} N = 6mg</strong>!` : `Need v<sub>bot</sub> ≥ √(5gR) = ${Math.sqrt(5 * G * p.r).toFixed(1)} m/s`}
        </p>`,
      };
    }

    // DYN-G-03: Zero-Gravity Point (Earth-Moon Tug of War)
    const p = custom || { mRatio: 81.4 }; // M_Earth / M_Moon ≈ 81.4
    const rootRatio = Math.sqrt(p.mRatio);
    const frac = rootRatio / (rootRatio + 1);
    return {
      code,
      title: "Zero-Gravity Balance Point (Earth–Moon Tug of War)",
      params: p,
      totalTime: 2.0,
      sliders: [
        { key: "mRatio", label: "Mass Ratio (M₁ / M₂)", unit: "×", min: 1, max: 120, step: 0.5 },
      ],
      promptHTML: `<p>A spacecraft flies directly from Planet 1 to Moon 2, where Planet 1 is <strong>${p.mRatio.toFixed(1)}×</strong> more massive than Moon 2 (Earth/Moon &approx; 81.4).</p>
        <p class="prompt-question"><strong>Find:</strong> what fraction of the distance from Planet 1 the net gravitational force equals <strong>zero</strong>!</p>`,
      quiz: {
        promptHTML: `Between Earth and the Moon, where is the <strong>zero net gravity</strong> point located?`,
        options: [
          { label: "Halfway (50%)", correct: false },
          { label: "Close to Earth (10%)", correct: false },
          { label: "Close to Moon (~90%)", correct: true },
          { label: "Nowhere", correct: false },
        ],
        correctMsg: `Yes! Since Earth is ~81× heavier (√81 = 9), you must be 9× farther from Earth than from the Moon → 9/10 (90%) of the way!`,
        wrongMsg: "Set GM₁/x² = GM₂/(D−x)² → take square root: x/(D−x) = √(M₁/M₂) ≈ 9 → 9/10 of the way to the Moon!",
      },
      solHTML: `<p class="mono-block">
        F₁ = F₂ → GM₁/x² = GM₂/(D − x)²<br />
        Take square root: x / (D − x) = √(${p.mRatio.toFixed(1)}) = ${rootRatio.toFixed(2)}<br />
        x / D = ${rootRatio.toFixed(2)} / ${(rootRatio + 1).toFixed(2)} = <strong>${(frac * 100).toFixed(1)}%</strong> (${frac.toFixed(3)} D)
      </p>`,
    };
  }

  let def = buildProblem("DYN-V-01");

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

    if (state.code === "DYN-V-01") {
      const fg = p.m * G;
      const fn = p.tension - fg;
      const a = fn / p.m;
      tItems = [{ l: "F_T (up)", v: `${p.tension} N`, c: "color-blue" }, { l: "F_g (down)", v: `${fg.toFixed(1)} N`, c: "color-orange" }, { l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Net Force", v: `${fn.toFixed(1)} N`, c: "color-blue" }, { l: "Direction", v: Math.abs(a) < 0.05 ? "Balanced" : a > 0 ? "Up" : "Down", c: "color-orange" }];
      eq = `<div>ΣF_y = F_T − mg = ${fn.toFixed(1)} N</div><div>a = ΣF_y / m = ${a.toFixed(2)} m/s²</div>`;
    } else if (state.code === "DYN-V-02") {
      const fl = (p.m1 + p.m2) * (G + p.a);
      const tc = p.m2 * (G + p.a);
      tItems = [{ l: "Total Mass", v: `${p.m1 + p.m2} kg`, c: "" }, { l: "Rotor Lift", v: `${(fl / 1000).toFixed(1)} kN`, c: "color-blue" }, { l: "Cable F_T", v: `${(tc / 1000).toFixed(2)} kN`, c: "color-orange" }];
      pItems = [{ l: "F_lift", v: `${Math.round(fl)} N`, c: "color-blue" }, { l: "Cable F_T", v: `${Math.round(tc)} N`, c: "color-orange" }];
      eq = `<div>F_lift = (m₁+m₂)(g+a)</div><div>F_T = m₂(g+a)</div>`;
    } else if (state.code === "DYN-V-03") {
      const fn = Math.max(0, p.w1 - p.w2);
      tItems = [{ l: "Box W₁", v: `${p.w1} N`, c: "color-orange" }, { l: "Rope W₂", v: `${p.w2} N`, c: "color-blue" }, { l: "Normal F_N", v: `${fn.toFixed(1)} N`, c: "color-green" }];
      pItems = [{ l: "Normal F_N", v: `${fn.toFixed(1)} N`, c: "color-green" }, { l: "Status", v: p.w2 > p.w1 ? "Lifts Off!" : "On Table", c: "color-orange" }];
      eq = `<div>F_N = max(0, W₁ − W₂)</div>`;
    } else if (state.code === "DYN-F-01") {
      const fx = p.f1 * Math.cos((p.ang1 * Math.PI) / 180) + p.f2 * Math.cos((p.ang2 * Math.PI) / 180);
      const fy = p.f1 * Math.sin((p.ang1 * Math.PI) / 180) + p.f2 * Math.sin((p.ang2 * Math.PI) / 180);
      const fm = Math.hypot(fx, fy);
      tItems = [{ l: "ΣF_x", v: `${fx.toFixed(1)} N`, c: "color-blue" }, { l: "ΣF_y", v: `${fy.toFixed(1)} N`, c: "color-orange" }, { l: "|a|", v: `${(fm / p.m).toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "|F_net|", v: `${fm.toFixed(1)} N`, c: "color-blue" }, { l: "Angle θ", v: `${((Math.atan2(fy, fx) * 180) / Math.PI).toFixed(1)}°`, c: "color-orange" }];
      eq = `<div>|F_net| = √(ΣF_x² + ΣF_y²)</div><div>a = F_net / m</div>`;
    } else if (state.code === "DYN-F-02") {
      const fn = p.fRight - p.fLeft;
      tItems = [{ l: "F_right", v: `${p.fRight} N`, c: "color-blue" }, { l: "F_left", v: `${p.fLeft} N`, c: "color-orange" }, { l: "Accel a", v: `${(fn / p.m).toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Net Force", v: `${fn} N`, c: "color-blue" }, { l: "Forces", v: fn === 0 ? "Balanced" : "Unbalanced", c: "color-orange" }];
      eq = `<div>ΣF_x = F_R − F_L = ${fn} N</div>`;
    } else if (state.code === "DYN-FR-01") {
      const fn = p.m * G;
      const fsMax = p.muS * fn;
      const moving = p.fApp > fsMax;
      const fk = p.muK * fn;
      const a = moving ? (p.fApp - fk) / p.m : 0;
      tItems = [{ l: "f_s,max", v: `${fsMax.toFixed(1)} N`, c: "color-orange" }, { l: "Friction", v: `${(moving ? fk : p.fApp).toFixed(1)} N`, c: "color-blue" }, { l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Status", v: moving ? "Sliding!" : "Static Hold", c: moving ? "color-green" : "color-orange" }, { l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-blue" }];
      eq = `<div>f_s,max = μ_s·mg = ${fsMax.toFixed(1)} N</div><div>f_k = μ_k·mg = ${fk.toFixed(1)} N</div>`;
    } else if (state.code === "DYN-FR-02") {
      const aMax = p.muS * G;
      const slides = p.aBrake > aMax;
      tItems = [{ l: "Max Safe |a|", v: `${aMax.toFixed(2)} m/s²`, c: "color-green" }, { l: "Braking |a|", v: `${p.aBrake.toFixed(1)} m/s²`, c: "color-orange" }, { l: "Crate", v: slides ? "SLIDES!" : "Safe", c: slides ? "color-orange" : "color-blue" }];
      pItems = [{ l: "a_max = μ_s g", v: `${aMax.toFixed(2)} m/s²`, c: "color-green" }, { l: "Status", v: slides ? "Slides!" : "Holds", c: "color-orange" }];
      eq = `<div>a_max = μ_s · g = ${aMax.toFixed(2)} m/s²</div>`;
    } else if (state.code === "DYN-FR-03") {
      const mt = p.m1 + p.m2;
      const a = Math.max(0, (p.fApp - p.muK * mt * G) / mt);
      const f12 = p.m2 * (a + p.muK * G);
      tItems = [{ l: "System a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "F₁→₂", v: `${f12.toFixed(0)} N`, c: "color-blue" }, { l: "F₂→₁", v: `−${f12.toFixed(0)} N`, c: "color-orange" }];
      pItems = [{ l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "|F_contact|", v: `${f12.toFixed(0)} N`, c: "color-blue" }];
      eq = `<div>a = (F_app − μ_k m_tot g) / m_tot</div><div>F₁→₂ = m₂(a + μ_k g)</div>`;
    } else if (state.code === "DYN-R-01") {
      const rad = (p.angle * Math.PI) / 180;
      const fn = p.m * G * Math.cos(rad);
      const a = G * Math.sin(rad);
      tItems = [{ l: "F_g", v: `${(p.m * G).toFixed(1)} N`, c: "color-orange" }, { l: "F_N", v: `${fn.toFixed(1)} N`, c: "color-blue" }, { l: "a = g sinθ", v: `${a.toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Normal F_N", v: `${fn.toFixed(1)} N`, c: "color-blue" }, { l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }];
      eq = `<div>F_N = mg cos(${p.angle}°)</div><div>a = g sin(${p.angle}°) = ${a.toFixed(2)} m/s²</div>`;
    } else if (state.code === "DYN-R-02") {
      const rad = (p.angle * Math.PI) / 180;
      const fn = p.m * G * Math.cos(rad);
      const fk = p.muK * fn;
      const fgPar = p.m * G * Math.sin(rad);
      tItems = [{ l: "mg sinθ", v: `${fgPar.toFixed(1)} N`, c: "color-orange" }, { l: "f_k", v: `${fk.toFixed(1)} N`, c: "color-blue" }, { l: "F_app req", v: `${(fgPar + fk).toFixed(1)} N`, c: "color-green" }];
      pItems = [{ l: "Normal F_N", v: `${fn.toFixed(1)} N`, c: "color-blue" }, { l: "Pull F_app", v: `${(fgPar + fk).toFixed(1)} N`, c: "color-green" }];
      eq = `<div>F_app = mg sinθ + μ_k mg cosθ</div>`;
    } else if (state.code === "DYN-R-03") {
      const crit = (Math.atan(p.muS) * 180) / Math.PI;
      tItems = [{ l: "Ramp θ", v: `${p.angle}°`, c: "color-blue" }, { l: "θ_crit", v: `${crit.toFixed(1)}°`, c: "color-green" }, { l: "Status", v: p.angle > crit ? "Slides!" : "Holds", c: "color-orange" }];
      pItems = [{ l: "θ_crit", v: `${crit.toFixed(1)}°`, c: "color-green" }, { l: "tan(θ) vs μ_s", v: `${Math.tan((p.angle * Math.PI) / 180).toFixed(2)} vs ${p.muS.toFixed(2)}`, c: "color-blue" }];
      eq = `<div>θ_crit = arctan(μ_s) = ${crit.toFixed(1)}°</div>`;
    } else if (state.code === "DYN-P-01") {
      const fsMax = p.muS * p.m1 * G;
      const w2 = p.m2 * G;
      const moving = w2 > fsMax;
      const a = moving ? Math.max(0, (w2 - p.muK * p.m1 * G) / (p.m1 + p.m2)) : 0;
      const tens = p.m2 * (G - a);
      tItems = [{ l: "m₂g", v: `${w2.toFixed(1)} N`, c: "color-orange" }, { l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "Tension F_T", v: `${tens.toFixed(1)} N`, c: "color-blue" }];
      pItems = [{ l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "Tension F_T", v: `${tens.toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>a = (m₂g − μ_k m₁g) / (m₁ + m₂)</div><div>F_T = m₂(g − a)</div>`;
    } else if (state.code === "DYN-P-02") {
      const a = ((p.m2 - p.m1) * G) / (p.m1 + p.m2);
      const tens = p.m1 * (G + a);
      tItems = [{ l: "m₁g", v: `${(p.m1 * G).toFixed(1)} N`, c: "color-blue" }, { l: "m₂g", v: `${(p.m2 * G).toFixed(1)} N`, c: "color-orange" }, { l: "Accel |a|", v: `${Math.abs(a).toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "Tension F_T", v: `${tens.toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>a = (m₂ − m₁)g / (m₁ + m₂)</div><div>F_T = m₁(g + a)</div>`;
    } else if (state.code === "DYN-C-01") {
      const fc = (p.m * p.v * p.v) / p.r;
      const fg = p.m * G;
      tItems = [{ l: "T_top", v: `${Math.max(0, fc - fg).toFixed(2)} N`, c: "color-blue" }, { l: "T_bot", v: `${(fc + fg).toFixed(2)} N`, c: "color-orange" }, { l: "a_c = v²/r", v: `${((p.v * p.v) / p.r).toFixed(1)} m/s²`, c: "color-green" }];
      pItems = [{ l: "T_top", v: `${Math.max(0, fc - fg).toFixed(2)} N`, c: "color-blue" }, { l: "T_bottom", v: `${(fc + fg).toFixed(2)} N`, c: "color-orange" }];
      eq = `<div>T_top = mv²/r − mg</div><div>T_bot = mv²/r + mg</div>`;
    } else if (state.code === "DYN-C-02") {
      const vm = Math.sqrt(p.muS * G * p.r);
      tItems = [{ l: "v_max", v: `${vm.toFixed(1)} m/s`, c: "color-green" }, { l: "Car Speed", v: `${p.v} m/s`, c: "color-blue" }, { l: "Status", v: p.v > vm ? "SKIDS!" : "Safe", c: "color-orange" }];
      pItems = [{ l: "v_max", v: `${vm.toFixed(1)} m/s`, c: "color-green" }, { l: "a_c", v: `${((p.v * p.v) / p.r).toFixed(1)} m/s²`, c: "color-blue" }];
      eq = `<div>v_max = √(μ_s · g · r) = ${vm.toFixed(1)} m/s</div>`;
    } else if (state.code === "DYN-C-03") {
      const fn = Math.max(0, p.m * (G - (p.v * p.v) / p.r));
      const vz = Math.sqrt(G * p.r);
      tItems = [{ l: "Weight mg", v: `${(p.m * G).toFixed(0)} N`, c: "color-orange" }, { l: "Normal F_N", v: `${fn.toFixed(0)} N`, c: "color-blue" }, { l: "Lift-off v", v: `${vz.toFixed(1)} m/s`, c: "color-green" }];
      pItems = [{ l: "Normal F_N", v: `${fn.toFixed(0)} N`, c: "color-blue" }, { l: "Airborne v", v: `${vz.toFixed(1)} m/s`, c: "color-green" }];
      eq = `<div>F_N = m(g − v²/r)</div><div>F_N = 0 at v = √(gr)</div>`;
    } else if (state.code === "DYN-C-04") {
      const v = 2 * Math.PI * p.r * p.freq;
      const ac = (v * v) / p.r;
      tItems = [{ l: "Speed v", v: `${v.toFixed(1)} m/s`, c: "color-blue" }, { l: "a_c", v: `${ac.toFixed(1)} m/s²`, c: "color-orange" }, { l: "μ_s,min", v: (G / ac).toFixed(2), c: "color-green" }];
      pItems = [{ l: "μ_s,min", v: (G / ac).toFixed(2), c: "color-green" }, { l: "Sim. g", v: `${(ac / G).toFixed(2)} g`, c: "color-blue" }];
      eq = `<div>a_c = 4π²f²r · μ_s,min = g / a_c</div>`;
    } else if (state.code === "DYN-G-01") {
      const GM = 6.67e-11 * 5.98e24;
      const r = 6.38e6 + p.altKm * 1000;
      const v = Math.sqrt(GM / r);
      const ge = GM / (r * r);
      tItems = [{ l: "Radius r", v: `${(r / 1e6).toFixed(2)} Mm`, c: "" }, { l: "Orbit v", v: `${(v / 1000).toFixed(2)} km/s`, c: "color-blue" }, { l: "g_eff", v: `${ge.toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Orbit Speed", v: `${(v / 1000).toFixed(2)} km/s`, c: "color-blue" }, { l: "Effective g", v: `${ge.toFixed(2)} m/s²`, c: "color-green" }];
      eq = `<div>v = √(GM_E / (R_E + h))</div>`;
    } else if (state.code === "DYN-G-02") {
      const gn = (G * p.mRatio) / (p.rRatio * p.rRatio);
      tItems = [{ l: "g' (planet)", v: `${gn.toFixed(2)} m/s²`, c: "color-green" }, { l: "Mass", v: `${p.ballM.toFixed(1)} kg`, c: "color-blue" }, { l: "Weight", v: `${(p.ballM * gn).toFixed(1)} N`, c: "color-orange" }];
      pItems = [{ l: "Surface g'", v: `${gn.toFixed(2)} m/s²`, c: "color-green" }, { l: "Ratio g'/g", v: `${(gn / G).toFixed(2)}×`, c: "color-blue" }];
      eq = `<div>g' = 9.8 × (M'/M_E) / (R'/R_E)²</div>`;
    } else if (state.code === "DYN-V-04") {
      const sc = p.m * (G + p.a);
      tItems = [{ l: "Scale F_T", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "Weight mg", v: `${(p.m * G).toFixed(1)} N`, c: "color-orange" }, { l: "Slope = m", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      pItems = [{ l: "Scale Reading", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "True Mass", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      eq = `<div>F_scale = m·a + mg = ${sc.toFixed(1)} N</div>`;
    } else if (state.code === "DYN-P-03") {
      const xEq = Math.max(0, (p.m2 * G - p.muS * p.m1 * G) / p.k);
      tItems = [{ l: "m₂g", v: `${(p.m2 * G).toFixed(1)} N`, c: "color-orange" }, { l: "f_s,max", v: `${(p.muS * p.m1 * G).toFixed(1)} N`, c: "color-blue" }, { l: "Stretch x", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Spring Stretch", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring Force", v: `${(p.k * xEq).toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>kx = m₂g − μ_s m₁g → x = ${(xEq * 100).toFixed(1)} cm</div>`;
    } else if (state.code === "DYN-C-05") {
      const vtSq = p.vBot * p.vBot - 4 * G * p.r;
      const ok = vtSq >= G * p.r;
      const fnb = p.m * (G + (p.vBot * p.vBot) / p.r);
      const fnt = ok ? p.m * (vtSq / p.r - G) : 0;
      tItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "0 (falls)", c: "color-blue" }, { l: "ΔF_N = 6mg", v: `${(6 * p.m * G).toFixed(1)} N`, c: "color-green" }];
      pItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "Falls!", c: "color-blue" }];
      eq = `<div>F_N,bot − F_N,top = 6mg = ${(6 * p.m * G).toFixed(1)} N</div>`;
    } else {
      const rr = Math.sqrt(p.mRatio);
      const fr = rr / (rr + 1);
      tItems = [{ l: "√(M₁/M₂)", v: rr.toFixed(2), c: "color-blue" }, { l: "Balance x/D", v: `${(fr * 100).toFixed(1)}%`, c: "color-green" }, { l: "Net Force", v: "0.0 N", c: "color-orange" }];
      pItems = [{ l: "Fraction x/D", v: fr.toFixed(3), c: "color-green" }, { l: "From Moon", v: `${((1 - fr) * 100).toFixed(1)}%`, c: "color-blue" }];
      eq = `<div>x / D = √(M₁/M₂) / (√(M₁/M₂) + 1)</div>`;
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
    const progress = Math.min(1, state.t / Math.max(0.1, state.totalTime));
    const ease = progress * progress; // constant-accel motion feel (½at²)

    if (state.code === "DYN-V-01") {
      // Hanging bucket / elevator with live F_T and F_g arrows
      const fg = p.m * G;
      const a = (p.tension - fg) / p.m;
      const shiftY = Math.max(-78, Math.min(78, -Math.sign(a) * Math.min(1, Math.abs(a) / 5) * 76 * ease));
      const bx = 450;
      const by = 205 + shiftY;

      // Ceiling beam & rope
      ctx.fillStyle = "#334155";
      ctx.fillRect(310, 18, 280, 16);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx, 34);
      ctx.lineTo(bx, by - 32);
      ctx.stroke();

      // Bucket / mass box
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(bx - 38, by - 32, 76, 64, 10);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${p.m} kg`, bx, by + 5);

      const scale = 85 / Math.max(fg, p.tension, 40);
      drawForceArrow(bx, by - 32, bx, by - 32 - Math.max(20, p.tension * scale), "#2563eb", `F_T = ${p.tension} N`, { x: 86, y: 0 });
      drawForceArrow(bx, by + 32, bx, by + 32 + Math.max(20, fg * scale), "#ea580c", `F_g = ${fg.toFixed(1)} N`, { x: 86, y: 0 });
      drawPill(Math.abs(a) < 0.05 ? "Balanced (a = 0)" : a > 0 ? `Accelerating UP (+${a.toFixed(2)} m/s²)` : `Accelerating DOWN (${a.toFixed(2)} m/s²)`, 450, 370, "#047857");
      return;
    }

    if (state.code === "DYN-V-02") {
      // Helicopter lifting a car
      const liftY = -52 * ease * (p.a > 0 ? 1 : 0);
      const hx = 450;
      const hy = 128 + liftY;
      const cy = hy + 150;
      // Rotor & heli body
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(hx - 70, hy - 28);
      ctx.lineTo(hx + 70, hy - 28);
      ctx.stroke();
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.roundRect(hx - 48, hy - 20, 96, 38, 12);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${p.m1} kg`, hx, hy + 4);

      // Cable
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 18);
      ctx.lineTo(hx, cy - 22);
      ctx.stroke();

      // Car
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(hx - 36, cy - 22, 72, 34, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(`${p.m2} kg`, hx, cy);

      const fl = (p.m1 + p.m2) * (G + p.a);
      const tc = p.m2 * (G + p.a);
      drawForceArrow(hx, hy - 28, hx, hy - 90, "#2563eb", `F_lift = ${(fl / 1000).toFixed(1)} kN`, { x: 105, y: 12 });
      drawForceArrow(hx, cy - 22, hx, cy - 72, "#059669", `F_T = ${(tc / 1000).toFixed(2)} kN`, { x: 105, y: 6 });
      drawForceArrow(hx, cy + 12, hx, cy + 62, "#ea580c", `m₂g = ${((p.m2 * G) / 1000).toFixed(2)} kN`, { x: 105, y: -4 });
      return;
    }

    if (state.code === "DYN-V-03") {
      // Box on table tied upward over pulley to hanging weight
      const lifted = p.w2 > p.w1;
      const liftShift = lifted ? 46 * ease : 0;
      const bx = 340;
      const tableY = 265;
      const by = tableY - 26 - liftShift;
      const px = 460;
      const py = 72;

      // Table
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(190, tableY, 220, 16);
      ctx.fillRect(210, tableY + 16, 14, 96);
      ctx.fillRect(380, tableY + 16, 14, 96);

      // Pulley + rope
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, by - 26);
      ctx.lineTo(bx, py);
      ctx.lineTo(px + 80, py);
      ctx.lineTo(px + 80, 210 + liftShift);
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(bx, py, 14, 0, Math.PI * 2);
      ctx.arc(px + 80, py, 14, 0, Math.PI * 2);
      ctx.fill();

      // Box m1
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(bx - 34, by - 26, 68, 52, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`W₁=${p.w1}N`, bx, by + 4);

      // Hanging weight m2
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(px + 50, 210 + liftShift, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(`W₂=${p.w2}N`, px + 80, 238 + liftShift);

      const fn = Math.max(0, p.w1 - p.w2);
      if (fn > 0.1) drawForceArrow(bx - 22, by - 26, bx - 22, by - 26 - Math.min(72, fn * 0.8), "#059669", `F_N = ${fn} N`, { x: -72, y: 0 });
      drawForceArrow(bx + 18, by - 26, bx + 18, by - 26 - Math.min(72, p.w2 * 0.8), "#2563eb", `F_T = ${p.w2} N`, { x: 64, y: 0 });
      drawForceArrow(bx, by + 26, bx, by + 26 + Math.min(72, p.w1 * 0.8), "#ea580c", `W₁ = ${p.w1} N`, { x: 64, y: 0 });
      return;
    }

    if (state.code === "DYN-F-01") {
      // Top-down 2D force vector tabletop
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let x = 50; x < LOGICAL_W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LOGICAL_H); ctx.stroke(); }
      for (let y = 40; y < LOGICAL_H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LOGICAL_W, y); ctx.stroke(); }

      const r1 = (p.ang1 * Math.PI) / 180;
      const r2 = (p.ang2 * Math.PI) / 180;
      const fx = p.f1 * Math.cos(r1) + p.f2 * Math.cos(r2);
      const fy = p.f1 * Math.sin(r1) + p.f2 * Math.sin(r2);
      const fm = Math.hypot(fx, fy);
      const dirX = fm > 0.01 ? fx / fm : 0;
      const dirY = fm > 0.01 ? fy / fm : 0;

      const ox = 450 + dirX * 95 * ease;
      const oy = 210 - dirY * 85 * ease;
      const sc = 3.6;

      drawForceArrow(ox, oy, ox + p.f1 * Math.cos(r1) * sc, oy - p.f1 * Math.sin(r1) * sc, "#2563eb", `F₁=${p.f1}N`);
      drawForceArrow(ox, oy, ox + p.f2 * Math.cos(r2) * sc, oy - p.f2 * Math.sin(r2) * sc, "#ea580c", `F₂=${p.f2}N`);
      drawForceArrow(ox, oy, ox + fx * sc, oy - fy * sc, "#059669", `F_net=${fm.toFixed(1)}N`);

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(ox, oy, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${p.m}kg`, ox, oy + 3.5);
      return;
    }

    if (state.code === "DYN-F-02" || state.code === "DYN-FR-01") {
      const floorY = 275;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, floorY, LOGICAL_W, LOGICAL_H - floorY);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, floorY);
      ctx.lineTo(LOGICAL_W, floorY);
      ctx.stroke();

      if (state.code === "DYN-F-02") {
        const fNet = p.fRight - p.fLeft;
        const bx = 450 + Math.sign(fNet) * Math.min(1, Math.abs(fNet) / 25) * 190 * ease;
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.roundRect(bx - 38, floorY - 56, 76, 56, 8);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${p.m} kg`, bx, floorY - 24);
        drawForceArrow(bx + 38, floorY - 28, bx + 38 + p.fRight * 2.2, floorY - 28, "#2563eb", `F_R = ${p.fRight} N`);
        drawForceArrow(bx - 38, floorY - 28, bx - 38 - p.fLeft * 2.2, floorY - 28, "#ea580c", `F_L = ${p.fLeft} N`);
      } else if (state.code === "DYN-V-04") {
      const sc = p.m * (G + p.a);
      tItems = [{ l: "Scale F_T", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "Weight mg", v: `${(p.m * G).toFixed(1)} N`, c: "color-orange" }, { l: "Slope = m", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      pItems = [{ l: "Scale Reading", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "True Mass", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      eq = `<div>F_scale = m·a + mg = ${sc.toFixed(1)} N</div>`;
    } else if (state.code === "DYN-P-03") {
      const xEq = Math.max(0, (p.m2 * G - p.muS * p.m1 * G) / p.k);
      tItems = [{ l: "m₂g", v: `${(p.m2 * G).toFixed(1)} N`, c: "color-orange" }, { l: "f_s,max", v: `${(p.muS * p.m1 * G).toFixed(1)} N`, c: "color-blue" }, { l: "Stretch x", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Spring Stretch", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring Force", v: `${(p.k * xEq).toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>kx = m₂g − μ_s m₁g → x = ${(xEq * 100).toFixed(1)} cm</div>`;
    } else if (state.code === "DYN-C-05") {
      const vtSq = p.vBot * p.vBot - 4 * G * p.r;
      const ok = vtSq >= G * p.r;
      const fnb = p.m * (G + (p.vBot * p.vBot) / p.r);
      const fnt = ok ? p.m * (vtSq / p.r - G) : 0;
      tItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "0 (falls)", c: "color-blue" }, { l: "ΔF_N = 6mg", v: `${(6 * p.m * G).toFixed(1)} N`, c: "color-green" }];
      pItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "Falls!", c: "color-blue" }];
      eq = `<div>F_N,bot − F_N,top = 6mg = ${(6 * p.m * G).toFixed(1)} N</div>`;
    } else {
        const fn = p.m * G;
        const fsMax = p.muS * fn;
        const moving = p.fApp > fsMax;
        const fFric = moving ? p.muK * fn : p.fApp;
        const bx = 260 + (moving ? 340 * ease : 0);
        ctx.fillStyle = moving ? "#059669" : "#2563eb";
        ctx.beginPath();
        ctx.roundRect(bx - 38, floorY - 56, 76, 56, 8);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${p.m} kg`, bx, floorY - 24);
        const sc = Math.min(1.6, 140 / Math.max(40, p.fApp, fsMax));
        drawForceArrow(bx + 38, floorY - 28, bx + 38 + p.fApp * sc, floorY - 28, "#2563eb", `F_app = ${p.fApp} N`);
        drawForceArrow(bx - 38, floorY - 28, bx - 38 - fFric * sc, floorY - 28, "#ea580c", `${moving ? "f_k" : "f_s"} = ${fFric.toFixed(1)} N`);
        drawForceArrow(bx, floorY - 56, bx, floorY - 122, "#059669", `F_N = ${fn.toFixed(0)} N`, { x: 64, y: 0 });
        drawForceArrow(bx, floorY, bx, floorY + 66, "#64748b", `F_g = ${fn.toFixed(0)} N`, { x: 64, y: 0 });
        drawPill(moving ? "Breaks free & slides!" : `Static Hold (need > ${fsMax.toFixed(1)} N)`, 450, 42, moving ? "#047857" : "#c2410c");
      }
      return;
    }

    if (state.code === "DYN-FR-02") {
      // Flatbed truck braking with crate
      const roadY = 300;
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, roadY, LOGICAL_W, 100);
      const aMax = p.muS * G;
      const slides = p.aBrake > aMax;
      const decelEase = progress * (2 - progress); // slowing down curve
      const truckX = 180 + 380 * decelEase;
      const crateSlide = slides ? Math.min(54, 54 * ease) : 0;

      // Truck bed & cab
      ctx.fillStyle = "#475569";
      ctx.fillRect(truckX - 75, roadY - 34, 120, 14);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(truckX + 45, roadY - 72, 62, 52, 8);
      ctx.fill();
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(truckX + 68, roadY - 64, 30, 22);
      // Wheels
      [truckX - 42, truckX + 74].forEach((wx) => {
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(wx, roadY - 12, 16, 0, Math.PI * 2);
        ctx.fill();
      });

      // Crate on flatbed
      const cx = truckX - 38 + crateSlide;
      ctx.fillStyle = slides ? "#ef4444" : "#ea580c";
      ctx.fillRect(cx - 22, roadY - 76, 44, 42);
      drawForceArrow(cx - 22, roadY - 55, cx - 22 - 64, roadY - 55, "#059669", "f_s (left)");
      drawPill(slides ? `SLIDES! |a| (${p.aBrake}) > a_max (${aMax.toFixed(1)})` : `SAFE! |a| (${p.aBrake}) ≤ a_max (${aMax.toFixed(1)})`, 450, 48, slides ? "#b91c1c" : "#047857");
      return;
    }

    if (state.code === "DYN-FR-03") {
      // Two contacting crates pushed together
      const floorY = 285;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, floorY, LOGICAL_W, 115);
      const mt = p.m1 + p.m2;
      const a = Math.max(0, (p.fApp - p.muK * mt * G) / mt);
      const f12 = p.m2 * (a + p.muK * G);
      const shift = a > 0 ? 290 * ease : 0;
      const c1x = 240 + shift;
      const c2x = c1x + 84;

      ctx.fillStyle = "#2563eb";
      ctx.fillRect(c1x - 42, floorY - 64, 84, 64);
      ctx.fillStyle = "#ea580c";
      ctx.fillRect(c2x - 42, floorY - 76, 94, 76);
      ctx.fillStyle = "#fff";
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`m₁=${p.m1}kg`, c1x, floorY - 28);
      ctx.fillText(`m₂=${p.m2}kg`, c2x + 5, floorY - 34);

      drawForceArrow(c1x - 42, floorY - 32, c1x - 125, floorY - 32, "#2563eb", `F_app=${p.fApp}N`);
      drawForceArrow(c1x + 42, floorY - 94, c1x + 106, floorY - 94, "#059669", `F₁→₂=${f12.toFixed(0)}N`);
      drawForceArrow(c1x + 42, floorY - 120, c1x - 22, floorY - 120, "#dc2626", `F₂→₁=−${f12.toFixed(0)}N`);
      return;
    }

    if (state.section === "ramps") {
      // Inclined plane renderer for DYN-R-01, DYN-R-02, DYN-R-03
      const rad = (p.angle * Math.PI) / 180;
      const baseY = 345;
      const baseLeft = 170;
      const rampLen = 460;
      const topX = baseLeft + rampLen * Math.cos(rad);
      const topY = baseY - rampLen * Math.sin(rad);

      // Ground + Ramp triangle
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, baseY, LOGICAL_W, 55);
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(baseLeft, baseY);
      ctx.lineTo(topX, baseY);
      ctx.lineTo(topX, topY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawPill(`θ = ${p.angle}°`, baseLeft + 52, baseY - 14, "#0f172a");

      // Block position along ramp
      let frac = 0.65;
      if (state.code === "DYN-R-01") frac = 0.78 - 0.58 * ease;
      else if (state.code === "DYN-R-02") frac = 0.22 + 0.56 * progress;
      else {
        const crit = (Math.atan(p.muS) * 180) / Math.PI;
        frac = p.angle > crit ? 0.75 - 0.52 * ease : 0.65;
      }

      const bx = baseLeft + rampLen * frac * Math.cos(rad);
      const by = baseY - rampLen * frac * Math.sin(rad);
      // Center of block offset perpendicular to ramp
      const nx = -Math.sin(rad);
      const ny = -Math.cos(rad);
      const cx = bx + nx * 24;
      const cy = by + ny * 24;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-rad);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(-28, -22, 56, 44, 6);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(p.m ? `${p.m}kg` : "m", 0, 4);
      ctx.restore();

      // Rotated FBD arrows
      drawForceArrow(cx, cy, cx, cy + 78, "#ea580c", "F_g = mg", { x: 48, y: 0 });
      drawForceArrow(cx, cy, cx + nx * 68, cy + ny * 68, "#059669", "F_N = mg cosθ", { x: -46, y: -12 });
      const ux = Math.cos(rad);
      const uy = -Math.sin(rad);
      if (state.code === "DYN-R-02") {
        drawForceArrow(cx, cy, cx + ux * 84, cy + uy * 84, "#2563eb", "F_app", { x: 24, y: -14 });
        drawForceArrow(cx, cy, cx - ux * 58, cy - uy * 58, "#dc2626", "f_k + mg sinθ", { x: -44, y: 18 });
      } else if (state.code === "DYN-R-03") {
        const crit = (Math.atan(p.muS) * 180) / Math.PI;
        drawForceArrow(cx, cy, cx + ux * 55, cy + uy * 55, "#dc2626", p.angle > crit ? "f_k" : "f_s", { x: 22, y: -14 });
        drawPill(p.angle > crit ? `SLIDES! (${p.angle}° > ${crit.toFixed(1)}°)` : `HOLDS! (${p.angle}° ≤ ${crit.toFixed(1)}°)`, 450, 34, p.angle > crit ? "#b91c1c" : "#047857");
      } else if (state.code === "DYN-V-04") {
      const sc = p.m * (G + p.a);
      tItems = [{ l: "Scale F_T", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "Weight mg", v: `${(p.m * G).toFixed(1)} N`, c: "color-orange" }, { l: "Slope = m", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      pItems = [{ l: "Scale Reading", v: `${sc.toFixed(1)} N`, c: "color-blue" }, { l: "True Mass", v: `${p.m.toFixed(1)} kg`, c: "color-green" }];
      eq = `<div>F_scale = m·a + mg = ${sc.toFixed(1)} N</div>`;
    } else if (state.code === "DYN-P-03") {
      const xEq = Math.max(0, (p.m2 * G - p.muS * p.m1 * G) / p.k);
      tItems = [{ l: "m₂g", v: `${(p.m2 * G).toFixed(1)} N`, c: "color-orange" }, { l: "f_s,max", v: `${(p.muS * p.m1 * G).toFixed(1)} N`, c: "color-blue" }, { l: "Stretch x", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }];
      pItems = [{ l: "Spring Stretch", v: `${(xEq * 100).toFixed(1)} cm`, c: "color-green" }, { l: "Spring Force", v: `${(p.k * xEq).toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>kx = m₂g − μ_s m₁g → x = ${(xEq * 100).toFixed(1)} cm</div>`;
    } else if (state.code === "DYN-C-05") {
      const vtSq = p.vBot * p.vBot - 4 * G * p.r;
      const ok = vtSq >= G * p.r;
      const fnb = p.m * (G + (p.vBot * p.vBot) / p.r);
      const fnt = ok ? p.m * (vtSq / p.r - G) : 0;
      tItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "0 (falls)", c: "color-blue" }, { l: "ΔF_N = 6mg", v: `${(6 * p.m * G).toFixed(1)} N`, c: "color-green" }];
      pItems = [{ l: "F_N,bot", v: `${fnb.toFixed(1)} N`, c: "color-orange" }, { l: "F_N,top", v: ok ? `${fnt.toFixed(1)} N` : "Falls!", c: "color-blue" }];
      eq = `<div>F_N,bot − F_N,top = 6mg = ${(6 * p.m * G).toFixed(1)} N</div>`;
    } else {
        drawForceArrow(cx, cy, cx - ux * 64, cy - uy * 64, "#ea580c", "mg sinθ", { x: -38, y: 18 });
      }
      return;
    }

    if (state.code === "DYN-P-01") {
      // Modified Atwood: table block m1 + pulley + hanging m2
      const tableY = 175;
      const pulleyX = 580;
      const pulleyY = 165;
      const moving = p.m2 * G > p.muS * p.m1 * G;
      const shift = moving ? 120 * ease : 0;

      // Table
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(140, tableY, pulleyX - 140, 200);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(140, tableY, pulleyX - 140, 200);

      const b1x = 310 + shift;
      const b2y = 235 + shift;

      // Rope
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b1x + 36, tableY - 24);
      ctx.lineTo(pulleyX, pulleyY - 12);
      ctx.lineTo(pulleyX + 14, pulleyY);
      ctx.lineTo(pulleyX + 14, b2y - 24);
      ctx.stroke();

      // Pulley wheel
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(pulleyX, pulleyY, 16, 0, Math.PI * 2);
      ctx.fill();

      // Block 1
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(b1x - 36, tableY - 50, 72, 50, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`m₁=${p.m1}kg`, b1x, tableY - 21);

      // Hanging mass 2
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(pulleyX - 16, b2y - 24, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(`m₂=${p.m2}kg`, pulleyX + 14, b2y + 4);

      drawForceArrow(b1x + 36, tableY - 25, b1x + 96, tableY - 25, "#059669", "F_T");
      drawForceArrow(b1x - 36, tableY - 25, b1x - 96, tableY - 25, "#dc2626", moving ? "f_k" : "f_s");
      drawForceArrow(pulleyX + 14, b2y + 24, pulleyX + 14, b2y + 82, "#ea580c", "m₂g", { x: 46, y: 0 });
      drawPill(moving ? "System Accelerating!" : `At Rest (need m₂ > ${(p.muS * p.m1).toFixed(1)} kg)`, 450, 38, moving ? "#047857" : "#c2410c");
      return;
    }

    if (state.code === "DYN-P-02") {
      // DYN-P-02: Vertical Atwood Machine
      const a = ((p.m2 - p.m1) * G) / (p.m1 + p.m2);
      const shift = Math.sign(a) * Math.min(1, Math.abs(a) / 4) * 70 * ease;
      const px = 450;
      const py = 74;
      const y1 = 225 - shift;
      const y2 = 225 + shift;

      ctx.fillStyle = "#334155";
      ctx.fillRect(370, 20, 160, 14);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px, 34);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(px - 44, y1 - 24);
      ctx.lineTo(px - 44, py);
      ctx.arc(px, py, 44, Math.PI, 0, false);
      ctx.lineTo(px + 44, y2 - 24);
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(px, py, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(px - 74, y1 - 24, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(px + 14, y2 - 24, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`m₁=${p.m1}`, px - 44, y1 + 4);
      ctx.fillText(`m₂=${p.m2}`, px + 44, y2 + 4);

      drawForceArrow(px - 44, y1 - 24, px - 44, y1 - 76, "#059669", "F_T", { x: -38, y: 0 });
      drawForceArrow(px - 44, y1 + 24, px - 44, y1 + 72, "#2563eb", "m₁g", { x: -42, y: 0 });
      drawForceArrow(px + 44, y2 - 24, px + 44, y2 - 76, "#059669", "F_T", { x: 38, y: 0 });
      drawForceArrow(px + 44, y2 + 24, px + 44, y2 + 80, "#ea580c", "m₂g", { x: 42, y: 0 });
      return;
    }

    if (state.code === "DYN-C-01") {
      // Vertical loop whirling ball
      const cx = 450;
      const cy = 205;
      const R = 122;
      const theta = -Math.PI / 2 + state.t * (p.v / Math.max(0.5, p.r)) * 0.9;
      const bx = cx + R * Math.cos(theta);
      const by = cy + R * Math.sin(theta);

      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // String
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Inward tension + downward gravity
      const inX = (cx - bx) / R;
      const inY = (cy - by) / R;
      const fc = (p.m * p.v * p.v) / p.r;
      const fg = p.m * G;
      const tNow = Math.max(0, fc + fg * Math.sin(theta));
      drawForceArrow(bx, by, bx + inX * Math.min(82, 22 + tNow * 6), by + inY * Math.min(82, 22 + tNow * 6), "#2563eb", `F_T=${tNow.toFixed(1)}N`);
      drawForceArrow(bx, by, bx, by + 56, "#ea580c", `mg=${fg.toFixed(1)}N`, { x: 48, y: 0 });

      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      drawPill(`Top: T = ${Math.max(0, fc - fg).toFixed(2)} N`, cx, 42, "#1d4ed8");
      drawPill(`Bottom: T = ${(fc + fg).toFixed(2)} N`, cx, 368, "#c2410c");
      return;
    }

    if (state.code === "DYN-C-02") {
      // Top-down flat circular road curve
      const cx = 450;
      const cy = 205;
      const R = 128;
      const vMax = Math.sqrt(p.muS * G * p.r);
      const skids = p.v > vMax;

      // Asphalt ring
      ctx.fillStyle = "#4eaa55";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 44;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const ang = -Math.PI / 2 + progress * Math.PI * 1.4;
      let carX = cx + R * Math.cos(ang);
      let carY = cy + R * Math.sin(ang);
      if (skids && progress > 0.35) {
        const slip = (progress - 0.35) * 210;
        const a0 = -Math.PI / 2 + 0.35 * Math.PI * 1.4;
        carX = cx + R * Math.cos(a0) - Math.sin(a0) * slip;
        carY = cy + R * Math.sin(a0) + Math.cos(a0) * slip;
      }

      // Inward friction vector
      const inX = (cx - carX) / Math.max(1, Math.hypot(cx - carX, cy - carY));
      const inY = (cy - carY) / Math.max(1, Math.hypot(cx - carX, cy - carY));
      drawForceArrow(carX, carY, carX + inX * 70, carY + inY * 70, "#2563eb", "f_s (inward)");

      ctx.fillStyle = skids ? "#ef4444" : "#ea580c";
      ctx.beginPath();
      ctx.arc(carX, carY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      drawPill(skids ? `SKIDDING! v (${p.v}) > v_max (${vMax.toFixed(1)} m/s)` : `Safe Turn! v_max = ${vMax.toFixed(1)} m/s`, 450, 32, skids ? "#b91c1c" : "#047857");
      return;
    }

    if (state.code === "DYN-C-03") {
      // Side-view car cresting circular hilltop
      const sky = ctx.createLinearGradient(0, 0, 0, 340);
      sky.addColorStop(0, "#bae0ff");
      sky.addColorStop(1, "#f8fafc");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      const cx = 450;
      const hillR = 260;
      const cy = 445;
      ctx.fillStyle = "#4eaa55";
      ctx.beginPath();
      ctx.arc(cx, cy, hillR, Math.PI * 1.15, Math.PI * 1.85);
      ctx.lineTo(LOGICAL_W, LOGICAL_H);
      ctx.lineTo(0, LOGICAL_H);
      ctx.closePath();
      ctx.fill();

      const vZero = Math.sqrt(G * p.r);
      const airborne = p.v >= vZero;
      const ang = -Math.PI / 2 - 0.52 + progress * 1.04;
      const lift = airborne && Math.abs(ang + Math.PI / 2) < 0.25 ? 26 * (1 - Math.abs(ang + Math.PI / 2) / 0.25) : 0;
      const carX = cx + hillR * Math.cos(ang);
      const carY = cy + hillR * Math.sin(ang) - 14 - lift;

      const fn = Math.max(0, p.m * (G - (p.v * p.v) / p.r));
      const fg = p.m * G;
      if (fn > 1) drawForceArrow(carX, carY - 12, carX, carY - 12 - (fn / fg) * 78, "#059669", `F_N=${fn.toFixed(0)}N`, { x: 64, y: 0 });
      drawForceArrow(carX, carY + 12, carX, carY + 12 + 78, "#ea580c", `mg=${fg.toFixed(0)}N`, { x: 64, y: 0 });

      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(carX - 24, carY - 12, 48, 22, 6);
      ctx.fill();

      drawPill(airborne ? `AIRBORNE! F_N = 0 (v ≥ ${vZero.toFixed(1)} m/s)` : `At crest: F_N = ${fn.toFixed(0)} N`, 450, 34, airborne ? "#b91c1c" : "#1d4ed8");
      return;
    }

    if (state.code === "DYN-C-04") {
      // Rotating Gravitron cylinder (top-down + side callout)
      const cx = 450;
      const cy = 205;
      const R = 128;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(cx, cy, R + 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.stroke();

      const ang = state.t * p.freq * Math.PI * 2;
      const rx = cx + (R - 12) * Math.cos(ang);
      const ry = cy + (R - 12) * Math.sin(ang);
      const inX = (cx - rx) / (R - 12);
      const inY = (cy - ry) / (R - 12);
      drawForceArrow(rx, ry, rx + inX * 80, ry + inY * 80, "#2563eb", "F_N (wall pushes IN)");

      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.fill();
      drawPill("Floor drops: upward f_s balances mg!", 450, 34, "#047857");
      return;
    }

    if (state.code === "DYN-G-01") {
      // Satellite orbiting Earth in space
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      const cx = 450;
      const cy = 205;
      const earthR = 54;
      const orbitR = Math.min(155, earthR + 24 + (p.altKm / 20000) * 78);

      // Orbit path
      ctx.strokeStyle = "rgba(147,197,253,0.45)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Earth
      const eg = ctx.createRadialGradient(cx - 14, cy - 14, 10, cx, cy, earthR);
      eg.addColorStop(0, "#60a5fa");
      eg.addColorStop(0.65, "#2563eb");
      eg.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(cx - 12, cy - 8, 16, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy + 12, 12, 0, Math.PI * 2);
      ctx.fill();

      const ang = -Math.PI / 2 + progress * Math.PI * 2;
      const sx = cx + orbitR * Math.cos(ang);
      const sy = cy + orbitR * Math.sin(ang);
      const inX = (cx - sx) / orbitR;
      const inY = (cy - sy) / orbitR;
      drawForceArrow(sx, sy, sx + inX * 56, sy + inY * 56, "#fb923c", "F_g (inward)");

      // Satellite
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(sx - 8, sy - 6, 16, 12);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(sx - 20, sy - 4, 10, 8);
      ctx.fillRect(sx + 10, sy - 4, 10, 8);

      drawPill(`h = ${p.altKm} km`, 450, 32, "#0f172a");
      return;
    }

    if (state.code === "DYN-G-02") {
      // Side-by-side Earth vs Exoplanet scaling
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      const rE = 46;
      const rP = Math.max(22, Math.min(110, rE * p.rRatio));
      const gNew = (G * p.mRatio) / (p.rRatio * p.rRatio);

      // Earth
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(240, 210, rE, 0, Math.PI * 2);
      ctx.fill();
      drawPill("Earth: g = 9.8 m/s²", 240, 345, "#1d4ed8");

      // Exoplanet
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(620, 210, rP, 0, Math.PI * 2);
      ctx.fill();
      drawPill(`Planet (${p.mRatio.toFixed(1)}M, ${p.rRatio.toFixed(1)}R): g' = ${gNew.toFixed(2)} m/s²`, 620, 345, "#c2410c");
      return;
    }

    if (state.code === "DYN-V-04") {
      // Spring scale + linearized F_scale vs a graph
      const sc = p.m * (G + p.a);
      const bx = 240, by = 225 - Math.sign(p.a) * Math.min(1, Math.abs(p.a) / 6) * 48 * ease;
      ctx.fillStyle = "#334155";
      ctx.fillRect(160, 26, 160, 14);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, 40);
      ctx.lineTo(bx, by - 55);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(bx - 28, by - 55, 56, 36, 6);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 11px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${sc.toFixed(0)}N`, bx, by - 33);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(bx - 30, by - 14, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillText(`m=${p.m}kg`, bx, by + 14);

      // Right plot: F_scale vs a
      const gx = 480, gy = 65, gw = 365, gh = 265;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();
      const toX = (a) => gx + ((a + 6) / 14) * gw;
      const toY = (f) => gy + gh - (Math.max(0, f) / Math.max(40, p.m * 18)) * gh;
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(toX(-5), toY(p.m * (G - 5)));
      ctx.lineTo(toX(6), toY(p.m * (G + 6)));
      ctx.stroke();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(toX(p.a), toY(sc), 6, 0, Math.PI * 2);
      ctx.fill();
      drawPill(`F_scale vs a (slope = ${p.m} kg)`, gx + gw / 2, 36, "#047857");
      return;
    }

    if (state.code === "DYN-P-03") {
      // 2022 Q1: Wall spring + block m1 + pulley + hanging m2
      const tableY = 185, pulleyX = 620, pulleyY = 175;
      const xEq = Math.max(0, (p.m2 * G - p.muS * p.m1 * G) / p.k);
      const stretchPx = Math.min(75, xEq * 160) * ease;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(100, tableY, pulleyX - 100, 195);
      ctx.fillStyle = "#334155";
      ctx.fillRect(92, 95, 16, tableY - 95);
      const b1x = 340 + stretchPx;
      const b2y = 245 + stretchPx;

      // Coiled horizontal spring from wall to m1
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(108, tableY - 25);
      for (let i = 1; i <= 8; i++) {
        const sx = 108 + (i / 8) * (b1x - 36 - 108);
        ctx.lineTo(sx, tableY - 25 + (i % 2 === 0 ? -10 : 10));
      }
      ctx.lineTo(b1x - 36, tableY - 25);
      ctx.stroke();

      // Rope + pulley
      ctx.strokeStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(b1x + 36, tableY - 25);
      ctx.lineTo(pulleyX, pulleyY - 12);
      ctx.lineTo(pulleyX + 14, b2y - 24);
      ctx.stroke();
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.arc(pulleyX, pulleyY, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(b1x - 36, tableY - 50, 72, 50, 7);
      ctx.fill();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.roundRect(pulleyX - 16, b2y - 24, 60, 48, 7);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`m₁=${p.m1}kg`, b1x, tableY - 21);
      ctx.fillText(`m₂=${p.m2}kg`, pulleyX + 14, b2y + 4);
      drawPill(`Equilibrium stretch x = ${(xEq * 100).toFixed(1)} cm`, 450, 38, "#047857");
      return;
    }

    if (state.code === "DYN-C-05") {
      // 2024 Q1: Loop track comparing bottom vs top F_N
      const cx = 450, cy = 205, R = 122;
      const vtSq = p.vBot * p.vBot - 4 * G * p.r;
      const ok = vtSq >= G * p.r;
      const fnb = p.m * (G + (p.vBot * p.vBot) / p.r);
      const fnt = ok ? p.m * (vtSq / p.r - G) : 0;

      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      const maxAng = ok ? Math.PI * 2 : Math.PI * 0.8;
      const ang = Math.PI / 2 - progress * maxAng;
      const bx = cx + R * Math.cos(ang);
      const by = cy + R * Math.sin(ang);
      const inX = (cx - bx) / R;
      const inY = (cy - by) / R;
      drawForceArrow(bx, by, bx + inX * 68, by + inY * 68, "#2563eb", "F_N (inward)");
      drawForceArrow(bx, by, bx, by + 54, "#ea580c", "mg", { x: 34, y: 0 });
      ctx.fillStyle = ok ? "#2563eb" : "#ef4444";
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      drawPill(`Top: F_N = ${ok ? fnt.toFixed(0) + " N" : "Falls!"}`, cx, 40, "#1d4ed8");
      drawPill(`Bottom: F_N = ${fnb.toFixed(0)} N  (Δ = 6mg!)`, cx, 368, "#c2410c");
      return;
    }

    // DYN-G-03: Zero-Gravity Balance Point (Earth-Moon)
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    const eX = 160;
    const mX = 760;
    const midY = 205;
    const rr = Math.sqrt(p.mRatio);
    const frac = rr / (rr + 1);
    const shipX = eX + (mX - eX) * frac;

    ctx.strokeStyle = "rgba(148,163,184,0.4)";
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(eX, midY);
    ctx.lineTo(mX, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Earth & Moon
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(eX, midY, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.arc(mX, midY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Equal & opposite gravity pulls on spacecraft
    drawForceArrow(shipX, midY, shipX - 66, midY, "#60a5fa", "F_Earth", { x: 0, y: -22 });
    drawForceArrow(shipX, midY, shipX + 66, midY, "#fb923c", "F_Moon", { x: 0, y: 22 });

    ctx.fillStyle = "#10b981";
    ctx.beginPath();
    ctx.arc(shipX, midY, 9, 0, Math.PI * 2);
    ctx.fill();
    drawPill(`Zero-g Balance: ${(frac * 100).toFixed(1)}% from Earth`, shipX, 82, "#047857");
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.dynSection === secKey;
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
      const act = t.dataset.dynSection === secKey;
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

  els.resetBtn.addEventListener("click", () => {
    state.playing = false;
    state.t = 0;
    state.lastTs = null;
    updateReadouts();
    draw();
  });

  function randomizeForDifficulty() {
    const p = def.params;
    const pickD = (easyArr, medArr, hardArr, avoid) =>
      window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pick(medArr, avoid);
    let c = null;
    if (state.code === "DYN-V-01") {
      c = { m: pickD([5, 10, 20], [5, 8, 10, 12, 15, 20], [6.5, 11.4, 17.8, 24.5], p.m), tension: pickD([50, 100, 150, 200], [40, 63, 98, 120, 150, 220], [58, 87, 134, 192, 246], p.tension) };
    } else if (state.code === "DYN-V-02") {
      c = { m1: pickD([4000, 5000, 6000], [4000, 5500, 6500, 8000], [4650, 6250, 7450, 8800], p.m1), m2: pickD([1000, 2000], [800, 1200, 1500, 2000], [950, 1350, 1750, 2350], p.m2), a: pickD([0.5, 1.0, 2.0], [0.4, 0.6, 1.2, 1.8, 2.5], [0.65, 1.35, 2.15, 2.85], p.a) };
    } else if (state.code === "DYN-V-03") {
      c = { w1: pickD([50, 100], [50, 70, 80, 100], [64, 78, 92, 115], p.w1), w2: pickD([20, 40, 60], [20, 30, 50, 60, 90], [26, 44, 68, 84], p.w2) };
    } else if (state.code === "DYN-F-01") {
      c = { m: pickD([5, 10, 20], [10, 15, 20, 27, 35], [12.5, 18.4, 26.8, 34.2], p.m), f1: pickD([10, 20], [8, 10, 14, 18, 24], [11.5, 16.4, 22.8, 28.5], p.f1), ang1: pickD([0, 90], [0, 30, 45, 330], [18, 37, 54, 318], p.ang1), f2: pickD([10, 20], [10, 16, 20, 26], [13.5, 19.2, 24.6, 31.4], p.f2), ang2: pickD([90, 180], [90, 120, 145, 210], [112, 138, 164, 228], p.ang2) };
    } else if (state.code === "DYN-F-02") {
      c = { fRight: pickD([20, 30, 40], [15, 25, 35, 45], [18.5, 27.4, 38.6, 47.2], p.fRight), fLeft: pickD([10, 20, 30], [10, 25, 30, 40], [14.2, 23.8, 34.5, 42.6], p.fLeft), m: pickD([2, 5, 10], [4, 5, 8, 10], [3.5, 6.4, 8.8, 12.5], p.m) };
    } else if (state.code === "DYN-FR-01") {
      const muS = pickD([0.4, 0.5], [0.4, 0.55, 0.7, 0.82], [0.46, 0.62, 0.78, 0.88], p.muS);
      const rawMuK = pickD([0.2, 0.3], [0.25, 0.35, 0.5, 0.65], [0.32, 0.44, 0.58, 0.72], p.muK);
      c = { m: pickD([5, 10], [4, 5, 8, 10, 15], [6.5, 9.4, 13.8, 18.5], p.m), fApp: pickD([30, 60, 100], [25, 40, 65, 90, 130], [38, 62, 94, 142, 178], p.fApp), muS, muK: Math.min(rawMuK, Number((muS - 0.08).toFixed(2))) };
    } else if (state.code === "DYN-FR-02") {
      c = { muS: pickD([0.4, 0.5, 0.8], [0.35, 0.5, 0.65, 0.75, 0.85], [0.38, 0.54, 0.68, 0.82], p.muS), aBrake: pickD([3.0, 5.0, 8.0], [3.0, 5.0, 6.5, 8.0, 9.5], [3.6, 5.4, 6.8, 7.8, 9.2], p.aBrake) };
    } else if (state.code === "DYN-FR-03") {
      c = { m1: pickD([40, 50, 60], [40, 60, 75, 90], [45, 68, 84, 105], p.m1), m2: pickD([40, 50, 100], [50, 80, 110, 130], [65, 92, 118, 145], p.m2), fApp: pickD([400, 600, 800], [450, 600, 730, 950], [520, 685, 845, 1080], p.fApp), muK: pickD([0, 0.1], [0.1, 0.15, 0.2, 0.25], [0.14, 0.22, 0.28, 0.34], p.muK) };
    } else if (state.code === "DYN-R-01") {
      c = { m: pickD([2, 5, 10], [2, 5, 8, 12, 20], [4.5, 7.8, 13.4, 18.6], p.m), angle: pickD([30, 45], [15, 20, 30, 37, 45], [14, 22, 28, 34, 42, 48], p.angle) };
    } else if (state.code === "DYN-R-02") {
      c = { m: pickD([10, 20, 30], [15, 25, 30, 35, 45], [18, 27, 36, 48], p.m), angle: pickD([15, 30], [10, 15, 20, 25], [12, 18, 24, 32], p.angle), muK: pickD([0.1, 0.2], [0.1, 0.2, 0.3, 0.4], [0.16, 0.24, 0.34, 0.44], p.muK) };
    } else if (state.code === "DYN-R-03") {
      c = { muS: pickD([0.3, 0.5, 0.6], [0.25, 0.35, 0.45, 0.6, 0.75], [0.28, 0.42, 0.58, 0.72, 0.84], p.muS), angle: pickD([15, 30, 45], [12, 18, 25, 32, 40], [16, 22, 29, 36, 42], p.angle) };
    } else if (state.code === "DYN-P-01") {
      const muS = pickD([0.3, 0.4], [0.3, 0.4, 0.45, 0.55], [0.36, 0.48, 0.58, 0.66], p.muS);
      const rawMuK = pickD([0.1, 0.2], [0.2, 0.25, 0.32, 0.4], [0.24, 0.34, 0.42, 0.5], p.muK);
      c = { m1: pickD([10, 20, 30], [15, 20, 28, 35], [16, 24, 32, 38], p.m1), m2: pickD([5, 10, 15], [6, 10, 13, 18, 22], [7, 12, 16, 21, 26], p.m2), muS, muK: Math.min(rawMuK, Number((muS - 0.08).toFixed(2))) };
    } else if (state.code === "DYN-P-02") {
      c = { m1: pickD([2, 4, 5], [2, 3, 4, 6, 8], [2.5, 3.8, 5.4, 7.2], p.m1), m2: pickD([6, 8, 10], [4, 6, 9, 10, 12], [4.5, 6.8, 9.4, 11.6], p.m2) };
    } else if (state.code === "DYN-C-01") {
      c = { m: pickD([0.5, 1.0], [0.2, 0.3, 0.5, 0.8, 1.2], [0.25, 0.45, 0.75, 1.35], p.m), r: pickD([1.0, 2.0], [0.6, 0.85, 1.0, 1.4, 1.8], [0.65, 0.95, 1.35, 1.75], p.r), v: pickD([4.0, 6.0, 8.0], [3.5, 4.15, 5.2, 6.5, 8.0], [3.8, 5.4, 7.2, 9.4], p.v) };
    } else if (state.code === "DYN-C-02") {
      c = { r: pickD([50, 100], [40, 60, 70, 85, 110, 140], [45, 68, 92, 125, 155], p.r), muS: pickD([0.5, 0.8], [0.4, 0.6, 0.8, 0.95], [0.35, 0.52, 0.68, 0.84], p.muS), v: pickD([15, 20, 25], [15, 20, 25, 30, 35], [18, 24, 29, 34, 39], p.v) };
    } else if (state.code === "DYN-C-03") {
      c = { m: pickD([50, 60, 80, 100], [55, 70, 85, 100], [58, 72, 88, 96], p.m), r: pickD([50, 100], [50, 75, 100, 140], [48, 68, 94, 132], p.r), v: pickD([15, 20, 25], [15, 20, 26, 32, 38], [19, 24, 31, 36, 42], p.v) };
    } else if (state.code === "DYN-C-04") {
      c = { r: pickD([5.0, 10.0], [3.5, 5.0, 8.0, 12.0, 16.0], [4.2, 6.8, 11.5, 15.4], p.r), freq: pickD([0.4, 0.5], [0.3, 0.4, 0.5, 0.7, 0.9], [0.34, 0.48, 0.64, 0.82], p.freq) };
    } else if (state.code === "DYN-G-01") {
      c = { altKm: pickD([6400, 12800], [400, 1200, 3600, 6400, 12000, 18000], [550, 1850, 4200, 9600, 16500], p.altKm) };
    } else if (state.code === "DYN-G-02") {
      c = { mRatio: pickD([1.0, 2.0, 4.0], [0.5, 1.0, 2.0, 3.0, 4.0], [0.6, 1.5, 2.4, 3.5], p.mRatio), rRatio: pickD([1.0, 2.0], [0.5, 1.2, 2.0, 2.5, 3.0], [0.7, 1.4, 1.8, 2.6], p.rRatio), ballM: pickD([2.0, 4.0, 5.0], [1.5, 2.1, 4.0, 6.5], [1.8, 2.7, 4.6, 7.2], p.ballM) };
    } else if (state.code === "DYN-V-04") {
      c = { m: pickD([2.0, 4.0, 5.0], [1.5, 2.5, 4.0, 6.0], [1.8, 3.2, 4.8, 6.5], p.m), a: pickD([0, 2.0, -2.0], [-3, 0, 2.2, 4.0], [-3.8, -1.6, 2.6, 4.4], p.a) };
    } else if (state.code === "DYN-P-03") {
      c = { m1: pickD([4, 6], [3, 4, 6, 8], [3.5, 5.2, 7.4, 9.0], p.m1), m2: pickD([2, 4], [2, 3, 5, 7], [2.4, 3.8, 5.6, 7.5], p.m2), k: pickD([100, 200], [80, 120, 160, 220], [95, 145, 185, 240], p.k), muS: pickD([0, 0.1], [0.1, 0.2, 0.25, 0.35], [0.18, 0.26, 0.34, 0.42], p.muS) };
    } else if (state.code === "DYN-C-05") {
      c = { m: pickD([1, 2, 4], [1, 2, 3, 5], [1.5, 2.4, 3.8, 5.5], p.m), r: pickD([4, 5, 8], [3, 4, 6, 8], [3.2, 4.8, 6.5, 8.5], p.r), vBot: pickD([16, 20], [14, 16, 20, 24], [13.5, 17.2, 21.8, 25.5], p.vBot) };
    } else {
      c = { mRatio: pickD([4, 9, 16], [4, 9, 16, 36, 81.4, 100], [12, 25, 49, 81.4, 120], p.mRatio) };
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
      loadSection(t.dataset.dynSection);
      if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
    })
  );

  window.loadDynamicsProblem = loadProblem;
  window.addEventListener("resize", () => {
    setupDPI();
    draw();
  });

  setupDPI();
  loadProblem("DYN-V-01");
})();
