// STEMinAction — AP Physics 1 Unit 6: Energy & Momentum of Rotating Systems Interactive Lab
// Sections: Rolling Without Slipping, Angular Momentum Conservation, Rotational Work & Orbits
(() => {
  const root = document.getElementById("unit-6-rotenergy");
  if (!root) return;

  const canvas = document.getElementById("angCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;
  const G = 9.8;

  const els = {
    secTabs: root.querySelectorAll("[data-ang-section]"),
    subBar: document.getElementById("angSubBar"),
    codeBadge: document.getElementById("angCodeBadge"),
    secBadge: document.getElementById("angSecBadge"),
    title: document.getElementById("angTitle"),
    prompt: document.getElementById("angPrompt"),
    playBtn: document.getElementById("angPlayBtn"),
    resetBtn: document.getElementById("angResetBtn"),
    newBtn: document.getElementById("angNewBtn"),
    controls: document.getElementById("angControls"),
    telemetry: document.getElementById("angTelemetry"),
    predGrid: document.getElementById("angPredGrid"),
    eqBox: document.getElementById("angEqBox"),
    quizPrompt: document.getElementById("angQuizPrompt"),
    quizOpts: document.getElementById("angQuizOpts"),
    quizFb: document.getElementById("angQuizFb"),
    solDetails: document.getElementById("angSolDetails"),
    solSummary: document.getElementById("angSolSummary"),
    solBody: document.getElementById("angSolBody"),
  };

  const SECTIONS = {
    rolling: {
      label: "Rolling Without Slipping",
      problems: [
        { code: "ANG-R-01", name: "Ramp Race (Hoop vs. Disk vs. Sphere)" },
        { code: "ANG-R-02", name: "Rolling Up a Ramp (Energy)" },
        { code: "ANG-R-03", name: "Rolling vs. Frictionless Slide" },
        { code: "ANG-R-04", name: "Rolling Loop-the-Loop (2.7R)" },
      ],
    },
    angmom: {
      label: "Angular Momentum Conservation",
      problems: [
        { code: "ANG-L-01", name: "Skater Spin-Up (I₁ω₁ = I₂ω₂)" },
        { code: "ANG-L-02", name: "AP Style: Clay on Spinning Disk" },
        { code: "ANG-L-03", name: "Dart Hits Pivoted Rod (mvr)" },
        { code: "ANG-L-04", name: "Bug Walks Out on Turntable" },
      ],
    },
    orbits: {
      label: "Angular Impulse & Orbits",
      problems: [
        { code: "ANG-O-01", name: "Angular Impulse (τ–t Graph)" },
        { code: "ANG-O-02", name: "Elliptical Orbit (Kepler's 2nd)" },
      ],
    },
  };

  const CODE_TO_SECTION = {};
  Object.entries(SECTIONS).forEach(([sec, obj]) => {
    obj.problems.forEach((p) => { CODE_TO_SECTION[p.code] = sec; });
  });

  const state = { section: "rolling", code: "ANG-R-01", t: 0, totalTime: 3.0, playing: false, lastTs: null };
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
    ctx.beginPath(); ctx.roundRect(rx, ry, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(text, rx + 6, ry + h / 2 + 0.5);
    ctx.restore();
  }

  function buildProblem(code, custom = null) {
    if (code === "ANG-R-01") {
      const p = custom || { h: 5.0 };
      const vSphere = Math.sqrt((10 / 7) * G * p.h);
      const vDisk = Math.sqrt((4 / 3) * G * p.h);
      const vHoop = Math.sqrt(G * p.h);
      return {
        code,
        title: "The Great Ramp Race — Sphere vs. Disk vs. Hoop",
        params: p,
        totalTime: 3.0,
        sliders: [{ key: "h", label: "Ramp Height (h)", unit: "m", min: 1, max: 20, step: 0.5 }],
        promptHTML: `<p>A <strong>Solid Sphere (⅖MR²)</strong>, <strong>Solid Disk (½MR²)</strong>, and <strong>Hoop (MR²)</strong> roll without slipping from rest down a <strong>${p.h} m</strong> high ramp.</p>
          <p class="prompt-question"><strong>Predict:</strong> Which reaches the bottom first — and notice neither mass M nor radius R affects the winner!</p>`,
        quiz: {
          promptHTML: `Which rolling object ALWAYS wins the ramp race from rest (regardless of mass or radius)?`,
          options: [
            { label: "Hoop (I = MR²)", correct: false },
            { label: "Solid Disk (I = ½MR²)", correct: false },
            { label: "Solid Sphere (I = ⅖MR²)", correct: true },
            { label: "All three tie!", correct: false },
          ],
          correctMsg: `Yes! Smaller shape factor c = I/(MR²) puts LESS energy into rotation and MORE into forward speed: v = √(2gh / (1 + c))!`,
          wrongMsg: "Since mgh = ½mv²(1 + c), smaller c (⅖ for sphere) leaves more energy for translational speed v!",
        },
        solHTML: `<p class="mono-block">
          mgh = ½mv² + ½(c·mR²)(v/R)² → v = √(2gh / (1 + c))<br />
          1st Sphere (c=0.4): <strong>${vSphere.toFixed(2)} m/s</strong><br />
          2nd Disk (c=0.5): <strong>${vDisk.toFixed(2)} m/s</strong><br />
          3rd Hoop (c=1.0): <strong>${vHoop.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: () => [
          { label: "Sphere v", val: `${vSphere.toFixed(2)} m/s` },
          { label: "Disk v", val: `${vDisk.toFixed(2)} m/s` },
          { label: "Hoop v", val: `${vHoop.toFixed(2)} m/s` },
        ],
        preds: [
          { label: "1st: Sphere", val: `${vSphere.toFixed(2)} m/s` },
          { label: "3rd: Hoop", val: `${vHoop.toFixed(2)} m/s` },
        ],
        eq: `v = √(2gh / (1 + c)) · Mass & Radius Cancel!`,
      };
    }

    if (code === "ANG-R-02") {
      const p = custom || { v0: 6.0, c: 0.5 };
      const hMax = ((1 + p.c) * p.v0 * p.v0) / (2 * G);
      return {
        code,
        title: "Rolling Up a Ramp — Both K_trans & K_rot Become U_g",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "v0", label: "Initial Speed (v₀)", unit: "m/s", min: 2, max: 14, step: 0.5 },
          { key: "c", label: "Shape Factor I/(MR²)", unit: "", min: 0.4, max: 1.0, step: 0.1 },
        ],
        promptHTML: `<p>A rolling wheel (shape factor <strong>c = ${p.c.toFixed(1)}</strong>, where 0.5 = disk, 1.0 = hoop) rolls without slipping at <strong>${p.v0} m/s</strong> up a ramp.</p>
          <p class="prompt-question"><strong>Find:</strong> the maximum vertical height <strong>h<sub>max</sub></strong> it climbs before stopping!</p>`,
        quiz: {
          promptHTML: `A rolling hoop and a sliding frictionless ice block enter a ramp at the <strong>same speed v₀</strong>. Which climbs HIGHER?`,
          options: [
            { label: "Frictionless ice block", correct: false },
            { label: "Rolling hoop (has extra K_rot!)", correct: true },
            { label: "Both reach the same height", correct: false },
            { label: "Depends on ramp angle", correct: false },
          ],
          correctMsg: `Yes! At the same v₀, the rolling hoop ALSO has rotational energy ½Iω² = ½mv₀², so it climbs TWICE as high!`,
          wrongMsg: "Compare total starting energy: block has ½mv₀², while the rolling hoop has ½mv₀² + ½Iω² = mv₀² → 2× the height!",
        },
        solHTML: `<p class="mono-block">
          ½mv₀² + ½(c·mR²)(v₀/R)² = mgh<sub>max</sub><br />
          h<sub>max</sub> = (1 + ${p.c.toFixed(1)})v₀² / (2g) = <strong>${hMax.toFixed(2)} m</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Max Height h", val: `${hMax.toFixed(2)} m` },
          { label: "K_rot Share", val: `${((p.c / (1 + p.c)) * 100).toFixed(0)}%` },
          { label: "Climb Progress", val: `${(prog * 100).toFixed(0)}%` },
        ],
        preds: [
          { label: "Max Height h", val: `${hMax.toFixed(2)} m` },
          { label: "Block-Only h", val: `${((p.v0 * p.v0) / (2 * G)).toFixed(2)} m` },
        ],
        eq: `h_max = (1 + c)v₀² / (2g) = ${hMax.toFixed(2)} m`,
      };
    }

    if (code === "ANG-R-03") {
      const p = custom || { h: 8.0 };
      const vBlock = Math.sqrt(2 * G * p.h);
      const vDisk = Math.sqrt((4 / 3) * G * p.h);
      return {
        code,
        title: "Rolling Disk vs. Frictionless Sliding Block",
        params: p,
        totalTime: 2.8,
        sliders: [{ key: "h", label: "Ramp Height (h)", unit: "m", min: 2, max: 20, step: 0.5 }],
        promptHTML: `<p>A frictionless ice block and a solid disk (<strong>I = ½MR²</strong>) start from rest at height <strong>h = ${p.h} m</strong>. The block slides without rotating; the disk rolls without slipping.</p>
          <p class="prompt-question"><strong>Compare:</strong> their speeds at the bottom — why does the sliding block win?</p>`,
        quiz: {
          promptHTML: `At the bottom of the ramp, how does the <strong>total kinetic energy</strong> of the rolling disk compare to the sliding block (same mass M)?`,
          options: [
            { label: "Block has more total KE", correct: false },
            { label: "Disk has more total KE", correct: false },
            { label: "Exact same total KE (= Mgh)!", correct: true },
            { label: "Disk loses half its energy to friction", correct: false },
          ],
          correctMsg: "Crucial AP distinction! Static friction does ZERO work during pure rolling, so both have the exact same total KE = Mgh — the disk just splits it between K_trans and K_rot!",
          wrongMsg: "Static friction during pure rolling does zero work! Total KE = Mgh is equal for both; the disk just shares it with rotation!",
        },
        solHTML: `<p class="mono-block">
          Block (100% K<sub>trans</sub>): v = √(2gh) = <strong>${vBlock.toFixed(2)} m/s</strong><br />
          Disk (67% K<sub>trans</sub>, 33% K<sub>rot</sub>): v = √(4gh/3) = <strong>${vDisk.toFixed(2)} m/s</strong>
        </p>`,
        telemetry: () => [
          { label: "Block v_bot", val: `${vBlock.toFixed(2)} m/s` },
          { label: "Disk v_bot", val: `${vDisk.toFixed(2)} m/s` },
          { label: "Total KE Ratio", val: "1.00 (Equal!)" },
        ],
        preds: [
          { label: "Block Speed", val: `${vBlock.toFixed(2)} m/s` },
          { label: "Disk Speed", val: `${vDisk.toFixed(2)} m/s` },
        ],
        eq: `Block: √(2gh) vs. Disk: √(4gh/3) · Same Total KE!`,
      };
    }

    if (code === "ANG-L-01") {
      const p = custom || { I1: 6.0, w1: 2.0, I2: 2.0 };
      const L = p.I1 * p.w1;
      const w2 = L / p.I2;
      const k1 = 0.5 * p.I1 * p.w1 * p.w1;
      const k2 = 0.5 * p.I2 * w2 * w2;
      return {
        code,
        title: "Figure Skater Spin-Up (I₁ω₁ = I₂ω₂ & K_rot Increases!)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "I1", label: "Arms Out (I₁)", unit: "kg·m²", min: 2, max: 12, step: 0.5 },
          { key: "w1", label: "Initial Spin (ω₁)", unit: "rad/s", min: 0.5, max: 6, step: 0.5 },
          { key: "I2", label: "Arms In (I₂)", unit: "kg·m²", min: 0.8, max: 6, step: 0.2 },
        ],
        promptHTML: `<p>A spinning skater pulls her arms inward, shrinking rotational inertia from <strong>I₁ = ${p.I1} kg·m&sup2;</strong> to <strong>I₂ = ${p.I2} kg·m&sup2;</strong> while starting at <strong>ω₁ = ${p.w1} rad/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> her new angular speed <strong>ω₂</strong> and compare <strong>K<sub>rot,1</sub></strong> vs. <strong>K<sub>rot,2</sub></strong>!</p>`,
        quiz: {
          promptHTML: `When the skater pulls her arms inward (cutting I in half), what happens to her <strong>angular momentum L</strong> and <strong>rotational kinetic energy K_rot</strong>?`,
          options: [
            { label: "L doubles, K_rot stays same", correct: false },
            { label: "L stays same, K_rot stays same", correct: false },
            { label: "L stays same, K_rot DOUBLES!", correct: true },
            { label: "Both drop in half", correct: false },
          ],
          correctMsg: `Spot on! No external torque → L = ${L.toFixed(1)} stays constant, while internal muscle work increases K_rot from ${k1.toFixed(1)} J to ${k2.toFixed(1)} J!`,
          wrongMsg: "Since L = Iω is constant, cutting I in half doubles ω — and K_rot = ½Lω DOUBLES (from muscle work pulling arms in)!",
        },
        solHTML: `<p class="mono-block">
          L = I₁ω₁ = (${p.I1})(${p.w1}) = <strong>${L.toFixed(1)} kg·m²/s</strong><br />
          ω₂ = L / I₂ = <strong>${w2.toFixed(2)} rad/s</strong><br />
          K₁ = ${k1.toFixed(1)} J → K₂ = <strong>${k2.toFixed(1)} J</strong> (Internal work = +${(k2 - k1).toFixed(1)} J!)
        </p>`,
        telemetry: (prog) => {
          const iNow = p.I1 + (p.I2 - p.I1) * prog;
          const wNow = L / iNow;
          return [
            { label: "Constant L", val: `${L.toFixed(1)} kg·m²/s` },
            { label: "Spin ω(t)", val: `${wNow.toFixed(2)} rad/s` },
            { label: "K_rot(t)", val: `${(0.5 * L * wNow).toFixed(1)} J` },
          ];
        },
        preds: [
          { label: "Final Spin ω₂", val: `${w2.toFixed(2)} rad/s` },
          { label: "Final K_rot", val: `${k2.toFixed(1)} J` },
        ],
        eq: `I₁ω₁ = I₂ω₂ = ${L.toFixed(1)} · K₂ = ${k2.toFixed(1)} J`,
      };
    }

    if (code === "ANG-L-02") {
      const p = custom || { M: 4.0, R: 0.5, w0: 6.0, mClay: 1.0 };
      const iDisk = 0.5 * p.M * p.R * p.R;
      const iNew = iDisk + p.mClay * p.R * p.R;
      const wf = (iDisk * p.w0) / iNew;
      const k1 = 0.5 * iDisk * p.w0 * p.w0;
      const k2 = 0.5 * iNew * wf * wf;
      return {
        code,
        title: "AP Style Classic — Clay Dropped onto Spinning Disk",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "M", label: "Disk Mass (M)", unit: "kg", min: 1, max: 12, step: 0.5 },
          { key: "R", label: "Disk Radius (R)", unit: "m", min: 0.2, max: 1.2, step: 0.1 },
          { key: "w0", label: "Initial ω₀", unit: "rad/s", min: 2, max: 14, step: 0.5 },
          { key: "mClay", label: "Clay Mass (m)", unit: "kg", min: 0.2, max: 5, step: 0.2 },
        ],
        promptHTML: `<p><strong>Classic AP Style:</strong> A solid disk (<strong>M = ${p.M} kg</strong>, <strong>R = ${p.R} m</strong>) spins freely at <strong>ω₀ = ${p.w0} rad/s</strong>. A <strong>${p.mClay} kg</strong> blob of clay drops straight onto its outer rim and sticks.</p>
          <p class="prompt-question"><strong>Find:</strong> the new angular speed <strong>ω<sub>f</sub></strong> and verify that rotational KE decreases!</p>`,
        quiz: {
          promptHTML: `When clay drops straight down onto a spinning turntable rim, why is <strong>angular momentum L</strong> conserved?`,
          options: [
            { label: "Gravity turns off", correct: false },
            { label: "No net external torque acts about the rotation axis!", correct: true },
            { label: "Kinetic energy is conserved", correct: false },
            { label: "Rotational inertia stays constant", correct: false },
          ],
          correctMsg: `Yes! Friction between clay & disk is internal, so Στ_ext = 0 → L stays constant while I increases and ω drops to ${wf.toFixed(2)} rad/s!`,
          wrongMsg: "Vertical drop creates no torque about the vertical axis, and disk-clay friction is an internal force pair!",
        },
        solHTML: `<p class="mono-block">
          I<sub>disk</sub> = ½MR² = ${iDisk.toFixed(3)} kg·m² · I<sub>new</sub> = I<sub>disk</sub> + mR² = ${iNew.toFixed(3)} kg·m²<br />
          ω<sub>f</sub> = I<sub>disk</sub>ω₀ / I<sub>new</sub> = <strong>${wf.toFixed(2)} rad/s</strong><br />
          K<sub>rot</sub> drops from ${k1.toFixed(1)} J → ${k2.toFixed(1)} J (inelastic!)
        </p>`,
        telemetry: (prog) => [
          { label: "System I", val: `${(prog < 0.45 ? iDisk : iNew).toFixed(3)} kg·m²` },
          { label: "Spin ω", val: `${(prog < 0.45 ? p.w0 : wf).toFixed(2)} rad/s` },
          { label: "K_rot", val: `${(prog < 0.45 ? k1 : k2).toFixed(1)} J` },
        ],
        preds: [
          { label: "Final ω_f", val: `${wf.toFixed(2)} rad/s` },
          { label: "KE Lost", val: `${(k1 - k2).toFixed(1)} J` },
        ],
        eq: `I_d ω₀ = (I_d + mR²)ω_f → ω_f = ${wf.toFixed(2)} rad/s`,
      };
    }

    if (code === "ANG-L-03") {
      const p = custom || { m: 0.2, v0: 15, M: 1.8, L: 1.0 };
      const Li = p.m * p.v0 * p.L;
      const iTot = (1 / 3) * p.M * p.L * p.L + p.m * p.L * p.L;
      const wf = Li / iTot;
      return {
        code,
        title: "Dart Hits Pivoted Rod — Point Particle Angular Momentum (L = mvL)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "m", label: "Dart Mass (m)", unit: "kg", min: 0.1, max: 1.0, step: 0.05 },
          { key: "v0", label: "Dart Speed (v₀)", unit: "m/s", min: 5, max: 30, step: 1 },
          { key: "M", label: "Rod Mass (M)", unit: "kg", min: 0.5, max: 6.0, step: 0.5 },
          { key: "L", label: "Rod Length (L)", unit: "m", min: 0.5, max: 2.5, step: 0.1 },
        ],
        promptHTML: `<p>A <strong>${p.m} kg</strong> dart moving at <strong>${p.v0} m/s</strong> hits and sticks to the bottom tip of a hanging rod (<strong>M = ${p.M} kg</strong>, <strong>L = ${p.L} m</strong>, pivoted at top).</p>
          <p class="prompt-question"><strong>Find:</strong> the angular speed <strong>ω<sub>f</sub></strong> right after impact using <strong>L<sub>i</sub> = m v₀ L</strong>!</p>`,
        quiz: {
          promptHTML: `During this impact with the hinged rod, why is <strong>angular momentum</strong> conserved about the pivot, even though <strong>linear momentum</strong> is NOT?`,
          options: [
            { label: "Gravity is negligible", correct: false },
            { label: "The pivot exerts an external force (changes p), but at r = 0 (zero torque!)", correct: true },
            { label: "The dart has no linear momentum", correct: false },
            { label: "Both p and L are conserved", correct: false },
          ],
          correctMsg: "Elite AP Physics 1 reasoning! The hinge exerts an external horizontal impulse (breaking linear p), but with lever arm r = 0 it produces ZERO torque (preserving L)!",
          wrongMsg: "Think about the hinge pin: it pushes horizontally (external force → p not conserved), but at r = 0 it creates zero torque (L conserved)!",
        },
        solHTML: `<p class="mono-block">
          L<sub>i</sub> = m·v₀·L = (${p.m})(${p.v0})(${p.L}) = <strong>${Li.toFixed(2)} kg·m²/s</strong><br />
          I<sub>f</sub> = ⅓ML² + mL² = ${iTot.toFixed(3)} kg·m²<br />
          ω<sub>f</sub> = L<sub>i</sub> / I<sub>f</sub> = <strong>${wf.toFixed(2)} rad/s</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "Initial L = mvL", val: `${Li.toFixed(2)} kg·m²/s` },
          { label: "System I_f", val: `${iTot.toFixed(3)} kg·m²` },
          { label: "Post-Hit ω_f", val: `${(prog >= 0.4 ? wf : 0).toFixed(2)} rad/s` },
        ],
        preds: [
          { label: "Angular Mom L", val: `${Li.toFixed(2)} kg·m²/s` },
          { label: "Final Spin ω_f", val: `${wf.toFixed(2)} rad/s` },
        ],
        eq: `mv₀L = (⅓ML² + mL²)ω_f → ω_f = ${wf.toFixed(2)} rad/s`,
      };
    }

    if (code === "ANG-O-01") {
      const p = custom || { I: 2.5, tau: 10, dt: 3.0, w0: 1.0 };
      const dL = p.tau * p.dt;
      const wf = p.w0 + dL / p.I;
      return {
        code,
        title: "Angular Impulse (ΔL = τ · Δt = Area under τ–t Graph)",
        params: p,
        totalTime: 2.8,
        sliders: [
          { key: "I", label: "Inertia (I)", unit: "kg·m²", min: 0.5, max: 10, step: 0.5 },
          { key: "tau", label: "Constant Torque (τ)", unit: "N·m", min: 2, max: 30, step: 1 },
          { key: "dt", label: "Duration (Δt)", unit: "s", min: 1, max: 8, step: 0.5 },
          { key: "w0", label: "Initial ω₀", unit: "rad/s", min: 0, max: 10, step: 0.5 },
        ],
        promptHTML: `<p>A motor applies a steady torque of <strong>${p.tau} N·m</strong> for <strong>${p.dt} s</strong> to a flywheel (<strong>I = ${p.I} kg·m&sup2;</strong>) initially spinning at <strong>${p.w0} rad/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the angular impulse <strong>ΔL = τΔt</strong> and final angular velocity <strong>ω<sub>f</sub></strong>.</p>`,
        quiz: {
          promptHTML: `What does the <strong>area under a Torque vs. Time (τ–t)</strong> graph represent?`,
          options: [
            { label: "Rotational work (ΔK_rot)", correct: false },
            { label: "Angular impulse (ΔL)", correct: true },
            { label: "Angular acceleration (α)", correct: false },
            { label: "Rotational inertia (I)", correct: false },
          ],
          correctMsg: `Yes! Area under τ–t = Angular Impulse ΔL = ${dL.toFixed(1)} kg·m²/s → ω_f = ${wf.toFixed(2)} rad/s!`,
          wrongMsg: "Just like F–t area is linear impulse Δp, τ–t area is angular impulse ΔL = IΔω!",
        },
        solHTML: `<p class="mono-block">
          ΔL = τ·Δt = (${p.tau})(${p.dt}) = <strong>${dL.toFixed(1)} kg·m²/s</strong><br />
          ω<sub>f</sub> = ω₀ + ΔL / I = ${p.w0} + ${dL.toFixed(1)} / ${p.I} = <strong>${wf.toFixed(2)} rad/s</strong>
        </p>`,
        telemetry: (prog) => [
          { label: "ΔL(t)", val: `${(dL * prog).toFixed(1)} kg·m²/s` },
          { label: "ω(t)", val: `${(p.w0 + (dL * prog) / p.I).toFixed(2)} rad/s` },
          { label: "Torque τ", val: `${p.tau} N·m` },
        ],
        preds: [
          { label: "Angular Impulse", val: `${dL.toFixed(1)} kg·m²/s` },
          { label: "Final ω_f", val: `${wf.toFixed(2)} rad/s` },
        ],
        eq: `ΔL = τ·Δt = I(ω_f − ω₀) → ω_f = ${wf.toFixed(2)} rad/s`,
      };
    }

    if (code === "ANG-R-04") {
      const p = custom || { R: 2.0, c: 0.4 };
      const hSlide = 2.5 * p.R;
      const hRoll = (2 + 0.5 * (1 + p.c)) * p.R;
      const vTopMin = Math.sqrt(G * p.R);
      return {
        code,
        title: "AP QQT Classic — Rolling Ball Loop-the-Loop (2.7R vs. 2.5R)",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "R", label: "Loop Radius (R)", unit: "m", min: 1.0, max: 6.0, step: 0.5 },
          { key: "c", label: "Shape Factor (c = I/mR²)", unit: "", min: 0.4, max: 1.0, step: 0.1 },
        ],
        promptHTML: `<p>A rolling object (<strong>I = ${p.c.toFixed(1)} mR²</strong>) rolls without slipping from rest into a vertical circular loop of radius <strong>R = ${p.R} m</strong>.</p>
          <p class="prompt-question"><strong>Compare:</strong> the minimum release height <strong>h<sub>min</sub></strong> needed to clear the top without falling off, versus a frictionless sliding block (<strong>2.5R</strong>)!</p>`,
        quiz: {
          promptHTML: `Why must a <strong>rolling solid sphere</strong> start HIGHER (<strong>2.7R</strong>) than a frictionless sliding block (<strong>2.5R</strong>) to complete the same loop?`,
          options: [
            { label: "Some mgh goes into rotational kinetic energy ½Iω², leaving less for ½mv²", correct: true },
            { label: "Rolling friction dissipates 20% of the energy as heat", correct: false },
            { label: "A sphere needs a higher minimum speed at the top than √(gR)", correct: false },
            { label: "It actually starts LOWER because rotation helps push it around", correct: false },
          ],
          correctMsg: `Spot on! Both need v_top = √(gR), so mgh = mg(2R) + ½(1+c)m(gR) → h_min = (2.5 + 0.5c)R = ${hRoll.toFixed(2)} m vs. ${hSlide.toFixed(2)} m!`,
          wrongMsg: "Static friction does ZERO work during pure rolling! The extra height is purely needed to fund rotational kinetic energy ½Iω².",
        },
        solHTML: `<p class="mono-block">
          1. Minimum top speed (F<sub>N</sub> = 0): v<sub>top</sub>² = gR → v<sub>top</sub> = <strong>${vTopMin.toFixed(2)} m/s</strong><br />
          2. Energy: mgh<sub>min</sub> = mg(2R) + ½(1 + c)m·v<sub>top</sub>² = (2.5 + 0.5c)mgR<br />
          3. Rolling <strong>h<sub>min</sub> = ${(2.5 + 0.5 * p.c).toFixed(2)}R = ${hRoll.toFixed(2)} m</strong> (vs. sliding 2.5R = ${hSlide.toFixed(2)} m)
        </p>`,
        telemetry: () => [
          { label: "Rolling h_min", val: `${hRoll.toFixed(2)} m` },
          { label: "Sliding 2.5R", val: `${hSlide.toFixed(2)} m` },
          { label: "Min Top Speed", val: `${vTopMin.toFixed(2)} m/s` },
        ],
        preds: [
          { label: "Rolling h_min", val: `${hRoll.toFixed(2)} m` },
          { label: "Height Ratio", val: `${(2.5 + 0.5 * p.c).toFixed(2)}R` },
        ],
        eq: `h_min = (2.5 + 0.5c)R = ${hRoll.toFixed(2)} m (2.7R for sphere!)`,
      };
    }

    if (code === "ANG-L-04") {
      const p = custom || { M: 4.0, R: 1.0, mBug: 0.5, r1: 0.2, r2: 0.9, w1: 6.0 };
      const iDisk = 0.5 * p.M * p.R * p.R;
      const i1 = iDisk + p.mBug * p.r1 * p.r1;
      const i2 = iDisk + p.mBug * p.r2 * p.r2;
      const w2 = (i1 * p.w1) / i2;
      const k1 = 0.5 * i1 * p.w1 * p.w1;
      const k2 = 0.5 * i2 * w2 * w2;
      return {
        code,
        title: "AP Exam Favorite — Bug Walking Radially Outward on a Turntable",
        params: p,
        totalTime: 3.0,
        sliders: [
          { key: "M", label: "Disk Mass (M)", unit: "kg", min: 1, max: 10, step: 0.5 },
          { key: "mBug", label: "Bug Mass (m)", unit: "kg", min: 0.2, max: 3.0, step: 0.1 },
          { key: "r1", label: "Start Radius (r₁)", unit: "m", min: 0.1, max: 0.5, step: 0.1 },
          { key: "r2", label: "End Radius (r₂)", unit: "m", min: 0.6, max: 1.0, step: 0.1 },
          { key: "w1", label: "Initial ω₁", unit: "rad/s", min: 2, max: 12, step: 0.5 },
        ],
        promptHTML: `<p>A <strong>${p.mBug} kg</strong> bug stands at <strong>r₁ = ${p.r1} m</strong> on a frictionless spinning disk (<strong>M = ${p.M} kg</strong>, <strong>R = ${p.R} m</strong>, <strong>ω₁ = ${p.w1} rad/s</strong>) and walks radially out to <strong>r₂ = ${p.r2} m</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> the final angular velocity <strong>ω₂</strong> and whether rotational kinetic energy increases or decreases!</p>`,
        quiz: {
          promptHTML: `As the bug walks <strong>outward toward the rim</strong>, what happens to the disk-plus-bug system&rsquo;s <strong>angular momentum L</strong> and <strong>kinetic energy K</strong>?`,
          options: [
            { label: "L stays constant; K decreases (I increases, ω drops)", correct: true },
            { label: "Both L and K stay constant", correct: false },
            { label: "L increases; K increases", correct: false },
            { label: "L stays constant; K increases", correct: false },
          ],
          correctMsg: `Yes! Zero external torque keeps L = Iω constant, while K = L²/(2I) drops from ${k1.toFixed(1)} J to ${k2.toFixed(1)} J because I grows from ${i1.toFixed(2)} to ${i2.toFixed(2)} kg·m²!`,
          wrongMsg: "Use K = L² / (2I)! Because L is constant and I increases as the bug walks outward, K must decrease!",
        },
        solHTML: `<p class="mono-block">
          1. I<sub>1</sub> = ½MR² + m·r₁² = ${i1.toFixed(2)} kg·m² · I<sub>2</sub> = ½MR² + m·r₂² = ${i2.toFixed(2)} kg·m²<br />
          2. Conservation of L: ω<sub>2</sub> = (I<sub>1</sub> / I<sub>2</sub>)·ω<sub>1</sub> = <strong>${w2.toFixed(2)} rad/s</strong><br />
          3. Kinetic energy: K<sub>1</sub> = ${k1.toFixed(1)} J → K<sub>2</sub> = <strong>${k2.toFixed(1)} J</strong> (negative internal work!)
        </p>`,
        telemetry: (prog) => {
          const rNow = p.r1 + prog * (p.r2 - p.r1);
          const iNow = iDisk + p.mBug * rNow * rNow;
          const wNow = (i1 * p.w1) / iNow;
          return [
            { label: "Bug Radius r", val: `${rNow.toFixed(2)} m` },
            { label: "Angular ω", val: `${wNow.toFixed(2)} rad/s` },
            { label: "System L", val: `${(i1 * p.w1).toFixed(2)} kg·m²/s` },
          ];
        },
        preds: [
          { label: "Final ω₂", val: `${w2.toFixed(2)} rad/s` },
          { label: "Final K₂", val: `${k2.toFixed(1)} J` },
        ],
        eq: `(½MR² + mr₁²)ω₁ = (½MR² + mr₂²)ω₂ → ω₂ = ${w2.toFixed(2)} rad/s`,
      };
    }

    // ANG-O-02: Elliptical Orbit (Kepler's 2nd Law / L = mrv)
    const p = custom || { rp: 2.0, ra: 6.0, vp: 9.0 };
    const va = (p.rp * p.vp) / p.ra;
    return {
      code,
      title: "Elliptical Satellite Orbit — Conservation of L (r_p v_p = r_a v_a)",
      params: p,
      totalTime: 3.4,
      sliders: [
        { key: "rp", label: "Closest Dist (r_p)", unit: "R_E", min: 1.2, max: 4.0, step: 0.2 },
        { key: "ra", label: "Farthest Dist (r_a)", unit: "R_E", min: 3.0, max: 10.0, step: 0.5 },
        { key: "vp", label: "Speed at Closest (v_p)", unit: "km/s", min: 4, max: 14, step: 0.5 },
      ],
      promptHTML: `<p>A satellite orbits a planet in an ellipse from closest approach <strong>r<sub>p</sub> = ${p.rp} R<sub>E</sub></strong> (speed <strong>${p.vp} km/s</strong>) out to apogee <strong>r<sub>a</sub> = ${p.ra} R<sub>E</sub></strong>.</p>
        <p class="prompt-question"><strong>Find:</strong> its speed at apogee <strong>v<sub>a</sub></strong> using angular momentum conservation (gravity points straight toward the planet → zero torque!).</p>`,
      quiz: {
        promptHTML: `Why does a satellite move <strong>fastest at closest approach (perigee)</strong> and slowest farthest away (apogee)?`,
        options: [
          { label: "Gravity torque speeds it up", correct: false },
          { label: "L = mrv is constant, so smaller r requires larger v!", correct: true },
          { label: "Mass decreases near the planet", correct: false },
          { label: "Air drag slows it at apogee", correct: false },
        ],
        correctMsg: `Yes! Gravity is a central force (τ = 0), so L = mrv stays constant → v_a = (r_p / r_a)v_p = ${va.toFixed(2)} km/s!`,
        wrongMsg: "Central gravity produces ZERO torque about the planet, so r_p·v_p = r_a·v_a!",
      },
      solHTML: `<p class="mono-block">
        m·r<sub>p</sub>·v<sub>p</sub> = m·r<sub>a</sub>·v<sub>a</sub> (mass cancels!)<br />
        v<sub>a</sub> = (${p.rp} / ${p.ra}) × ${p.vp} = <strong>${va.toFixed(2)} km/s</strong>
      </p>`,
      telemetry: () => [
        { label: "Perigee v_p", val: `${p.vp.toFixed(1)} km/s` },
        { label: "Apogee v_a", val: `${va.toFixed(2)} km/s` },
        { label: "Speed Ratio", val: `${(p.ra / p.rp).toFixed(2)}× faster` },
      ],
      preds: [
        { label: "Apogee Speed", val: `${va.toFixed(2)} km/s` },
        { label: "Perigee Speed", val: `${p.vp.toFixed(1)} km/s` },
      ],
      eq: `r_p · v_p = r_a · v_a → v_a = ${va.toFixed(2)} km/s`,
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
      num.type = "number"; num.className = "value-input"; num.value = def.params[s.key]; num.step = s.step;
      const unit = document.createElement("span");
      unit.className = "value-unit"; unit.textContent = s.unit;
      pill.append(num, unit);
      row.append(lbl, pill);

      const range = document.createElement("input");
      range.type = "range"; range.min = s.min; range.max = s.max; range.step = s.step;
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
      btn.type = "button"; btn.className = "quiz-option"; btn.textContent = clean(opt.label);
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
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    if (state.code === "ANG-R-01" || state.code === "ANG-R-03") {
      // Ramp from (110, 95) to (790, 330)
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(110, 95); ctx.lineTo(790, 330); ctx.lineTo(110, 330); ctx.closePath(); ctx.fill();
      const runners = state.code === "ANG-R-01"
        ? [{ name: "Sphere (1st)", f: Math.min(1, prog * 1.0), color: "#059669", yOff: -42 },
           { name: "Disk (2nd)", f: Math.min(1, prog * 0.93), color: "#2563eb", yOff: -22 },
           { name: "Hoop (3rd)", f: Math.min(1, prog * 0.78), color: "#ea580c", yOff: -2 }]
        : [{ name: "Sliding Block (1st)", f: Math.min(1, prog * 1.0), color: "#0284c7", yOff: -34, block: true },
           { name: "Rolling Disk (2nd)", f: Math.min(1, prog * 0.82), color: "#ea580c", yOff: -12 }];
      runners.forEach((r) => {
        const s = r.f * r.f;
        const x = 125 + s * 640;
        const y = 95 + s * 235 + r.yOff;
        if (r.block) {
          ctx.fillStyle = r.color; ctx.fillRect(x - 16, y - 12, 32, 24);
        } else {
          ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
        }
        drawPill(r.name, x, y - 24, r.color);
      });
      return;
    }

    if (state.code === "ANG-R-02") {
      // Rolling UP a ramp
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.moveTo(120, 330); ctx.lineTo(790, 330); ctx.lineTo(790, 95); ctx.closePath(); ctx.fill();
      const s = Math.sin(prog * Math.PI * 0.5);
      const x = 160 + s * 520;
      const y = 312 - s * 185;
      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      drawPill(`Climbing to h_max = ${(((1 + p.c) * p.v0 * p.v0) / (2 * G)).toFixed(2)} m`, x, y - 36, "#1d4ed8");
      return;
    }

    if (state.code === "ANG-L-01") {
      // Skater / Dumbbell turntable pulling masses inward
      const cx = 450, cy = 205;
      const rArm = 145 - prog * 95;
      const L = p.I1 * p.w1;
      const ang = prog * (L / ((p.I1 + p.I2) * 0.5)) * 2.2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.strokeStyle = "#334155"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-rArm, 0); ctx.lineTo(rArm, 0); ctx.stroke();
      ctx.fillStyle = "#2563eb";
      ctx.beginPath(); ctx.arc(-rArm, 0, 20, 0, Math.PI * 2); ctx.arc(rArm, 0, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawPill(`Arms pulling in → I drops, ω jumps to ${(L / p.I2).toFixed(1)} rad/s!`, 450, 44, "#1d4ed8");
      return;
    }

    if (state.code === "ANG-L-02") {
      // Spinning disk + dropping clay
      const cx = 450, cy = 225, R = 110;
      const iD = 0.5 * p.M * p.R * p.R;
      const wf = (iD * p.w0) / (iD + p.mClay * p.R * p.R);
      const hitT = 0.45;
      const ang = prog < hitT ? p.w0 * prog * 2 : p.w0 * hitT * 2 + wf * (prog - hitT) * 2;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.fillStyle = "#dbeafe"; ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, 0); ctx.stroke();
      if (prog >= hitT) {
        ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.arc(R - 12, 0, 15, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (prog < hitT) {
        const cyClay = 40 + (cy - 40) * (prog / hitT);
        ctx.fillStyle = "#d97706"; ctx.beginPath(); ctx.arc(cx + R - 12, cyClay, 15, 0, Math.PI * 2); ctx.fill();
        drawPill(`Clay (${p.mClay} kg) dropping`, cx + R + 55, cyClay, "#b45309");
      } else {
        drawPill(`Stuck! ω slows to ${wf.toFixed(2)} rad/s`, 450, 48, "#047857");
      }
      return;
    }

    if (state.code === "ANG-L-03") {
      // Dart hitting pivoted rod
      const hx = 480, hy = 55, len = 240, hitT = 0.4;
      const Li = p.m * p.v0 * p.L;
      const wf = Li / ((1 / 3) * p.M * p.L * p.L + p.m * p.L * p.L);
      const ang = prog < hitT ? 0 : Math.min(1.1, wf * (prog - hitT) * 0.45);
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-ang);
      ctx.fillStyle = "#b45309"; ctx.fillRect(-7, 0, 14, len);
      if (prog >= hitT) { ctx.fillStyle = "#2563eb"; ctx.fillRect(-20, len - 12, 22, 10); }
      ctx.restore();
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, Math.PI * 2); ctx.fill();
      if (prog < hitT) {
        const dx = 120 + (hx - 120) * (prog / hitT);
        ctx.fillStyle = "#2563eb"; ctx.fillRect(dx - 24, hy + len - 12, 24, 10);
        drawPill(`Dart v₀ = ${p.v0} m/s`, dx, hy + len - 32, "#1d4ed8");
      } else {
        drawPill(`Swinging at ω_f = ${wf.toFixed(2)} rad/s`, 660, 160, "#047857");
      }
      return;
    }

    if (state.code === "ANG-O-01") {
      // Torque-time graph rectangle + spinning disk
      const gx = 90, gy = 65, gw = 380, gh = 220;
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#cbd5e1"; ctx.fillRect(gx, gy, gw, gh); ctx.strokeRect(gx, gy, gw, gh);
      ctx.fillStyle = "rgba(37, 99, 235, 0.28)";
      ctx.fillRect(gx, gy + 50, gw * prog, gh - 50);
      ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, gy + 50); ctx.lineTo(gx + gw, gy + 50); ctx.stroke();
      drawPill(`Area = ΔL = ${(p.tau * p.dt).toFixed(1)} kg·m²/s`, gx + gw / 2, gy + 135, "#1e40af");
      const wf = p.w0 + (p.tau * p.dt) / p.I;
      ctx.save(); ctx.translate(690, 200); ctx.rotate(prog * wf * 2);
      ctx.fillStyle = "#dbeafe"; ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(92, 0); ctx.stroke();
      ctx.restore();
      return;
    }

    if (state.code === "ANG-R-04") {
      const hRoll = (2.5 + 0.5 * p.c) * p.R;
      const loopCx = 590, loopCy = 235, lr = 95;
      ctx.strokeStyle = "#475569"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(95, 115); ctx.quadraticCurveTo(210, 330, loopCx, loopCy + lr); ctx.stroke();
      ctx.beginPath(); ctx.arc(loopCx, loopCy, lr, 0, Math.PI * 2); ctx.stroke();
      let bx, by;
      if (prog < 0.45) {
        const f = prog / 0.45;
        bx = 95 + f * (loopCx - 95);
        by = 115 + Math.pow(f, 0.72) * (loopCy + lr - 115);
      } else {
        const ang = Math.PI / 2 - ((prog - 0.45) / 0.55) * Math.PI * 2;
        bx = loopCx + (lr - 14) * Math.cos(ang);
        by = loopCy + (lr - 14) * Math.sin(ang);
      }
      ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
      drawPill(`Rolling h_min = ${(2.5 + 0.5 * p.c).toFixed(2)}R = ${hRoll.toFixed(2)} m`, 250, 52, "#1d4ed8");
      drawPill(`vs. Sliding Block: 2.5R = ${(2.5 * p.R).toFixed(2)} m`, 250, 82, "#ea580c");
      return;
    }

    if (state.code === "ANG-L-04") {
      const iDisk = 0.5 * p.M * p.R * p.R;
      const i1 = iDisk + p.mBug * p.r1 * p.r1;
      const rNow = p.r1 + prog * (p.r2 - p.r1);
      const iNow = iDisk + p.mBug * rNow * rNow;
      const wNow = (i1 * p.w1) / iNow;
      const cx = 450, cy = 205, radPx = 135;
      const spin = prog * wNow * 1.4;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(spin);
      ctx.fillStyle = "#dbeafe"; ctx.strokeStyle = "#2563eb"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, radPx, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(37,99,235,0.35)"; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-radPx, 0); ctx.lineTo(radPx, 0); ctx.stroke(); ctx.rotate(Math.PI / 4); }
      const bugX = (rNow / p.R) * (radPx - 12);
      ctx.fillStyle = "#dc2626"; ctx.beginPath(); ctx.arc(bugX, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawPill(`r = ${rNow.toFixed(2)} m → ω slows to ${wNow.toFixed(2)} rad/s`, 450, 36, "#b91c1c");
      return;
    }

    // ANG-O-02: Elliptical Orbit
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    const cx = 450, cy = 205, a = 290, b = 135;
    const e = Math.min(0.72, Math.max(0.15, (p.ra - p.rp) / (p.ra + p.rp)));
    const focusX = cx - a * e;
    ctx.strokeStyle = "rgba(148,163,184,0.45)"; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // Planet at focus
    ctx.fillStyle = "#2563eb"; ctx.beginPath(); ctx.arc(focusX, cy, 28, 0, Math.PI * 2); ctx.fill();
    // Satellite moving faster near perigee
    const theta = prog * Math.PI * 2;
    const sx = cx + a * Math.cos(theta + Math.PI);
    const sy = cy + b * Math.sin(theta + Math.PI);
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(sx, sy, 10, 0, Math.PI * 2); ctx.fill();
    drawPill(`Perigee: ${p.vp} km/s (Fast!)`, focusX - 85, 58, "#f59e0b");
    drawPill(`Apogee: ${((p.rp * p.vp) / p.ra).toFixed(2)} km/s (Slow!)`, cx + a - 60, 58, "#60a5fa");
  }

  function loadSection(secKey) {
    if (!SECTIONS[secKey]) return;
    state.section = secKey;
    els.secTabs.forEach((t) => {
      const act = t.dataset.angSection === secKey;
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
      const act = t.dataset.angSection === secKey;
      t.classList.toggle("active", act);
      t.setAttribute("aria-selected", String(act));
    });
    renderSubBar(); renderControls(); updateTextAndQuiz(); updateReadouts(); draw();
  }

  function randomizeForDifficulty() {
    const p = def.params;
    let c = null;
    if (state.code === "ANG-R-01" || state.code === "ANG-R-03") c = { h: pickD([4, 5, 10], [4, 6, 8, 12], [5.5, 9.2, 13.8, 18.5], p.h) };
    else if (state.code === "ANG-R-02") c = { v0: pickD([4, 6, 10], [5, 6, 8, 10], [6.5, 8.8, 11.4, 13.5], p.v0), c: pickD([0.5, 1.0], [0.4, 0.5, 1.0], [0.4, 0.6, 0.8, 1.0], p.c) };
    else if (state.code === "ANG-L-01") c = { I1: pickD([4, 6, 8], [5, 6, 8, 10], [5.5, 7.8, 9.6, 11.5], p.I1), w1: pickD([2, 3], [1.5, 2, 3, 4], [1.8, 2.7, 3.8, 5.2], p.w1), I2: pickD([2, 3], [1.5, 2, 2.5, 3], [1.2, 1.8, 2.6, 3.4], p.I2) };
    else if (state.code === "ANG-L-02") c = { M: pickD([2, 4, 8], [3, 4, 6, 8], [3.5, 5.5, 7.5, 10.5], p.M), R: pickD([0.5, 1.0], [0.4, 0.5, 0.8, 1.0], [0.35, 0.65, 0.95, 1.15], p.R), w0: pickD([4, 6, 8], [4, 6, 8, 10], [5.5, 7.8, 10.4, 13.2], p.w0), mClay: pickD([1, 2], [0.5, 1.0, 1.5, 2.5], [0.8, 1.4, 2.2, 3.6], p.mClay) };
    else if (state.code === "ANG-L-03") c = { m: pickD([0.2, 0.5], [0.2, 0.3, 0.4, 0.6], [0.15, 0.35, 0.55, 0.85], p.m), v0: pickD([10, 15, 20], [12, 15, 18, 24], [13.5, 19.2, 24.8, 29.4], p.v0), M: pickD([1.5, 3.0], [1.5, 1.8, 2.5, 4.0], [1.6, 2.8, 4.2, 5.5], p.M), L: pickD([1.0, 2.0], [0.8, 1.0, 1.5, 2.0], [0.9, 1.3, 1.8, 2.3], p.L) };
    else if (state.code === "ANG-O-01") c = { I: pickD([2, 5], [2, 2.5, 4, 6], [1.8, 3.4, 5.8, 8.5], p.I), tau: pickD([5, 10, 20], [6, 10, 15, 24], [7.5, 13.5, 19.5, 27.5], p.tau), dt: pickD([2, 4], [2, 3, 4, 6], [2.5, 3.5, 5.5, 7.5], p.dt), w0: pickD([0, 2], [0, 1, 2, 4], [1.5, 3.2, 5.8, 8.4], p.w0) };
    else if (state.code === "ANG-R-04") c = { R: pickD([2.0, 4.0], [1.5, 2.0, 3.0, 4.0], [1.8, 2.6, 3.8, 5.2], p.R), c: pickD([0.4, 0.5], [0.4, 0.5, 0.67, 1.0], [0.4, 0.5, 0.7, 1.0], p.c) };
    else if (state.code === "ANG-L-04") c = { M: pickD([2, 4], [2, 4, 6, 8], [2.5, 4.5, 6.5, 9.0], p.M), R: 1.0, mBug: pickD([0.5, 1.0], [0.4, 0.5, 0.8, 1.2], [0.6, 1.1, 1.8, 2.4], p.mBug), r1: pickD([0.2], [0.1, 0.2, 0.3], [0.1, 0.2, 0.4], p.r1), r2: pickD([0.8, 1.0], [0.7, 0.8, 0.9, 1.0], [0.6, 0.8, 0.9, 1.0], p.r2), w1: pickD([4, 6, 8], [4, 6, 8, 10], [5.5, 7.5, 9.5, 11.5], p.w1) };
    else c = { rp: pickD([2.0, 3.0], [1.5, 2.0, 2.5, 3.0], [1.4, 2.2, 2.8, 3.6], p.rp), ra: pickD([4.0, 6.0, 8.0], [4.5, 6.0, 7.5, 9.0], [5.2, 6.8, 8.4, 9.8], p.ra), vp: pickD([6, 8, 10], [6, 8, 9, 12], [7.4, 9.6, 11.8, 13.5], p.vp) };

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
    loadSection(t.dataset.angSection);
    if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
  }));

  window.loadRotEnergyProblem = loadProblem;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadProblem("ANG-R-01");
})();
