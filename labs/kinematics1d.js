// STEMinAction — 1D Kinematics Lab (Ch 2 Algebra)
// Covers: Constant Acceleration, Braking/Deceleration, Catch-Up Chase, Two-Stone Free Fall
(() => {
  const root = document.getElementById("lab-1d");
  if (!root) return;

  const canvas = document.getElementById("kin1dCanvas");
  const ctx = canvas.getContext("2d");
  const LOGICAL_W = 900;
  const LOGICAL_H = 380;

  const els = {
    codeBadge: document.getElementById("k1CodeBadge"),
    title: document.getElementById("k1Title"),
    prompt: document.getElementById("k1Prompt"),
    playBtn: document.getElementById("k1PlayBtn"),
    resetBtn: document.getElementById("k1ResetBtn"),
    newBtn: document.getElementById("k1NewBtn"),
    scrubber: document.getElementById("k1Scrubber"),
    timeOut: document.getElementById("k1TimeOut"),
    totalOut: document.getElementById("k1TotalOut"),
    controls: document.getElementById("k1Controls"),
    telemetry: document.getElementById("k1Telemetry"),
    predGrid: document.getElementById("k1PredGrid"),
    eqBox: document.getElementById("k1EqBox"),
    quizPrompt: document.getElementById("k1QuizPrompt"),
    quizOpts: document.getElementById("k1QuizOpts"),
    quizFb: document.getElementById("k1QuizFb"),
    solDetails: document.getElementById("k1SolDetails"),
    solSummary: document.getElementById("k1SolSummary"),
    solBody: document.getElementById("k1SolBody"),
    tabs: root.querySelectorAll("[data-k1-problem]"),
  };

  const state = {
    code: "1D-01",
    t: 0,
    totalTime: 6,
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

  function uniqueOpts(correct, cands, unit) {
    const s = new Set([`${correct}${unit}`]);
    for (const c of cands) {
      if (s.size >= 4) break;
      s.add(`${c}${unit}`);
    }
    return Array.from(s)
      .sort((a, b) => parseFloat(a) - parseFloat(b))
      .map((label) => ({ label, correct: label === `${correct}${unit}` }));
  }

  function drawPill(text, x, y, color = "#0f172a", bg = "rgba(255,255,255,0.92)", align = "center") {
    ctx.save();
    ctx.font = "700 11.5px 'JetBrains Mono', ui-monospace, monospace";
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

  function drawArrow(x1, y1, x2, y2, color, label) {
    const clampedX2 = Math.max(14, Math.min(LOGICAL_W - 14, x2));
    const dx = clampedX2 - x1;
    if (Math.abs(dx) < 3) return;
    const dir = Math.sign(dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(clampedX2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(clampedX2, y2);
    ctx.lineTo(clampedX2 - dir * 8, y2 - 5);
    ctx.lineTo(clampedX2 - dir * 8, y2 + 5);
    ctx.closePath();
    ctx.fill();
    if (label) drawPill(label, x1 + dx / 2, y1 - 15, color);
    ctx.restore();
  }

  function drawCar(x, y, bodyColor, label = "", isPolice = false) {
    ctx.save();
    ctx.translate(x, y);
    // Shadow
    ctx.fillStyle = "rgba(15,23,42,0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 27, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-26, -18, 52, 14, 5);
    ctx.fill();
    // Cabin
    ctx.beginPath();
    ctx.roundRect(-14, -29, 27, 13, 5);
    ctx.fill();
    // Windshield
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.roundRect(-10, -26, 20, 8, 3);
    ctx.fill();
    // Police lightbar
    if (isPolice) {
      const flash = Math.floor(state.t * 8) % 2 === 0;
      ctx.fillStyle = flash ? "#ef4444" : "#3b82f6";
      ctx.fillRect(-5, -33, 5, 4);
      ctx.fillStyle = flash ? "#3b82f6" : "#ef4444";
      ctx.fillRect(0, -33, 5, 4);
    }
    // Wheels
    [-15, 15].forEach((wx) => {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(wx, -3, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(wx, -3, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
    if (label) drawPill(label, x, y - 45, "#0f172a");
  }

  function buildProblemDefs(code, custom = null) {
    const g = 9.8;
    if (code === "1D-01") {
      const p = custom || { v0: 12, a: 2.2, tMax: 6 };
      const vEnd = p.v0 + p.a * p.tMax;
      const dist = p.v0 * p.tMax + 0.5 * p.a * p.tMax * p.tMax;
      return {
        code,
        title: "Constant Acceleration — Highway Sprint",
        params: p,
        totalTime: p.tMax,
        sliders: [
          { key: "v0", label: "Initial Speed (v₀)", unit: "m/s", min: 0, max: 40, step: 0.5 },
          { key: "a", label: "Acceleration (a)", unit: "m/s²", min: 0.5, max: 12, step: 0.1 },
          { key: "tMax", label: "Time Interval (t)", unit: "s", min: 1, max: 12, step: 0.5 },
        ],
        promptHTML: `
          <p>A sports car traveling at <strong>${p.v0} m/s</strong> accelerates steadily at
          <strong>${p.a} m/s&sup2;</strong> for <strong>${p.tMax} s</strong> along a straight highway.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) its final velocity <strong>v</strong>, and (b) the total distance <strong>&Delta;x</strong> traveled.</p>`,
        quiz: {
          promptHTML: `How far (&Delta;x) does the car travel in <strong>${p.tMax} s</strong>?`,
          options: uniqueOpts(dist.toFixed(0), [(dist * 0.7).toFixed(0), (p.v0 * p.tMax).toFixed(0), (dist * 1.25).toFixed(0), (dist + 35).toFixed(0)], " m"),
          correctMsg: `Correct! Δx = v₀t + ½at² = ${p.v0}(${p.tMax}) + ½(${p.a})(${p.tMax})² ≈ ${dist.toFixed(1)} m.`,
          wrongMsg: `Try Δx = v₀t + ½at² = ${(p.v0 * p.tMax).toFixed(1)} + ${(0.5 * p.a * p.tMax * p.tMax).toFixed(1)} ≈ ${dist.toFixed(1)} m.`,
        },
        solHTML: `
          <p><strong>1. Final velocity:</strong></p>
          <p class="mono-block">v = v₀ + at = ${p.v0} + (${p.a})(${p.tMax}) = <strong>${vEnd.toFixed(1)} m/s</strong></p>
          <p><strong>2. Displacement:</strong></p>
          <p class="mono-block">&Delta;x = v₀t + ½at² = ${(p.v0 * p.tMax).toFixed(1)} + ${(0.5 * p.a * p.tMax * p.tMax).toFixed(1)} = <strong>${dist.toFixed(1)} m</strong></p>`,
      };
    }

    if (code === "1D-02") {
      const p = custom || { v0: 25, aMag: 5 };
      const tStop = p.v0 / p.aMag;
      const dist = (p.v0 * p.v0) / (2 * p.aMag);
      return {
        code,
        title: "Braking & Stopping Distance (Opposite Signs)",
        params: p,
        totalTime: tStop,
        sliders: [
          { key: "v0", label: "Initial Speed (v₀)", unit: "m/s", min: 5, max: 50, step: 0.5 },
          { key: "aMag", label: "Deceleration |a|", unit: "m/s²", min: 0.5, max: 12, step: 0.5 },
        ],
        promptHTML: `
          <p>A car traveling at <strong>+${p.v0} m/s</strong> eases off the gas and slows down at a constant rate of
          <strong>${p.aMag} m/s&sup2;</strong> (so <strong>a = &minus;${p.aMag} m/s&sup2;</strong>) until it comes to rest.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the stopping time <strong>t</strong>, and (b) the stopping distance <strong>&Delta;x</strong>.</p>`,
        quiz: {
          promptHTML: `Which statement describes the signs of <strong>v</strong> and <strong>a</strong> while the car slows down moving right?`,
          options: [
            { label: "Both positive", correct: false },
            { label: "Both negative", correct: false },
            { label: "Opposite signs", correct: true },
            { label: "a must be 0", correct: false },
          ],
          correctMsg: "Yes! Slowing down ALWAYS means velocity and acceleration point in opposite directions.",
          wrongMsg: "When slowing down, velocity and acceleration always have opposite signs (+v with −a here).",
        },
        solHTML: `
          <p><strong>1. Stopping time (v = 0):</strong></p>
          <p class="mono-block">0 = ${p.v0} − ${p.aMag}t → <strong>t = ${tStop.toFixed(2)} s</strong></p>
          <p><strong>2. Stopping distance:</strong></p>
          <p class="mono-block">&Delta;x = v₀² / (2|a|) = ${p.v0}² / (2 × ${p.aMag}) = <strong>${dist.toFixed(1)} m</strong></p>`,
      };
    }

    if (code === "1D-03") {
      const p = custom || { vSpeeder: 30, aPolice: 2.5 };
      const tCatch = (2 * p.vSpeeder) / p.aPolice;
      const xCatch = p.vSpeeder * tCatch;
      const vPoliceEnd = p.aPolice * tCatch;
      return {
        code,
        title: "Catch-Up Chase — Speeder vs. Patrol Car",
        params: p,
        totalTime: tCatch,
        sliders: [
          { key: "vSpeeder", label: "Speeder Speed (vₛ)", unit: "m/s", min: 10, max: 50, step: 1 },
          { key: "aPolice", label: "Patrol Accel (aₚ)", unit: "m/s²", min: 1, max: 10, step: 0.5 },
        ],
        promptHTML: `
          <p>A motorist moving at a constant <strong>${p.vSpeeder} m/s</strong> passes a parked patrol car.
          At that exact instant, the officer accelerates from rest at <strong>${p.aPolice} m/s&sup2;</strong>.</p>
          <p class="prompt-question"><strong>Find:</strong> (a) the time until the officer catches up, and (b) the officer&rsquo;s speed at catch-up.</p>`,
        quiz: {
          promptHTML: `When the patrol car catches up to the constant-speed motorist, how fast is the patrol car going?`,
          options: uniqueOpts(vPoliceEnd.toFixed(0), [p.vSpeeder.toFixed(0), (p.vSpeeder * 1.5).toFixed(0), (vPoliceEnd * 1.25).toFixed(0), (p.vSpeeder * 0.5).toFixed(0)], " m/s"),
          correctMsg: `Spot on! Starting from rest with constant a, catching a constant-speed car always takes v_patrol = 2 × v_speeder = ${vPoliceEnd.toFixed(0)} m/s!`,
          wrongMsg: `Cool trick: when x_patrol = x_speeder, v_patrol is always TWICE v_speeder (${2 * p.vSpeeder} m/s).`,
        },
        solHTML: `
          <p><strong>1. Set positions equal (x₁ = x₂):</strong></p>
          <p class="mono-block">${p.vSpeeder}t = ½(${p.aPolice})t² → t = 2(${p.vSpeeder}) / ${p.aPolice} = <strong>${tCatch.toFixed(1)} s</strong></p>
          <p><strong>2. Catch-up distance &amp; patrol speed:</strong></p>
          <p class="mono-block">&Delta;x = ${p.vSpeeder}(${tCatch.toFixed(1)}) = <strong>${xCatch.toFixed(0)} m</strong><br />vₚ = ${p.aPolice}(${tCatch.toFixed(1)}) = <strong>${vPoliceEnd.toFixed(1)} m/s</strong></p>`,
      };
    }

    if (code === "1D-04") {
      // 1D-04: Two-Stone Vertical Free Fall (Ch 2 #13)
      const p = custom || { delay: 2.0, v2: 30 };
      const minV2 = g * p.delay + 2;
      const safeV2 = Math.max(minV2, p.v2);
      const tLand = (safeV2 * p.delay - 0.5 * g * p.delay * p.delay) / (safeV2 - g * p.delay);
      const height = 0.5 * g * tLand * tLand;
      const v1End = g * tLand;
      const v2End = safeV2 + g * (tLand - p.delay);
      return {
        code,
        title: "Two Stones Dropped from a Roof (Free Fall)",
        params: { delay: p.delay, v2: Number(safeV2.toFixed(1)) },
        totalTime: tLand,
        sliders: [
          { key: "delay", label: "Release Delay (Δt)", unit: "s", min: 0.5, max: 3.0, step: 0.1 },
          { key: "v2", label: "Stone 2 Throw Speed", unit: "m/s", min: 15, max: 55, step: 1 },
        ],
        promptHTML: `
          <p>Stone 1 is dropped from rest off a roof. <strong>${p.delay.toFixed(1)} s</strong> later, Stone 2 is thrown
          straight downward at <strong>${safeV2.toFixed(0)} m/s</strong>. Both stones hit the ground at the <strong>exact same instant</strong> (g = 9.8 m/s&sup2;).</p>
          <p class="prompt-question"><strong>Find:</strong> (a) Stone 1&rsquo;s total fall time <strong>T</strong>, (b) the roof height <strong>H</strong>, and (c) each stone&rsquo;s impact speed.</p>`,
        quiz: {
          promptHTML: `Just before impact, which stone has the greater downward <strong>acceleration</strong>?`,
          options: [
            { label: "Stone 1", correct: false },
            { label: "Stone 2", correct: false },
            { label: "Same (9.8 m/s²)", correct: true },
            { label: "Zero", correct: false },
          ],
          correctMsg: "Right! Both are in free fall — same g = 9.8 m/s² downward the whole time, even though Stone 2 moves faster.",
          wrongMsg: "Trick AP question! In free fall, every object accelerates at 9.8 m/s² downward regardless of throw speed.",
        },
        solHTML: `
          <p><strong>1. Set both fall distances equal:</strong></p>
          <p class="mono-block">½gT² = v₂(T − Δt) + ½g(T − Δt)²<br />T = (v₂Δt − ½gΔt²) / (v₂ − gΔt) = <strong>${tLand.toFixed(2)} s</strong></p>
          <p><strong>2. Roof height &amp; impact speeds:</strong></p>
          <p class="mono-block">H = ½(9.8)(${tLand.toFixed(2)})² = <strong>${height.toFixed(1)} m</strong><br />v₁ = <strong>${v1End.toFixed(1)} m/s</strong> · v₂ = <strong>${v2End.toFixed(1)} m/s</strong></p>`,
      };
    }

    // 1D-05: AP FRQ Experimental Design (2023 Q2 Style) — Linearizing Ramp Kinematics (d vs t²)
    const p = custom || { angle: 15, dMax: 2.0 };
    const aRamp = g * Math.sin((p.angle * Math.PI) / 180);
    const tEnd = Math.sqrt((2 * p.dMax) / aRamp);
    const slope = 0.5 * aRamp;
    return {
      code,
      title: "AP FRQ Style (2023 Q2) — Linearizing Ramp Data (d vs. t²)",
      params: p,
      totalTime: tEnd,
      sliders: [
        { key: "angle", label: "Ramp Angle (θ)", unit: "°", min: 5, max: 35, step: 1 },
        { key: "dMax", label: "Track Length (d)", unit: "m", min: 1.0, max: 4.0, step: 0.2 },
      ],
      promptHTML: `
        <p><strong>AP Experimental Design Pattern:</strong> Students release a low-friction cart from rest down a ramp tilted at
        <strong>${p.angle}&deg;</strong> and record distance <strong>d</strong> vs. time <strong>t</strong> to experimentally measure <strong>g</strong>.</p>
        <p class="prompt-question"><strong>Linearize:</strong> Since <strong>d = ½(g sin&theta;)t²</strong>, plotting <strong>d vs. t²</strong> yields a straight line with slope <strong>m = ½g sin&theta; = ${slope.toFixed(2)} m/s²</strong>!</p>`,
      quiz: {
        promptHTML: `If you plot <strong>distance d</strong> on the y-axis and <strong>t²</strong> on the x-axis, how do you calculate <strong>g</strong> from the best-fit line&rsquo;s slope <strong>m</strong>?`,
        options: [
          { label: "g = m · sinθ", correct: false },
          { label: "g = 2m / sinθ", correct: true },
          { label: "g = m / (2 sinθ)", correct: false },
          { label: "g = √(m / sinθ)", correct: false },
        ],
        correctMsg: `Spot on! Since d = (½ g sinθ) t², the slope is m = ½ g sinθ → g = 2m / sinθ = ${(2 * slope / Math.sin((p.angle * Math.PI) / 180)).toFixed(1)} m/s²!`,
        wrongMsg: "Compare d = ½(g sinθ)·t² to y = m·x: slope m = ½ g sinθ, so solving for g gives g = 2m / sinθ.",
      },
      solHTML: `
        <p class="mono-block">
          Kinematics from rest: d = ½at² = ½(g sinθ)t²<br />
          Plot <strong>d</strong> vs <strong>t²</strong> → linear slope m = ½g sin(${p.angle}°) = <strong>${slope.toFixed(2)} m/s²</strong><br />
          Experimental g = 2m / sin(${p.angle}°) = <strong>9.8 m/s²</strong> (total roll time = ${tEnd.toFixed(2)} s)
        </p>`,
    };
  }

  let def = buildProblemDefs("1D-01");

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
      num.min = s.min;
      num.max = s.max * 4;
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
        const clamped = Math.max(s.min, Math.min(s.max * 4, v));
        const nextParams = { ...def.params, [s.key]: clamped };
        def = buildProblemDefs(state.code, nextParams);
        state.params = def.params;
        state.totalTime = def.totalTime;
        state.t = 0;
        state.playing = false;
        updateProblemText();
        updateReadouts();
        draw();
      };

      range.addEventListener("input", () => {
        num.value = range.value;
        applyVal(Number(range.value));
      });
      num.addEventListener("input", () => {
        if (num.value.trim() === "") return;
        range.value = Math.min(s.max, Math.max(s.min, Number(num.value)));
        applyVal(Number(num.value));
      });

      wrap.append(row, range);
      els.controls.appendChild(wrap);
    });
  }

  function updateProblemText() {
    els.codeBadge.textContent = def.code;
    els.title.textContent = def.title;
    els.prompt.innerHTML = def.promptHTML;
    els.quizPrompt.innerHTML = def.quiz.promptHTML;
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    const clean = window.stemCleanMathHTML || ((x) => x);
    const k1Opts = window.stemShuffle ? window.stemShuffle(def.quiz.options) : def.quiz.options;
    k1Opts.forEach((opt) => {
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
    els.solBody.innerHTML = clean(def.solHTML);
  }

  function setCards(target, items) {
    target.innerHTML = items
      .map(
        (it) => `<div class="${target === els.telemetry ? "telemetry-item" : "pred-box"}${it.wide ? " pred-wide" : ""}">
          <span class="${target === els.telemetry ? "telemetry-label" : "pred-label"}">${it.label}</span>
          <span class="${target === els.telemetry ? "telemetry-value" : "pred-value"} ${it.cls || ""}">${it.val}</span>
          ${it.sub ? `<span class="pred-sub">${it.sub}</span>` : ""}
        </div>`
      )
      .join("");
  }

  function updateReadouts() {
    els.scrubber.max = Math.max(0.1, state.totalTime).toFixed(2);
    els.scrubber.value = state.t.toFixed(2);
    els.timeOut.textContent = state.t.toFixed(2);
    els.totalOut.textContent = `${state.totalTime.toFixed(2)} s`;
    els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Play";

    const t = state.t;
    const p = def.params;
    if (state.code === "1D-01") {
      const x = p.v0 * t + 0.5 * p.a * t * t;
      const v = p.v0 + p.a * t;
      const dTot = p.v0 * p.tMax + 0.5 * p.a * p.tMax * p.tMax;
      setCards(els.telemetry, [
        { label: "x(t)", val: `${x.toFixed(1)} m`, cls: "color-blue" },
        { label: "v(t)", val: `${v.toFixed(1)} m/s`, cls: "color-orange" },
        { label: "a (const)", val: `+${p.a} m/s²`, cls: "color-green" },
      ]);
      setCards(els.predGrid, [
        { label: "Final v", val: `${(p.v0 + p.a * p.tMax).toFixed(1)} m/s`, cls: "color-orange" },
        { label: "Total Δx", val: `${dTot.toFixed(1)} m`, cls: "color-blue" },
      ]);
      els.eqBox.innerHTML = `<div>v(t) = ${p.v0} + ${p.a}t</div><div>x(t) = ${p.v0}t + ${(0.5 * p.a).toFixed(2)}t²</div>`;
    } else if (state.code === "1D-02") {
      const x = p.v0 * t - 0.5 * p.aMag * t * t;
      const v = Math.max(0, p.v0 - p.aMag * t);
      const dStop = (p.v0 * p.v0) / (2 * p.aMag);
      setCards(els.telemetry, [
        { label: "x(t)", val: `${x.toFixed(1)} m`, cls: "color-blue" },
        { label: "v(t)", val: `+${v.toFixed(1)} m/s`, cls: "color-orange" },
        { label: "a (brake)", val: `−${p.aMag} m/s²`, cls: "color-green" },
      ]);
      setCards(els.predGrid, [
        { label: "Stop Time", val: `${(p.v0 / p.aMag).toFixed(2)} s` },
        { label: "Stop Dist", val: `${dStop.toFixed(1)} m`, cls: "color-blue" },
      ]);
      els.eqBox.innerHTML = `<div>v(t) = ${p.v0} − ${p.aMag}t</div><div>x(t) = ${p.v0}t − ${(0.5 * p.aMag).toFixed(2)}t²</div>`;
    } else if (state.code === "1D-03") {
      const x1 = p.vSpeeder * t;
      const x2 = 0.5 * p.aPolice * t * t;
      const v2 = p.aPolice * t;
      const tCatch = (2 * p.vSpeeder) / p.aPolice;
      setCards(els.telemetry, [
        { label: "Speeder x₁", val: `${x1.toFixed(0)} m`, cls: "color-orange" },
        { label: "Patrol x₂", val: `${x2.toFixed(0)} m`, cls: "color-blue" },
        { label: "Patrol v₂", val: `${v2.toFixed(1)} m/s`, cls: "color-green" },
      ]);
      setCards(els.predGrid, [
        { label: "Catch Time", val: `${tCatch.toFixed(1)} s` },
        { label: "Catch Speed", val: `${(p.aPolice * tCatch).toFixed(0)} m/s`, cls: "color-blue" },
        { label: "Catch Distance", val: `${(p.vSpeeder * tCatch).toFixed(0)} m`, cls: "color-orange", wide: true },
      ]);
      els.eqBox.innerHTML = `<div>x₁(t) = ${p.vSpeeder}t</div><div>x₂(t) = ${(0.5 * p.aPolice).toFixed(2)}t²</div>`;
    } else if (state.code === "1D-04") {
      const g = 9.8;
      const t2 = Math.max(0, t - p.delay);
      const H = 0.5 * g * state.totalTime * state.totalTime;
      const y1 = Math.max(0, H - 0.5 * g * t * t);
      const y2 = t < p.delay ? H : Math.max(0, H - (p.v2 * t2 + 0.5 * g * t2 * t2));
      setCards(els.telemetry, [
        { label: "Stone 1 y", val: `${y1.toFixed(1)} m`, cls: "color-blue" },
        { label: "Stone 2 y", val: `${y2.toFixed(1)} m`, cls: "color-orange" },
        { label: "Accel", val: "−9.8 m/s²", cls: "color-green" },
      ]);
      setCards(els.predGrid, [
        { label: "Fall Time T", val: `${state.totalTime.toFixed(2)} s` },
        { label: "Roof Height", val: `${H.toFixed(1)} m`, cls: "color-blue" },
      ]);
      els.eqBox.innerHTML = `<div>y₁(t) = H − 4.9t²</div><div>y₂(t) = H − ${p.v2}(t−${p.delay}) − 4.9(t−${p.delay})²</div>`;
    } else {
      const aR = 9.8 * Math.sin((p.angle * Math.PI) / 180);
      const dNow = 0.5 * aR * t * t;
      setCards(els.telemetry, [
        { label: "Distance d", val: `${dNow.toFixed(2)} m`, cls: "color-blue" },
        { label: "t²", val: `${(t * t).toFixed(2)} s²`, cls: "color-orange" },
        { label: "Slope d/t²", val: `${(0.5 * aR).toFixed(2)} m/s²`, cls: "color-green" },
      ]);
      setCards(els.predGrid, [
        { label: "Line Slope m", val: `${(0.5 * aR).toFixed(2)} m/s²`, cls: "color-green" },
        { label: "2m / sinθ", val: "9.80 m/s²", cls: "color-blue" },
      ]);
      els.eqBox.innerHTML = `<div>d = (½ g sin ${p.angle}°) · t²</div><div>g = 2·slope / sin(${p.angle}°)</div>`;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    const p = def.params;
    const t = state.t;

    if (state.code === "1D-05") {
      // Side-by-side: Cart rolling down ramp + Linearized d vs t² plot!
      ctx.fillStyle = "#f8fbff";
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      const aR = 9.8 * Math.sin((p.angle * Math.PI) / 180);
      const frac = Math.min(1, (0.5 * aR * t * t) / Math.max(0.1, p.dMax));

      // Left side: Ramp + rolling cart
      const rad = (p.angle * Math.PI) / 180;
      const rLen = 300;
      const rx0 = 70, ry0 = 290;
      const rTopX = rx0, rTopY = ry0 - rLen * Math.sin(rad);
      const rBotX = rx0 + rLen * Math.cos(rad), rBotY = ry0;
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.moveTo(rTopX, rTopY);
      ctx.lineTo(rBotX, rBotY);
      ctx.lineTo(rx0, ry0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.stroke();

      const cx = rTopX + (rBotX - rTopX) * frac;
      const cy = rTopY + (rBotY - rTopY) * frac;
      ctx.save();
      ctx.translate(cx, cy - 12);
      ctx.rotate(rad);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(-20, -10, 40, 18, 4);
      ctx.fill();
      ctx.restore();
      drawPill(`θ = ${p.angle}° · d = ${(frac * p.dMax).toFixed(2)} m`, 210, 42, "#1d4ed8");

      // Right side: Linearized d vs t² graph
      const gx = 480, gy = 65, gw = 370, gh = 250;
      const t2Max = state.totalTime * state.totalTime;
      const toGX = (t2) => gx + (t2 / Math.max(0.1, t2Max)) * gw;
      const toGY = (d) => gy + gh - (d / Math.max(0.1, p.dMax)) * gh;
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy + gh);
      ctx.lineTo(gx + gw, gy + gh);
      ctx.stroke();

      // Best-fit straight line
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(toGX(0), toGY(0));
      ctx.lineTo(toGX(t2Max), toGY(p.dMax));
      ctx.stroke();

      // Sample lab data points along the line
      for (let i = 1; i <= 5; i++) {
        const ti = (i / 5) * state.totalTime;
        const di = 0.5 * aR * ti * ti;
        ctx.fillStyle = ti <= t + 0.02 ? "#ea580c" : "#cbd5e1";
        ctx.beginPath();
        ctx.arc(toGX(ti * ti), toGY(di), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawPill(`Linearized: d vs t² (slope = ${(0.5 * aR).toFixed(2)})`, gx + gw / 2, 36, "#047857");
      return;
    }

    if (state.code === "1D-04") {
      // Vertical roof / tower free-fall animation
      const sky = ctx.createLinearGradient(0, 0, 0, 326);
      sky.addColorStop(0, "#bae0ff");
      sky.addColorStop(1, "#f1f5f9");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, LOGICAL_W, 326);

      ctx.fillStyle = "#64748b";
      ctx.fillRect(0, 326, LOGICAL_W, 54);
      ctx.fillStyle = "#4eaa55";
      ctx.fillRect(0, 322, LOGICAL_W, 8);

      const g = 9.8;
      const H = 0.5 * g * state.totalTime * state.totalTime;
      const roofY = 58;
      const groundY = 322;
      const toY = (wy) => groundY - (wy / Math.max(5, H)) * (groundY - roofY);

      // Building silhouette
      ctx.fillStyle = "#334155";
      ctx.fillRect(190, roofY, 170, groundY - roofY);
      ctx.fillStyle = "#475569";
      ctx.fillRect(184, roofY - 8, 182, 10);
      // Windows
      ctx.fillStyle = "#fef08a";
      for (let wy = roofY + 24; wy < groundY - 26; wy += 36) {
        for (let wx = 212; wx <= 316; wx += 36) {
          ctx.globalAlpha = 0.45;
          ctx.fillRect(wx, wy, 20, 22);
        }
      }
      ctx.globalAlpha = 1;

      drawPill(`H = ${H.toFixed(1)} m`, 120, (roofY + groundY) / 2, "#0f172a");
      ctx.strokeStyle = "rgba(15,23,42,0.35)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(168, roofY);
      ctx.lineTo(168, groundY);
      ctx.stroke();
      ctx.setLineDash([]);

      const y1 = Math.max(0, H - 0.5 * g * t * t);
      const t2 = Math.max(0, t - p.delay);
      const y2 = t < p.delay ? H : Math.max(0, H - (p.v2 * t2 + 0.5 * g * t2 * t2));

      // Stone 1
      const s1y = toY(y1);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(415, s1y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      drawPill(`Stone 1 (drop): ${(g * t).toFixed(1)} m/s`, 436, s1y, "#1d4ed8", "rgba(255,255,255,0.92)", "left");

      // Stone 2
      const s2y = toY(y2);
      const v2now = t < p.delay ? 0 : p.v2 + g * t2;
      ctx.fillStyle = t < p.delay ? "rgba(234,88,12,0.55)" : "#ea580c";
      ctx.beginPath();
      ctx.arc(620, s2y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();
      const s2Lbl = t < p.delay ? `Stone 2 waits (${(p.delay - t).toFixed(1)}s)` : `Stone 2 (throw): ${v2now.toFixed(1)} m/s`;
      drawPill(s2Lbl, 640, s2y, "#c2410c", "rgba(255,255,255,0.92)", "left");

      drawPill(`t = ${t.toFixed(2)} s  |  g = 9.8 m/s²`, LOGICAL_W - 18, 22, "#0f172a", "rgba(255,255,255,0.92)", "right");
      return;
    }

    // Highway background for 1D-01, 1D-02, 1D-03
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, "#cfe8ff");
    sky.addColorStop(1, "#f8fafc");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, 220);

    // Asphalt road
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 220, LOGICAL_W, 118);
    ctx.fillStyle = "#475569";
    ctx.fillRect(0, 214, LOGICAL_W, 8);
    // Dashed lane line
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    ctx.beginPath();
    ctx.moveTo(0, 279);
    ctx.lineTo(LOGICAL_W, 279);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bottom distance bar
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 338, LOGICAL_W, 42);

    const padL = 115;
    const padR = 145;
    const trackW = LOGICAL_W - padL - padR;

    let maxX = 100;
    if (state.code === "1D-01") maxX = Math.max(10, p.v0 * p.tMax + 0.5 * p.a * p.tMax * p.tMax);
    else if (state.code === "1D-02") maxX = Math.max(10, (p.v0 * p.v0) / (2 * p.aMag));
    else maxX = Math.max(20, p.vSpeeder * ((2 * p.vSpeeder) / p.aPolice));

    const toX = (wx) => padL + (wx / maxX) * trackW;

    // Ruler ticks
    ctx.fillStyle = "#334155";
    ctx.font = "600 11px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    for (let i = 0; i <= 5; i++) {
      const wx = (i / 5) * maxX;
      const cx = toX(wx);
      ctx.fillRect(cx - 0.5, 338, 1, 7);
      ctx.fillText(`${Math.round(wx)} m`, cx, 360);
    }

    if (state.code === "1D-01") {
      const x = p.v0 * t + 0.5 * p.a * t * t;
      const v = p.v0 + p.a * t;
      const dTot = p.v0 * p.tMax + 0.5 * p.a * p.tMax * p.tMax;
      const cx = toX(x);
      // Finish marker inside portal
      ctx.strokeStyle = "#059669";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(toX(dTot), 214);
      ctx.lineTo(toX(dTot), 338);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPill(`End: ${dTot.toFixed(1)} m`, toX(dTot), 198, "#047857");

      drawCar(cx, 270, "#2563eb");
      drawArrow(cx + 28, 252, cx + 28 + Math.min(82, v * 2.0), 252, "#ea580c", `v = ${v.toFixed(1)} m/s`);
      drawArrow(cx + 28, 294, cx + 28 + Math.min(64, p.a * 10), 294, "#059669", `a = +${p.a}`);
    } else if (state.code === "1D-02") {
      const x = p.v0 * t - 0.5 * p.aMag * t * t;
      const v = Math.max(0, p.v0 - p.aMag * t);
      const cx = toX(x);
      const dStop = (p.v0 * p.v0) / (2 * p.aMag);
      // Stop marker line
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(toX(dStop), 220);
      ctx.lineTo(toX(dStop), 338);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPill(`Stop: ${dStop.toFixed(1)} m`, toX(dStop), 200, "#b91c1c");

      drawCar(cx, 270, "#ea580c");
      if (v > 0.2) drawArrow(cx + 28, 252, cx + 28 + Math.min(85, v * 2.2), 252, "#2563eb", `v = +${v.toFixed(1)}`);
      drawArrow(cx - 28, 252, cx - 28 - Math.min(68, p.aMag * 9), 252, "#ef4444", `a = −${p.aMag}`);
    } else {
      const x1 = p.vSpeeder * t;
      const x2 = 0.5 * p.aPolice * t * t;
      const v2 = p.aPolice * t;
      const xCatch = p.vSpeeder * ((2 * p.vSpeeder) / p.aPolice);
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(toX(xCatch), 214);
      ctx.lineTo(toX(xCatch), 338);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPill(`Catch: ${Math.round(xCatch)} m`, toX(xCatch), 198, "#047857");

      drawCar(toX(x1), 256, "#ea580c", `Speeder (${p.vSpeeder} m/s)`);
      drawCar(toX(x2), 316, "#1e40af", `Patrol (${v2.toFixed(0)} m/s)`, true);
    }

    drawPill(`t = ${t.toFixed(2)} s`, LOGICAL_W - 18, 22, "#0f172a", "rgba(255,255,255,0.92)", "right");
  }

  function loadCode(code) {
    state.code = code;
    state.t = 0;
    state.playing = false;
    state.lastTs = null;
    def = buildProblemDefs(code);
    state.params = def.params;
    state.totalTime = def.totalTime;
    els.tabs.forEach((b) => b.classList.toggle("active", b.dataset.k1Problem === code));
    renderControls();
    updateProblemText();
    updateReadouts();
    draw();
  }

  function tick(ts) {
    if (!state.playing) return;
    if (state.lastTs === null) state.lastTs = ts;
    const dtReal = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    // Keep long problems (like a 24 s chase) snappy (~5.5 s watch time) while displaying exact physics time t
    const timeScale = state.totalTime > 8 ? state.totalTime / 5.5 : 1;
    state.t += dtReal * timeScale;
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
    if (state.playing) {
      state.playing = false;
      state.lastTs = null;
      updateReadouts();
      return;
    }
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

  els.scrubber.addEventListener("input", () => {
    state.playing = false;
    state.lastTs = null;
    state.t = Math.min(state.totalTime, Number(els.scrubber.value));
    updateReadouts();
    draw();
  });

  function randomizeForDifficulty() {
    const pickD = (easyArr, medArr, hardArr, avoid) =>
      window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pick(medArr, avoid);
    let custom;
    if (state.code === "1D-01") {
      custom = {
        v0: pickD([0, 5, 10], [4, 8, 10, 12, 15, 20], [7.5, 11.4, 16.8, 22.5, 27.2], def.params.v0),
        a: pickD([2, 4, 5], [1.5, 2, 2.5, 3, 4, 5], [1.7, 2.8, 3.6, 5.4, 6.8], def.params.a),
        tMax: pickD([4, 5, 6], [4, 5, 6, 8, 10], [4.5, 6.5, 7.5, 9.5, 11.5], def.params.tMax),
      };
    } else if (state.code === "1D-02") {
      custom = {
        v0: pickD([10, 20, 30], [15, 20, 24, 25, 30, 35, 40], [18.5, 23.4, 29.6, 36.5, 44.2], def.params.v0),
        aMag: pickD([2, 5, 10], [2, 2.5, 4, 5, 6, 8], [2.4, 3.6, 4.8, 6.5, 8.4], def.params.aMag),
      };
    } else if (state.code === "1D-03") {
      custom = {
        vSpeeder: pickD([10, 20, 30], [20, 24, 25, 30, 32, 36, 40], [22.5, 27.8, 33.4, 38.6, 44.5], def.params.vSpeeder),
        aPolice: pickD([2, 4, 5], [2, 2.5, 3, 4, 5], [1.8, 2.6, 3.4, 4.6, 6.2], def.params.aPolice),
      };
    } else if (state.code === "1D-04") {
      custom = {
        delay: pickD([1.0, 2.0], [1.0, 1.5, 2.0, 2.5], [1.2, 1.8, 2.4, 2.8], def.params.delay),
        v2: pickD([20, 30, 40], [28, 30, 35, 40, 45], [26.5, 33.2, 38.4, 46.8], def.params.v2),
      };
    } else {
      custom = {
        angle: pickD([10, 15, 30], [8, 12, 15, 20, 25, 30], [11.5, 17.4, 23.6, 28.2, 34.5], def.params.angle),
        dMax: pickD([1.0, 2.0, 3.0], [1.5, 2.0, 2.5, 3.0], [1.4, 1.8, 2.4, 2.8], def.params.dMax),
      };
    }

    def = buildProblemDefs(state.code, custom);
    state.params = def.params;
    state.totalTime = def.totalTime;
    state.t = 0;
    state.playing = false;
    renderControls();
    updateProblemText();
    updateReadouts();
    draw();
  }

  els.newBtn.addEventListener("click", randomizeForDifficulty);
  window.addEventListener("stem:difficulty-change", randomizeForDifficulty);

  els.tabs.forEach((b) =>
    b.addEventListener("click", () => {
      loadCode(b.dataset.k1Problem);
      if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
    })
  );

  window.loadKin1dProblem = loadCode;
  window.addEventListener("resize", () => {
    setupDPI();
    draw();
  });

  setupDPI();
  loadCode("1D-01");
})();
