// STEMinAction — AP Calculus AB & BC Interactive Lab Engine (All 10 College Board Units · 100 Problems)
(() => {
  const LOGICAL_W = 900;
  const LOGICAL_H = 400;

  const registry = {
    units: [],
    unitMap: {},
    problemMap: {}, // code -> { unitId, secId, meta, builder, randomizer }
  };

  function pick(arr, avoid) {
    const pool = arr.filter((x) => x !== avoid);
    return (pool.length ? pool : arr)[Math.floor(Math.random() * (pool.length || arr.length))];
  }

  function pickD(easyArr, medArr, hardArr, avoid) {
    return window.stemPick ? window.stemPick(easyArr, medArr, hardArr, avoid) : pick(medArr, avoid);
  }

  function numInt(fn, a, b, steps = 200) {
    if (a === b) return 0;
    const n = steps % 2 === 0 ? steps : steps + 1;
    const h = (b - a) / n;
    let s = fn(a) + fn(b);
    for (let i = 1; i < n; i++) {
      s += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return (s * h) / 3;
  }

  function numDeriv(fn, x, h = 1e-4) {
    return (fn(x + h) - fn(x - h)) / (2 * h);
  }

  // Reusable 2D Cartesian / Polar / Bar plotting toolkit passed to every problem's draw(g, prog, p)
  function createGraphics(ctx) {
    function clear(bg = "#f8fafc") {
      ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    function pill(text, x, y, color = "#0f172a", bg = "rgba(255,255,255,0.94)", align = "center") {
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

    function arrow(x1, y1, x2, y2, color, label = "") {
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (Math.hypot(dx, dy) < 3) return;
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.8;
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
      if (label) pill(label, x2 + 12, y2 - 12, color);
    }

    function makePlane(xMin, xMax, yMin, yMax, box = { x: 70, y: 34, w: 760, h: 325 }) {
      const toX = (x) => box.x + ((x - xMin) / (xMax - xMin)) * box.w;
      const toY = (y) => box.y + box.h - ((y - yMin) / (yMax - yMin)) * box.h;

      // White plot box
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.2;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeRect(box.x, box.y, box.w, box.h);

      // Subtle grid
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = 1;
      const xStep = (xMax - xMin) / 8;
      const yStep = (yMax - yMin) / 6;
      for (let i = 1; i < 8; i++) {
        const gx = toX(xMin + i * xStep);
        ctx.beginPath(); ctx.moveTo(gx, box.y); ctx.lineTo(gx, box.y + box.h); ctx.stroke();
      }
      for (let j = 1; j < 6; j++) {
        const gy = toY(yMin + j * yStep);
        ctx.beginPath(); ctx.moveTo(box.x, gy); ctx.lineTo(box.x + box.w, gy); ctx.stroke();
      }

      // Axes
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.8;
      if (yMin <= 0 && yMax >= 0) {
        const y0 = toY(0);
        ctx.beginPath(); ctx.moveTo(box.x, y0); ctx.lineTo(box.x + box.w, y0); ctx.stroke();
      }
      if (xMin <= 0 && xMax >= 0) {
        const x0 = toX(0);
        ctx.beginPath(); ctx.moveTo(x0, box.y); ctx.lineTo(x0, box.y + box.h); ctx.stroke();
      }

      // Axis ticks
      ctx.fillStyle = "#64748b";
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      for (let i = 0; i <= 8; i += 2) {
        const xv = xMin + i * xStep;
        ctx.fillText(Number(xv.toFixed(1)).toString(), toX(xv), box.y + box.h + 15);
      }
      ctx.textAlign = "right";
      for (let j = 0; j <= 6; j += 2) {
        const yv = yMin + j * yStep;
        ctx.fillText(Number(yv.toFixed(1)).toString(), box.x - 8, toY(yv) + 3);
      }
      ctx.restore();

      function plot(fn, color = "#2563eb", lw = 3, dash = [], fromX = xMin, toXVal = xMax) {
        ctx.save();
        ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.setLineDash(dash);
        let pen = false;
        const steps = 220;
        for (let i = 0; i <= steps; i++) {
          const x = fromX + (i / steps) * (toXVal - fromX);
          const y = fn(x);
          if (!Number.isFinite(y) || Math.abs(y) > (yMax - yMin) * 6) {
            if (pen) { ctx.stroke(); pen = false; }
            continue;
          }
          const px = toX(x);
          const py = toY(y);
          if (!pen) { ctx.beginPath(); ctx.moveTo(px, py); pen = true; }
          else ctx.lineTo(px, py);
        }
        if (pen) ctx.stroke();
        ctx.restore();
      }

      function shade(fnTop, a, b, fill = "rgba(37,99,235,0.22)", fnBot = () => 0) {
        if (b <= a) return;
        ctx.save();
        ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
        ctx.fillStyle = fill;
        ctx.beginPath();
        const steps = 120;
        for (let i = 0; i <= steps; i++) {
          const x = a + (i / steps) * (b - a);
          const y = fnTop(x);
          if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
        }
        for (let i = steps; i >= 0; i--) {
          const x = a + (i / steps) * (b - a);
          ctx.lineTo(toX(x), toY(fnBot(x)));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      function dot(x, y, color = "#ea580c", r = 6, hollow = false) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        const px = toX(x), py = toY(y);
        if (px < box.x - 10 || px > box.x + box.w + 10 || py < box.y - 10 || py > box.y + box.h + 10) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = hollow ? "#ffffff" : color;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = hollow ? 2.8 : 1.8;
        ctx.stroke();
        ctx.restore();
      }

      function vline(x, color = "#dc2626", dash = [6, 5]) {
        const px = toX(x);
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash(dash);
        ctx.beginPath(); ctx.moveTo(px, box.y); ctx.lineTo(px, box.y + box.h); ctx.stroke();
        ctx.restore();
      }

      function hline(y, color = "#059669", dash = [6, 5]) {
        const py = toY(y);
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.setLineDash(dash);
        ctx.beginPath(); ctx.moveTo(box.x, py); ctx.lineTo(box.x + box.w, py); ctx.stroke();
        ctx.restore();
      }

      function lineThrough(x0, y0, slope, color = "#ea580c", lw = 2.4, dash = []) {
        plot((x) => y0 + slope * (x - x0), color, lw, dash);
      }

      function slopeField(dydx, nx = 16, ny = 10, color = "#94a3b8") {
        ctx.save();
        ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        for (let i = 0; i <= nx; i++) {
          const x = xMin + (i / nx) * (xMax - xMin);
          for (let j = 0; j <= ny; j++) {
            const y = yMin + (j / ny) * (yMax - yMin);
            const m = dydx(x, y);
            if (!Number.isFinite(m)) continue;
            const px = toX(x), py = toY(y);
            const sx = (box.w / (xMax - xMin));
            const sy = (box.h / (yMax - yMin));
            const ang = Math.atan2(-m * sy, sx);
            const len = 10;
            ctx.beginPath();
            ctx.moveTo(px - len * Math.cos(ang), py - len * Math.sin(ang));
            ctx.lineTo(px + len * Math.cos(ang), py + len * Math.sin(ang));
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      function rect(x1, y1, x2, y2, fill, stroke) {
        ctx.save();
        ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
        const px1 = toX(x1), px2 = toX(x2), py1 = toY(y1), py2 = toY(y2);
        const rx = Math.min(px1, px2), ry = Math.min(py1, py2);
        const rw = Math.abs(px2 - px1), rh = Math.abs(py2 - py1);
        if (fill) { ctx.fillStyle = fill; ctx.fillRect(rx, ry, rw, rh); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.strokeRect(rx, ry, rw, rh); }
        ctx.restore();
      }

      function poly(pts, fill, stroke, lw = 2) {
        if (!pts.length) return;
        ctx.save();
        ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
        ctx.beginPath();
        pts.forEach(([x, y], i) => {
          if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
        });
        if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
        ctx.restore();
      }

      return { toX, toY, box, plot, shade, dot, vline, hline, lineThrough, slopeField, rect, poly };
    }

    return { ctx, W: LOGICAL_W, H: LOGICAL_H, clear, pill, arrow, makePlane };
  }

  window.CALC_LAB = {
    pick,
    pickD,
    numInt,
    numDeriv,
    registerUnit(unitDef) {
      registry.units.push(unitDef);
      registry.unitMap[unitDef.id] = unitDef;
      unitDef.sections.forEach((sec) => {
        sec.problems.forEach((prob) => {
          registry.problemMap[prob.code] = {
            unitId: unitDef.id,
            unitNum: unitDef.num,
            unitTitle: unitDef.title,
            unitTag: unitDef.tag,
            secId: sec.id,
            secLabel: sec.label,
            meta: prob,
          };
        });
      });
    },
    getAllCodes() {
      return Object.keys(registry.problemMap);
    },
    init() {
      const root = document.getElementById("view-calculus");
      if (!root) return;
      const canvas = document.getElementById("calcCanvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const g = createGraphics(ctx);

      const els = {
        unitBar: document.getElementById("caUnitBar"),
        secBar: document.getElementById("caSecBar"),
        secHubLabel: document.getElementById("caSecHubLabel"),
        subBar: document.getElementById("caSubBar"),
        courseBadge: document.getElementById("caCourseBadge"),
        secBadge: document.getElementById("caSecBadge"),
        codeBadge: document.getElementById("caCodeBadge"),
        title: document.getElementById("caTitle"),
        prompt: document.getElementById("caPrompt"),
        playBtn: document.getElementById("caPlayBtn"),
        resetBtn: document.getElementById("caResetBtn"),
        newBtn: document.getElementById("caNewBtn"),
        controls: document.getElementById("caControls"),
        telemetry: document.getElementById("caTelemetry"),
        predGrid: document.getElementById("caPredGrid"),
        eqBox: document.getElementById("caEqBox"),
        quizPrompt: document.getElementById("caQuizPrompt"),
        quizOpts: document.getElementById("caQuizOpts"),
        quizFb: document.getElementById("caQuizFb"),
        solDetails: document.getElementById("caSolDetails"),
        solSummary: document.getElementById("caSolSummary"),
        solBody: document.getElementById("caSolBody"),
      };

      const state = { unitId: null, secId: null, code: null, t: 0, totalTime: 3.0, playing: false, lastTs: null };
      let currentEntry = null;
      let def = null;

      function setupDPI() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = LOGICAL_W * dpr;
        canvas.height = LOGICAL_H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function renderUnitBar() {
        els.unitBar.innerHTML = "";
        registry.units.forEach((u) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `unit-tab${u.id === state.unitId ? " active" : ""}`;
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", String(u.id === state.unitId));
          const bcChip = u.bcOnly ? ` <span class="bc-pill">BC</span>` : "";
          btn.innerHTML = `<span class="unit-num">Unit ${u.num}</span> ${u.shortTitle}${bcChip}`;
          btn.addEventListener("click", () => loadUnit(u.id));
          els.unitBar.appendChild(btn);
        });
      }

      function renderSectionBar() {
        const unit = registry.unitMap[state.unitId];
        if (!unit) return;
        els.secHubLabel.textContent = `Unit ${unit.num} · ${unit.title} Sections (${unit.bcOnly ? "AP Calculus BC" : "AP Calculus AB & BC"})`;
        els.secBar.innerHTML = "";
        unit.sections.forEach((s) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `topic-tab${s.id === state.secId ? " active" : ""}`;
          btn.setAttribute("role", "tab");
          btn.setAttribute("aria-selected", String(s.id === state.secId));
          btn.textContent = s.tabLabel;
          btn.addEventListener("click", () => loadSection(unit.id, s.id));
          els.secBar.appendChild(btn);
        });
      }

      function renderSubBar() {
        const unit = registry.unitMap[state.unitId];
        const sec = unit && unit.sections.find((s) => s.id === state.secId);
        if (!sec) return;
        els.subBar.innerHTML = "";
        sec.problems.forEach((p) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `prob-tab${p.code === state.code ? " active" : ""}`;
          const bcTag = p.bcOnly ? " [BC]" : "";
          btn.innerHTML = `<span class="tab-code">${p.code}${bcTag}</span><span class="tab-name">${p.name}</span>`;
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
          unit.textContent = s.unit || "";
          pill.append(num, unit);
          row.append(lbl, pill);

          const range = document.createElement("input");
          range.type = "range";
          range.min = s.min;
          range.max = s.max;
          range.step = s.step;
          range.value = Math.max(s.min, Math.min(s.max, def.params[s.key]));

          const apply = (val) => {
            def = currentEntry.meta.build({ ...def.params, [s.key]: val });
            state.totalTime = def.totalTime || 3.0;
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
        const isBC = Boolean(currentEntry.meta.bcOnly || registry.unitMap[state.unitId].bcOnly);
        els.courseBadge.textContent = isBC ? "AP Calculus BC" : "AP Calculus AB / BC";
        els.courseBadge.className = `badge ${isBC ? "badge-purple" : "badge-orange"}`;
        els.secBadge.textContent = currentEntry.secLabel;
        els.codeBadge.textContent = def.code || state.code;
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
        const clean = window.stemCleanMathHTML || ((x) => x);
        const prog = state.totalTime > 0 ? Math.min(1, state.t / state.totalTime) : 0;
        const items = def.telemetry(prog);
        els.telemetry.innerHTML = items.map((it) => `<div class="tele-item"><span class="tele-label">${clean(it.label)}</span><span class="tele-val">${clean(it.val)}</span></div>`).join("");
        els.playBtn.textContent = state.playing ? "❚❚ Pause" : state.t >= state.totalTime ? "↻ Replay" : "▶ Animate";
      }

      function draw() {
        const prog = state.totalTime > 0 ? Math.min(1, state.t / state.totalTime) : 0;
        def.draw(g, prog, def.params);
      }

      function loadUnit(unitId) {
        const unit = registry.unitMap[unitId];
        if (!unit) return;
        loadProblem(unit.sections[0].problems[0].code);
        if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
      }

      function loadSection(unitId, secId) {
        const unit = registry.unitMap[unitId];
        const sec = unit && unit.sections.find((s) => s.id === secId);
        if (!sec) return;
        loadProblem(sec.problems[0].code);
        if (window.STEM_DIFFICULTY && window.STEM_DIFFICULTY !== "medium") randomizeForDifficulty();
      }

      function loadProblem(code) {
        // Legacy aliases for shared TikTok links
        if (code === "CA-DER-01") code = "C2-D-01";
        if (code === "CA-INT-01") code = "C6-R-01";
        const entry = registry.problemMap[code];
        if (!entry) return;
        currentEntry = entry;
        const prevUnit = state.unitId;
        state.unitId = entry.unitId;
        state.secId = entry.secId;
        state.code = code;
        if (prevUnit !== state.unitId) {
          window.dispatchEvent(new CustomEvent("stem:calc-unit-change", { detail: { unitId: state.unitId } }));
        }
        state.t = 0;
        state.playing = false;
        state.lastTs = null;
        def = entry.meta.build(null);
        state.totalTime = def.totalTime || 3.0;
        renderUnitBar();
        renderSectionBar();
        renderSubBar();
        renderControls();
        updateTextAndQuiz();
        updateReadouts();
        draw();
      }

      function randomizeForDifficulty() {
        if (!currentEntry || !currentEntry.meta.randomize) return;
        const nextParams = currentEntry.meta.randomize(def.params);
        def = currentEntry.meta.build(nextParams);
        state.totalTime = def.totalTime || 3.0;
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
        state.playing = true;
        state.lastTs = null;
        updateReadouts();
        requestAnimationFrame(tick);
      });
      els.resetBtn.addEventListener("click", () => { state.playing = false; state.t = 0; state.lastTs = null; updateReadouts(); draw(); });
      els.newBtn.addEventListener("click", randomizeForDifficulty);
      window.addEventListener("stem:difficulty-change", randomizeForDifficulty);

      window.loadCalculusProblem = loadProblem;
      window.loadCalculusUnit = loadUnit;
      window.addEventListener("resize", () => { setupDPI(); if (def) draw(); });

      setupDPI();
      if (registry.units.length) loadProblem(registry.units[0].sections[0].problems[0].code);
    },
  };
})();
