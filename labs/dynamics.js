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
    els.codeBadge.textContent = def.code;
    els.title.textContent = def.title;
    els.prompt.innerHTML = def.promptHTML;
    els.quizPrompt.innerHTML = def.quiz.promptHTML;
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    def.quiz.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = opt.correct ? def.quiz.correctMsg : def.quiz.wrongMsg;
      });
      els.quizOpts.appendChild(btn);
    });
    els.solDetails.open = false;
    els.solSummary.textContent = `Show Step-by-Step Solution (${def.code})`;
    els.solBody.innerHTML = def.solHTML;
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
    } else {
      const a = ((p.m2 - p.m1) * G) / (p.m1 + p.m2);
      const tens = p.m1 * (G + a);
      tItems = [{ l: "m₁g", v: `${(p.m1 * G).toFixed(1)} N`, c: "color-blue" }, { l: "m₂g", v: `${(p.m2 * G).toFixed(1)} N`, c: "color-orange" }, { l: "Accel |a|", v: `${Math.abs(a).toFixed(2)} m/s²`, c: "color-green" }];
      pItems = [{ l: "Accel a", v: `${a.toFixed(2)} m/s²`, c: "color-green" }, { l: "Tension F_T", v: `${tens.toFixed(1)} N`, c: "color-blue" }];
      eq = `<div>a = (m₂ − m₁)g / (m₁ + m₂)</div><div>F_T = m₁(g + a)</div>`;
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

    // Rope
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

    // Masses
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

  els.newBtn.addEventListener("click", () => {
    const p = def.params;
    let c = null;
    if (state.code === "DYN-V-01") c = { m: pick([5, 8, 10, 12, 15, 20], p.m), tension: pick([40, 63, 98, 120, 150, 220], p.tension) };
    else if (state.code === "DYN-V-02") c = { m1: pick([4000, 5500, 6500, 8000], p.m1), m2: pick([800, 1200, 1500, 2000], p.m2), a: pick([0.4, 0.6, 1.2, 1.8, 2.5], p.a) };
    else if (state.code === "DYN-V-03") c = { w1: pick([50, 70, 80, 100], p.w1), w2: pick([20, 30, 50, 60, 90], p.w2) };
    else if (state.code === "DYN-F-01") c = { m: pick([10, 15, 20, 27, 35], p.m), f1: pick([8, 10, 14, 18, 24], p.f1), ang1: pick([0, 25, 45, 330], p.ang1), f2: pick([10, 16, 20, 26], p.f2), ang2: pick([90, 120, 145, 210], p.ang2) };
    else if (state.code === "DYN-F-02") c = { fRight: pick([15, 25, 35, 45], p.fRight), fLeft: pick([10, 25, 30, 40], p.fLeft), m: pick([4, 5, 8, 10], p.m) };
    else if (state.code === "DYN-FR-01") c = { m: pick([4, 5, 8, 10, 15], p.m), fApp: pick([25, 40, 65, 90, 130], p.fApp), muS: pick([0.4, 0.55, 0.7, 0.82], p.muS), muK: pick([0.25, 0.35, 0.5, 0.65], p.muK) };
    else if (state.code === "DYN-FR-02") c = { muS: pick([0.35, 0.5, 0.65, 0.75, 0.85], p.muS), aBrake: pick([3.0, 5.0, 6.5, 8.0, 9.5], p.aBrake) };
    else if (state.code === "DYN-FR-03") c = { m1: pick([40, 60, 75, 90], p.m1), m2: pick([50, 80, 110, 130], p.m2), fApp: pick([450, 600, 730, 950], p.fApp), muK: pick([0.1, 0.15, 0.2, 0.25], p.muK) };
    else if (state.code === "DYN-R-01") c = { m: pick([2, 5, 8, 12, 20], p.m), angle: pick([8, 15, 20, 30, 37, 45], p.angle) };
    else if (state.code === "DYN-R-02") c = { m: pick([15, 25, 30, 35, 45], p.m), angle: pick([5, 10, 15, 20, 25], p.angle), muK: pick([0.1, 0.2, 0.3, 0.4], p.muK) };
    else if (state.code === "DYN-R-03") c = { muS: pick([0.25, 0.35, 0.45, 0.6, 0.75], p.muS), angle: pick([12, 18, 25, 32, 40], p.angle) };
    else if (state.code === "DYN-P-01") c = { m1: pick([15, 20, 28, 35], p.m1), m2: pick([6, 10, 13, 18, 22], p.m2), muS: pick([0.3, 0.4, 0.45, 0.55], p.muS), muK: pick([0.2, 0.25, 0.32, 0.4], p.muK) };
    else c = { m1: pick([2, 3, 4, 6, 8], p.m1), m2: pick([4, 6, 9, 10, 12], p.m2) };

    def = buildProblem(state.code, c);
    state.totalTime = def.totalTime;
    state.t = 0;
    state.playing = false;
    renderControls();
    updateTextAndQuiz();
    updateReadouts();
    draw();
  });

  els.secTabs.forEach((t) => t.addEventListener("click", () => loadSection(t.dataset.dynSection)));

  window.loadDynamicsProblem = loadProblem;
  window.addEventListener("resize", () => {
    setupDPI();
    draw();
  });

  setupDPI();
  loadProblem("DYN-V-01");
})();
