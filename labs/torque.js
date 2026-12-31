// STEMinAction — AP Physics 1 Unit 5: Torque & Rotational Dynamics Interactive Lab
// Sections: Rotational Kinematics, Torque & Equilibrium, Rotational Inertia (τ = Iα), Coupled Rotation FRQ
(() => {
  const root = document.getElementById("unit-5-torque");
  if (!root) return;

  const canvas = document.getElementById("rotCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-rot-section]"),
    subBar: document.getElementById("rotSubBar"),
    codeBadge: document.getElementById("rotCodeBadge"),
    secBadge: document.getElementById("rotSecBadge"),
    title: document.getElementById("rotTitle"),
    prompt: document.getElementById("rotPrompt"),
    playBtn: document.getElementById("rotPlayBtn"),
    resetBtn: document.getElementById("rotResetBtn"),
    newBtn: document.getElementById("rotNewBtn"),
    controls: document.getElementById("rotControls"),
    telemetry: document.getElementById("rotTelemetry"),
    predGrid: document.getElementById("rotPredGrid"),
    eqBox: document.getElementById("rotEqBox"),
    quizPrompt: document.getElementById("rotQuizPrompt"),
    quizOpts: document.getElementById("rotQuizOpts"),
    quizFb: document.getElementById("rotQuizFb"),
    solDetails: document.getElementById("rotSolDetails"),
    solSummary: document.getElementById("rotSolSummary"),
    solBody: document.getElementById("rotSolBody"),
  };

  const SECTIONS = {
    rotkin: {
      label: "Rotational Kinematics",
      problems: [
        { code: "ROT-K-01", name: "Spinning Wheel (α, ω, θ)" },
        { code: "ROT-K-02", name: "Turntable Rim vs. Midpoint" },
      ],
    },
    torque: {
      label: "Torque & Equilibrium",
      problems: [
        { code: "ROT-T-01", name: "Wrench & Angled Force" },
        { code: "ROT-T-02", name: "Seesaw Balance (Στ = 0)" },
        { code: "ROT-T-03", name: "Cantilever Beam + Cable" },
        { code: "ROT-T-04", name: "Leaning Ladder Friction" },
      ],
    },
    inertia: {
      label: "Rotational Inertia (τ = Iα)",
      problems: [
        { code: "ROT-I-01", name: "AP FRQ: Massive Pulley" },
        { code: "ROT-I-02", name: "Ring vs. Disk Inertia" },
        { code: "ROT-I-03", name: "Parallel-Axis Pivot Shift" },
      ],
    },
    coupled: {
      label: "Coupled Rotation FRQ",
      problems: [
        { code: "ROT-C-01", name: "Unwinding Yo-Yo Spool" },
        { code: "ROT-C-02", name: "Hinged Rod Falling Tip" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "rotkin", code: "ROT-K-01", t: 0, totalTime: 3.0, playing: false, lastTs: null };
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
    if (Math.hypot(dx, dy) < 4) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 9 * Math.cos(ang - 0.45), y2 - 9 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 9 * Math.cos(ang + 0.45), y2 - 9 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (label) drawPill(label, x2 + 12, y2 - 12, color);
  }

  function buildProblem(code, custom = null) {
    if (code === "ROT-K-01") {
      const p = custom || { w0: 2.0, alpha: 3.0, tMax: 4.0, r: 0.5 };
      const wf = p.w0 + p.alpha * p.tMax;
      const dTheta = p.w0 * p.tMax + 0.5 * p.alpha * p.tMax * p.tMax;
      const revs = dTheta / (2 * Math.PI);
      const vRim = wf * p.r;
      return {
        code,
        title: "Spinning Wheel — Constant Angular Acceleration (α, ω, θ)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "w0", label: "Initial ω₀", unit: "rad/s", min: 0, max: 12, step: 0.5 },
          { key: "alpha", label: "Angular Accel (α)", unit: "rad/s²", min: 0.5, max: 8, step: 0.5 },
          { key: "tMax", label: "Time (t)", unit: "s", min: 1, max: 8, step: 0.5 },
          { key: "r", label: "Wheel Radius (r)", unit: "m", min: 0.2, max: 1.5, step: 0.1 },
        ],
        promptHTML: `<p>A flywheel of radius <strong>${p.r} m</strong> spins at <strong>ω₀ = ${p.w0} rad/s</strong> and accelerates uniformly at <strong>α = ${p.alpha} rad/s&sup2;</strong> for <strong>${p.tMax} s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) final angular speed <strong>ω</strong>, (b) angular displacement <strong>Δθ</strong> (and revolutions), and (c) rim speed <strong>v = rω</strong>.</p>`,
        quiz: {
          promptHTML: `Which rotational kinematic equation directly mirrors <strong>Δx = v₀t + ½at²</strong>?`,
          options: [
            { label: "Δθ = ω₀t + ½αt²", correct: true },
            { label: "τ = Iα", correct: false },
            { label: "v = rω", correct: false },
            { label: "L = Iω", correct: false },
          ],
          correctMsg: `Spot on! Every linear kinematic equation translates 1-to-1: Δθ = ${dTheta.toFixed(1)} rad (${revs.toFixed(2)} revs)!`,
          wrongMsg: "Swap x → θ, v → ω, a → α: Δθ = ω₀t + ½αt²!",
        },
        solHTML: `<p class="mono-block">
          ω = ω₀ + αt = ${p.w0} + (${p.alpha})(${p.tMax}) = <strong>${wf.toFixed(1)} rad/s</strong><br />
          Δθ = ω₀t + ½αt² = <strong>${dTheta.toFixed(1)} rad</strong> (${revs.toFixed(2)} rev)<br />
          v<sub>rim</sub> = rω = ${p.r}(${wf.toFixed(1)}) = <strong>${vRim.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: (prog) => {
          const tt = prog * p.tMax;
          const wNow = p.w0 + p.alpha * tt;
          return [
            { label: "ω(t)", val: `${wNow.toFixed(1)} rad/s` },
            { label: "θ(t)", val: `${(p.w0 * tt + 0.5 * p.alpha * tt * tt).toFixed(1)} rad` },
            { label: "Rim v = rω", val: `${(wNow * p.r).toFixed(2)} m/s` },
          ];
        },
        preds: [
          { label: "Final ω", val: `${wf.toFixed(1)} rad/s` },
          { label: "Total Δθ", val: `${dTheta.toFixed(1)} rad` },
        ],
        eq: `ω = ω₀ + αt = ${wf.toFixed(1)} rad/s · v = rω = ${vRim.toFixed(2)} m/s`,
      };
    }

    if (code === "ROT-K-02") {
      const p = custom || { omega: 4.0, rInner: 0.4, rOuter: 1.2 };
      const vIn = p.omega * p.rInner;
      const vOut = p.omega * p.rOuter;
      const acOut = p.omega * p.omega * p.rOuter;
      return {
        code,
        title: "Turntable Bugs — Same ω, Different Tangential Speed v = rω",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "omega", label: "Angular Speed (ω)", unit: "rad/s", min: 1, max: 10, step: 0.5 },
          { key: "rInner", label: "Inner Bug (r₁)", unit: "m", min: 0.2, max: 0.8, step: 0.1 },
          { key: "rOuter", label: "Outer Bug (r₂)", unit: "m", min: 0.8, max: 2.0, step: 0.1 },
        ],
        promptHTML: `<p>Two ladybugs ride a rigid turntable spinning at <strong>ω = ${p.omega} rad/s</strong>: Bug A sits at <strong>r₁ = ${p.rInner} m</strong> and Bug B sits at <strong>r₂ = ${p.rOuter} m</strong>.</p>
          <p class="prompt-question"><strong>Compare:</strong> their angular speeds (<strong>ω</strong>) vs. linear speeds (<strong>v = rω</strong>) and centripetal accelerations (<strong>a<sub>c</sub> = rω²</strong>).</p>`,
        quiz: {
          promptHTML: `On a rigid spinning turntable, how does the <strong>angular velocity ω</strong> of the outer bug compare to the inner bug?`,
          options: [
            { label: "Outer bug has larger ω", correct: false },
            { label: "Inner bug has larger ω", correct: false },
            { label: "Both have the EXACT same ω!", correct: true },
            { label: "Depends on their masses", correct: false },
          ],
          correctMsg: `Yes! Every point on a rigid rotating body shares the same ω (${p.omega} rad/s), while linear speed v = rω is larger further out!`,
          wrongMsg: "Both bugs complete 1 full circle in the exact same time, so ω is identical — only linear speed v = rω grows with r!",
        },
        solHTML: `<p class="mono-block">
          Both share ω = <strong>${p.omega} rad/s</strong><br />
          v₁ = r₁ω = <strong>${vIn.toFixed(2)} m/s</strong> · v₂ = r₂ω = <strong>${vOut.toFixed(2)} m/s</strong><br />
          Outer a<sub>c</sub> = r₂ω² = <strong>${acOut.toFixed(1)} m/s²</strong>
        </p>`,
        telemetry: () => [
          { label: "Shared ω", val: `${p.omega.toFixed(1)} rad/s` },
          { label: "Inner v₁", val: `${vIn.toFixed(2)} m/s` },
          { label: "Outer v₂", val: `${vOut.toFixed(2)} m/s` },
        ],
        preds: [
          { label: "Outer v₂", val: `${vOut.toFixed(2)} m/s` },
          { label: "Outer a_c", val: `${acOut.toFixed(1)} m/s²` },
        ],
        eq: `v = rω · a_c = rω² (same ω everywhere on rigid disk!)`,
      };
    }

    if (code === "ROT-T-01") {
      const p = custom || { r: 0.4, f: 50, angle: 60 };
      const rad = (p.angle * Math.PI) / 180;
      const rPerp = p.r * Math.sin(rad);
      const tau = p.r * p.f * Math.sin(rad);
      return {
        code,
        title: "Wrench & Angled Force — Torque τ = rF sin θ",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "r", label: "Wrench Length (r)", unit: "m", min: 0.1, max: 1.0, step: 0.05 },
          { key: "f", label: "Pull Force (F)", unit: "N", min: 10, max: 150, step: 5 },
          { key: "angle", label: "Angle (θ)", unit: "°", min: 0, max: 180, step: 5 },
        ],
        promptHTML: `<p>You pull on a <strong>${p.r} m</strong> wrench with <strong>${p.f} N</strong> at an angle of <strong>${p.angle}&deg;</strong> to the handle.</p>
          <p class="prompt-question"><strong>Find:</strong> the lever arm <strong>r<sub>⊥</sub> = r sin θ</strong> and torque <strong>τ = rF sin θ</strong> about the bolt.</p>`,
        quiz: {
          promptHTML: `At what angle <strong>θ</strong> relative to the wrench handle do you get the <strong>maximum torque</strong> for the same force F?`,
          options: [
            { label: "0° (along the handle)", correct: false },
            { label: "45°", correct: false },
            { label: "90° (perpendicular)", correct: true },
            { label: "180°", correct: false },
          ],
          correctMsg: `Yes! sin(90°) = 1 maximizes the perpendicular lever arm r_⊥ = r (and θ = 0° or 180° gives zero torque!).`,
          wrongMsg: "Torque τ = rF sin θ is maximized when sin θ = 1 → θ = 90° (pulling perpendicular to the wrench!).",
        },
        solHTML: `<p class="mono-block">
          r<sub>⊥</sub> = r sin(${p.angle}°) = <strong>${rPerp.toFixed(3)} m</strong><br />
          τ = r·F·sin(${p.angle}°) = (${p.r})(${p.f}) sin(${p.angle}°) = <strong>${tau.toFixed(1)} N·m</strong>
        </p>`,
        telemetry: () => [
          { label: "Lever Arm r_⊥", val: `${rPerp.toFixed(3)} m` },
          { label: "F_⊥ = F sin θ", val: `${(p.f * Math.sin(rad)).toFixed(1)} N` },
          { label: "Torque τ", val: `${tau.toFixed(1)} N·m` },
        ],
        preds: [
          { label: "Torque τ", val: `${tau.toFixed(1)} N·m` },
          { label: "Max Possible", val: `${(p.r * p.f).toFixed(1)} N·m` },
        ],
        eq: `τ = r F sin(${p.angle}°) = ${tau.toFixed(1)} N·m`,
      };
    }

    if (code === "ROT-T-02") {
      const p = custom || { m1: 40, d1: 2.0, m2: 32, d2: 2.5 };
      const tau1 = p.m1 * G * p.d1;
      const tau2 = p.m2 * G * p.d2;
      const netTau = tau1 - tau2;
      const d2Bal = (p.m1 * p.d1) / p.m2;
      return {
        code,
        title: "Seesaw Static Equilibrium (Στ = 0 & ΣF = 0)",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m1", label: "Left Mass (m₁)", unit: "kg", min: 10, max: 80, step: 2 },
          { key: "d1", label: "Left Dist (d₁)", unit: "m", min: 0.5, max: 4.0, step: 0.1 },
          { key: "m2", label: "Right Mass (m₂)", unit: "kg", min: 10, max: 80, step: 2 },
          { key: "d2", label: "Right Dist (d₂)", unit: "m", min: 0.5, max: 4.0, step: 0.1 },
        ],
        promptHTML: `<p>A <strong>${p.m1} kg</strong> child sits <strong>${p.d1} m</strong> left of a pivot. A <strong>${p.m2} kg</strong> child sits <strong>${p.d2} m</strong> to the right.</p>
          <p class="prompt-question"><strong>Check:</strong> Does <strong>τ<sub>CCW</sub> = τ<sub>CW</sub></strong> (balanced at <strong>d₂ = ${d2Bal.toFixed(2)} m</strong>)? Also find the upward pivot force <strong>F<sub>pivot</sub></strong>!</p>`,
        quiz: {
          promptHTML: `If a balanced seesaw has a 40 kg person and a 30 kg person on a massless board, what upward force does the <strong>center pivot</strong> exert?`,
          options: [
            { label: "0 N", correct: false },
            { label: "10g (100 N)", correct: false },
            { label: "70g (686 N)", correct: true },
            { label: "40g (392 N)", correct: false },
          ],
          correctMsg: "Yes! Static equilibrium needs BOTH Στ = 0 AND ΣF_y = 0 → F_pivot = (m₁ + m₂)g!",
          wrongMsg: "Don't forget translational equilibrium (ΣF_y = 0): the pivot must support the total weight (m₁ + m₂)g!",
        },
        solHTML: `<p class="mono-block">
          τ<sub>CCW</sub> = m₁gd₁ = ${tau1.toFixed(0)} N·m · τ<sub>CW</sub> = m₂gd₂ = ${tau2.toFixed(0)} N·m<br />
          Exact Balance Distance: d₂ = m₁d₁ / m₂ = <strong>${d2Bal.toFixed(2)} m</strong><br />
          Pivot Force: F<sub>p</sub> = (m₁ + m₂)g = <strong>${((p.m1 + p.m2) * G).toFixed(0)} N</strong>
        </p>`,
        telemetry: () => [
          { label: "τ_CCW (Left)", val: `${tau1.toFixed(0)} N·m` },
          { label: "τ_CW (Right)", val: `${tau2.toFixed(0)} N·m` },
          { label: "Status", val: Math.abs(netTau) < 15 ? "BALANCED!" : netTau > 0 ? "Tips Left" : "Tips Right" },
        ],
        preds: [
          { label: "Balance d₂", val: `${d2Bal.toFixed(2)} m` },
          { label: "Pivot F_N", val: `${((p.m1 + p.m2) * G).toFixed(0)} N` },
        ],
        eq: `m₁d₁ = m₂d₂ → d₂ = ${d2Bal.toFixed(2)} m`,
      };
    }

    if (code === "ROT-T-03") {
      const p = custom || { mBeam: 10, mSign: 15, angle: 37 };
      const rad = (p.angle * Math.PI) / 180;
      const tension = ((0.5 * p.mBeam + p.mSign) * G) / Math.sin(rad);
      return {
        code,
        title: "Cantilever Beam + Angled Support Cable (Static Equilibrium)",
        params: p,
        totalTime: 2.5,
        sliders: [
          { key: "mBeam", label: "Beam Mass (M)", unit: "kg", min: 4, max: 30, step: 1 },
          { key: "mSign", label: "Hanging Sign (m)", unit: "kg", min: 0, max: 40, step: 1 },
          { key: "angle", label: "Cable Angle (θ)", unit: "°", min: 15, max: 75, step: 1 },
        ],
        promptHTML: `<p>A uniform horizontal beam (<strong>${p.mBeam} kg</strong>, length L) is hinged at a wall and holds a <strong>${p.mSign} kg</strong> sign at its far tip. A cable at <strong>${p.angle}&deg;</strong> holds the tip level.</p>
          <p class="prompt-question"><strong>Find:</strong> the cable tension <strong>T</strong> by setting net torque about the wall hinge to zero!</p>`,
        quiz: {
          promptHTML: `Why do we choose the <strong>wall hinge</strong> as our pivot point when solving for cable tension T?`,
          options: [
            { label: "Gravity is zero at the hinge", correct: false },
            { label: "Unknown hinge forces have r = 0 (zero torque!)", correct: true },
            { label: "Tension is zero at the hinge", correct: false },
            { label: "The beam only rotates there", correct: false },
          ],
          correctMsg: `Smart AP trick! Placing the pivot at the hinge eliminates both unknown hinge forces (F_hx, F_hy) so T = (½Mg + mg)/sin θ = ${tension.toFixed(0)} N!`,
          wrongMsg: "Always put the pivot at the point with unknown forces — at r = 0 they create zero torque!",
        },
        solHTML: `<p class="mono-block">
          Στ<sub>hinge</sub> = 0: T·L·sin(${p.angle}°) = M·g·(L/2) + m·g·L (L cancels!)<br />
          T = (½M + m)g / sin(${p.angle}°) = <strong>${tension.toFixed(1)} N</strong>
        </p>`,
        telemetry: () => [
          { label: "Cable Tension T", val: `${tension.toFixed(1)} N` },
          { label: "T_y (Vertical)", val: `${(tension * Math.sin(rad)).toFixed(1)} N` },
          { label: "Wall Push F_hx", val: `${(tension * Math.cos(rad)).toFixed(1)} N` },
        ],
        preds: [
          { label: "Cable Tension", val: `${tension.toFixed(1)} N` },
          { label: "Hinge F_hx", val: `${(tension * Math.cos(rad)).toFixed(1)} N` },
        ],
        eq: `T = (½M + m)g / sin(${p.angle}°) = ${tension.toFixed(1)} N`,
      };
    }

    if (code === "ROT-I-01") {
      const p = custom || { M: 4.0, m: 2.0, R: 0.25 };
      const a = (p.m * G) / (p.m + 0.5 * p.M);
      const T = 0.5 * p.M * a;
      const alpha = a / p.R;
      return {
        code,
        title: "AP FRQ Classic — Massive Pulley + Hanging Block (τ = Iα)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "M", label: "Pulley Mass (M)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "m", label: "Block Mass (m)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "R", label: "Pulley Radius (R)", unit: "m", min: 0.1, max: 0.6, step: 0.05 },
        ],
        promptHTML: `<p><strong>Classic AP FRQ:</strong> A string wrapped around a solid disk pulley (<strong>M = ${p.M} kg</strong>, <strong>I = ½MR²</strong>, <strong>R = ${p.R} m</strong>) holds a falling block (<strong>m = ${p.m} kg</strong>).</p>
          <p class="prompt-question"><strong>Derive:</strong> (a) linear acceleration <strong>a = mg / (m + ½M)</strong>, (b) string tension <strong>T</strong>, and (c) angular acceleration <strong>α = a / R</strong>.</p>`,
        quiz: {
          promptHTML: `Compared to a massless pulley, how does giving the pulley mass <strong>M</strong> affect the block&rsquo;s downward acceleration <strong>a</strong> and string tension <strong>T</strong>?`,
          options: [
            { label: "a stays g, T stays 0", correct: false },
            { label: "a decreases (< g), T increases (> 0)", correct: true },
            { label: "a increases (> g), T decreases", correct: false },
            { label: "Neither changes", correct: false },
          ],
          correctMsg: `Spot on! Tension T = ½Ma = ${T.toFixed(1)} N must spin up the pulley, slowing the block to a = ${a.toFixed(2)} m/s²!`,
          wrongMsg: "A massive pulley requires torque τ = TR to spin, so T > 0 pulls up on the block and makes a < g!",
        },
        solHTML: `<p class="mono-block">
          Block: mg − T = ma · Pulley: TR = (½MR²)(a/R) → T = ½Ma<br />
          a = mg / (m + ½M) = <strong>${a.toFixed(2)} m/s²</strong><br />
          T = ½Ma = <strong>${T.toFixed(1)} N</strong> · α = a/R = <strong>${alpha.toFixed(1)} rad/s²</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Block Accel a", val: `${a.toFixed(2)} m/s²` },
          { label: "Tension T", val: `${T.toFixed(1)} N` },
          { label: "Pulley ω(t)", val: `${(alpha * prog * 1.4).toFixed(1)} rad/s` },
        ],
        preds: [
          { label: "Linear Accel a", val: `${a.toFixed(2)} m/s²` },
          { label: "String Tension", val: `${T.toFixed(1)} N` },
        ],
        eq: `a = mg / (m + ½M) = ${a.toFixed(2)} m/s² · α = ${alpha.toFixed(1)} rad/s²`,
      };
    }

    if (code === "ROT-I-02") {
      const p = custom || { M: 2.0, R: 0.5, tau: 6.0 };
      const iRing = p.M * p.R * p.R;
      const iDisk = 0.5 * iRing;
      const iSphere = 0.4 * iRing;
      return {
        code,
        title: "Rotational Inertia Comparison — Same Mass, Different Shape!",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "M", label: "Shared Mass (M)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "R", label: "Shared Radius (R)", unit: "m", min: 0.2, max: 1.2, step: 0.1 },
          { key: "tau", label: "Applied Torque (τ)", unit: "N·m", min: 1, max: 20, step: 1 },
        ],
        promptHTML: `<p>A <strong>Hoop (I = MR²)</strong>, <strong>Solid Disk (I = ½MR²)</strong>, and <strong>Solid Sphere (I = ⅖MR²)</strong> all have mass <strong>${p.M} kg</strong> and radius <strong>${p.R} m</strong>, and receive the same torque <strong>τ = ${p.tau} N·m</strong>.</p>
          <p class="prompt-question"><strong>Watch:</strong> Which shape has the smallest rotational inertia <strong>I</strong> and spins up fastest (largest <strong>α = τ / I</strong>)?</p>`,
        quiz: {
          promptHTML: `Why does the <strong>Hoop (MR²)</strong> have the largest rotational inertia <strong>I</strong> even though all three objects have the exact same mass M and radius R?`,
          options: [
            { label: "It has more mass", correct: false },
            { label: "All its mass is concentrated farthest from the axis (at r = R)!", correct: true },
            { label: "It has less air resistance", correct: false },
            { label: "It experiences less torque", correct: false },
          ],
          correctMsg: `Yes! I = Σmr² weights outer mass heavily — putting all mass at r = R makes the hoop hardest to spin!`,
          wrongMsg: "Rotational inertia I = Σmr² depends on HOW FAR mass sits from the rotation axis!",
        },
        solHTML: `<p class="mono-block">
          Sphere (⅖MR²): I = ${iSphere.toFixed(2)} kg·m² → α = <strong>${(p.tau / iSphere).toFixed(1)} rad/s²</strong> (Fastest!)<br />
          Disk (½MR²): I = ${iDisk.toFixed(2)} kg·m² → α = <strong>${(p.tau / iDisk).toFixed(1)} rad/s²</strong><br />
          Hoop (MR²): I = ${iRing.toFixed(2)} kg·m² → α = <strong>${(p.tau / iRing).toFixed(1)} rad/s²</strong> (Slowest!)
        </p>`,
        telemetry: () => [
          { label: "Sphere α", val: `${(p.tau / iSphere).toFixed(1)} rad/s²` },
          { label: "Disk α", val: `${(p.tau / iDisk).toFixed(1)} rad/s²` },
          { label: "Hoop α", val: `${(p.tau / iRing).toFixed(1)} rad/s²` },
        ],
        preds: [
          { label: "Sphere I", val: `${iSphere.toFixed(2)} kg·m²` },
          { label: "Hoop I", val: `${iRing.toFixed(2)} kg·m²` },
        ],
        eq: `α = τ / I · Less mass at rim = Smaller I = Faster spin!`,
      };
    }

    if (code === "ROT-C-01") {
      const p = custom || { m: 0.5, R: 0.08 };
      const a = (2 / 3) * G;
      const T = (1 / 3) * p.m * G;
      return {
        code,
        title: "Unwinding Yo-Yo (Solid Disk Spool: a = ⅔g, T = ⅓mg)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "m", label: "Yo-Yo Mass (m)", unit: "kg", min: 0.2, max: 4.0, step: 0.1 },
          { key: "R", label: "Spool Radius (R)", unit: "m", min: 0.04, max: 0.25, step: 0.01 },
        ],
        promptHTML: `<p>A solid disk yo-yo (<strong>m = ${p.m} kg</strong>, <strong>I = ½mR²</strong>) unwinds vertically from rest without slipping on its string.</p>
          <p class="prompt-question"><strong>Derive:</strong> its downward acceleration <strong>a = ⅔g</strong> and string tension <strong>T = ⅓mg</strong> — notice both are independent of radius R!</p>`,
        quiz: {
          promptHTML: `As a solid-disk yo-yo unwinds downward, how does its acceleration <strong>a</strong> compare to free fall <strong>g</strong>?`,
          options: [
            { label: "a = g", correct: false },
            { label: "a = (2/3)g ≈ 6.53 m/s²", correct: true },
            { label: "a = (1/2)g", correct: false },
            { label: "a > g", correct: false },
          ],
          correctMsg: "Exactly! mg − T = ma and TR = (½mR²)(a/R) → T = ½ma → mg = (3/2)ma → a = (2/3)g!",
          wrongMsg: "Combine mg − T = ma with T = ½ma (from TR = Iα) → a = (2/3)g!",
        },
        solHTML: `<p class="mono-block">
          1. Translation: mg − T = ma · 2. Rotation: TR = (½mR²)(a/R) → T = ½ma<br />
          3. Substitute: mg = (3/2)ma → <strong>a = (2/3)g = ${a.toFixed(2)} m/s²</strong><br />
          4. String Tension: T = (1/3)mg = <strong>${T.toFixed(2)} N</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Downward a", val: `${a.toFixed(2)} m/s²` },
          { label: "String T", val: `${T.toFixed(2)} N` },
          { label: "Spin ω(t)", val: `${((a / p.R) * prog * 0.8).toFixed(0)} rad/s` },
        ],
        preds: [
          { label: "Accel a", val: `${a.toFixed(2)} m/s²` },
          { label: "Tension T", val: `${T.toFixed(2)} N` },
        ],
        eq: `a = (2/3)g = ${a.toFixed(2)} m/s² · T = (1/3)mg = ${T.toFixed(2)} N`,
      };
    }

    if (code === "ROT-T-04") {
      const p = custom || { m: 16, theta: 55, mu: 0.45 };
      const rad = (p.theta * Math.PI) / 180;
      const muMin = 1 / (2 * Math.tan(rad));
      const fWall = (p.m * G) / (2 * Math.tan(rad));
      const holds = p.mu >= muMin;
      return {
        code,
        title: "Leaning Ladder Against a Frictionless Wall — Static Equilibrium",
        params: p,
        totalTime: 2.6,
        sliders: [
          { key: "m", label: "Ladder Mass (m)", unit: "kg", min: 5, max: 40, step: 1 },
          { key: "theta", label: "Floor Angle (θ)", unit: "°", min: 25, max: 75, step: 1 },
          { key: "mu", label: "Floor Friction (μ_s)", unit: "", min: 0.1, max: 1.0, step: 0.05 },
        ],
        promptHTML: `<p>A uniform <strong>${p.m} kg</strong> ladder leans at <strong>${p.theta}°</strong> above a rough floor (<strong>μ<sub>s</sub> = ${p.mu.toFixed(2)}</strong>) against a <strong>frictionless vertical wall</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the minimum static friction coefficient <strong>μ<sub>min</sub> = 1 / (2 tan θ)</strong> required so the ladder does not slip!</p>`,
        quiz: {
          promptHTML: `Taking the <strong>bottom of the ladder</strong> as the pivot, which force balances gravity&rsquo;s torque to keep the ladder from rotating downward?`,
          options: [
            { label: "The horizontal normal force from the smooth wall", correct: true },
            { label: "The vertical normal force from the floor", correct: false },
            { label: "Static friction at the bottom", correct: false },
            { label: "Air resistance on the ladder", correct: false },
          ],
          correctMsg: `Yes! Both floor forces pass through the bottom pivot (zero lever arm!), leaving only wall normal force F_wall = ${fWall.toFixed(1)} N balancing mg → μ_min = 1/(2 tan ${p.theta}°) = ${muMin.toFixed(2)}!`,
          wrongMsg: "Forces acting AT the pivot produce zero torque! Only the smooth wall's horizontal normal force counteracts gravity's torque.",
        },
        solHTML: `<p class="mono-block">
          1. Torque about floor contact: mg(L/2)cos θ = F<sub>wall</sub>·L sin θ → F<sub>wall</sub> = mg / (2 tan θ) = <strong>${fWall.toFixed(1)} N</strong><br />
          2. Horizontal balance: f<sub>s</sub> = F<sub>wall</sub> ≤ μ<sub>s</sub>·mg → <strong>μ<sub>min</sub> = 1 / (2 tan ${p.theta}°) = ${muMin.toFixed(2)}</strong><br />
          3. Status (μ<sub>s</sub> = ${p.mu.toFixed(2)}): <strong>${holds ? "STABLE — Holds!" : "SLIPS — Angle too shallow!"}</strong>
        </p>`,
        telemetry: () => [
          { label: "Wall Force F_w", val: `${fWall.toFixed(1)} N` },
          { label: "Min μ_s Needed", val: `${muMin.toFixed(2)}` },
          { label: "Status", val: holds ? "Holds!" : "Slips!" },
        ],
        preds: [
          { label: "Min Friction μ_min", val: `${muMin.toFixed(2)}` },
          { label: "Wall Normal F_w", val: `${fWall.toFixed(1)} N` },
        ],
        eq: `μ_min = 1 / (2 tan θ) = ${muMin.toFixed(2)} · Mass & L cancel!`,
      };
    }

    if (code === "ROT-I-03") {
      const p = custom || { M: 3.0, L: 2.0, d: 0.5, tau: 6.0 };
      const iCm = (1 / 12) * p.M * p.L * p.L;
      const iPar = iCm + p.M * p.d * p.d;
      const alphaPar = p.tau / iPar;
      return {
        code,
        title: "Parallel-Axis Theorem (I = I_cm + Md²) — Moving the Pivot",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "M", label: "Rod Mass (M)", unit: "kg", min: 1, max: 8, step: 0.5 },
          { key: "L", label: "Rod Length (L)", unit: "m", min: 1.0, max: 4.0, step: 0.2 },
          { key: "d", label: "Pivot Shift (d)", unit: "m", min: 0, max: 1.0, step: 0.1 },
          { key: "tau", label: "Applied Torque (τ)", unit: "N·m", min: 2, max: 20, step: 1 },
        ],
        promptHTML: `<p>A uniform <strong>${p.M} kg</strong>, <strong>${p.L} m</strong> rod (<strong>I<sub>cm</sub> = ML²/12</strong>) has its pivot shifted a distance <strong>d = ${p.d} m</strong> away from its center of mass and feels a torque of <strong>${p.tau} N·m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the new rotational inertia <strong>I = I<sub>cm</sub> + Md²</strong> and resulting angular acceleration <strong>α</strong>.</p>`,
        quiz: {
          promptHTML: `Where should you place the pivot axis of any rigid body to achieve the <strong>SMALLEST possible rotational inertia I</strong>?`,
          options: [
            { label: "Right through its center of mass (d = 0)", correct: true },
            { label: "At the very end of the rod (d = L/2)", correct: false },
            { label: "Outside the object", correct: false },
            { label: "Pivot location does not affect I", correct: false },
          ],
          correctMsg: `Yes! By I = I_cm + Md², since Md² ≥ 0 always, I is strictly minimized at the center of mass (I_cm = ${iCm.toFixed(2)} vs. I = ${iPar.toFixed(2)} kg·m²)!`,
          wrongMsg: "I = I_cm + Md² always ADDS Md² ≥ 0 as you move away from the center of mass, so I is always smallest at the CM!",
        },
        solHTML: `<p class="mono-block">
          1. Center-of-mass inertia: I<sub>cm</sub> = (1/12)ML² = <strong>${iCm.toFixed(2)} kg·m²</strong><br />
          2. Parallel-Axis Theorem: I = I<sub>cm</sub> + Md² = ${iCm.toFixed(2)} + ${p.M}(${p.d})² = <strong>${iPar.toFixed(2)} kg·m²</strong><br />
          3. Angular accel: α = τ / I = ${p.tau} / ${iPar.toFixed(2)} = <strong>${alphaPar.toFixed(2)} rad/s²</strong>
        </p>`,
        telemetry: () => [
          { label: "I_cm (d=0)", val: `${iCm.toFixed(2)} kg·m²` },
          { label: "Shifted I", val: `${iPar.toFixed(2)} kg·m²` },
          { label: "Accel α", val: `${alphaPar.toFixed(2)} rad/s²` },
        ],
        preds: [
          { label: "Shifted Inertia I", val: `${iPar.toFixed(2)} kg·m²` },
          { label: "Angular Accel α", val: `${alphaPar.toFixed(2)} rad/s²` },
        ],
        eq: `I = I_cm + Md² = ${iPar.toFixed(2)} kg·m² · α = ${alphaPar.toFixed(2)} rad/s²`,
      };
    }

    // ROT-C-02: Hinged Rod Released from Rest
    const p = custom || { M: 2.0, L: 1.5 };
    const alpha0 = (1.5 * G) / p.L;
    const aTip = alpha0 * p.L; // 1.5g!
    return {
      code,
      title: "Hinged Uniform Rod Released Horizontally (Tip a = 1.5g > g!)",
      params: p,
      totalTime: 2.5,
      sliders: [
        { key: "M", label: "Rod Mass (M)", unit: "kg", min: 0.5, max: 10, step: 0.5 },
        { key: "L", label: "Rod Length (L)", unit: "m", min: 0.5, max: 4.0, step: 0.1 },
      ],
      promptHTML: `<p>A uniform rod (<strong>M = ${p.M} kg</strong>, <strong>L = ${p.L} m</strong>, <strong>I<sub>end</sub> = ⅓ML²</strong>) is hinged at its left end and released from rest horizontally.</p>
        <p class="prompt-question"><strong>Find:</strong> initial angular acceleration <strong>α = 3g / (2L)</strong> and notice the far tip accelerates downward at <strong>a<sub>tip</sub> = 1.5g</strong> — faster than free fall!</p>`,
      quiz: {
        promptHTML: `At the exact instant the horizontal hinged rod is released, how does the downward acceleration of its <strong>far tip</strong> compare to <strong>g</strong>?`,
        options: [
          { label: "Less than g", correct: false },
          { label: "Equal to g", correct: false },
          { label: "Greater than g (1.5g!)", correct: true },
          { label: "Zero", correct: false },
        ],
        correctMsg: `Yes! τ = Mg(L/2) = (⅓ML²)α → α = 3g/(2L) → a_tip = Lα = 1.5g = ${aTip.toFixed(1)} m/s²!`,
        wrongMsg: "Compute a_tip = L·α = L·(3g/2L) = 1.5g — a penny on the far tip actually separates from the rod!",
      },
      solHTML: `<p class="mono-block">
        τ = Mg(L/2) · I<sub>end</sub> = (1/3)ML²<br />
        α = τ / I = 3g / (2L) = <strong>${alpha0.toFixed(2)} rad/s²</strong><br />
        a<sub>tip</sub> = α·L = (3/2)g = <strong>${aTip.toFixed(2)} m/s²</strong> (1.5× free fall!)
      </p>`,
      telemetry: () => [
        { label: "Initial α", val: `${alpha0.toFixed(2)} rad/s²` },
        { label: "CM Accel", val: `${(0.75 * G).toFixed(2)} m/s²` },
        { label: "Tip Accel", val: `${aTip.toFixed(2)} m/s² (1.5g)` },
      ],
      preds: [
        { label: "Initial α", val: `${alpha0.toFixed(2)} rad/s²` },
        { label: "Tip a_t", val: `${aTip.toFixed(2)} m/s²` },
      ],
      eq: `α = 3g/(2L) = ${alpha0.toFixed(2)} rad/s² · a_tip = 1.5g`,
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
        def = buildProblem(state.code, { ...def.params, [s.key]: val });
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

  function drawWheel(cx, cy, R, angle, color, hollow = false) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = color;
    ctx.fillStyle = hollow ? "rgba(255,255,255,0.6)" : `${color}22`;
    ctx.lineWidth = hollow ? 12 : 5;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (R - 4), Math.sin(a) * (R - 4)); ctx.stroke();
    }
    ctx.fillStyle = "#ea580c";
    ctx.beginPath(); ctx.arc(R - 10, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    const prog = state.totalTime > 0 ? Math.min(1, state.t / state.totalTime) : 0;
    const p = def.params;
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (state.code === "ROT-K-01") {
      const tt = prog * p.tMax;
      const theta = p.w0 * tt + 0.5 * p.alpha * tt * tt;
      drawWheel(450, 205, 118, theta, "#2563eb");
      drawPill(`θ = ${theta.toFixed(1)} rad · ω = ${(p.w0 + p.alpha * tt).toFixed(1)} rad/s`, 450, 44, "#1d4ed8");
      return;
    }

    if (state.code === "ROT-K-02") {
      const theta = p.omega * prog * 2.4;
      const cx = 450, cy = 205, maxR = 135;
      drawWheel(cx, cy, maxR, theta, "#0284c7");
      const r1px = (p.rInner / Math.max(p.rOuter, 0.5)) * (maxR - 12);
      const r2px = maxR - 12;
      const b1x = cx + r1px * Math.cos(theta), b1y = cy + r1px * Math.sin(theta);
      const b2x = cx + r2px * Math.cos(theta), b2y = cy + r2px * Math.sin(theta);
      ctx.fillStyle = "#059669"; ctx.beginPath(); ctx.arc(b1x, b1y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(b2x, b2y, 10, 0, Math.PI * 2); ctx.fill();
      drawPill(`Inner v₁ = ${(p.omega * p.rInner).toFixed(1)} m/s`, 160, 120, "#047857");
      drawPill(`Outer v₂ = ${(p.omega * p.rOuter).toFixed(1)} m/s`, 740, 120, "#b91c1c");
      drawPill(`Same ω = ${p.omega} rad/s!`, 450, 36, "#1d4ed8");
      return;
    }

    if (state.code === "ROT-T-01") {
      const pivX = 270, pivY = 235, len = 140 + p.r * 220;
      const rot = prog * (p.r * p.f * Math.sin((p.angle * Math.PI) / 180)) * 0.008;
      ctx.save();
      ctx.translate(pivX, pivY);
      ctx.rotate(-rot);
      // Wrench bar
      ctx.fillStyle = "#64748b";
      ctx.beginPath(); ctx.roundRect(-18, -12, len + 18, 24, 10); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      // Force vector at tip
      const rad = (p.angle * Math.PI) / 180;
      const fx = Math.cos(rad) * 95;
      const fy = -Math.sin(rad) * 95;
      ctx.restore();
      const tipX = pivX + len * Math.cos(-rot);
      const tipY = pivY + len * Math.sin(-rot);
      drawArrow(tipX, tipY, tipX + Math.cos(rad - rot) * 95, tipY - Math.sin(rad - rot) * 95, "#2563eb", `F = ${p.f} N (${p.angle}°)`);
      drawPill(`τ = ${(p.r * p.f * Math.sin(rad)).toFixed(1)} N·m`, 450, 48, "#1d4ed8");
      return;
    }

    if (state.code === "ROT-T-02") {
      const pivX = 450, pivY = 270;
      const net = p.m1 * p.d1 - p.m2 * p.d2;
      const tilt = Math.abs(net) < 1.5 ? 0 : Math.sign(net) * -0.24 * prog;
      // Fulcrum triangle
      ctx.fillStyle = "#475569";
      ctx.beginPath(); ctx.moveTo(pivX, pivY); ctx.lineTo(pivX - 28, 330); ctx.lineTo(pivX + 28, 330); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.translate(pivX, pivY);
      ctx.rotate(tilt);
      ctx.fillStyle = "#b45309";
      ctx.fillRect(-310, -8, 620, 16);
      const x1 = -p.d1 * 72, x2 = p.d2 * 72;
      ctx.fillStyle = "#2563eb"; ctx.fillRect(x1 - 24, -52, 48, 44);
      ctx.fillStyle = "#ea580c"; ctx.fillRect(x2 - 24, -52, 48, 44);
      ctx.fillStyle = "#fff"; ctx.font = "700 11px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.m1}kg`, x1, -26);
      ctx.fillText(`${p.m2}kg`, x2, -26);
      ctx.restore();
      drawPill(Math.abs(net) < 1.5 ? "Static Equilibrium (Στ = 0!)" : net > 0 ? "CCW Torque Wins → Tips Left" : "CW Torque Wins → Tips Right", 450, 52, Math.abs(net) < 1.5 ? "#047857" : "#b91c1c");
      return;
    }

    if (state.code === "ROT-T-03") {
      // Wall + horizontal beam + angled cable + hanging sign
      ctx.fillStyle = "#334155"; ctx.fillRect(140, 50, 32, 300);
      const hx = 172, hy = 250, tipX = 640;
      const rad = (p.angle * Math.PI) / 180;
      const anchorY = Math.max(60, hy - (tipX - hx) * Math.tan(rad) * 0.55);
      // Cable
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(hx, anchorY); ctx.lineTo(tipX, hy); ctx.stroke();
      // Beam
      ctx.fillStyle = "#b45309"; ctx.fillRect(hx, hy - 9, tipX - hx, 18);
      // Sign
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(tipX, hy + 9); ctx.lineTo(tipX, hy + 46); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.fillRect(tipX - 36, hy + 46, 72, 42);
      ctx.fillStyle = "#fff"; ctx.font = "700 12px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.mSign} kg`, tipX, hy + 72);
      const T = ((0.5 * p.mBeam + p.mSign) * G) / Math.sin(rad);
      drawPill(`T = ${T.toFixed(1)} N (${p.angle}°)`, (hx + tipX) / 2, (anchorY + hy) / 2 - 18, "#1d4ed8");
      drawPill(`Beam CM: ${p.mBeam} kg`, (hx + tipX) / 2, hy + 28, "#92400e");
      return;
    }

    if (state.code === "ROT-I-01") {
      // Massive pulley + falling block
      const cx = 420, cy = 128, R = 64;
      const a = (p.m * G) / (p.m + 0.5 * p.M);
      const fall = prog * prog * 175;
      drawWheel(cx, cy, R, fall / R, "#2563eb");
      const bx = cx + R, by = cy + 36 + fall;
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx, cy); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = "#ea580c"; ctx.fillRect(bx - 24, by, 48, 44);
      ctx.fillStyle = "#fff"; ctx.font = "700 12px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
      ctx.fillText(`${p.m}kg`, bx, by + 26);
      drawPill(`Pulley M = ${p.M} kg (I = ½MR²)`, 230, 128, "#1d4ed8");
      drawPill(`a = ${a.toFixed(2)} m/s²`, 670, 180, "#c2410c");
      return;
    }

    if (state.code === "ROT-I-02") {
      // 3 spinning shapes side by side
      const iR = p.M * p.R * p.R;
      const tt = prog * 2.2;
      const aS = (p.tau / (0.4 * iR)) * 0.5 * tt * tt;
      const aD = (p.tau / (0.5 * iR)) * 0.5 * tt * tt;
      const aH = (p.tau / iR) * 0.5 * tt * tt;
      drawWheel(185, 210, 72, aS, "#059669");
      drawWheel(450, 210, 72, aD, "#2563eb");
      drawWheel(715, 210, 72, aH, "#ea580c", true);
      drawPill("Sphere (⅖MR²) — Fastest!", 185, 92, "#047857");
      drawPill("Solid Disk (½MR²)", 450, 92, "#1d4ed8");
      drawPill("Hoop (MR²) — Slowest!", 715, 92, "#c2410c");
      return;
    }

    if (state.code === "ROT-C-01") {
      // Unwinding Yo-Yo
      const cx = 450, topY = 50, R = 48;
      const y = 105 + prog * prog * 215;
      ctx.fillStyle = "#334155"; ctx.fillRect(cx - 50, topY - 10, 100, 10);
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - R, topY); ctx.lineTo(cx - R, y); ctx.stroke();
      drawWheel(cx, y, R, (y - 105) / R, "#7c3aed");
      drawPill(`a = ⅔g = ${((2 / 3) * G).toFixed(2)} m/s²`, 650, 175, "#6d28d9");
      drawPill(`T = ⅓mg = ${((p.m * G) / 3).toFixed(2)} N`, 245, 175, "#1d4ed8");
      return;
    }

    if (state.code === "ROT-T-04") {
      const rad = (p.theta * Math.PI) / 180;
      const muMin = 1 / (2 * Math.tan(rad));
      const holds = p.mu >= muMin;
      const wallX = 630, floorY = 330, Lpx = 250;
      const slipRad = holds ? rad : Math.max(0.18, rad - prog * (rad - 0.18));
      const bx = wallX - Lpx * Math.cos(slipRad);
      const ty = floorY - Lpx * Math.sin(slipRad);
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(wallX, 55, 22, floorY - 55);
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(140, floorY, 540, 16);
      ctx.strokeStyle = "#b45309"; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(bx, floorY - 4); ctx.lineTo(wallX - 4, ty); ctx.stroke();
      drawPill(`θ = ${p.theta}° · μ_min = ${muMin.toFixed(2)}`, 360, 52, holds ? "#047857" : "#b91c1c");
      drawPill(holds ? "Equilibrium: ΣF = 0, Στ = 0 ✓" : "SLIPPING! μ_s < 1/(2 tan θ)", 360, 82, holds ? "#047857" : "#dc2626");
      return;
    }

    if (state.code === "ROT-I-03") {
      const iCm = (1 / 12) * p.M * p.L * p.L;
      const iPar = iCm + p.M * p.d * p.d;
      const a1 = p.tau / iCm, a2 = p.tau / iPar;
      const rodLen = 200;
      const shiftPx = (p.d / Math.max(0.5, p.L)) * rodLen;
      [[240, 200, 0, a1, "#2563eb", "Pivot at CM (Fastest α)"], [640, 200, shiftPx, a2, "#ea580c", `Shifted d=${p.d}m (Larger I)`]].forEach(([cx, cy, sh, al, col, lbl]) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(0.5 * al * (prog * 1.4) * (prog * 1.4));
        ctx.fillStyle = col;
        ctx.fillRect(-rodLen / 2 - sh, -9, rodLen, 18);
        ctx.restore();
        ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
        drawPill(lbl, cx, 55, col);
      });
      drawPill(`I_cm = ${iCm.toFixed(2)} → I_shifted = ${iPar.toFixed(2)} kg·m²`, 450, 355, "#0f172a");
      return;
    }

    // ROT-C-02: Hinged Rod Falling
    const hx = 240, hy = 155, len = 340;
    const ang = prog * prog * (Math.PI / 2);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(0, -8, len, 16);
    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.arc(len - 4, 0, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, Math.PI * 2); ctx.fill();
    drawPill(`Far Tip Accelerates at 1.5g = ${(1.5 * G).toFixed(1)} m/s²!`, 560, 72, "#b91c1c");
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.rotSection === secKey;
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
      const act = t.dataset.rotSection === secKey;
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
    if (state.code === "ROT-K-01") c = { w0: pickD([0, 2], [0, 2, 4, 6], [1.5, 3.4, 5.8, 8.2], p.w0), alpha: pickD([2, 4], [1.5, 2.5, 3, 4.5], [1.8, 2.7, 4.2, 6.4], p.alpha), tMax: pickD([2, 4, 5], [3, 4, 5, 6], [3.5, 4.5, 6.5, 7.5], p.tMax), r: pickD([0.5, 1.0], [0.4, 0.5, 0.8, 1.0], [0.35, 0.65, 0.95, 1.25], p.r) };
    else if (state.code === "ROT-K-02") c = { omega: pickD([2, 4, 5], [3, 4, 5, 6], [3.5, 5.2, 7.4, 9.2], p.omega), rInner: pickD([0.5], [0.3, 0.4, 0.5, 0.6], [0.25, 0.45, 0.65], p.rInner), rOuter: pickD([1.0, 2.0], [1.0, 1.2, 1.5, 1.8], [1.15, 1.45, 1.75, 1.95], p.rOuter) };
    else if (state.code === "ROT-T-01") c = { r: pickD([0.5, 1.0], [0.3, 0.4, 0.6, 0.8], [0.35, 0.55, 0.75, 0.95], p.r), f: pickD([20, 40, 50], [30, 50, 75, 100], [42, 68, 95, 135], p.f), angle: pickD([30, 90], [30, 45, 60, 90, 120], [24, 38, 52, 72, 134], p.angle) };
    else if (state.code === "ROT-T-02") c = { m1: pickD([20, 40], [24, 36, 40, 50], [28, 42, 56, 68], p.m1), d1: pickD([1.0, 2.0], [1.5, 2.0, 2.5, 3.0], [1.4, 2.2, 2.8, 3.4], p.d1), m2: pickD([20, 40], [20, 32, 40, 60], [26, 38, 52, 64], p.m2), d2: pickD([1.0, 2.0], [1.5, 2.0, 2.5, 3.0], [1.6, 2.3, 2.9, 3.5], p.d2) };
    else if (state.code === "ROT-T-03") c = { mBeam: pickD([10, 20], [8, 10, 14, 20], [11, 16, 22, 28], p.mBeam), mSign: pickD([10, 20], [10, 15, 20, 30], [14, 22, 29, 36], p.mSign), angle: pickD([30, 45], [30, 37, 45, 53, 60], [24, 34, 48, 64], p.angle) };
    else if (state.code === "ROT-I-01") c = { M: pickD([2, 4, 8], [2, 4, 6, 8], [3.5, 5.5, 7.5, 10.5], p.M), m: pickD([2, 4], [1.5, 2, 3, 5], [2.5, 4.2, 6.8, 9.4], p.m), R: pickD([0.2, 0.5], [0.2, 0.25, 0.4, 0.5], [0.15, 0.35, 0.45, 0.55], p.R) };
    else if (state.code === "ROT-I-02") c = { M: pickD([2, 4], [2, 3, 5, 6], [2.5, 4.4, 6.8, 8.5], p.M), R: pickD([0.5, 1.0], [0.4, 0.5, 0.8, 1.0], [0.35, 0.65, 0.85, 1.15], p.R), tau: pickD([4, 8, 10], [4, 6, 10, 14], [5, 9, 13, 18], p.tau) };
    else if (state.code === "ROT-C-01") c = { m: pickD([0.3, 0.6, 1.2], [0.5, 0.9, 1.5, 2.4], [0.45, 0.85, 1.75, 3.2], p.m), R: pickD([0.05, 0.1], [0.06, 0.08, 0.12, 0.16], [0.07, 0.11, 0.17, 0.22], p.R) };
    else if (state.code === "ROT-T-04") c = { m: pickD([10, 20], [12, 16, 20, 28], [14, 19, 26, 35], p.m), theta: pickD([45, 60], [40, 50, 55, 65], [32, 42, 58, 68], p.theta), mu: pickD([0.3, 0.6], [0.25, 0.4, 0.55, 0.7], [0.2, 0.35, 0.5, 0.8], p.mu) };
    else if (state.code === "ROT-I-03") c = { M: pickD([2, 4], [2, 3, 4, 6], [2.5, 3.8, 5.4, 7.2], p.M), L: pickD([2.0, 3.0], [1.6, 2.0, 2.4, 3.0], [1.4, 2.2, 2.8, 3.6], p.L), d: pickD([0.5, 1.0], [0.3, 0.5, 0.7, 0.9], [0.2, 0.4, 0.6, 0.8], p.d), tau: pickD([4, 8, 12], [6, 8, 12, 16], [5, 9, 14, 19], p.tau) };
    else c = { M: pickD([1, 2, 4], [1.5, 2, 3, 5], [1.8, 3.4, 5.6, 8.2], p.M), L: pickD([1.0, 2.0, 3.0], [1.2, 1.5, 2.0, 2.5], [1.3, 1.8, 2.7, 3.6], p.L) };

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
    loadSection(t.dataset.rotSection);
    if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
  }));

  window.loadTorqueProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("ROT-K-01");
})();
