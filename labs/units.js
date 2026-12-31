// STEMinAction — Units, Dimensional Analysis & Scientific Notation Lab (Ch 1)
// Covers: SI Prefixes, Unit Cancellation Bars, Scientific Notation & Sig Figs
(() => {
  const root = document.getElementById("lab-units");
  if (!root) return;

  const els = {
    codeBadge: document.getElementById("unitCodeBadge"),
    title: document.getElementById("unitTitle"),
    prompt: document.getElementById("unitPrompt"),
    visual: document.getElementById("unitVisual"),
    newBtn: document.getElementById("unitNewBtn"),
    quizPrompt: document.getElementById("unitQuizPrompt"),
    quizOpts: document.getElementById("unitQuizOpts"),
    quizFb: document.getElementById("unitQuizFb"),
    solDetails: document.getElementById("unitSolDetails"),
    solSummary: document.getElementById("unitSolSummary"),
    solBody: document.getElementById("unitSolBody"),
    tabs: root.querySelectorAll("[data-unit-problem]"),
  };

  let code = "UNIT-01";
  let lastIdx = -1;

  const PREFIXES = [
    { name: "pico", sym: "p", exp: -12, perBase: "10¹²" },
    { name: "nano", sym: "n", exp: -9, perBase: "10⁹" },
    { name: "micro", sym: "μ", exp: -6, perBase: "10⁶" },
    { name: "milli", sym: "m", exp: -3, perBase: "10³" },
    { name: "centi", sym: "c", exp: -2, perBase: "10²" },
    { name: "deci", sym: "d", exp: -1, perBase: "10¹" },
    { name: "kilo", sym: "k", exp: 3, perBase: "10⁻³" },
    { name: "mega", sym: "M", exp: 6, perBase: "10⁻⁶" },
    { name: "giga", sym: "G", exp: 9, perBase: "10⁻⁹" },
  ];

  const DIM_PROBLEMS = [
    {
      q: "Convert <strong>90 km/h</strong> to MKS units (<strong>m/s</strong>).",
      bars: [
        { num: "90 km", den: "1 h" },
        { num: "1000 m", den: "1 km", cancelDen: true },
        { num: "1 h", den: "3600 s", cancelNum: true },
      ],
      ans: "25.0 m/s",
      distractors: ["324 m/s", "2.50 m/s", "90.0 m/s"],
      sol: "(90 × 1000) / 3600 = <strong>25.0 m/s</strong> (shortcut: divide km/h by 3.6!).",
    },
    {
      q: "Convert <strong>54 km/h</strong> to MKS units (<strong>m/s</strong>).",
      bars: [
        { num: "54 km", den: "1 h" },
        { num: "1000 m", den: "1 km", cancelDen: true },
        { num: "1 h", den: "3600 s", cancelNum: true },
      ],
      ans: "15.0 m/s",
      distractors: ["194 m/s", "1.50 m/s", "18.0 m/s"],
      sol: "(54 × 1000) / 3600 = <strong>15.0 m/s</strong>.",
    },
    {
      q: "How many <strong>seconds</strong> are in <strong>1.00 year</strong>?",
      bars: [
        { num: "1.00 yr", den: "1" },
        { num: "365 d", den: "1 yr", cancelDen: true },
        { num: "24 h", den: "1 d", cancelDen: true },
        { num: "3600 s", den: "1 h", cancelDen: true },
      ],
      ans: "3.15 × 10⁷ s",
      distractors: ["3.15 × 10⁴ s", "8.64 × 10⁴ s", "3.15 × 10⁹ s"],
      sol: "365 × 24 × 3600 = 31,536,000 s ≈ <strong>3.15 × 10⁷ s</strong>.",
    },
    {
      q: "Convert <strong>60 mi/h</strong> to <strong>m/s</strong> (1 mi = 1609 m).",
      bars: [
        { num: "60 mi", den: "1 h" },
        { num: "1609 m", den: "1 mi", cancelDen: true },
        { num: "1 h", den: "3600 s", cancelNum: true },
      ],
      ans: "26.8 m/s",
      distractors: ["134 m/s", "16.7 m/s", "60.0 m/s"],
      sol: "(60 × 1609) / 3600 ≈ <strong>26.8 m/s</strong>.",
    },
  ];

  const SCI_PROBLEMS = [
    { raw: "1,156,000 m", sci: "1.156 × 10⁶ m", sf: 4, opts: ["1.156 × 10⁵ m", "1.156 × 10⁶ m", "11.56 × 10⁵ m", "1.156 × 10⁷ m"] },
    { raw: "0.0068 m", sci: "6.8 × 10⁻³ m", sf: 2, opts: ["6.8 × 10³ m", "6.8 × 10⁻³ m", "68 × 10⁻⁴ m", "6.8 × 10⁻² m"] },
    { raw: "0.210 m", sci: "2.10 × 10⁻¹ m", sf: 3, opts: ["2.1 × 10⁻¹ m", "2.10 × 10⁻¹ m", "2.10 × 10¹ m", "21.0 × 10⁻² m"] },
    { raw: "27,635 m", sci: "2.7635 × 10⁴ m", sf: 5, opts: ["2.7635 × 10³ m", "2.7635 × 10⁴ m", "2.76 × 10⁴ m", "27.635 × 10³ m"] },
  ];

  function pickIdx(len) {
    let i = Math.floor(Math.random() * len);
    if (len > 1 && i === lastIdx) i = (i + 1) % len;
    lastIdx = i;
    return i;
  }

  function renderQuiz(promptHTML, options, correctMsg, wrongMsg, solTitle, solHTML) {
    els.quizPrompt.innerHTML = promptHTML;
    els.quizFb.textContent = "";
    els.quizOpts.innerHTML = "";
    const shuf = window.stemShuffle ? window.stemShuffle(options) : options;
    shuf.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        els.quizOpts.querySelectorAll(".quiz-btn").forEach((b) => b.classList.remove("correct", "wrong"));
        btn.classList.add(opt.correct ? "correct" : "wrong");
        els.quizFb.textContent = opt.correct ? correctMsg : wrongMsg;
      });
      els.quizOpts.appendChild(btn);
    });
    els.solDetails.open = false;
    els.solSummary.textContent = solTitle;
    els.solBody.innerHTML = solHTML;
  }

  function loadCode(nextCode) {
    code = nextCode;
    els.tabs.forEach((b) => b.classList.toggle("active", b.dataset.unitProblem === code));
    els.codeBadge.textContent = code;

    if (code === "UNIT-01") {
      const target = PREFIXES[pickIdx(PREFIXES.length)];
      els.title.textContent = "SI Prefixes & Powers of 10";
      els.prompt.innerHTML = `<p>Every AP Physics unit scales by a power of 10. Highlighted below is the prefix <strong>${target.sym}</strong> (${target.name}).</p>
        <p class="prompt-question"><strong>Practice:</strong> Fill in the missing exponent: <strong>1 base unit = 10<sup>?</sup> ${target.sym}-units</strong></p>`;
      els.visual.innerHTML = `<div class="unit-ladder">${PREFIXES.map(
        (p) => `<div class="ladder-step${p.sym === target.sym ? " active" : ""}"><strong>${p.sym}</strong><span>${p.name}</span><small>10<sup>${p.exp}</sup></small></div>`
      ).join("")}</div>`;

      const opts = [target.perBase, "10⁻¹", "10³", "10⁶", "10⁻⁶", "10⁹", "10¹²"]
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 4)
        .map((label) => ({ label, correct: label === target.perBase }));
      if (!opts.some((o) => o.correct)) opts[0] = { label: target.perBase, correct: true };

      renderQuiz(
        `Complete: <strong>1 m = _____ ${target.sym}m</strong>`,
        opts,
        `Exact! 1 ${target.sym}m = 10^(${target.exp}) m, so 1 m = ${target.perBase} ${target.sym}m.`,
        `Check the ladder: ${target.name} (${target.sym}) means 10^(${target.exp}), so flip the sign for 1 m = ${target.perBase} ${target.sym}m.`,
        "Show SI Prefix Breakdown (UNIT-01)",
        `<p class="mono-block">1 ${target.sym}m = 10<sup>${target.exp}</sup> m<br />⇒ 1 m = <strong>${target.perBase}</strong> ${target.sym}m</p>`
      );
      return;
    }

    if (code === "UNIT-02") {
      const p = DIM_PROBLEMS[pickIdx(DIM_PROBLEMS.length)];
      els.title.textContent = "Dimensional Analysis — Zig-Zag Unit Cancellation";
      els.prompt.innerHTML = `<p>${p.q}</p>
        <p class="prompt-question"><strong>Rule:</strong> place matching units diagonally so they cancel out until only your target units remain!</p>`;
      els.visual.innerHTML = `<div class="dim-rail">${p.bars
        .map(
          (b, idx) => `${idx > 0 ? '<span class="dim-times">×</span>' : ""}<div class="dim-frac"><span class="${b.cancelNum ? "cancel" : ""}">${b.num}</span><span class="${b.cancelDen ? "cancel" : ""}">${b.den}</span></div>`
        )
        .join("")}</div>`;

      const opts = [p.ans, ...p.distractors].sort().map((label) => ({ label, correct: label === p.ans }));
      renderQuiz(
        "What is the final converted value?",
        opts,
        `Spot on! Canceling the diagonal units leaves ${p.ans}.`,
        `Follow the numbers across the top and divide by the bottom: ${p.ans}.`,
        "Show Unit Cancellation Math (UNIT-02)",
        `<p class="mono-block">${p.sol}</p>`
      );
      return;
    }

    // UNIT-03: Scientific notation & sig figs
    const sp = SCI_PROBLEMS[pickIdx(SCI_PROBLEMS.length)];
    els.title.textContent = "Scientific Notation & Significant Figures";
    els.prompt.innerHTML = `<p>Rewrite the measurement <strong>${sp.raw}</strong> in proper scientific notation (one non-zero digit before the decimal, keeping all <strong>${sp.sf} significant figures</strong>).</p>`;
    els.visual.innerHTML = `<div class="sci-banner"><span class="sci-raw">${sp.raw}</span><span class="sci-arrow">→</span><span class="sci-sig">${sp.sf} sig figs</span></div>`;

    renderQuiz(
      `Which is the correct scientific notation for <strong>${sp.raw}</strong>?`,
      sp.opts.map((label) => ({ label, correct: label === sp.sci })),
      `Correct! ${sp.raw} = ${sp.sci} (${sp.sf} significant figures preserved).`,
      `Remember: keep one non-zero digit left of the decimal and preserve all ${sp.sf} sig figs → ${sp.sci}.`,
      "Show Sig Fig Rule (UNIT-03)",
      `<p class="mono-block">Proper format: 1 ≤ a &lt; 10<br />${sp.raw} = <strong>${sp.sci}</strong> (${sp.sf} sig figs)</p>`
    );
  }

  els.newBtn.addEventListener("click", () => loadCode(code));
  window.addEventListener("stem:difficulty-change", () => loadCode(code));
  els.tabs.forEach((b) => b.addEventListener("click", () => loadCode(b.dataset.unitProblem)));
  window.loadUnitsProblem = loadCode;

  loadCode("UNIT-01");
})();
