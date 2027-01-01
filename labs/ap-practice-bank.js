// STEMinAction — AP Exam Practice Bank Engine (100 Varied College Board–Aligned Problems per Unit)
// Supports all 8 AP Physics 1 units (800 problems) + all 10 AP Calculus AB/BC units (1,000 problems)
(() => {
  const banks = {}; // unitKey -> { unitKey, title, course, problems: [100 items] }

  function saveProgress(unitKey, solvedMap) {
    try {
      localStorage.setItem(`stem_pb_${unitKey}`, JSON.stringify(solvedMap));
    } catch {}
  }

  function loadProgress(unitKey) {
    try {
      const raw = localStorage.getItem(`stem_pb_${unitKey}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  // Build 4 unique clean options (1 correct + 3 distinct distractors — realistic numeric/symbolic fallback if any collide!)
  function makeOptions(correctLabel, distractors) {
    const clean = window.stemCleanMathHTML || ((x) => x);
    const seen = new Set();
    const out = [];
    const cStr = clean(String(correctLabel)).trim();
    seen.add(cStr);
    out.push({ label: cStr, correct: true });
    for (const d of distractors) {
      const dStr = clean(String(d)).trim();
      if (!dStr || seen.has(dStr)) continue;
      seen.add(dStr);
      out.push({ label: dStr, correct: false });
      if (out.length === 4) break;
    }
    // Realistic fallback distractor generator if a parameter combo caused a distractor collision (e.g., 2^2 === 2*2)
    const numMatch = cStr.match(/^([^0-9−\-]*?)([−\-]?\d+(?:\.\d+)?)(.*)$/);
    if (out.length < 4 && numMatch) {
      const pre = numMatch[1];
      const rawNum = numMatch[2].replace("−", "-");
      const suf = numMatch[3];
      const val = parseFloat(rawNum);
      const dec = rawNum.includes(".") ? rawNum.split(".")[1].length : 0;
      const fmt = (n) => {
        const s = dec > 0 ? n.toFixed(dec) : String(Math.round(n));
        return clean(`${pre}${s}${suf}`).trim();
      };
      const mults = val === 0 ? [1, 2, -2, 4, 3] : [val * 1.5, val * 0.5, val + (dec > 0 ? 1 : 2), val * 2.5, val - (dec > 0 ? 1 : 2), val * 3, val + 5];
      for (const m of mults) {
        if (out.length === 4) break;
        const cand = fmt(m);
        if (cand && !seen.has(cand)) {
          seen.add(cand);
          out.push({ label: cand, correct: false });
        }
      }
    }
    const genericFallbacks = ["Cannot be determined from the given data", "0", "1", "Does not exist"];
    for (const g of genericFallbacks) {
      if (out.length === 4) break;
      if (!seen.has(g)) {
        seen.add(g);
        out.push({ label: g, correct: false });
      }
    }
    return out;
  }

  // Expand a unit's curated seed questions + parameterized generators into an exact 100-problem unique bank
  function buildUnitDeck(unitKey, meta, staticList, generators) {
    const deck = [];
    const seenPrompts = new Set();
    const clean = window.stemCleanMathHTML || ((x) => x);

    function pushItem(raw) {
      if (!raw || deck.length >= 100) return false;
      const prompt = clean(raw.prompt || "").trim();
      if (!prompt || seenPrompts.has(prompt)) return false;
      seenPrompts.add(prompt);
      const opts = raw.options
        ? raw.options.map((o) => ({ label: clean(o.label), correct: Boolean(o.correct) }))
        : makeOptions(raw.ans, raw.wrong || []);
      // Ensure 4 unique choices and 1 correct
      const uniq = [];
      const seenO = new Set();
      for (const o of opts) {
        if (!seenO.has(o.label)) {
          seenO.add(o.label);
          uniq.push(o);
        }
      }
      if (uniq.length < 4 || uniq.filter((o) => o.correct).length !== 1) return false;
      deck.push({
        num: deck.length + 1,
        code: `${meta.prefix}-${String(deck.length + 1).padStart(3, "0")}`,
        type: raw.type || "Numerical",
        topic: raw.topic || meta.title,
        diff: raw.diff || "medium",
        prompt,
        options: uniq,
        explanation: clean(raw.explanation || ""),
      });
      return true;
    }

    // 1. Add all hand-crafted conceptual / AP-style / experimental design / table / graph problems first
    (staticList || []).forEach((q) => pushItem(q));

    // 2. Round-robin parameterized generators to fill up to exactly 100 distinct, varied problems
    let round = 0;
    let guard = 0;
    while (deck.length < 100 && generators && generators.length && guard < 1500) {
      for (let gIdx = 0; gIdx < generators.length && deck.length < 100; gIdx++) {
        guard++;
        try {
          const item = generators[gIdx](round);
          pushItem(item);
        } catch {}
      }
      round++;
    }

    // Interleave slightly by type/difficulty order while preserving deterministic numbering #1..#100
    banks[unitKey] = {
      unitKey,
      title: meta.title,
      course: meta.course,
      prefix: meta.prefix,
      problems: deck,
    };
    return banks[unitKey];
  }

  function renderBankWidget(container, unitKey) {
    const bank = banks[unitKey];
    if (!container || !bank) return;

    const TYPES = ["All", "Conceptual", "Numerical", "Scaling", "Graph/Table", "AP Style/Lab"];
    const st = {
      unitKey,
      typeFilter: "All",
      diffFilter: "all",
      idx: 0,
      solved: loadProgress(unitKey),
      answeredCurrent: false,
    };

    container.innerHTML = `
      <div class="pb-card">
        <div class="pb-head">
          <div>
            <div class="pb-badge-row">
              <span class="badge ${bank.course.includes("Calc") ? "badge-orange" : "badge-blue"}">${bank.course}</span>
              <span class="badge badge-mono">${bank.problems.length} AP Problems</span>
              <span class="badge pb-score-badge" data-pb-score>Solved 0 / ${bank.problems.length}</span>
            </div>
            <h3 class="pb-title">AP Practice Problem Bank — ${bank.title}</h3>
            <p class="pb-sub">College Board–aligned conceptual, symbolic scaling, graph/table analysis, experimental design, and AP-style drills with shuffled answers and AP rubric explanations.</p>
          </div>
          <div class="pb-head-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-pb-random>🎲 Random Unsolved</button>
            <button type="button" class="btn btn-ghost btn-sm" data-pb-reset>Reset Score</button>
          </div>
        </div>

        <div class="pb-filters">
          <div class="pb-filter-group" data-pb-types role="tablist" aria-label="Question type filter">
            ${TYPES.map((t) => `<button type="button" class="pb-pill${t === "All" ? " active" : ""}" data-pb-type="${t}">${t}</button>`).join("")}
          </div>
          <div class="pb-filter-group" data-pb-diffs role="group" aria-label="Difficulty filter">
            <button type="button" class="pb-pill active" data-pb-diff="all">All Levels</button>
            <button type="button" class="pb-pill" data-pb-diff="easy">Easy</button>
            <button type="button" class="pb-pill" data-pb-diff="medium">Medium</button>
            <button type="button" class="pb-pill" data-pb-diff="hard">Hard</button>
          </div>
        </div>

        <div class="pb-stage">
          <div class="pb-q-meta">
            <div class="pb-q-tags">
              <span class="badge badge-mono" data-pb-code></span>
              <span class="badge" data-pb-qtype></span>
              <span class="badge" data-pb-qdiff></span>
              <span class="pb-q-topic" data-pb-topic></span>
            </div>
            <div class="pb-q-nav">
              <button type="button" class="btn btn-ghost btn-sm" data-pb-prev>← Prev</button>
              <label class="pb-jump-wrap">
                <span>#</span>
                <input type="number" class="pb-jump-input" min="1" max="${bank.problems.length}" value="1" data-pb-jump aria-label="Jump to problem number" />
                <span data-pb-count>/ ${bank.problems.length}</span>
              </label>
              <button type="button" class="btn btn-secondary btn-sm" data-pb-next>Next →</button>
            </div>
          </div>

          <div class="pb-prompt" data-pb-prompt></div>
          <div class="pb-options" data-pb-options></div>
          <div class="pb-feedback" data-pb-feedback aria-live="polite" hidden></div>
        </div>
      </div>
    `;

    const q = (sel) => container.querySelector(sel);
    const els = {
      score: q("[data-pb-score]"),
      code: q("[data-pb-code]"),
      qtype: q("[data-pb-qtype]"),
      qdiff: q("[data-pb-qdiff]"),
      topic: q("[data-pb-topic]"),
      prompt: q("[data-pb-prompt]"),
      options: q("[data-pb-options]"),
      feedback: q("[data-pb-feedback]"),
      jump: q("[data-pb-jump]"),
      count: q("[data-pb-count]"),
      prev: q("[data-pb-prev]"),
      next: q("[data-pb-next]"),
      random: q("[data-pb-random]"),
      reset: q("[data-pb-reset]"),
    };

    function filteredList() {
      return bank.problems.filter((pr) => {
        if (st.typeFilter !== "All" && pr.type !== st.typeFilter) return false;
        if (st.diffFilter !== "all" && pr.diff !== st.diffFilter) return false;
        return true;
      });
    }

    function updateScore() {
      const vals = Object.values(st.solved);
      const totalTried = vals.length;
      const right = vals.filter(Boolean).length;
      const pct = totalTried ? Math.round((right / totalTried) * 100) : 0;
      els.score.textContent = totalTried
        ? `Solved ${right} / ${bank.problems.length} (${pct}% acc)`
        : `Solved 0 / ${bank.problems.length}`;
    }

    function renderCurrent() {
      const list = filteredList();
      if (!list.length) {
        els.code.textContent = "—";
        els.qtype.textContent = st.typeFilter;
        els.qdiff.textContent = st.diffFilter;
        els.topic.textContent = "";
        els.prompt.innerHTML = `<p>No problems match both <strong>${st.typeFilter}</strong> and <strong>${st.diffFilter}</strong>. Click <strong>All</strong> to view all 100 problems.</p>`;
        els.options.innerHTML = "";
        els.feedback.hidden = true;
        els.count.textContent = "/ 0";
        return;
      }
      if (st.idx < 0) st.idx = list.length - 1;
      if (st.idx >= list.length) st.idx = 0;

      const prob = list[st.idx];
      st.answeredCurrent = false;
      els.code.textContent = prob.code;
      els.qtype.textContent = prob.type;
      els.qdiff.textContent = prob.diff[0].toUpperCase() + prob.diff.slice(1);
      els.qdiff.className = `badge diff-${prob.diff}`;
      els.topic.textContent = prob.topic;
      els.jump.max = list.length;
      els.jump.value = st.idx + 1;
      els.count.textContent = `/ ${list.length}`;
      els.prompt.innerHTML = `<p>${prob.prompt}</p>`;
      els.feedback.hidden = true;
      els.feedback.className = "pb-feedback";
      els.feedback.innerHTML = "";

      const shuffled = window.stemShuffle ? window.stemShuffle(prob.options) : prob.options;
      els.options.innerHTML = "";
      const letters = ["A", "B", "C", "D"];
      shuffled.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pb-opt-btn";
        btn.innerHTML = `<span class="pb-opt-letter">${letters[i]}</span><span class="pb-opt-text">${opt.label}</span>`;
        if (opt.correct) btn.dataset.isCorrect = "true";
        btn.addEventListener("click", () => {
          if (st.answeredCurrent) return;
          st.answeredCurrent = true;
          els.options.querySelectorAll(".pb-opt-btn").forEach((b) => {
            b.disabled = true;
            if (b.dataset.isCorrect === "true") b.classList.add("correct");
          });
          if (!opt.correct) btn.classList.add("wrong");
          st.solved[prob.code] = Boolean(opt.correct);
          saveProgress(unitKey, st.solved);
          updateScore();
          try {
            window.dispatchEvent(new CustomEvent("stem:practice-answer", {
              detail: {
                unitKey,
                course: bank.course,
                unitTitle: bank.title,
                code: prob.code,
                topic: prob.topic,
                prompt: prob.prompt,
                options: prob.options,
                explanation: prob.explanation,
                correct: Boolean(opt.correct),
              },
            }));
          } catch {}
          els.feedback.hidden = false;
          els.feedback.className = `pb-feedback ${opt.correct ? "ok" : "err"}`;
          els.feedback.innerHTML = `<strong>${opt.correct ? "✓ Correct!" : "✗ Not quite — review the AP rubric:"}</strong> ${prob.explanation}`;
        });
        els.options.appendChild(btn);
      });
      updateScore();
    }

    container.querySelectorAll("[data-pb-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.typeFilter = btn.dataset.pbType;
        st.idx = 0;
        container.querySelectorAll("[data-pb-type]").forEach((b) => b.classList.toggle("active", b === btn));
        renderCurrent();
      });
    });

    container.querySelectorAll("[data-pb-diff]").forEach((btn) => {
      btn.addEventListener("click", () => {
        st.diffFilter = btn.dataset.pbDiff;
        st.idx = 0;
        container.querySelectorAll("[data-pb-diff]").forEach((b) => b.classList.toggle("active", b === btn));
        renderCurrent();
      });
    });

    els.prev.addEventListener("click", () => { st.idx -= 1; renderCurrent(); });
    els.next.addEventListener("click", () => { st.idx += 1; renderCurrent(); });
    els.jump.addEventListener("change", () => {
      const n = parseInt(els.jump.value, 10);
      if (Number.isFinite(n) && n >= 1) { st.idx = n - 1; renderCurrent(); }
    });
    els.random.addEventListener("click", () => {
      const list = filteredList();
      if (!list.length) return;
      const unsolved = list.map((p, i) => ({ p, i })).filter(({ p }) => !st.solved[p.code]);
      const pool = unsolved.length ? unsolved : list.map((p, i) => ({ p, i }));
      const pick = pool[Math.floor(Math.random() * pool.length)];
      st.idx = pick.i;
      renderCurrent();
    });
    els.reset.addEventListener("click", () => {
      st.solved = {};
      saveProgress(unitKey, st.solved);
      renderCurrent();
    });

    renderCurrent();
  }

  function mountAll() {
    // 1. Mount inside all 8 AP Physics 1 unit panels
    const physicsMounts = [
      "unit-1-kinematics",
      "unit-2-dynamics",
      "unit-3-energy",
      "unit-4-momentum",
      "unit-5-torque",
      "unit-6-rotenergy",
      "unit-7-oscillations",
      "unit-8-fluids",
    ];
    physicsMounts.forEach((uid) => {
      const panel = document.getElementById(uid);
      if (!panel || !banks[uid]) return;
      let host = panel.querySelector(".ap-practice-host");
      if (!host) {
        host = document.createElement("section");
        host.className = "ap-practice-host";
        host.innerHTML = `<div class="container"></div>`;
        panel.appendChild(host);
      }
      renderBankWidget(host.querySelector(".container"), uid);
    });

    // 2. Mount dynamic Calculus Practice Bank inside #view-calculus (switches automatically with active unit!)
    const calcView = document.getElementById("view-calculus");
    if (calcView) {
      let host = calcView.querySelector(".ap-practice-host");
      if (!host) {
        host = document.createElement("section");
        host.className = "ap-practice-host";
        host.innerHTML = `<div class="container"></div>`;
        calcView.appendChild(host);
      }
      const mountCalcUnit = (unitId) => {
        if (banks[unitId]) renderBankWidget(host.querySelector(".container"), unitId);
      };
      mountCalcUnit("calc-u1");
      window.addEventListener("stem:calc-unit-change", (e) => {
        if (e && e.detail && e.detail.unitId) mountCalcUnit(e.detail.unitId);
      });
    }
  }

  window.STEM_PRACTICE_BANK = {
    banks,
    buildUnitDeck,
    makeOptions,
    mountAll,
    renderBankWidget,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAll);
  } else {
    // Allow data scripts loaded right after this engine to register first, then mount via explicit init or load
    window.addEventListener("load", mountAll);
  }
})();
