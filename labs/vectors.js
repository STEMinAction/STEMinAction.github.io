// STEMinAction — Vectors & Relative Motion Lab (Ch 3 Vectors & River Crossing)
// Covers: River Crossing (Swimmer + Current), 2D Vector Addition, Moving Target Drop
(() => {
  const root = document.getElementById("lab-vectors");
  if (!root) return;

  const canvas = document.getElementById("vectorsCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 390;

  const els = {
    codeBadge: document.getElementById("vecCodeBadge"),
    title: document.getElementById("vecTitle"),
    prompt: document.getElementById("vecPrompt"),
    playBtn: document.getElementById("vecPlayBtn"),
    resetBtn: document.getElementById("vecResetBtn"),
    newBtn: document.getElementById("vecNewBtn"),
    controls: document.getElementById("vecControls"),
    telemetry: document.getElementById("vecTelemetry"),
    predGrid: document.getElementById("vecPredGrid"),
    quizPrompt: document.getElementById("vecQuizPrompt"),
    quizOpts: document.getElementById("vecQuizOpts"),
    quizFb: document.getElementById("vecQuizFb"),
    solDetails: document.getElementById("vecSolDetails"),
    solSummary: document.getElementById("vecSolSummary"),
    solBody: document.getElementById("vecSolBody"),
    tabs: root.querySelectorAll("[data-vec-problem]"),
  };

  const state = { code: "VEC-01", t: 0, totalTime: 10, playing: false, lastTs: null, params: {} };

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

  function drawPill(text, x, y, color = "#0f172a", bg = "rgba(255,255,255,0.92)") {
    ctx.save();
    ctx.font = "700 11px 'JetBrains Mono', ui-monospace, monospace";
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = bg;
    ctx.strokeStyle = "rgba(15,23,42,0.12)";
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 9.5, w, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawArrow(x1, y1, x2, y2, color, lw = 2.8, label = "") {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = "round";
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
    if (label) drawPill(label, x1 + dx * 0.52, y1 + dy * 0.52 - 14, color);
  }

  function buildDef(code, custom = null) {
    if (code === "VEC-01") {
      const p = custom || { width: 150, vSwim: 1.0, vCurr: 0.8 };
      const tCross = p.width / p.vSwim;
      const drift = p.vCurr * tCross;
      const vRes = Math.hypot(p.vSwim, p.vCurr);
      const ang = (Math.atan2(p.vCurr, p.vSwim) * 180) / Math.PI;
      return {
        code,
        title: "River Crossing — Swimmer & Current",
        params: p,
        totalTime: tCross,
        sliders: [
          { key: "width", label: "River Width (W)", unit: "m", min: 50, max: 300, step: 10 },
          { key: "vSwim", label: "Swim Speed (vₛ)", unit: "m/s", min: 0.5, max: 5, step: 0.1 },
          { key: "vCurr", label: "Current Speed (v_c)", unit: "m/s", min: 0, max: 4, step: 0.1 },
        ],
        promptHTML: `<p>A swimmer heads <strong>straight across</strong> a <strong>${p.width} m</strong> wide river at
          <strong>${p.vSwim.toFixed(1)} m/s</strong> while the current flows downstream at <strong>${p.vCurr.toFixed(1)} m/s</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) crossing time <strong>t</strong>, (b) downstream drift <strong>d</strong>, and (c) resultant speed <strong>|v|</strong> relative to the bank.</p>`,
        quiz: {
          promptHTML: `If the river current doubles, how does the <strong>time to cross</strong> change when aiming straight across?`,
          options: [
            { label: "Doubles", correct: false },
            { label: "Halves", correct: false },
            { label: "Stays the same", correct: true },
            { label: "Increases ×1.4", correct: false },
          ],
          correctMsg: `Correct! Perpendicular components are independent: crossing time depends only on W / vₛ = ${tCross.toFixed(0)} s!`,
          wrongMsg: "Not quite! Current pushes downstream (x), which never affects crossing speed (y). Time stays W / vₛ.",
        },
        solHTML: `<p class="mono-block">
          t = W / vₛ = ${p.width} / ${p.vSwim.toFixed(1)} = <strong>${tCross.toFixed(1)} s</strong><br />
          d = v_c · t = ${p.vCurr.toFixed(1)} × ${tCross.toFixed(1)} = <strong>${drift.toFixed(1)} m</strong><br />
          |v| = √(${p.vSwim.toFixed(1)}² + ${p.vCurr.toFixed(1)}²) = <strong>${vRes.toFixed(2)} m/s</strong> at <strong>${ang.toFixed(1)}°</strong> downstream
        </p>`,
      };
    }

    if (code === "VEC-02") {
      const p = custom || { magA: 60, angA: 30, magB: 40, angB: 125 };
      const ax = p.magA * Math.cos((p.angA * Math.PI) / 180);
      const ay = p.magA * Math.sin((p.angA * Math.PI) / 180);
      const bx = p.magB * Math.cos((p.angB * Math.PI) / 180);
      const by = p.magB * Math.sin((p.angB * Math.PI) / 180);
      const rx = ax + bx;
      const ry = ay + by;
      const rMag = Math.hypot(rx, ry);
      const rAng = (Math.atan2(ry, rx) * 180) / Math.PI;
      return {
        code,
        title: "2D Vector Addition — Head-to-Tail Resultant",
        params: p,
        totalTime: 1,
        sliders: [
          { key: "magA", label: "Vector A Magnitude", unit: "u", min: 10, max: 100, step: 1 },
          { key: "angA", label: "Vector A Angle", unit: "°", min: 0, max: 180, step: 1 },
          { key: "magB", label: "Vector B Magnitude", unit: "u", min: 10, max: 100, step: 1 },
          { key: "angB", label: "Vector B Angle", unit: "°", min: 0, max: 359, step: 1 },
        ],
        promptHTML: `<p>Add vectors <strong>A = ${p.magA} at ${p.angA}&deg;</strong> and <strong>B = ${p.magB} at ${p.angB}&deg;</strong> (measured counterclockwise from +x).</p>
          <p class="prompt-question"><strong>Find:</strong> the resultant vector <strong>R = A + B</strong> (magnitude and direction).</p>`,
        quiz: {
          promptHTML: `What is the horizontal component <strong>Rₓ = Aₓ + Bₓ</strong>?`,
          options: [
            { label: (rx + 18).toFixed(1), correct: false },
            { label: rx.toFixed(1), correct: true },
            { label: ry.toFixed(1), correct: false },
            { label: rMag.toFixed(1), correct: false },
          ],
          correctMsg: `Yes! Aₓ = ${ax.toFixed(1)} and Bₓ = ${bx.toFixed(1)}, so Rₓ = ${rx.toFixed(1)}.`,
          wrongMsg: `Split into x-components: Aₓ = ${p.magA} cos(${p.angA}°) = ${ax.toFixed(1)}, Bₓ = ${p.magB} cos(${p.angB}°) = ${bx.toFixed(1)} → Rₓ = ${rx.toFixed(1)}.`,
        },
        solHTML: `<p class="mono-block">
          A = (${ax.toFixed(1)}, ${ay.toFixed(1)})<br />
          B = (${bx.toFixed(1)}, ${by.toFixed(1)})<br />
          R = A + B = (<strong>${rx.toFixed(1)}</strong>, <strong>${ry.toFixed(1)}</strong>)<br />
          |R| = √(Rₓ² + Rᵧ²) = <strong>${rMag.toFixed(1)}</strong> · θ = <strong>${rAng.toFixed(1)}°</strong>
        </p>`,
      };
    }

    // VEC-03: Plane dropping supply crate to moving car (Ch 3b #12)
    const p = custom || { height: 88, vPlane: 51, vCar: 40 };
    const safeVP = Math.max(p.vCar + 3, p.vPlane);
    const tFall = Math.sqrt((2 * p.height) / 9.8);
    const vRel = safeVP - p.vCar;
    const dxLead = vRel * tFall;
    const angleDeg = (Math.atan2(p.height, dxLead) * 180) / Math.PI;
    return {
      code,
      title: "Relative Motion — Plane Drop to Moving Car",
      params: { height: p.height, vPlane: safeVP, vCar: p.vCar },
      totalTime: tFall,
      sliders: [
        { key: "height", label: "Altitude (H)", unit: "m", min: 20, max: 180, step: 2 },
        { key: "vPlane", label: "Plane Speed (vₚ)", unit: "m/s", min: 25, max: 80, step: 1 },
        { key: "vCar", label: "Car Speed (v_c)", unit: "m/s", min: 10, max: 65, step: 1 },
      ],
      promptHTML: `<p>A helicopter flies horizontally at <strong>${safeVP} m/s</strong>, <strong>${p.height} m</strong> above a car driving at <strong>${p.vCar} m/s</strong> in the same direction.</p>
        <p class="prompt-question"><strong>Find:</strong> the relative lead distance <strong>&Delta;x</strong> and depression angle <strong>&theta;</strong> to release a supply crate so it lands on the car!</p>`,
      quiz: {
        promptHTML: `If the helicopter flies <strong>${safeVP} m/s</strong> and the car drives <strong>${p.vCar} m/s</strong>, what is the crate&rsquo;s horizontal speed <em>relative to the car</em>?`,
        options: [
          { label: `${safeVP} m/s`, correct: false },
          { label: `${p.vCar} m/s`, correct: false },
          { label: `${vRel} m/s`, correct: true },
          { label: `${safeVP + p.vCar} m/s`, correct: false },
        ],
        correctMsg: `Spot on! v_rel = vₚ − v_c = ${safeVP} − ${p.vCar} = ${vRel} m/s.`,
        wrongMsg: `Same direction means subtract! v_rel = ${safeVP} − ${p.vCar} = ${vRel} m/s.`,
      },
      solHTML: `<p class="mono-block">
        t = √(2H/g) = √(${2 * p.height}/9.8) = <strong>${tFall.toFixed(2)} s</strong><br />
        v_rel = ${safeVP} − ${p.vCar} = <strong>${vRel} m/s</strong><br />
        &Delta;x = v_rel · t = <strong>${dxLead.toFixed(1)} m</strong><br />
        θ = arctan(${p.height} / ${dxLead.toFixed(1)}) = <strong>${angleDeg.toFixed(1)}°</strong> below horizontal
      </p>`,
    };
  }

  let def = buildDef("VEC-01");

  function renderControls() {
    els.controls.innerHTML = "";
    def.sliders.forEach((s) => {
      const wrap = document.createElement("div");
      wrap.className = "slider-group";
      const row = document.createElement("div");
      row.className = "slider-label-row";
      const lbl = document.createElement("label");
      lbl.textContent = s.label;
      const pill = document.createElement("div");
      pill.className = "input-pill";
      const num = document.createElement("input");
      num.type = "number";
      num.step = "any";
      num.value = def.params[s.key];
      const unit = document.createElement("span");
      unit.textContent = s.unit;
      pill.append(num, unit);
      row.append(lbl, pill);

      const range = document.createElement("input");
      range.type = "range";
      range.min = s.min;
      range.max = s.max;
      range.step = s.step;
      range.value = Math.min(s.max, Math.max(s.min, def.params[s.key]));

      const applyVal = (v) => {
        if (!Number.isFinite(v)) return;
        def = buildDef(state.code, { ...def.params, [s.key]: Math.max(s.min, Math.min(s.max * 2, v)) });
        state.totalTime = def.totalTime;
        state.t = 0;
        state.playing = false;
        updateText();
        updateReadouts();
        draw();
      };
      range.addEventListener("input", () => { num.value = range.value; applyVal(Number(range.value)); });
      num.addEventListener("input", () => { if (num.value.trim() !== "") { range.value = Math.min(s.max, Math.max(s.min, Number(num.value))); applyVal(Number(num.value)); } });
      wrap.append(row, range);
      els.controls.appendChild(wrap);
    });
  }

  function updateText() {
    els.codeBadge.textContent = def.code;
    els.title.textContent = def.title;
    els.prompt.innerHTML = def.promptHTML;
    els.quizPrompt.innerHTML = def.quiz.promptHTML;
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    const vecOpts = window.stemShuffle ? window.stemShuffle(def.quiz.options) : def.quiz.options;
    vecOpts.forEach((opt) => {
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
    const p = def.params;
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Play";
    let tItems = [];
    let pItems = [];
    if (state.code === "VEC-01") {
      const tc = p.width / p.vSwim;
      tItems = [
        { l: "Time", v: `${state.t.toFixed(1)} s`, c: "" },
        { l: "Across y", v: `${(p.vSwim * state.t).toFixed(1)} m`, c: "color-blue" },
        { l: "Drift x", v: `${(p.vCurr * state.t).toFixed(1)} m`, c: "color-orange" },
      ];
      pItems = [
        { l: "Cross Time", v: `${tc.toFixed(1)} s`, c: "color-blue" },
        { l: "Drift", v: `${(p.vCurr * tc).toFixed(1)} m`, c: "color-orange" },
        { l: "Resultant |v|", v: `${Math.hypot(p.vSwim, p.vCurr).toFixed(2)} m/s`, c: "color-green", w: true },
      ];
    } else if (state.code === "VEC-02") {
      const rx = p.magA * Math.cos((p.angA * Math.PI) / 180) + p.magB * Math.cos((p.angB * Math.PI) / 180);
      const ry = p.magA * Math.sin((p.angA * Math.PI) / 180) + p.magB * Math.sin((p.angB * Math.PI) / 180);
      tItems = [
        { l: "Rₓ", v: rx.toFixed(1), c: "color-blue" },
        { l: "Rᵧ", v: ry.toFixed(1), c: "color-orange" },
        { l: "|R|", v: Math.hypot(rx, ry).toFixed(1), c: "color-green" },
      ];
      pItems = [
        { l: "Magnitude |R|", v: Math.hypot(rx, ry).toFixed(1), c: "color-blue" },
        { l: "Direction θ", v: `${((Math.atan2(ry, rx) * 180) / Math.PI).toFixed(1)}°`, c: "color-orange" },
      ];
    } else {
      const tf = Math.sqrt((2 * p.height) / 9.8);
      const vr = p.vPlane - p.vCar;
      tItems = [
        { l: "t", v: `${state.t.toFixed(2)} s`, c: "" },
        { l: "v_rel", v: `${vr} m/s`, c: "color-orange" },
        { l: "Crate y", v: `${Math.max(0, p.height - 4.9 * state.t * state.t).toFixed(1)} m`, c: "color-blue" },
      ];
      pItems = [
        { l: "Lead Δx", v: `${(vr * tf).toFixed(1)} m`, c: "color-blue" },
        { l: "Sight Angle θ", v: `${((Math.atan2(p.height, vr * tf) * 180) / Math.PI).toFixed(1)}°`, c: "color-green" },
      ];
    }
    els.telemetry.innerHTML = tItems.map((i) => `<div class="telemetry-item"><span class="telemetry-label">${i.l}</span><span class="telemetry-value ${i.c}">${i.v}</span></div>`).join("");
    els.predGrid.innerHTML = pItems.map((i) => `<div class="pred-box${i.w ? " pred-wide" : ""}"><span class="pred-label">${i.l}</span><span class="pred-value ${i.c}">${i.v}</span></div>`).join("");
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    const p = def.params;

    if (state.code === "VEC-01") {
      // Top-down river banks & flowing water
      ctx.fillStyle = "#4eaa55";
      ctx.fillRect(0, 0, LOGICAL_W, 74);
      ctx.fillRect(0, 316, LOGICAL_W, 74);
      const water = ctx.createLinearGradient(0, 74, 0, 316);
      water.addColorStop(0, "#38bdf8");
      water.addColorStop(0.5, "#0284c7");
      water.addColorStop(1, "#0369a1");
      ctx.fillStyle = water;
      ctx.fillRect(0, 74, LOGICAL_W, 242);

      // Animated current ripples
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      const offset = (state.t * 45 * Math.max(0.2, p.vCurr)) % 120;
      for (let ry = 104; ry < 305; ry += 42) {
        for (let rx = -120 + offset; rx < LOGICAL_W + 40; rx += 120) {
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + 42, ry);
          ctx.stroke();
        }
      }

      const startX = 160;
      const startY = 310;
      const tc = p.width / p.vSwim;
      const drift = p.vCurr * tc;
      const scaleY = 232 / p.width;
      const scaleX = Math.min(scaleY, 560 / Math.max(10, drift));
      const sx = startX + p.vCurr * state.t * scaleX;
      const sy = startY - p.vSwim * state.t * scaleY;
      const landX = startX + drift * scaleX;

      // Dashed resultant path
      ctx.strokeStyle = "rgba(255,255,255,0.78)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(landX, 78);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target across vs actual landing flag
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(landX, 74, 6, 0, Math.PI * 2);
      ctx.fill();
      drawPill(`Drift = ${drift.toFixed(1)} m`, landX, 46, "#0369a1");

      // Velocity arrows at swimmer
      drawArrow(sx, sy, sx, sy - 54, "#ffffff", 2.6, `vₛ ${p.vSwim.toFixed(1)}`);
      drawArrow(sx, sy, sx + 54 * (p.vCurr / Math.max(0.5, p.vSwim)), sy, "#fed7aa", 2.6, `v_c ${p.vCurr.toFixed(1)}`);
      drawArrow(sx, sy, sx + 54 * (p.vCurr / Math.max(0.5, p.vSwim)), sy - 54, "#0f172a", 3, "v_res");

      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      return;
    }

    if (state.code === "VEC-02") {
      ctx.fillStyle = "#fcfdff";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      const ox = LOGICAL_W / 2;
      const oy = LOGICAL_H / 2 + 24;
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let x = 50; x < LOGICAL_W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LOGICAL_H); ctx.stroke(); }
      for (let y = 30; y < LOGICAL_H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LOGICAL_W, y); ctx.stroke(); }
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(LOGICAL_W, oy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox, LOGICAL_H); ctx.stroke();

      const ax = p.magA * Math.cos((p.angA * Math.PI) / 180);
      const ay = p.magA * Math.sin((p.angA * Math.PI) / 180);
      const bx = p.magB * Math.cos((p.angB * Math.PI) / 180);
      const by = p.magB * Math.sin((p.angB * Math.PI) / 180);
      const sc = 2.0;
      const p1x = ox + ax * sc;
      const p1y = oy - ay * sc;
      const p2x = p1x + bx * sc;
      const p2y = p1y - by * sc;

      drawArrow(ox, oy, p1x, p1y, "#2563eb", 3.2, `A (${p.magA})`);
      drawArrow(p1x, p1y, p2x, p2y, "#ea580c", 3.2, `B (${p.magB})`);
      drawArrow(ox, oy, p2x, p2y, "#059669", 3.8, `R = ${Math.hypot(ax + bx, ay + by).toFixed(1)}`);
      return;
    }

    // VEC-03: Helicopter → Moving Car Drop
    const sky = ctx.createLinearGradient(0, 0, 0, 322);
    sky.addColorStop(0, "#bae0ff");
    sky.addColorStop(1, "#f8fafc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, 322);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 322, LOGICAL_W, 68);
    ctx.fillStyle = "#4eaa55";
    ctx.fillRect(0, 316, LOGICAL_W, 8);

    const tf = Math.sqrt((2 * p.height) / 9.8);
    const vRel = p.vPlane - p.vCar;
    const dxLead = vRel * tf;
    const planeStartX = 150;
    const planeY = 78;
    const groundY = 316;
    const scaleX = Math.min(2.6, 560 / Math.max(80, p.vPlane * tf + 40));
    const scaleY = (groundY - planeY) / p.height;

    const carStartX = planeStartX + dxLead * scaleX;
    const planeX = planeStartX + p.vPlane * state.t * scaleX;
    const carX = carStartX + p.vCar * state.t * scaleX;
    const crateX = planeX;
    const crateY = planeY + Math.min(groundY - planeY, 4.9 * state.t * state.t * scaleY);

    // Line of sight at release
    ctx.strokeStyle = "rgba(234,88,12,0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(planeStartX, planeY);
    ctx.lineTo(carStartX, groundY);
    ctx.stroke();
    ctx.setLineDash([]);
    const ang = (Math.atan2(p.height, dxLead) * 180) / Math.PI;
    drawPill(`θ = ${ang.toFixed(1)}°`, (planeStartX + carStartX) / 2, (planeY + groundY) / 2, "#c2410c");

    // Crate
    ctx.fillStyle = "#ea580c";
    ctx.fillRect(crateX - 7, crateY - 7, 14, 14);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(crateX - 7, crateY - 7, 14, 14);

    // Helicopter silhouette
    ctx.fillStyle = "#1e3a8a";
    ctx.beginPath();
    ctx.roundRect(planeX - 24, planeY - 11, 46, 18, 8);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(planeX - 30, planeY - 16);
    ctx.lineTo(planeX + 30, planeY - 16);
    ctx.stroke();
    drawPill(`${p.vPlane} m/s`, planeX, planeY - 30, "#1d4ed8");

    // Car below
    ctx.fillStyle = "#059669";
    ctx.beginPath();
    ctx.roundRect(carX - 22, groundY - 16, 44, 14, 4);
    ctx.fill();
    drawPill(`Car ${p.vCar} m/s`, carX, groundY + 28, "#047857");
  }

  function loadCode(code) {
    state.code = code;
    state.t = 0;
    state.playing = false;
    state.lastTs = null;
    def = buildDef(code);
    state.totalTime = def.totalTime;
    els.tabs.forEach((b) => b.classList.toggle("active", b.dataset.vecProblem === code));
    renderControls();
    updateText();
    updateReadouts();
    draw();
  }

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    const speedFactor = state.code === "VEC-01" ? Math.max(8, def.totalTime / 3.5) : 1;
    state.t += dt * speedFactor;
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
    if (state.code === "VEC-02") return;
    if (state.playing) { state.playing = false; state.lastTs = null; updateReadouts(); return; }
    if (state.t >= state.totalTime) state.t = 0;
    state.playing = true;
    state.lastTs = null;
    updateReadouts();
    requestAnimationFrame(tick);
  });

  els.resetBtn.addEventListener("click", () => { state.playing = false; state.t = 0; state.lastTs = null; updateReadouts(); draw(); });

  function randomizeVectors() {
    const pickD = (e, m, h, av) => (window.stemPick ? window.stemPick(e, m, h, av) : pick(m, av));
    let custom;
    if (state.code === "VEC-01") custom = { width: pickD([80, 100, 120], [80, 100, 120, 150, 180], [95, 135, 165, 210], def.params.width), vSwim: pickD([1.0, 2.0], [0.8, 1.0, 1.2, 1.5, 2.0], [1.1, 1.4, 1.8, 2.4], def.params.vSwim), vCurr: pickD([0.5, 1.0], [0.4, 0.6, 0.8, 1.0, 1.2], [0.7, 1.1, 1.4, 1.7], def.params.vCurr) };
    else if (state.code === "VEC-02") custom = { magA: pickD([30, 40, 50], [30, 40, 50, 60, 70], [34, 48, 62, 76], def.params.magA), angA: pickD([0, 30, 45], [20, 28, 35, 45, 53], [18, 33, 47, 58], def.params.angA), magB: pickD([30, 40, 50], [25, 35, 40, 50, 60], [28, 42, 54, 66], def.params.magB), angB: pickD([90, 120, 135], [110, 125, 135, 145, 220], [115, 138, 162, 225], def.params.angB) };
    else custom = { height: pickD([45, 80, 125], [45, 60, 80, 88, 100, 125], [52, 74, 96, 118], def.params.height), vPlane: pickD([40, 50, 60], [45, 50, 55, 60, 65], [48, 57, 64, 72], def.params.vPlane), vCar: pickD([20, 30], [25, 30, 35, 40], [22, 33, 41, 46], def.params.vCar) };
    def = buildDef(state.code, custom);
    state.totalTime = def.totalTime;
    state.t = 0;
    state.playing = false;
    renderControls();
    updateText();
    updateReadouts();
    draw();
  }

  els.newBtn.addEventListener("click", randomizeVectors);
  window.addEventListener("stem:difficulty-change", randomizeVectors);

  els.tabs.forEach((b) => b.addEventListener("click", () => loadCode(b.dataset.vecProblem)));

  window.loadVectorsProblem = loadCode;
  window.addEventListener("resize", () => { setupDPI(); draw(); });

  setupDPI();
  loadCode("VEC-01");
})();
