// STEMinAction — AP Physics 1 Unit 4: Linear Momentum Interactive Lab
// Sections: Impulse & F-t Graphs, Inelastic & Explosions, Elastic Collisions, Multi-Concept FRQ
(() => {
  const root = document.getElementById("unit-4-momentum");
  if (!root) return;

  const canvas = document.getElementById("momCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-mom-section]"),
    subBar: document.getElementById("momSubBar"),
    codeBadge: document.getElementById("momCodeBadge"),
    secBadge: document.getElementById("momSecBadge"),
    title: document.getElementById("momTitle"),
    prompt: document.getElementById("momPrompt"),
    playBtn: document.getElementById("momPlayBtn"),
    resetBtn: document.getElementById("momResetBtn"),
    newBtn: document.getElementById("momNewBtn"),
    controls: document.getElementById("momControls"),
    telemetry: document.getElementById("momTelemetry"),
    predGrid: document.getElementById("momPredGrid"),
    eqBox: document.getElementById("momEqBox"),
    quizPrompt: document.getElementById("momQuizPrompt"),
    quizOpts: document.getElementById("momQuizOpts"),
    quizFb: document.getElementById("momQuizFb"),
    solDetails: document.getElementById("momSolDetails"),
    solSummary: document.getElementById("momSolSummary"),
    solBody: document.getElementById("momSolBody"),
  };

  const SECTIONS = {
    impulse: {
      label: "Impulse & F–t Graphs",
      problems: [
        { code: "MOM-I-01", name: "F–t Graph Impulse Area" },
        { code: "MOM-I-02", name: "Wall Bounce vs. Stick" },
        { code: "MOM-I-03", name: "Crumple Zone (F_avg)" },
      ],
    },
    inelastic: {
      label: "Inelastic & Explosions",
      problems: [
        { code: "MOM-C-01", name: "Perfectly Inelastic Carts" },
        { code: "MOM-C-02", name: "Spring Recoil Explosion" },
        { code: "MOM-C-03", name: "Center-of-Mass Velocity" },
        { code: "MOM-C-04", name: "Open Cart + Falling Sand" },
      ],
    },
    elastic: {
      label: "Elastic Collisions",
      problems: [
        { code: "MOM-E-01", name: "1D Elastic Cart Bounce" },
        { code: "MOM-E-02", name: "Light Hits Heavy Rebound" },
      ],
    },
    frq: {
      label: "Multi-Concept AP FRQ",
      problems: [
        { code: "MOM-F-01", name: "AP FRQ: Ballistic Pendulum" },
        { code: "MOM-F-02", name: "2D Glancing Collision" },
        { code: "MOM-F-03", name: "Block + Movable Wedge" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "impulse", code: "MOM-I-01", t: 0, totalTime: 3.0, playing: false, lastTs: null };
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

  function drawArrow(x1, y1, x2, y2, color, label = "") {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(ang - 0.45), y2 - 9 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 9 * Math.cos(ang + 0.45), y2 - 9 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (label) drawPill(label, (x1 + x2) / 2, Math.min(y1, y2) - 18, color);
  }

  function drawCart(x, y, w, h, color, label, sub = "") {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h - 10, 8);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(x - w * 0.28, y - 6, 8, 0, Math.PI * 2);
    ctx.arc(x + w * 0.28, y - 6, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y - h / 2 - 2);
    if (sub) {
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillText(sub, x, y - h / 2 + 12);
    }
    ctx.restore();
  }

  function buildProblem(code, custom = null) {
    if (code === "MOM-I-01") {
      const p = custom || { m: 2.0, fPeak: 24, dt: 4.0, v0: 2.0 };
      const impulse = 0.5 * p.fPeak * p.dt;
      const vf = p.v0 + impulse / p.m;
      return {
        code,
        title: "Force–Time Graph Impulse (Area = Δp)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m", label: "Cart Mass (m)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
          { key: "fPeak", label: "Peak Force (F_max)", unit: "N", min: 4, max: 60, step: 2 },
          { key: "dt", label: "Pulse Duration (Δt)", unit: "s", min: 1, max: 8, step: 0.5 },
          { key: "v0", label: "Initial Speed (v₀)", unit: "m/s", min: 0, max: 15, step: 0.5 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> lab cart moving at <strong>${p.v0} m/s</strong> experiences a triangular force pulse peaking at <strong>${p.fPeak} N</strong> over <strong>${p.dt} s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the impulse <strong>J</strong> from the area under the F–t graph, and (b) the cart&rsquo;s final velocity <strong>v<sub>f</sub></strong>.</p>`,
        quiz: {
          promptHTML: `On a <strong>Force vs. Time (F–t)</strong> graph, what physical quantity does the <strong>area under the curve</strong> equal?`,
          options: [
            { label: "Work (ΔKE)", correct: false },
            { label: "Impulse (Δp)", correct: true },
            { label: "Acceleration", correct: false },
            { label: "Power", correct: false },
          ],
          correctMsg: `Yes! Area under F–t = Impulse J = Δp = ½(${p.dt})(${p.fPeak}) = ${impulse.toFixed(1)} N·s → v_f = ${vf.toFixed(1)} m/s!`,
          wrongMsg: "Remember: F–x area is Work, while F–t area is Impulse J = Δp = m(v_f − v₀).",
        },
        solHTML: `<p class="mono-block">
          1. Area of triangle: J = ½ · Δt · F<sub>max</sub> = ½(${p.dt})(${p.fPeak}) = <strong>${impulse.toFixed(1)} N·s</strong><br />
          2. Impulse-Momentum: J = m(v<sub>f</sub> − v₀)<br />
          v<sub>f</sub> = ${p.v0} + ${impulse.toFixed(1)} / ${p.m} = <strong>${vf.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: (prog) => {
          const jNow = impulse * Math.min(1, prog * 1.15);
          const vNow = p.v0 + jNow / p.m;
          return [
            { label: "Impulse J(t)", val: `${jNow.toFixed(1)} N·s` },
            { label: "Speed v(t)", val: `${vNow.toFixed(2)} m/s` },
            { label: "Momentum p", val: `${(p.m * vNow).toFixed(1)} kg·m/s` },
          ];
        },
        preds: [
          { label: "Total Impulse J", val: `${impulse.toFixed(1)} N·s` },
          { label: "Final Speed v_f", val: `${vf.toFixed(2)} m/s` },
        ],
        eq: `J = Area(F–t) = ${impulse.toFixed(1)} N·s · v_f = ${vf.toFixed(2)} m/s`,
      };
    }

    if (code === "MOM-I-02") {
      const p = custom || { m: 0.5, v0: 12, vReb: 10 };
      const jStick = p.m * p.v0;
      const jBounce = p.m * (p.v0 + p.vReb);
      return {
        code,
        title: "Wall Bounce vs. Clay Stick — Vector Direction Matters!",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Ball Mass (m)", unit: "kg", min: 0.2, max: 5, step: 0.1 },
          { key: "v0", label: "Incoming Speed (v_i)", unit: "m/s", min: 4, max: 30, step: 1 },
          { key: "vReb", label: "Rebound Speed (v_f)", unit: "m/s", min: 0, max: 30, step: 1 },
        ],
        promptHTML: `<p>Two identical <strong>${p.m} kg</strong> balls hit a rigid wall at <strong>+${p.v0} m/s</strong>. The clay ball sticks (<strong>v<sub>f</sub> = 0</strong>), while the rubber ball bounces back at <strong>&minus;${p.vReb} m/s</strong>.</p>
          <p class="prompt-question"><strong>Compare:</strong> the impulse magnitude <strong>|&Delta;p|</strong> delivered by the wall to each ball!</p>`,
        quiz: {
          promptHTML: `Which ball receives a <strong>larger impulse magnitude |Δp|</strong> from the wall?`,
          options: [
            { label: "Clay ball (sticks)", correct: false },
            { label: "Rubber ball (bounces back)", correct: true },
            { label: "Both get the same impulse", correct: false },
            { label: "Neither gets an impulse", correct: false },
          ],
          correctMsg: `Spot on! Reversing direction requires stopping AND pushing back: |Δp| = m(v_i + v_f) = ${jBounce.toFixed(1)} N·s vs. ${jStick.toFixed(1)} N·s!`,
          wrongMsg: "Momentum is a vector! Rebounding changes velocity from +v_i to −v_f, so |Δv| = v_i + v_f is much larger than sticking.",
        },
        solHTML: `<p class="mono-block">
          Clay (sticks): Δp = m(0 − ${p.v0}) = <strong>−${jStick.toFixed(2)} N·s</strong> (|J| = ${jStick.toFixed(2)} N·s)<br />
          Rubber (bounces): Δp = m(−${p.vReb} − ${p.v0}) = <strong>−${jBounce.toFixed(2)} N·s</strong> (|J| = ${jBounce.toFixed(2)} N·s)
        </p>`,
        telemetry: (prog) => [
          { label: "Clay |Δp|", val: `${(prog >= 0.5 ? jStick : 0).toFixed(2)} N·s` },
          { label: "Rubber |Δp|", val: `${(prog >= 0.5 ? jBounce : 0).toFixed(2)} N·s` },
          { label: "Ratio Bounce/Stick", val: `${(jBounce / Math.max(0.01, jStick)).toFixed(2)}×` },
        ],
        preds: [
          { label: "Bounce |J|", val: `${jBounce.toFixed(2)} N·s` },
          { label: "Stick |J|", val: `${jStick.toFixed(2)} N·s` },
        ],
        eq: `Δp = m(v_f − v_i) · Sign flip adds magnitudes!`,
      };
    }

    if (code === "MOM-I-03") {
      const p = custom || { m: 1200, v0: 20, dt: 0.4 };
      const dp = p.m * p.v0;
      const fAvg = dp / p.dt;
      return {
        code,
        title: "Crumple Zone & Airbag — Extending Δt Cuts Force",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m", label: "Car Mass (m)", unit: "kg", min: 500, max: 2500, step: 100 },
          { key: "v0", label: "Crash Speed (v₀)", unit: "m/s", min: 5, max: 35, step: 1 },
          { key: "dt", label: "Stopping Time (Δt)", unit: "s", min: 0.05, max: 1.2, step: 0.05 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> car moving at <strong>${p.v0} m/s</strong> comes to rest during a barrier test in <strong>Δt = ${p.dt.toFixed(2)} s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the average stopping force <strong>F<sub>avg</sub> = |&Delta;p| / &Delta;t</strong> and see what happens when an airbag doubles Δt!</p>`,
        quiz: {
          promptHTML: `If a crumple zone <strong>triples the stopping time (3Δt)</strong> for the same car and speed, what happens to the <strong>impulse Δp</strong> and <strong>average force F_avg</strong>?`,
          options: [
            { label: "Same Δp, 1/3 F_avg", correct: true },
            { label: "3× Δp, same F_avg", correct: false },
            { label: "1/3 Δp, 1/3 F_avg", correct: false },
            { label: "Same Δp, 3× F_avg", correct: false },
          ],
          correctMsg: "Exactly! Stopping from v₀ to 0 always requires the exact same Δp = −mv₀, so tripling Δt cuts average force to 1/3!",
          wrongMsg: "Classic AP FRQ concept: Δp = m(0 − v₀) is fixed! Increasing Δt reduces F_avg = Δp / Δt.",
        },
        solHTML: `<p class="mono-block">
          |Δp| = m·v₀ = ${p.m} × ${p.v0} = <strong>${dp.toFixed(0)} N·s</strong><br />
          F<sub>avg</sub> = |Δp| / Δt = ${dp.toFixed(0)} / ${p.dt.toFixed(2)} = <strong>${(fAvg / 1000).toFixed(1)} kN</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Fixed |Δp|", val: `${(dp / 1000).toFixed(1)} kN·s` },
          { label: "Stop Time Δt", val: `${p.dt.toFixed(2)} s` },
          { label: "Avg Force", val: `${(fAvg / 1000).toFixed(1)} kN` },
        ],
        preds: [
          { label: "Impulse |Δp|", val: `${(dp / 1000).toFixed(1)} kN·s` },
          { label: "Avg Force F", val: `${(fAvg / 1000).toFixed(1)} kN` },
        ],
        eq: `F_avg = Δp / Δt = ${(fAvg / 1000).toFixed(1)} kN`,
      };
    }

    if (code === "MOM-C-01") {
      const p = custom || { m1: 3, v1: 8, m2: 5, v2: 0 };
      const pTot = p.m1 * p.v1 + p.m2 * p.v2;
      const vf = pTot / (p.m1 + p.m2);
      const keInit = 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2;
      const keFin = 0.5 * (p.m1 + p.m2) * vf * vf;
      const keLost = keInit - keFin;
      return {
        code,
        title: "Perfectly Inelastic Collision (Stick Together + KE Lost)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m1", label: "Cart 1 Mass (m₁)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "v1", label: "Cart 1 Speed (v₁)", unit: "m/s", min: 1, max: 16, step: 0.5 },
          { key: "m2", label: "Cart 2 Mass (m₂)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "v2", label: "Cart 2 Vel (v₂)", unit: "m/s", min: -10, max: 8, step: 0.5 },
        ],
        promptHTML: `<p>Cart 1 (<strong>${p.m1} kg</strong>, <strong>${p.v1} m/s</strong>) collides with Cart 2 (<strong>${p.m2} kg</strong>, <strong>${p.v2} m/s</strong>) on a frictionless track and they <strong>stick together</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) final combined velocity <strong>v<sub>f</sub></strong>, and (b) kinetic energy converted to thermal/sound energy <strong>&Delta;KE<sub>lost</sub></strong>.</p>`,
        quiz: {
          promptHTML: `During a perfectly inelastic collision on a frictionless track, which quantity is <strong>conserved</strong>?`,
          options: [
            { label: "Kinetic energy only", correct: false },
            { label: "Linear momentum only", correct: true },
            { label: "Both momentum and KE", correct: false },
            { label: "Neither is conserved", correct: false },
          ],
          correctMsg: `Correct! Total momentum stays ${pTot.toFixed(1)} kg·m/s, while ${keLost.toFixed(1)} J of KE turns into heat/sound/deformation!`,
          wrongMsg: "When objects stick together, momentum is conserved (no net external force), but KE is ALWAYS lost!",
        },
        solHTML: `<p class="mono-block">
          1. Momentum: (${p.m1})(${p.v1}) + (${p.m2})(${p.v2}) = (${p.m1 + p.m2})v<sub>f</sub> → <strong>v<sub>f</sub> = ${vf.toFixed(2)} m/s</strong><br />
          2. KE<sub>i</sub> = ${keInit.toFixed(1)} J · KE<sub>f</sub> = ${keFin.toFixed(1)} J → <strong>KE lost = ${keLost.toFixed(1)} J</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Total p", val: `${pTot.toFixed(1)} kg·m/s` },
          { label: "Current KE", val: `${(prog < 0.48 ? keInit : keFin).toFixed(1)} J` },
          { label: "Final v_f", val: `${vf.toFixed(2)} m/s` },
        ],
        preds: [
          { label: "Combined v_f", val: `${vf.toFixed(2)} m/s` },
          { label: "KE Lost (E_th)", val: `${keLost.toFixed(1)} J` },
        ],
        eq: `v_f = (m₁v₁ + m₂v₂)/(m₁+m₂) = ${vf.toFixed(2)} m/s`,
      };
    }

    if (code === "MOM-C-02") {
      const p = custom || { m1: 2, m2: 6, v1: -6 };
      const v2 = -(p.m1 * p.v1) / p.m2;
      const ke1 = 0.5 * p.m1 * p.v1 * p.v1;
      const ke2 = 0.5 * p.m2 * v2 * v2;
      return {
        code,
        title: "Spring Recoil / Explosion (p_net = 0)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m1", label: "Left Cart (m₁)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "m2", label: "Right Cart (m₂)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "v1", label: "Left Recoil (v₁)", unit: "m/s", min: -12, max: -1, step: 0.5 },
        ],
        promptHTML: `<p>Two carts (<strong>${p.m1} kg</strong> and <strong>${p.m2} kg</strong>) start at rest with a compressed spring between them. When released, Cart 1 shoots left at <strong>${p.v1} m/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> Cart 2&rsquo;s recoil velocity <strong>v₂</strong> and notice which cart gets more kinetic energy!</p>`,
        quiz: {
          promptHTML: `After the spring pushes the light cart (${p.m1} kg) and heavy cart (${p.m2} kg) apart from rest, which cart has a <strong>larger momentum magnitude</strong>?`,
          options: [
            { label: "The lighter cart", correct: false },
            { label: "The heavier cart", correct: false },
            { label: "Exact same magnitude!", correct: true },
            { label: "Depends on spring k", correct: false },
          ],
          correctMsg: `Yes! Since p_init = 0, |p₁| = |p₂| = ${Math.abs(p.m1 * p.v1).toFixed(1)} kg·m/s! (The lighter cart gets more speed AND more KE!)`,
          wrongMsg: "Total momentum starts at 0 and stays 0, so m₁v₁ + m₂v₂ = 0 → equal and opposite momenta!",
        },
        solHTML: `<p class="mono-block">
          0 = m₁v₁ + m₂v₂ → v₂ = −(${p.m1})(${p.v1}) / ${p.m2} = <strong>+${v2.toFixed(2)} m/s</strong><br />
          KE₁ = ${ke1.toFixed(1)} J · KE₂ = ${ke2.toFixed(1)} J (Total spring E = ${(ke1 + ke2).toFixed(1)} J)
        </p>`,
        telemetry: (prog) => [
          { label: "Cart 1 p₁", val: `${(prog > 0.15 ? p.m1 * p.v1 : 0).toFixed(1)} kg·m/s` },
          { label: "Cart 2 p₂", val: `${(prog > 0.15 ? p.m2 * v2 : 0).toFixed(1)} kg·m/s` },
          { label: "Net p", val: "0.0 kg·m/s" },
        ],
        preds: [
          { label: "Cart 2 Speed v₂", val: `+${v2.toFixed(2)} m/s` },
          { label: "Spring Energy", val: `${(ke1 + ke2).toFixed(1)} J` },
        ],
        eq: `p₁ + p₂ = 0 → v₂ = +(m₁/m₂)|v₁| = ${v2.toFixed(2)} m/s`,
      };
    }

    if (code === "MOM-C-03") {
      const p = custom || { m1: 2, v1: 10, m2: 6, v2: 2 };
      const vcm = (p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2);
      return {
        code,
        title: "Center-of-Mass Velocity (Unchanged by Internal Collisions!)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m1", label: "Cart 1 Mass (m₁)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "v1", label: "Cart 1 Vel (v₁)", unit: "m/s", min: 2, max: 16, step: 0.5 },
          { key: "m2", label: "Cart 2 Mass (m₂)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "v2", label: "Cart 2 Vel (v₂)", unit: "m/s", min: -6, max: 6, step: 0.5 },
        ],
        promptHTML: `<p>Watch the green <strong>Center of Mass (CM)</strong> diamond as Cart 1 (<strong>${p.m1} kg</strong>, <strong>${p.v1} m/s</strong>) catches and collides with Cart 2 (<strong>${p.m2} kg</strong>, <strong>${p.v2} m/s</strong>).</p>
          <p class="prompt-question"><strong>Observe:</strong> With no external horizontal forces, <strong>v<sub>cm</sub></strong> never changes — before, during, or after impact!</p>`,
        quiz: {
          promptHTML: `On a frictionless track, how does the <strong>velocity of the system&rsquo;s center of mass v_cm</strong> change during an elastic vs. inelastic collision?`,
          options: [
            { label: "Drops to zero in inelastic", correct: false },
            { label: "Increases in elastic", correct: false },
            { label: "Stays constant in BOTH!", correct: true },
            { label: "Reverses direction", correct: false },
          ],
          correctMsg: `Yes! F_ext = 0 means a_cm = 0 → v_cm = ${vcm.toFixed(2)} m/s stays rock-solid in EVERY isolated collision!`,
          wrongMsg: "Internal collision forces cancel by Newton's 3rd Law, so a_cm = F_ext / M = 0 always!",
        },
        solHTML: `<p class="mono-block">
          v<sub>cm</sub> = (m₁v₁ + m₂v₂) / (m₁ + m₂)<br />
          v<sub>cm</sub> = (${(p.m1 * p.v1).toFixed(1)} + ${(p.m2 * p.v2).toFixed(1)}) / ${(p.m1 + p.m2).toFixed(1)} = <strong>${vcm.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: () => [
          { label: "v_cm (Before)", val: `${vcm.toFixed(2)} m/s` },
          { label: "v_cm (After)", val: `${vcm.toFixed(2)} m/s` },
          { label: "a_cm", val: "0.00 m/s²" },
        ],
        preds: [
          { label: "Constant v_cm", val: `${vcm.toFixed(2)} m/s` },
          { label: "Total Mass M", val: `${(p.m1 + p.m2).toFixed(1)} kg` },
        ],
        eq: `v_cm = P_total / M_total = ${vcm.toFixed(2)} m/s (constant!)`,
      };
    }

    if (code === "MOM-E-01" || code === "MOM-E-02") {
      const p = custom || (code === "MOM-E-01" ? { m1: 3, v1: 8, m2: 3, v2: 0 } : { m1: 1, v1: 10, m2: 4, v2: 0 });
      const v1f = ((p.m1 - p.m2) * p.v1 + 2 * p.m2 * p.v2) / (p.m1 + p.m2);
      const v2f = (2 * p.m1 * p.v1 + (p.m2 - p.m1) * p.v2) / (p.m1 + p.m2);
      const keInit = 0.5 * p.m1 * p.v1 * p.v1 + 0.5 * p.m2 * p.v2 * p.v2;
      return {
        code,
        title: code === "MOM-E-01" ? "1D Elastic Collision (Both p & KE Conserved)" : "Light-Hits-Heavy Elastic Rebound",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m1", label: "Cart 1 Mass (m₁)", unit: "kg", min: 0.5, max: 12, step: 0.5 },
          { key: "v1", label: "Cart 1 Vel (v₁ᵢ)", unit: "m/s", min: 2, max: 16, step: 0.5 },
          { key: "m2", label: "Cart 2 Mass (m₂)", unit: "kg", min: 0.5, max: 12, step: 0.5 },
          { key: "v2", label: "Cart 2 Vel (v₂ᵢ)", unit: "m/s", min: -8, max: 6, step: 0.5 },
        ],
        promptHTML: `<p>Cart 1 (<strong>${p.m1} kg</strong>, <strong>${p.v1} m/s</strong>) makes a head-on <strong>elastic</strong> collision with Cart 2 (<strong>${p.m2} kg</strong>, <strong>${p.v2} m/s</strong>).</p>
          <p class="prompt-question"><strong>Find:</strong> both final velocities <strong>v<sub>1f</sub></strong> and <strong>v<sub>2f</sub></strong> (and check that total KE stays <strong>${keInit.toFixed(1)} J</strong>!).</p>`,
        quiz: code === "MOM-E-01"
          ? {
              promptHTML: `When two <strong>equal-mass</strong> carts collide elastically head-on (v₁ = 8 m/s, v₂ = 0 m/s), what happens?`,
              options: [
                { label: "Both move at 4 m/s", correct: false },
                { label: "Cart 1 stops, Cart 2 moves at 8 m/s", correct: true },
                { label: "Cart 1 bounces back at −8 m/s", correct: false },
                { label: "Both stop", correct: false },
              ],
              correctMsg: "Exactly! Equal masses in a 1D elastic collision completely swap velocities!",
              wrongMsg: "For equal masses (m₁ = m₂), momentum + KE conservation forces an exact velocity swap!",
            }
          : {
              promptHTML: `When a <strong>lighter</strong> cart hits a stationary <strong>heavier</strong> cart elastically, which way does the lighter cart move afterward?`,
              options: [
                { label: "Continues forward", correct: false },
                { label: "Stops dead", correct: false },
                { label: "Rebounds backward!", correct: true },
                { label: "Sticks to the heavy cart", correct: false },
              ],
              correctMsg: `Spot on! Since m₁ < m₂, v₁f = ((m₁−m₂)/(m₁+m₂))v₁ is negative (${v1f.toFixed(2)} m/s) — it bounces back!`,
              wrongMsg: "Check the sign of (m₁ − m₂): when m₁ < m₂, v₁f is negative so the lighter cart rebounds backward!",
            },
        solHTML: `<p class="mono-block">
          v<sub>1f</sub> = [(m₁ − m₂)v₁ᵢ + 2m₂v₂ᵢ] / (m₁ + m₂) = <strong>${v1f.toFixed(2)} m/s</strong><br />
          v<sub>2f</sub> = [2m₁v₁ᵢ + (m₂ − m₁)v₂ᵢ] / (m₁ + m₂) = <strong>${v2f.toFixed(2)} m/s</strong><br />
          KE<sub>initial</sub> = KE<sub>final</sub> = <strong>${keInit.toFixed(1)} J</strong> (0 J lost!)
        </p>`,
        telemetry: (prog) => [
          { label: "Cart 1 v₁", val: `${(prog < 0.48 ? p.v1 : v1f).toFixed(2)} m/s` },
          { label: "Cart 2 v₂", val: `${(prog < 0.48 ? p.v2 : v2f).toFixed(2)} m/s` },
          { label: "Total KE", val: `${keInit.toFixed(1)} J` },
        ],
        preds: [
          { label: "Final v₁f", val: `${v1f.toFixed(2)} m/s` },
          { label: "Final v₂f", val: `${v2f.toFixed(2)} m/s` },
        ],
        eq: `Σp_i = Σp_f AND ΣKE_i = ΣKE_f = ${keInit.toFixed(1)} J`,
      };
    }

    if (code === "MOM-F-01") {
      const p = custom || { m: 0.05, M: 1.95, v0: 120 };
      const vCombo = (p.m * p.v0) / (p.m + p.M);
      const hMax = (vCombo * vCombo) / (2 * G);
      return {
        code,
        title: "AP FRQ Classic — Ballistic Pendulum (Momentum → Energy)",
        params: p,
        totalTime: 3.2,
        sliders: [
          { key: "m", label: "Dart Mass (m)", unit: "kg", min: 0.02, max: 0.4, step: 0.01 },
          { key: "M", label: "Block Mass (M)", unit: "kg", min: 0.5, max: 5.0, step: 0.1 },
          { key: "v0", label: "Dart Speed (v₀)", unit: "m/s", min: 20, max: 200, step: 5 },
        ],
        promptHTML: `<p><strong>Classic AP FRQ:</strong> A <strong>${p.m.toFixed(2)} kg</strong> dart flying at <strong>${p.v0} m/s</strong> embeds into a hanging <strong>${p.M.toFixed(2)} kg</strong> wooden block, and the pair swings upward.</p>
          <p class="prompt-question"><strong>2-Stage Solve:</strong> (1) Use <strong>momentum</strong> during impact for v<sub>combo</sub>, then (2) use <strong>energy</strong> during the swing for max height <strong>h</strong>!</p>`,
        quiz: {
          promptHTML: `Why can&rsquo;t you set <strong>½mv₀² = (m + M)gh</strong> in one single step for a ballistic pendulum?`,
          options: [
            { label: "Gravity does no work", correct: false },
            { label: "Mechanical energy is lost during the inelastic impact!", correct: true },
            { label: "Momentum isn't conserved", correct: false },
            { label: "String tension adds energy", correct: false },
          ],
          correctMsg: "100% AP FRQ gold! Most of the dart's KE turns into heat/sound during impact, so you MUST use momentum first, then energy!",
          wrongMsg: "Classic AP trap! The dart sticking into the block is perfectly inelastic — mechanical energy is NOT conserved during impact!",
        },
        solHTML: `<p class="mono-block">
          Stage 1 (Collision — Momentum): v<sub>combo</sub> = m·v₀ / (m + M) = <strong>${vCombo.toFixed(2)} m/s</strong><br />
          Stage 2 (Swing — Energy): ½(m+M)v<sub>combo</sub>² = (m+M)gh<br />
          h = v<sub>combo</sub>² / (2g) = <strong>${hMax.toFixed(3)} m</strong> (${(hMax * 100).toFixed(1)} cm)
        </p>`,
        telemetry: (prog) => [
          { label: "v_combo", val: `${vCombo.toFixed(2)} m/s` },
          { label: "Max Height h", val: `${(hMax * 100).toFixed(1)} cm` },
          { label: "Stage", val: prog < 0.35 ? "1: Approach" : prog < 0.42 ? "Impact (Σp)" : "2: Swing (ΣE)" },
        ],
        preds: [
          { label: "Post-Hit v", val: `${vCombo.toFixed(2)} m/s` },
          { label: "Swing Height h", val: `${(hMax * 100).toFixed(1)} cm` },
        ],
        eq: `v_c = mv₀/(m+M) = ${vCombo.toFixed(2)} m/s · h = v_c²/(2g)`,
      };
    }

    if (code === "MOM-C-04") {
      const p = custom || { mCart: 6, v0: 8, mSand: 2 };
      const vf = (p.mCart * p.v0) / (p.mCart + p.mSand);
      const ke0 = 0.5 * p.mCart * p.v0 * p.v0;
      const kef = 0.5 * (p.mCart + p.mSand) * vf * vf;
      return {
        code,
        title: "AP QQT Classic — Sand Dropped Vertically into Rolling Cart",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "mCart", label: "Cart Mass (M)", unit: "kg", min: 2, max: 15, step: 0.5 },
          { key: "v0", label: "Initial Speed (v₀)", unit: "m/s", min: 2, max: 16, step: 0.5 },
          { key: "mSand", label: "Sand Dropped (Δm)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
        ],
        promptHTML: `<p><strong>AP Paragraph Argument Favorite:</strong> A <strong>${p.mCart} kg</strong> open cart glides frictionlessly at <strong>${p.v0} m/s</strong> when <strong>${p.mSand} kg</strong> of sand drops straight down into it (zero horizontal velocity).</p>
          <p class="prompt-question"><strong>Find:</strong> the cart&rsquo;s new speed <strong>v<sub>f</sub></strong> and explain why horizontal momentum is conserved while kinetic energy decreases.</p>`,
        quiz: {
          promptHTML: `When rain or sand falls vertically into a frictionless rolling cart, what happens to the cart-plus-sand system&rsquo;s <strong>horizontal momentum pₓ</strong> and <strong>kinetic energy KE</strong>?`,
          options: [
            { label: "pₓ stays constant; KE decreases (inelastic capture)", correct: true },
            { label: "Both pₓ and KE stay constant", correct: false },
            { label: "pₓ increases; KE stays constant", correct: false },
            { label: "Both pₓ and KE decrease", correct: false },
          ],
          correctMsg: `Spot on! Zero external horizontal force keeps pₓ = Mv₀ constant, so v_f = ${vf.toFixed(2)} m/s, while internal friction accelerates the sand horizontally and dissipates ${(ke0 - kef).toFixed(1)} J as heat!`,
          wrongMsg: "Vertical gravity is perpendicular to horizontal motion, so horizontal momentum pₓ is conserved — but catching the sand is perfectly inelastic, so KE drops!",
        },
        solHTML: `<p class="mono-block">
          1. Horizontal momentum conserved: M·v₀ = (M + Δm)·v<sub>f</sub><br />
          v<sub>f</sub> = (${p.mCart} × ${p.v0}) / (${p.mCart} + ${p.mSand}) = <strong>${vf.toFixed(2)} m/s</strong><br />
          2. KE lost to internal friction: ΔKE = ${ke0.toFixed(1)} − ${kef.toFixed(1)} = <strong>${(ke0 - kef).toFixed(1)} J</strong>
        </p>`,
        telemetry: (prog) => {
          const hit = prog >= 0.42;
          return [
            { label: "Speed v", val: `${(hit ? vf : p.v0).toFixed(2)} m/s` },
            { label: "System p_x", val: `${(p.mCart * p.v0).toFixed(1)} kg·m/s` },
            { label: "KE Lost", val: `${(hit ? ke0 - kef : 0).toFixed(1)} J` },
          ];
        },
        preds: [
          { label: "Final Speed v_f", val: `${vf.toFixed(2)} m/s` },
          { label: "KE Dissipated", val: `${(ke0 - kef).toFixed(1)} J` },
        ],
        eq: `M·v₀ = (M + Δm)·v_f → v_f = ${vf.toFixed(2)} m/s`,
      };
    }

    if (code === "MOM-F-03") {
      const p = custom || { m: 2, M: 6, h: 3.0 };
      const vWedge = Math.sqrt((2 * G * p.h * p.m * p.m) / (p.M * (p.m + p.M)));
      const vBlock = (p.M / p.m) * vWedge;
      return {
        code,
        title: "AP Hard Synthesis — Block Sliding Down a Movable Frictionless Wedge",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 1, max: 8, step: 0.5 },
          { key: "M", label: "Wedge Mass (M)", unit: "kg", min: 2, max: 16, step: 1 },
          { key: "h", label: "Drop Height (h)", unit: "m", min: 1, max: 6, step: 0.5 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> block starts from rest at height <strong>h = ${p.h} m</strong> atop a <strong>${p.M} kg</strong> curved ramp that rests on a <strong>frictionless ice floor</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the horizontal exit speed of the block <strong>v</strong> and recoil speed of the wedge <strong>V</strong> (momentum + energy together!).</p>`,
        quiz: {
          promptHTML: `Compared to a bolted-down ramp, when the ramp is <strong>free to recoil</strong> on frictionless ice, how does the block&rsquo;s exit speed compare?`,
          options: [
            { label: "Smaller — the block shares mgh with the recoiling wedge", correct: true },
            { label: "Identical — v = √(2gh) always", correct: false },
            { label: "Larger — the wedge pushes it forward", correct: false },
            { label: "Zero — momentum cancels out", correct: false },
          ],
          correctMsg: `Yes! Total p_x = 0 forces the wedge to recoil at V = ${vWedge.toFixed(2)} m/s, taking part of mgh so the block exits at ${vBlock.toFixed(2)} m/s (less than √(2gh) = ${Math.sqrt(2 * G * p.h).toFixed(2)} m/s)!`,
          wrongMsg: "Both objects gain kinetic energy from the same mgh, so the block exits slower than √(2gh)!",
        },
        solHTML: `<p class="mono-block">
          1. Horizontal momentum: 0 = m·v − M·V → v = (M/m)·V<br />
          2. Energy: mgh = ½m·v² + ½M·V² = ½M(1 + M/m)·V²<br />
          3. Wedge recoil <strong>V = ${vWedge.toFixed(2)} m/s</strong> · Block exit <strong>v = ${vBlock.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Block v", val: `${(prog * vBlock).toFixed(2)} m/s` },
          { label: "Wedge Recoil V", val: `${(prog * vWedge).toFixed(2)} m/s` },
          { label: "Total p_x", val: "0.0 kg·m/s" },
        ],
        preds: [
          { label: "Block Exit v", val: `${vBlock.toFixed(2)} m/s` },
          { label: "Wedge Recoil V", val: `${vWedge.toFixed(2)} m/s` },
        ],
        eq: `m·v = M·V · mgh = ½mv² + ½MV²`,
      };
    }

    // MOM-F-02: 2D Glancing Collision
    const p = custom || { m1: 2, v1: 10, m2: 2, v2: 6 };
    const px = p.m1 * p.v1;
    const py = p.m2 * p.v2;
    const pMag = Math.hypot(px, py);
    const vFinal = pMag / (p.m1 + p.m2);
    const angDeg = (Math.atan2(py, px) * 180) / Math.PI;
    return {
      code,
      title: "2D Perpendicular Inelastic Collision (x & y Components)",
      params: p,
      totalTime: 3.0,
      sliders: [
        { key: "m1", label: "Puck 1 Mass (East)", unit: "kg", min: 1, max: 10, step: 0.5 },
        { key: "v1", label: "Puck 1 Speed (v₁ₓ)", unit: "m/s", min: 2, max: 16, step: 0.5 },
        { key: "m2", label: "Puck 2 Mass (North)", unit: "kg", min: 1, max: 10, step: 0.5 },
        { key: "v2", label: "Puck 2 Speed (v₂ᵧ)", unit: "m/s", min: 2, max: 16, step: 0.5 },
      ],
      promptHTML: `<p>On frictionless ice, Puck 1 (<strong>${p.m1} kg</strong> moving East at <strong>${p.v1} m/s</strong>) collides and sticks to Puck 2 (<strong>${p.m2} kg</strong> moving North at <strong>${p.v2} m/s</strong>).</p>
        <p class="prompt-question"><strong>Find:</strong> the combined speed <strong>v<sub>f</sub></strong> and angle <strong>&theta;</strong> north of east using x- and y-momentum separately.</p>`,
      quiz: {
        promptHTML: `To find the final speed after a 2D perpendicular sticky collision, how do you combine <strong>pₓ</strong> and <strong>pᵧ</strong>?`,
        options: [
          { label: "Add them: pₓ + pᵧ", correct: false },
          { label: "Pythagorean theorem: √(pₓ² + pᵧ²)", correct: true },
          { label: "Subtract them: pₓ − pᵧ", correct: false },
          { label: "Multiply them: pₓ · pᵧ", correct: false },
        ],
        correctMsg: `Yes! Momentum is a 2D vector: |P| = √(${px.toFixed(0)}² + ${py.toFixed(0)}²) = ${pMag.toFixed(1)} kg·m/s → v_f = ${vFinal.toFixed(2)} m/s at ${angDeg.toFixed(1)}°!`,
        wrongMsg: "East (x) and North (y) are perpendicular — combine them with √(pₓ² + pᵧ²)!",
      },
      solHTML: `<p class="mono-block">
        p<sub>x</sub> = ${px.toFixed(1)} kg·m/s · p<sub>y</sub> = ${py.toFixed(1)} kg·m/s<br />
        |P| = √(p<sub>x</sub>² + p<sub>y</sub>²) = ${pMag.toFixed(1)} kg·m/s → <strong>v<sub>f</sub> = ${vFinal.toFixed(2)} m/s</strong><br />
        θ = arctan(p<sub>y</sub> / p<sub>x</sub>) = <strong>${angDeg.toFixed(1)}° North of East</strong>
      </p>`,
      telemetry: () => [
        { label: "p_x (East)", val: `${px.toFixed(1)} kg·m/s` },
        { label: "p_y (North)", val: `${py.toFixed(1)} kg·m/s` },
        { label: "Final (v, θ)", val: `${vFinal.toFixed(1)} m/s @ ${angDeg.toFixed(0)}°` },
      ],
      preds: [
        { label: "Final Speed v_f", val: `${vFinal.toFixed(2)} m/s` },
        { label: "Angle θ", val: `${angDeg.toFixed(1)}° N of E` },
      ],
      eq: `v_f = √(pₓ² + pᵧ²)/(m₁+m₂) = ${vFinal.toFixed(2)} m/s`,
    };
  }

  function renderSubBar() {
    const probs = SECTIONS[state.section].problems;
    els.subBar.innerHTML = "";
    probs.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `prob-tab${p.code === state.code ? " active" : ""}`;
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
      const group = document.createElement("div");
      group.className = "control-group";
      const row = document.createElement("div");
      row.className = "control-label-row";
      const lbl = document.createElement("label");
      lbl.textContent = s.label;
      const pill = document.createElement("span");
      pill.className = "value-pill";
      const num = document.createElement("input");
      num.type = "number";
      num.className = "value-input";
      num.value = def.params[s.key];
      num.step = s.step;
      const unit = document.createElement("span");
      unit.className = "value-unit";
      unit.textContent = s.unit;
      pill.append(num, unit);
      row.append(lbl, pill);

      const range = document.createElement("input");
      range.type = "range";
      range.min = s.min;
      range.max = s.max;
      range.step = s.step;
      range.value = Math.max(s.min, Math.min(s.max, def.params[s.key]));

      const apply = (val) => {
        const next = { ...def.params, [s.key]: val };
        def = buildProblem(state.code, next);
        state.totalTime = def.totalTime;
        state.t = 0;
        state.playing = false;
        updateTextAndQuiz();
        updateReadouts();
        draw();
      };
      range.addEventListener("input", () => { num.value = range.value; apply(Number(range.value)); });
      num.addEventListener("change", () => {
        const raw = Number(num.value);
        if (!Number.isFinite(raw)) { num.value = def.params[s.key]; return; }
        const v = window.stemSafeNum ? window.stemSafeNum(raw, s) : raw;
        num.value = v;
        range.value = Math.max(s.min, Math.min(s.max, v));
        apply(v);
      });

      group.append(row, range);
      els.controls.appendChild(group);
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
    els.quizFb.textContent = "";
    els.quizFb.className = "quiz-feedback";
    const opts = window.stemShuffle ? window.stemShuffle(def.quiz.options) : def.quiz.options;
    opts.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.textContent = clean(opt.label);
      if (opt.correct) btn.dataset.isCorrect = "true";
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-option").forEach((b) => {
          b.disabled = true;
          if (b.dataset.isCorrect === "true") b.classList.add("correct");
        });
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

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (state.code === "MOM-I-01") {
      // Top: F-t graph with animated shaded area; Bottom: accelerating cart
      const gx = 90, gy = 38, gw = 720, gh = 185;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeRect(gx, gy, gw, gh);

      // Triangle polygon
      const peakX = gx + gw * 0.5;
      const baseY = gy + gh;
      const topY = gy + 26;
      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy, gw * Math.min(1, prog * 1.15), gh);
      ctx.clip();
      ctx.fillStyle = "rgba(37, 99, 235, 0.28)";
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.lineTo(peakX, topY);
      ctx.lineTo(gx + gw, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx, baseY);
      ctx.lineTo(peakX, topY);
      ctx.lineTo(gx + gw, baseY);
      ctx.stroke();

      drawPill(`F_max = ${p.fPeak} N`, peakX, topY - 12, "#1d4ed8");
      drawPill(`Area = J = ${(0.5 * p.fPeak * p.dt).toFixed(1)} N·s`, peakX, gy + gh * 0.65, "#1e40af");
      drawPill(`Δt = ${p.dt} s`, gx + gw - 10, baseY - 14, "#475569", "rgba(255,255,255,0.92)", "right");

      // Track + Cart
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(60, 340, 780, 10);
      const cx = 130 + prog * 620;
      const vNow = p.v0 + (0.5 * p.fPeak * p.dt * Math.min(1, prog * 1.15)) / p.m;
      drawCart(cx, 340, 88, 52, "#2563eb", `${p.m} kg`, `${vNow.toFixed(1)} m/s`);
      return;
    }

    if (state.code === "MOM-I-02") {
      // Wall on right, two lanes: Clay sticks (top), Rubber bounces (bottom)
      ctx.fillStyle = "#334155";
      ctx.fillRect(770, 40, 32, 320);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(50, 200);
      ctx.lineTo(770, 200);
      ctx.stroke();

      const hitX = 746;
      const startX = 140;
      const xClay = prog < 0.5 ? startX + (hitX - startX) * (prog / 0.5) : hitX;
      const xRub = prog < 0.5 ? startX + (hitX - startX) * (prog / 0.5) : hitX - (hitX - startX) * ((prog - 0.5) / 0.5) * (p.vReb / Math.max(1, p.v0));

      drawPill("Clay Ball (Sticks · v_f = 0)", 180, 62, "#b45309");
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.arc(xClay, 125, 22, 0, Math.PI * 2);
      ctx.fill();
      if (prog < 0.5) drawArrow(xClay + 24, 125, xClay + 78, 125, "#d97706", `+${p.v0} m/s`);

      drawPill(`Rubber Ball (Bounces · v_f = −${p.vReb} m/s)`, 220, 232, "#1d4ed8");
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(Math.max(80, xRub), 295, 22, 0, Math.PI * 2);
      ctx.fill();
      if (prog < 0.5) drawArrow(xRub + 24, 295, xRub + 78, 295, "#2563eb", `+${p.v0} m/s`);
      else if (p.vReb > 0) drawArrow(Math.max(80, xRub) - 24, 295, Math.max(40, xRub - 78), 295, "#059669", `−${p.vReb} m/s`);
      return;
    }

    if (state.code === "MOM-I-03") {
      // Barrier + crumpling car + live F_avg bar comparison
      ctx.fillStyle = "#475569";
      ctx.fillRect(740, 120, 44, 195);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(50, 315, 760, 14);
      const carX = 140 + Math.min(1, prog * 1.1) * 535;
      const squish = prog > 0.7 ? (prog - 0.7) * 28 : 0;
      drawCart(carX, 315, 118 - squish, 58, "#dc2626", `${p.m} kg`, prog > 0.9 ? "0 m/s" : `${(p.v0 * (1 - prog)).toFixed(0)} m/s`);
      const fAvg = (p.m * p.v0) / p.dt;
      drawArrow(carX - 60, 260, Math.max(80, carX - 60 - Math.min(160, fAvg / 800)), 260, "#b91c1c", `F_avg = ${(fAvg / 1000).toFixed(1)} kN`);
      drawPill(`Longer Δt (${p.dt.toFixed(2)} s) → Lower Force!`, 450, 56, "#1d4ed8");
      return;
    }

    if (state.code === "MOM-C-01" || state.code === "MOM-C-03" || state.code === "MOM-E-01" || state.code === "MOM-E-02") {
      // 1D Track collision
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(40, 285, 820, 14);
      const hitT = 0.48;
      const hitX = 430;
      const scale = 18;
      let x1, x2;
      if (prog < hitT) {
        const dtBefore = (hitT - prog) * 1.4;
        x1 = hitX - 48 - p.v1 * dtBefore * scale;
        x2 = hitX + 48 - p.v2 * dtBefore * scale;
      } else {
        const dtAfter = (prog - hitT) * 1.4;
        if (state.code === "MOM-C-01" || state.code === "MOM-C-03") {
          const vf = (p.m1 * p.v1 + p.m2 * p.v2) / (p.m1 + p.m2);
          x1 = hitX - 46 + vf * dtAfter * scale;
          x2 = hitX + 46 + vf * dtAfter * scale;
        } else {
          const v1f = ((p.m1 - p.m2) * p.v1 + 2 * p.m2 * p.v2) / (p.m1 + p.m2);
          const v2f = (2 * p.m1 * p.v1 + (p.m2 - p.m1) * p.v2) / (p.m1 + p.m2);
          x1 = hitX - 48 + v1f * dtAfter * scale;
          x2 = hitX + 48 + v2f * dtAfter * scale;
        }
      }
      x1 = Math.max(70, Math.min(830, x1));
      x2 = Math.max(70, Math.min(830, x2));
      drawCart(x1, 285, 90, 56, "#2563eb", `m₁=${p.m1}kg`);
      drawCart(x2, 285, 90, 56, "#ea580c", `m₂=${p.m2}kg`);

      // Draw Center of Mass marker on MOM-C-03
      if (state.code === "MOM-C-03") {
        const xcm = (p.m1 * x1 + p.m2 * x2) / (p.m1 + p.m2);
        ctx.fillStyle = "#059669";
        ctx.beginPath();
        ctx.moveTo(xcm, 185);
        ctx.lineTo(xcm + 11, 198);
        ctx.lineTo(xcm, 211);
        ctx.lineTo(xcm - 11, 198);
        ctx.closePath();
        ctx.fill();
        drawPill("CM (constant v_cm!)", xcm, 162, "#047857");
      }
      drawPill(prog < hitT ? "Before Impact" : "After Impact", 450, 52, prog < hitT ? "#1d4ed8" : "#047857");
      return;
    }

    if (state.code === "MOM-C-02") {
      // Spring recoil explosion
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(40, 285, 820, 14);
      const v2 = -(p.m1 * p.v1) / p.m2;
      const move = Math.max(0, prog - 0.15) * 28;
      const x1 = Math.max(90, 405 + p.v1 * move);
      const x2 = Math.min(810, 495 + v2 * move);
      drawCart(x1, 285, 88, 56, "#2563eb", `m₁=${p.m1}kg`, `${p.v1} m/s`);
      drawCart(x2, 285, 88, 56, "#ea580c", `m₂=${p.m2}kg`, `+${v2.toFixed(1)} m/s`);
      drawPill("Total Momentum p_net = 0 Always!", 450, 62, "#047857");
      return;
    }

    if (state.code === "MOM-F-01") {
      // Ballistic Pendulum
      const pivX = 480, pivY = 48, L = 215;
      const vCombo = (p.m * p.v0) / (p.m + p.M);
      const hMax = (vCombo * vCombo) / (2 * G);
      const maxTheta = Math.min(1.15, Math.acos(Math.max(-0.5, 1 - hMax / 1.5)));
      const hitT = 0.36;
      const theta = prog < hitT ? 0 : maxTheta * Math.sin(((prog - hitT) / (1 - hitT)) * Math.PI * 0.5);
      const bx = pivX + L * Math.sin(theta);
      const by = pivY + L * Math.cos(theta);

      // Pivot + String
      ctx.fillStyle = "#334155";
      ctx.fillRect(pivX - 45, pivY - 12, 90, 12);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pivX, pivY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Block
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-theta);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(-34, -24, 68, 48);
      ctx.fillStyle = "#fff";
      ctx.font = "700 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(`M=${p.M}kg`, 0, 4);
      ctx.restore();

      // Dart
      if (prog < hitT) {
        const dx = 90 + (pivX - 34 - 90) * (prog / hitT);
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(dx - 24, pivY + L - 5, 24, 10);
        drawPill(`v₀ = ${p.v0} m/s`, dx - 12, pivY + L - 26, "#1d4ed8");
      } else {
        drawPill(`Swing h = ${(hMax * 100).toFixed(1)} cm`, bx + 55, by - 36, "#047857");
      }
      return;
    }

    if (state.code === "MOM-C-04") {
      const hitT = 0.42;
      const vf = (p.mCart * p.v0) / (p.mCart + p.mSand);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(40, 310, 820, 14);
      ctx.fillStyle = "#64748b";
      ctx.beginPath(); ctx.moveTo(355, 45); ctx.lineTo(435, 45); ctx.lineTo(410, 115); ctx.lineTo(380, 115); ctx.closePath(); ctx.fill();
      const cx = prog < hitT ? 140 + (prog / hitT) * 255 : 395 + ((prog - hitT) / (1 - hitT)) * 280 * (vf / Math.max(1, p.v0));
      if (prog < hitT) {
        const sy = 120 + (prog / hitT) * 125;
        ctx.fillStyle = "#d97706";
        ctx.beginPath(); ctx.arc(395, sy, 14, 0, Math.PI * 2); ctx.fill();
        drawPill(`Sand Δm=${p.mSand}kg (v_x=0)`, 520, sy, "#b45309");
      }
      drawCart(cx - 55, 250, 110, 56, "#2563eb", `Cart ${p.mCart}kg`, prog >= hitT ? `+ ${p.mSand}kg sand` : `${p.v0} m/s`);
      if (prog >= hitT) {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath(); ctx.arc(cx, 254, 16, Math.PI, 0); ctx.fill();
      }
      drawPill(`p_x = ${(p.mCart * p.v0).toFixed(1)} kg·m/s CONSTANT · v_f = ${vf.toFixed(2)} m/s`, 450, 34, "#1d4ed8");
      return;
    }

    if (state.code === "MOM-F-03") {
      const vWedge = Math.sqrt((2 * G * p.h * p.m * p.m) / (p.M * (p.m + p.M)));
      const vBlock = (p.M / p.m) * vWedge;
      ctx.fillStyle = "#e0f2fe"; ctx.fillRect(40, 315, 820, 14);
      const wx = 410 - prog * 130 * (vWedge / Math.max(1, vBlock + vWedge)) * 2.2;
      ctx.fillStyle = "#64748b";
      ctx.beginPath(); ctx.moveTo(wx - 90, 315); ctx.lineTo(wx - 90, 165); ctx.quadraticCurveTo(wx - 50, 315, wx + 90, 315); ctx.closePath(); ctx.fill();
      const bx = prog < 0.65 ? (wx - 80) + (prog / 0.65) * 165 : (wx + 85) + ((prog - 0.65) / 0.35) * 210;
      const by = prog < 0.65 ? 165 + Math.pow(prog / 0.65, 0.7) * 136 : 301;
      ctx.fillStyle = "#ea580c"; ctx.fillRect(bx - 16, by - 26, 32, 26);
      drawPill(`Wedge M=${p.M}kg ← V=${vWedge.toFixed(2)} m/s`, wx - 20, 354, "#334155");
      drawPill(`Block m=${p.m}kg → v=${vBlock.toFixed(2)} m/s`, Math.min(770, bx), by - 46, "#c2410c");
      drawPill("Frictionless Ice: Total p_x = 0 at ALL times!", 450, 36, "#0369a1");
      return;
    }

    // MOM-F-02: 2D Glancing Collision
    const cx = 420, cy = 225;
    const hitT = 0.45;
    const px = p.m1 * p.v1;
    const py = p.m2 * p.v2;
    const ang = Math.atan2(py, px);
    if (prog < hitT) {
      const f = prog / hitT;
      const x1 = 120 + (cx - 120) * f;
      const y2 = 360 - (360 - cy) * f;
      ctx.fillStyle = "#2563eb";
      ctx.beginPath(); ctx.arc(x1, cy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ea580c";
      ctx.beginPath(); ctx.arc(cx, y2, 20, 0, Math.PI * 2); ctx.fill();
      drawPill(`m₁=${p.m1}kg (East)`, x1, cy - 32, "#1d4ed8");
      drawPill(`m₂=${p.m2}kg (North)`, cx + 75, y2, "#c2410c");
    } else {
      const f = (prog - hitT) / (1 - hitT);
      const dist = f * 210;
      const nx = cx + Math.cos(ang) * dist;
      const ny = cy - Math.sin(ang) * dist;
      ctx.strokeStyle = "#94a3b8";
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#7c3aed";
      ctx.beginPath(); ctx.arc(nx, ny, 24, 0, Math.PI * 2); ctx.fill();
      drawPill(`θ = ${((ang * 180) / Math.PI).toFixed(1)}° N of E`, nx, ny - 36, "#6d28d9");
    }
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.momSection === secKey;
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
      const act = t.dataset.momSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    renderSubBar();
    renderControls();
    updateTextAndQuiz();
    updateReadouts();
    draw();
  }

  function randomizeForDifficulty() {
    const p = def.params;
    let c = null;
    if (state.code === "MOM-I-01") {
      c = { m: pickD([1, 2, 4], [1.5, 2, 3, 5], [1.8, 2.6, 4.4, 6.5], p.m), fPeak: pickD([10, 20, 40], [16, 24, 32, 44], [18, 29, 37, 52], p.fPeak), dt: pickD([2, 4], [2, 3, 4, 6], [2.5, 3.5, 5.5, 7.5], p.dt), v0: pickD([0, 2, 4], [0, 2, 4, 6], [1.5, 3.4, 5.8, 8.2], p.v0) };
    } else if (state.code === "MOM-I-02") {
      c = { m: pickD([0.5, 1.0, 2.0], [0.4, 0.5, 0.8, 1.5], [0.35, 0.65, 1.25, 2.4], p.m), v0: pickD([10, 15, 20], [8, 12, 16, 22], [11.5, 17.4, 23.6, 28.5], p.v0), vReb: pickD([10, 15], [6, 10, 14, 18], [8.5, 13.2, 18.8, 24.4], p.vReb) };
    } else if (state.code === "MOM-I-03") {
      c = { m: pickD([1000, 1500, 2000], [1000, 1200, 1600, 2000], [1150, 1450, 1850, 2350], p.m), v0: pickD([10, 20, 30], [15, 20, 25, 30], [17, 23, 28, 34], p.v0), dt: pickD([0.2, 0.5, 1.0], [0.15, 0.25, 0.4, 0.6], [0.08, 0.14, 0.22, 0.35], p.dt) };
    } else if (state.code === "MOM-C-01" || state.code === "MOM-C-03") {
      c = { m1: pickD([2, 4], [2, 3, 4, 6], [2.5, 3.8, 5.4, 7.5], p.m1), v1: pickD([4, 8, 12], [6, 8, 10, 14], [7.5, 10.6, 13.4, 15.8], p.v1), m2: pickD([2, 4, 6], [3, 5, 6, 8], [3.5, 5.2, 7.8, 9.4], p.m2), v2: pickD([0, 2], [-4, 0, 2, 4], [-6.5, -3.2, 1.8, 4.6], p.v2) };
    } else if (state.code === "MOM-C-02") {
      c = { m1: pickD([2, 4], [1.5, 2, 3, 4], [1.8, 2.6, 3.8, 5.2], p.m1), m2: pickD([4, 8], [4, 6, 8, 10], [5.4, 7.2, 9.6, 11.4], p.m2), v1: pickD([-4, -6, -8], [-5, -6, -8, -10], [-4.5, -7.2, -9.6, -11.5], p.v1) };
    } else if (state.code === "MOM-E-01" || state.code === "MOM-E-02") {
      c = { m1: pickD([2, 4], [1, 2, 3, 5], [1.5, 2.4, 3.6, 4.8], p.m1), v1: pickD([6, 8, 10], [6, 8, 10, 14], [7.5, 10.8, 13.6, 15.4], p.v1), m2: pickD([2, 4], [2, 3, 4, 6], [2.5, 4.4, 6.8, 9.2], p.m2), v2: pickD([0], [-2, 0, 2], [-5.5, -2.8, 1.6, 3.4], p.v2) };
    } else if (state.code === "MOM-F-01") {
      c = { m: pickD([0.05, 0.1], [0.04, 0.05, 0.08, 0.15], [0.03, 0.06, 0.12, 0.18], p.m), M: pickD([0.95, 1.9, 2.9], [1.2, 1.95, 2.5, 3.5], [1.45, 2.35, 3.25, 4.4], p.M), v0: pickD([60, 100, 120], [80, 100, 120, 160], [95, 135, 165, 195], p.v0) };
    } else if (state.code === "MOM-C-04") {
      c = { mCart: pickD([4, 6, 8], [4, 6, 8, 10], [4.5, 6.8, 9.2, 12.5], p.mCart), v0: pickD([6, 8, 10], [6, 8, 10, 12], [7.4, 9.6, 12.8, 15.2], p.v0), mSand: pickD([2, 4], [1.5, 2, 3, 4], [1.8, 3.2, 4.6, 6.5], p.mSand) };
    } else if (state.code === "MOM-F-03") {
      c = { m: pickD([2, 3], [1.5, 2, 3, 4], [1.8, 2.6, 4.2, 5.5], p.m), M: pickD([4, 6, 8], [4, 6, 8, 10], [5, 7.5, 10.5, 13], p.M), h: pickD([2, 4], [2, 3, 4, 5], [2.4, 3.6, 4.8, 5.6], p.h) };
    } else {
      c = { m1: pickD([2, 4], [2, 3, 4, 6], [2.5, 3.6, 5.4, 7.2], p.m1), v1: pickD([6, 8, 10], [6, 8, 10, 12], [7.4, 9.8, 12.6, 15.2], p.v1), m2: pickD([2, 4], [2, 3, 5, 6], [2.8, 4.2, 6.4, 8.2], p.m2), v2: pickD([6, 8], [4, 6, 8, 10], [5.2, 7.8, 10.4, 13.6], p.v2) };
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

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    state.t += dt;
    if (state.t >= state.totalTime) { state.t = state.totalTime; state.playing = false; state.lastTs = null; }
    updateReadouts();
    draw();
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
    loadSection(t.dataset.momSection);
    if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
  }));

  window.loadMomentumProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("MOM-I-01");
})();
