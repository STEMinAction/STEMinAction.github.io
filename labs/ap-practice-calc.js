// STEMinAction — AP Calculus AB & BC Complete Practice Bank (1,000 Problems: 100 per Unit across Units 1–10)
// Aligns with College Board CED: Limits, Derivatives, Chain/Implicit, Related Rates, MVT/Curve Sketch, FTC, DiffEq, Area/Volume, Parametric/Polar [BC], Series [BC]
(() => {
  const PB = window.STEM_PRACTICE_BANK;
  if (!PB) return;
  const { buildUnitDeck } = PB;

  function pickAt(arr, idx) {
    return arr[idx % arr.length];
  }
  function diffByRound(r) {
    return r % 3 === 0 ? "easy" : r % 3 === 1 ? "medium" : "hard";
  }

  // =========================================================================
  // UNIT 1: LIMITS & CONTINUITY (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u1",
    { title: "Unit 1: Limits & Continuity (AB / BC)", course: "AP Calculus AB / BC", prefix: "C1-PB" },
    [
      { type: "Conceptual", topic: "Limit vs. Function Value", diff: "easy",
        prompt: "If f(3) = 10, while lim_{x→3} f(x) = 4, what type of discontinuity does f have at x = 3?",
        ans: "Removable discontinuity (a point hole at (3, 4) with a relocated dot at (3, 10))",
        wrong: ["Jump discontinuity", "Infinite discontinuity (vertical asymptote)", "f is continuous at x = 3"],
        explanation: "Because the two-sided limit exists and is finite (4), but does not equal f(3) = 10, it is a removable discontinuity." },
      { type: "Conceptual", topic: "Three Conditions for Continuity", diff: "easy",
        prompt: "AP Justification: Which three conditions are ALL required for f to be continuous at x = c?",
        ans: "f(c) is defined, lim_{x→c} f(x) exists, AND lim_{x→c} f(x) = f(c)",
        wrong: ["f(c) is defined and f'(c) exists", "Left limit equals f(c) only", "f(c) ≠ 0 and f''(c) exists"],
        explanation: "AP graders strictly require checking all three parts of the continuity definition: f(c) exists, both one-sided limits match, and they equal f(c)!" },
      { type: "Conceptual", topic: "Intermediate Value Theorem (IVT) Hypothesis", diff: "medium",
        prompt: "AP Exam Trap: Suppose f(1) = −3 and f(5) = 7. What condition MUST be stated to guarantee there exists c in (1, 5) with f(c) = 0?",
        ans: "f must be CONTINUOUS on the closed interval [1, 5]",
        wrong: ["f must be differentiable on (1, 5)", "f must be strictly increasing on [1, 5]", "f'(c) = 0 must hold"],
        explanation: "IVT requires ONLY continuity on [a, b] (differentiability is NOT needed!). Without continuity, a jump could skip 0!" },
      { type: "Conceptual", topic: "Horizontal Asymptotes of Rational Functions", diff: "easy",
        prompt: "For a rational function P(x)/Q(x) where deg(P) = deg(Q), how do you find the horizontal asymptote as x → ±∞?",
        ans: "y = (leading coefficient of P) / (leading coefficient of Q)",
        wrong: ["y = 0 always", "No horizontal asymptote exists", "Set Q(x) = 0"],
        explanation: "When top and bottom degrees match, highest-power terms dominate as x → ±∞, giving the ratio of leading coefficients." },
      { type: "Conceptual", topic: "Two Different Horizontal Asymptotes (√(x²))", diff: "hard",
        prompt: "Classic AP MCQ Trap: Evaluate lim_{x→−∞} [ (3x + 1) / √(4x² + 5) ]!",
        ans: "−3/2 (because for x < 0, √(x²) = |x| = −x!)",
        wrong: ["+3/2", "0", "Does not exist"],
        explanation: "Always remember √(x²) = |x|! As x → −∞, √(4x²) = −2x, so (3x)/(−2x) = −3/2!" },
      { type: "Conceptual", topic: "Squeeze Theorem Classic", diff: "medium",
        prompt: "Given 4 − x² ≤ f(x) ≤ 4 + x² for all x near 0, what is lim_{x→0} f(x)?",
        ans: "4 (by the Squeeze Theorem, both envelopes converge to 4 at x = 0)",
        wrong: ["0", "Does not exist because f(x) is unknown", "8"],
        explanation: "Since lim_{x→0}(4 − x²) = 4 and lim_{x→0}(4 + x²) = 4, the squeezed function f(x) must also approach 4." },
      { type: "Conceptual", topic: "Vertical Asymptote vs. Hole", diff: "medium",
        prompt: "For f(x) = (x² − 4) / (x² − 2x), classify the discontinuities at x = 0 and x = 2.",
        ans: "Vertical asymptote at x = 0; removable hole at x = 2",
        wrong: ["Vertical asymptotes at both x = 0 and x = 2", "Removable holes at both x = 0 and x = 2", "Hole at x = 0; vertical asymptote at x = 2"],
        explanation: "Factor: (x − 2)(x + 2) / [x(x − 2)]. Factor (x − 2) cancels (hole at x = 2!), while x stays in denominator (VA at x = 0!)." },
      { type: "Conceptual", topic: "Special Trig Limit (1 − cos x)/x", diff: "medium",
        prompt: "What is the exact value of lim_{x→0} [ (1 − cos x) / x ]?",
        ans: "0",
        wrong: ["1", "−1", "Does not exist"],
        explanation: "This is one of the two essential AP trig limits: lim_{x→0} (sin x)/x = 1 and lim_{x→0} (1 − cos x)/x = 0." },
      { type: "Graph/Table", topic: "Table-Based Limit Estimation", diff: "easy",
        prompt: "A table for f(x) shows: f(1.99) = 6.97, f(1.999) = 6.997, f(2) = 12, f(2.001) = 7.003, f(2.01) = 7.03. What is the best estimate for lim_{x→2} f(x)?",
        ans: "7 (limits depend on nearby values, NOT on the point f(2) = 12!)",
        wrong: ["12", "Does not exist", "9.5"],
        explanation: "Both sides approach 7 as x → 2, completely ignoring the isolated dot f(2) = 12." },
      { type: "Conceptual", topic: "Infinite Limit at x = 0 for |x|/x", diff: "medium",
        prompt: "Evaluate lim_{x→0} [ |x| / x ].",
        ans: "Does not exist (left limit is −1, right limit is +1 — jump discontinuity!)",
        wrong: ["1", "0", "−1"],
        explanation: "For x > 0, |x|/x = +1; for x < 0, |x|/x = −1. Because left and right limits disagree, the two-sided limit DNE." },
      { type: "Conceptual", topic: "Dominance at Infinity (eˣ vs. x¹⁰ vs. ln x)", diff: "medium",
        prompt: "Evaluate lim_{x→∞} [ x⁵ / eˣ ].",
        ans: "0 (exponential growth eˣ dominates every polynomial power xⁿ!)",
        wrong: ["∞", "1", "5!"],
        explanation: "Growth hierarchy as x → ∞: ln x ≪ xᵖ ≪ eˣ ≪ x!. Any polynomial divided by eˣ approaches 0." },
      { type: "AP Style/Lab", topic: "IVT Justification from Table", diff: "hard",
        prompt: "AP Table Style: Continuous function g has g(0) = 2, g(2) = 5, g(4) = 1, g(6) = 8. What is the MINIMUM guaranteed number of solutions to g(x) = 3 on [0, 6]?",
        ans: "3 solutions (crosses 3 on (0,2), again on (2,4), and again on (4,6)!)",
        wrong: ["1 solution", "2 solutions", "0 solutions"],
        explanation: "g crosses y = 3 from 2→5 on (0,2), from 5→1 on (2,4), and from 1→8 on (4,6) — guaranteeing at least 3 roots by IVT!" },
      { type: "Conceptual", topic: "Composite Limit Trap", diff: "hard",
        prompt: "If lim_{x→2} g(x) = 5 and f is CONTINUOUS at x = 5 with f(5) = 11, what is lim_{x→2} f(g(x))?",
        ans: "11 (continuity of the outer function f lets you move the limit inside!)",
        wrong: ["5", "2", "Cannot be determined"],
        explanation: "By the Composite Limit Theorem, when outer f is continuous at L = lim g(x), lim f(g(x)) = f(L) = f(5) = 11." },
      { type: "Conceptual", topic: "Limit of arctan(x) as x → ∞", diff: "medium",
        prompt: "What are the horizontal asymptotes of f(x) = arctan(x) as x → +∞ and x → −∞?",
        ans: "y = π/2 as x → +∞, and y = −π/2 as x → −∞",
        wrong: ["y = 0 at both ends", "y = π and y = −π", "No horizontal asymptotes"],
        explanation: "Since tan(θ) → ±∞ as θ → ±π/2, its inverse arctan(x) levels off at y = ±π/2!" },
    ],
    [
      // Gen 1: Factor & Cancel removable hole lim_{x->a} k(x^2-a^2)/(x-a) = 2ka
      (r) => {
        const a = pickAt([2, 3, 4, 5, 6, 7, 2, 3, 4, 5], r);
        const k = pickAt([1, 1, 2, 1, 3, 1, 4, 2, 3, 2], r);
        const ans = 2 * k * a;
        return {
          type: "Numerical", topic: "Factor & Cancel (0/0 Hole)", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→${a}} [ ${k === 1 ? "" : k + "("}(x² − ${a * a})${k === 1 ? "" : ")"} / (x − ${a}) ].`,
          ans: `${ans}`,
          wrong: ["0", "Does not exist", `${k * a}`],
          explanation: `Factor numerator as ${k === 1 ? "" : k}(x − ${a})(x + ${a}), cancel (x − ${a}), then plug in x = ${a}: ${k}(${2 * a}) = ${ans}.`
        };
      },
      // Gen 2: Special trig limit lim_{x->0} sin(kx)/(mx) = k/m
      (r) => {
        const k = pickAt([3, 4, 5, 6, 7, 8, 9, 2, 10, 12], r);
        const m = pickAt([2, 3, 2, 5, 4, 3, 2, 5, 3, 5], r);
        const val = k / m;
        return {
          type: "Numerical", topic: "Special Trig Limit (sin kx / mx)", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→0} [ sin(${k}x) / (${m}x) ].`,
          ans: `${k}/${m} (${val.toFixed(2)})`,
          wrong: ["0", "1", `${m}/${k}`],
          explanation: `Rewrite as (${k}/${m}) · [sin(${k}x)/(${k}x)]. As x → 0, the bracket → 1, leaving ${k}/${m}.`
        };
      },
      // Gen 3: Piecewise continuity find k
      (r) => {
        const c = pickAt([2, 3, 1, 4, 2, 3, 5, 1, 2, 4], r);
        const a = pickAt([2, 1, 3, 1, 3, 2, 1, 4, 1, 2], r);
        const b = pickAt([1, 2, 4, 3, -1, 1, -2, 2, 5, -3], r);
        const leftVal = a * c * c + b;
        const k = leftVal - 2 * c;
        return {
          type: "Numerical", topic: "Make Piecewise Function Continuous", diff: diffByRound(r),
          prompt: `Find the constant k that makes f(x) continuous at x = ${c}, where f(x) = ${a === 1 ? "" : a}x² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)} for x ≤ ${c}, and f(x) = 2x + k for x > ${c}.`,
          ans: `k = ${k}`,
          wrong: [`k = ${leftVal}`, `k = ${k + 2}`, `k = ${-k || k - 3}`],
          explanation: `Match left and right limits at x = ${c}: ${a}(${c})² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)} = 2(${c}) + k → ${leftVal} = ${2 * c} + k → k = ${k}.`
        };
      },
      // Gen 4: Horizontal asymptote at infinity
      (r) => {
        const a = pickAt([6, 8, 9, 10, 12, 15, 4, 14, 18, 20], r);
        const b = pickAt([2, 4, 3, 5, 4, 3, 2, 7, 6, 5], r);
        const p = pickAt([2, 3, 4, 2, 3, 5, 3, 2, 4, 3], r);
        const ratio = a / b;
        return {
          type: "Numerical", topic: "Limits at Infinity (Horizontal Asymptotes)", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→∞} [ (${a}x^${p} − 5x + 1) / (${b}x^${p} + 7x − 3) ].`,
          ans: `${ratio}`,
          wrong: ["0", "∞", `${a - b || ratio + 1}`],
          explanation: `Degrees match (${p} = ${p}), so divide leading coefficients: ${a} / ${b} = ${ratio}.`
        };
      },
      // Gen 5: Rationalize radical lim_{x->a^2} (sqrt(x)-a)/(x-a^2) = 1/(2a)
      (r) => {
        const a = pickAt([2, 3, 4, 5, 6, 7, 8, 9, 10, 1], r);
        return {
          type: "Numerical", topic: "Conjugate Rationalization Limit", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→${a * a}} [ (√x − ${a}) / (x − ${a * a}) ] by rationalizing the numerator.`,
          ans: `1 / ${2 * a}`,
          wrong: [`1 / ${a}`, `${2 * a}`, "0"],
          explanation: `Multiply top and bottom by (√x + ${a}) to cancel (x − ${a * a}), leaving 1 / (√x + ${a}) → 1 / (${a} + ${a}) = 1/${2 * a}.`
        };
      },
      // Gen 6: One-sided infinite limit sign (+∞ vs -∞)
      (r) => {
        const c = pickAt([2, 3, 4, 5, 1, 6, 2, 4, 3, 5], r);
        const fromRight = r % 2 === 0;
        const num = pickAt([3, -2, 5, -4, 7, -3, 2, -5, 4, -6], r);
        const pos = (num > 0 && fromRight) || (num < 0 && !fromRight);
        return {
          type: "Numerical", topic: "One-Sided Infinite Limits (VA Sign)", diff: diffByRound(r),
          prompt: `Evaluate the one-sided limit lim_{x→${c}${fromRight ? "⁺" : "⁻"}} [ ${num} / (x − ${c}) ].`,
          ans: pos ? "+∞" : "−∞",
          wrong: [pos ? "−∞" : "+∞", "0", `${num}`],
          explanation: `Numerator approaches ${num} while denominator (x − ${c}) approaches 0${fromRight ? "⁺ (tiny positive)" : "⁻ (tiny negative)"}, giving ${pos ? "+∞" : "−∞"}!`
        };
      },
      // Gen 7: Direct polynomial / rational limit
      (r) => {
        const x0 = pickAt([1, 2, 3, -1, -2, 4, 2, 3, -1, 5], r);
        const m = pickAt([2, 3, 4, 2, 3, 1, 5, 2, 4, 2], r);
        const b = pickAt([5, 1, -2, 7, 4, 3, -6, 9, -3, 2], r);
        const val = m * x0 * x0 + b;
        return {
          type: "Numerical", topic: "Direct Substitution & Limit Laws", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→${x0}} (${m === 1 ? "" : m}x² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)}).`,
          ans: `${val}`,
          wrong: [`${val + 2}`, `${m * x0 + b}`, `${val - 4}`],
          explanation: `Polynomials are continuous everywhere, so direct substitution gives ${m}(${x0})² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)} = ${val}.`
        };
      },
      // Gen 8: Limit laws with f and g values (Graph/Table)
      (r) => {
        const L1 = pickAt([3, 4, 5, -2, 6, 7, -3, 8, 2, 5], r);
        const L2 = pickAt([2, -1, 3, 4, -2, 5, 6, -3, 4, -4], r);
        const c1 = pickAt([2, 3, 2, 4, 3, 2, 5, 2, 3, 4], r);
        const ans = c1 * L1 - L2;
        return {
          type: "Graph/Table", topic: "Algebraic Limit Laws from Given Values", diff: diffByRound(r),
          prompt: `Suppose lim_{x→a} f(x) = ${L1} and lim_{x→a} g(x) = ${L2}. Compute lim_{x→a} [${c1}f(x) − g(x)].`,
          ans: `${ans}`,
          wrong: [`${c1 * L1 + L2}`, `${L1 - L2}`, `${c1 * (L1 - L2)}`],
          explanation: `By linearity of limits: ${c1}(${L1}) − (${L2}) = ${ans}.`
        };
      },
      // Gen 9: Exponential / rational scaling at infinity
      (r) => {
        const a = pickAt([2, 3, 4, 5, 6, 7, 8, 9, 10, 12], r);
        return {
          type: "Scaling", topic: "Degree Comparison at Infinity", diff: diffByRound(r),
          prompt: `Evaluate lim_{x→∞} [ (${a}x² + 100x) / (x³ − ${a}) ].`,
          ans: "0 (denominator degree 3 outgrows numerator degree 2)",
          wrong: [`${a}`, "∞", "−1"],
          explanation: "Whenever denominator degree exceeds numerator degree (3 > 2), the rational function shrinks to 0 as x → ∞."
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 2: DIFFERENTIATION DEFINITION & BASIC RULES (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u2",
    { title: "Unit 2: Derivative Definition, Power, Product & Quotient Rules", course: "AP Calculus AB / BC", prefix: "C2-PB" },
    [
      { type: "Conceptual", topic: "Differentiability Implies Continuity", diff: "easy",
        prompt: "Which logical implication is ALWAYS true for a function f at x = c?",
        ans: "If f is differentiable at c, then f MUST be continuous at c (converse can fail, e.g., |x|!)",
        wrong: ["If f is continuous at c, then f must be differentiable at c", "Differentiability and continuity are unrelated", "If f'(c) = 0, then f is discontinuous"],
        explanation: "Every differentiable function is continuous, but a continuous function can have a sharp corner (|x|), cusp (x^(2/3)), or vertical tangent (x^(1/3))!" },
      { type: "Conceptual", topic: "Recognizing Disguised Derivative Limits", diff: "medium",
        prompt: "AP MCQ Classic: The limit lim_{h→0} [ (sin(π/3 + h) − sin(π/3)) / h ] represents which derivative value?",
        ans: "f'(π/3) for f(x) = sin(x), which equals cos(π/3) = 1/2!",
        wrong: ["sin(π/3) = √3/2", "0", "−cos(π/3) = −1/2"],
        explanation: "Match the difference quotient [f(a+h) − f(a)]/h with f(x) = sin x and a = π/3 → f'(π/3) = cos(π/3) = ½." },
      { type: "Conceptual", topic: "Alternate Derivative Limit Form", diff: "medium",
        prompt: "Evaluate lim_{x→2} [ (x⁴ − 16) / (x − 2) ] by recognizing it as f'(2).",
        ans: "32 (derivative of x⁴ is 4x³, evaluated at x = 2 gives 4(8) = 32)",
        wrong: ["16", "64", "8"],
        explanation: "lim_{x→a} [f(x) − f(a)] / (x − a) = f'(a)! Here f(x) = x⁴ → f'(2) = 4(2)³ = 32." },
      { type: "Conceptual", topic: "Product Rule Trap", diff: "easy",
        prompt: "A student claims d/dx[f(x)·g(x)] = f'(x)·g'(x). What is the TRUE Product Rule?",
        ans: "f'(x)·g(x) + f(x)·g'(x)",
        wrong: ["f'(x)·g'(x)", "f'(x)·g(x) − f(x)·g'(x)", "[f'(x) + g'(x)] / 2"],
        explanation: "NEVER multiply derivatives! Product Rule is f'g + fg'." },
      { type: "Conceptual", topic: "Quotient Rule Sign Order", diff: "easy",
        prompt: "What is the correct derivative of a quotient f(x) / g(x)?",
        ans: "[ g(x)f'(x) − f(x)g'(x) ] / [g(x)]²",
        wrong: ["[ f(x)g'(x) − g(x)f'(x) ] / [g(x)]²", "f'(x) / g'(x)", "[ g(x)f'(x) + f(x)g'(x) ] / [g(x)]²"],
        explanation: "Low d-High minus High d-Low, all over Low squared: (g·f' − f·g') / g²." },
      { type: "Conceptual", topic: "Derivative of Constant e² or π³", diff: "easy",
        prompt: "Classic AP Trap: What is d/dx [ e³ + π² ]?",
        ans: "0 (both e³ and π² are pure constants with no variable x!)",
        wrong: ["3e² + 2π", "e³", "3e²"],
        explanation: "e and π are numbers, NOT variables! The derivative of any constant is 0." },
      { type: "Conceptual", topic: "Derivative of tan(x) & sec(x)", diff: "easy",
        prompt: "What are the derivatives d/dx[tan x] and d/dx[sec x]?",
        ans: "sec²(x) and sec(x)tan(x)",
        wrong: ["sec(x) and tan²(x)", "−csc²(x) and −csc(x)cot(x)", "cot(x) and −sec(x)tan(x)"],
        explanation: "Memorize all 6 trig derivatives! Any 'co-' function (cos, cot, csc) gets a negative sign." },
      { type: "Conceptual", topic: "Horizontal Tangent Line Condition", diff: "easy",
        prompt: "Where does a smooth curve y = f(x) have a HORIZONTAL tangent line?",
        ans: "At every x-value where f'(x) = 0",
        wrong: ["Where f(x) = 0", "Where f''(x) = 0", "Where f'(x) is undefined"],
        explanation: "A horizontal line has slope 0, so set the first derivative f'(x) = 0." },
      { type: "Conceptual", topic: "Sharp Corner Non-Differentiability", diff: "medium",
        prompt: "Why is f(x) = |x − 4| NOT differentiable at x = 4 even though it is continuous there?",
        ans: "Left-hand derivative is −1 while right-hand derivative is +1 (the slopes do not match!)",
        wrong: ["f(4) is undefined", "The limit as x → 4 does not exist", "f'(4) = 0"],
        explanation: "A sharp corner has unequal one-sided derivatives (−1 ≠ +1), so f'(4) does not exist." },
      { type: "Graph/Table", topic: "Average Rate of Change vs. Instantaneous Rate", diff: "easy",
        prompt: "On a table of a continuous function f: f(2) = 5 and f(6) = 17. What is the AVERAGE rate of change of f on [2, 6]?",
        ans: "3 (secant slope (17 − 5) / (6 − 2) = 12 / 4 = 3)",
        wrong: ["12", "11", "4"],
        explanation: "Average rate of change on [a, b] is ALWAYS the secant slope [f(b) − f(a)] / (b − a)." },
      { type: "AP Style/Lab", topic: "Normal Line vs. Tangent Line", diff: "medium",
        prompt: "If the tangent line to y = f(x) at (2, 5) has slope m = 3, what is the slope of the NORMAL line (perpendicular to the curve) at (2, 5)?",
        ans: "−1/3 (negative reciprocal of the tangent slope)",
        wrong: ["3", "−3", "1/3"],
        explanation: "The normal line is perpendicular to the tangent line, so m_normal = −1 / m_tangent = −1/3." },
      { type: "Conceptual", topic: "Derivative of ln(x)", diff: "easy",
        prompt: "What is d/dx [ ln(x) ] for x > 0?",
        ans: "1 / x",
        wrong: ["eˣ", "x · ln(x) − x", "1 / (x ln 10)"],
        explanation: "The derivative of the natural logarithm ln(x) is simply 1/x." },
      { type: "Conceptual", topic: "Derivative of 1/xⁿ via Negative Exponent", diff: "easy",
        prompt: "What is d/dx [ 1 / x³ ]?",
        ans: "−3 / x⁴ (rewrite as x⁻³ → −3x⁻⁴)",
        wrong: ["1 / (3x²)", "−3 / x²", "3 / x⁴"],
        explanation: "Rewrite 1/x³ = x⁻³ and apply Power Rule: −3x⁻⁴ = −3/x⁴ (no Quotient Rule needed!)." },
      { type: "Conceptual", topic: "Parallel Tangent Lines", diff: "medium",
        prompt: "At what x-value is the tangent line to y = x² − 4x parallel to the line y = 6x + 1?",
        ans: "x = 5 (set y' = 2x − 4 equal to slope 6 → 2x = 10 → x = 5)",
        wrong: ["x = 3", "x = 2", "x = 1"],
        explanation: "Parallel lines have identical slopes: 2x − 4 = 6 → x = 5." },
    ],
    [
      // Gen 1: Power rule derivative at a point
      (r) => {
        const a = pickAt([2, 3, 4, 1, 5, 2, 3, 4, 2, 3], r);
        const b = pickAt([3, -2, 5, -4, 2, -6, 4, -3, 7, -5], r);
        const x0 = pickAt([2, 3, 1, 2, -1, 2, 1, 3, 2, -2], r);
        const slope = 3 * a * x0 * x0 + b;
        return {
          type: "Numerical", topic: "Power Rule Slope at a Point", diff: diffByRound(r),
          prompt: `Let f(x) = ${a === 1 ? "" : a}x³ ${b >= 0 ? "+ " + b : "− " + Math.abs(b)}x + 4. Find the exact slope f'(${x0}).`,
          ans: `${slope}`,
          wrong: [`${a * x0 * x0 * x0 + b * x0 + 4}`, `${3 * a * x0 + b}`, `${slope + 4}`],
          explanation: `f'(x) = ${3 * a}x² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)}. Plugging in x = ${x0} gives ${3 * a}(${x0 * x0}) ${b >= 0 ? "+ " + b : "− " + Math.abs(b)} = ${slope}.`
        };
      },
      // Gen 2: Table-based Product Rule (fg)'(a)
      (r) => {
        const fa = pickAt([2, 3, -2, 4, 5, -3, 2, 6, 3, -4], r);
        const fpa = pickAt([5, -1, 3, 2, -4, 2, 7, -2, 4, 3], r);
        const ga = pickAt([4, 2, 5, -3, 2, 6, -1, 3, 5, 2], r);
        const gpa = pickAt([-3, 4, 2, 5, 3, -1, 4, 2, -2, 5], r);
        const ans = fpa * ga + fa * gpa;
        return {
          type: "Graph/Table", topic: "Table-Based Product Rule (AP Style)", diff: diffByRound(r),
          prompt: `From a table at x = 2: f(2) = ${fa}, f'(2) = ${fpa}, g(2) = ${ga}, g'(2) = ${gpa}. Find (f·g)'(2).`,
          ans: `${ans}`,
          wrong: [`${fpa * gpa}`, `${fpa * ga - fa * gpa}`, `${fa * ga}`],
          explanation: `Product Rule: (f·g)'(2) = f'(2)g(2) + f(2)g'(2) = (${fpa})(${ga}) + (${fa})(${gpa}) = ${fpa * ga} + ${fa * gpa} = ${ans}.`
        };
      },
      // Gen 3: Table-based Quotient Rule (f/g)'(a)
      (r) => {
        const fa = pickAt([4, 6, 2, -4, 8, 3, 5, -2, 6, 4], r);
        const fpa = pickAt([3, -2, 5, 3, -1, 4, 2, 6, -3, 5], r);
        const ga = pickAt([2, 2, 3, 2, 4, 3, 2, 2, 3, 4], r);
        const gpa = pickAt([1, 3, -1, 2, 1, -2, 3, 1, 2, -1], r);
        const num = ga * fpa - fa * gpa;
        const den = ga * ga;
        return {
          type: "Graph/Table", topic: "Table-Based Quotient Rule (AP Style)", diff: diffByRound(r),
          prompt: `Given f(1) = ${fa}, f'(1) = ${fpa}, g(1) = ${ga}, g'(1) = ${gpa}, evaluate (f/g)'(1).`,
          ans: `${num}/${den} (${(num / den).toFixed(2)})`,
          wrong: [`${-num}/${den} (${(-num / den).toFixed(2)})`, `${fpa}/${gpa}`, `${(ga * fpa + fa * gpa)}/${den}`],
          explanation: `Quotient Rule: [g(1)f'(1) − f(1)g'(1)] / [g(1)]² = [(${ga})(${fpa}) − (${fa})(${gpa})] / ${den} = ${num}/${den}.`
        };
      },
      // Gen 4: Disguised derivative limit lim_{h->0} [(a+h)^n - a^n]/h
      (r) => {
        const a = pickAt([2, 3, 2, 4, 2, 3, 5, 1, 2, 3], r);
        const n = pickAt([3, 3, 4, 2, 5, 2, 2, 6, 6, 4], r);
        const ans = n * Math.pow(a, n - 1);
        return {
          type: "Numerical", topic: "Disguised Limit Definition of Derivative", diff: diffByRound(r),
          prompt: `Evaluate lim_{h→0} [ ((${a} + h)^${n} − ${Math.pow(a, n)}) / h ] without expanding the binomial.`,
          ans: `${ans}`,
          wrong: [`${Math.pow(a, n)}`, `${n * Math.pow(a, n)}`, "0"],
          explanation: `Recognize f'(a) for f(x) = x^${n} at a = ${a}: f'(${a}) = ${n}(${a})^${n - 1} = ${ans}.`
        };
      },
      // Gen 5: Tangent line equation y-intercept or value
      (r) => {
        const x0 = pickAt([1, 2, 3, -1, 2, 1, 3, 4, -2, 2], r);
        const a = pickAt([2, 1, 1, 3, 2, 4, 1, 1, 2, 3], r);
        const y0 = a * x0 * x0;
        const m = 2 * a * x0;
        const bInt = y0 - m * x0;
        return {
          type: "Numerical", topic: "Tangent Line Equation", diff: diffByRound(r),
          prompt: `Write the tangent line to f(x) = ${a === 1 ? "" : a}x² at x = ${x0}. What is the tangent line's y-intercept?`,
          ans: `${bInt}`,
          wrong: [`${y0}`, `${m}`, `${-bInt || bInt + 2}`],
          explanation: `Point (${x0}, ${y0}) and slope m = ${2 * a}(${x0}) = ${m}. Line y = ${m}(x − ${x0}) + ${y0} has y-intercept ${bInt}.`
        };
      },
      // Gen 6: Exponential & ln derivative value
      (r) => {
        const c = pickAt([2, 3, 4, 5, 6, 8, 10, 12, 7, 9], r);
        const x0 = pickAt([2, 3, 2, 5, 3, 4, 5, 6, 7, 3], r);
        const val = c / x0;
        return {
          type: "Numerical", topic: "Natural Log Derivative (d/dx [c ln x])", diff: diffByRound(r),
          prompt: `If f(x) = ${c} ln(x), what is the exact value of f'(${x0})?`,
          ans: `${val.toFixed(2).replace(/\.00$/, "")}`,
          wrong: [`${c * x0}`, `${(1 / x0).toFixed(2)}`, `${c}`],
          explanation: `f'(x) = ${c}/x, so f'(${x0}) = ${c}/${x0} = ${val.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 7: Trig derivative at nice angle (0, pi/3, pi/4, pi/6, pi)
      (r) => {
        const cases = [
          { f: "3 sin(x)", at: "π/3", ans: "3/2", w: ["3√3/2", "−3/2", "3"], exp: "f'(x) = 3 cos(x) → 3 cos(π/3) = 3/2." },
          { f: "4 cos(x)", at: "π/6", ans: "−2", w: ["2", "−2√3", "2√3"], exp: "f'(x) = −4 sin(x) → −4 sin(π/6) = −2." },
          { f: "2 tan(x)", at: "π/4", ans: "4", w: ["2", "2√2", "1"], exp: "f'(x) = 2 sec²(x) → 2(√2)² = 4." },
          { f: "5 sin(x)", at: "π", ans: "−5", w: ["5", "0", "−1"], exp: "f'(x) = 5 cos(x) → 5 cos(π) = −5." },
          { f: "6 cos(x)", at: "π/2", ans: "−6", w: ["6", "0", "−3"], exp: "f'(x) = −6 sin(x) → −6 sin(π/2) = −6." },
          { f: "3 sec(x)", at: "π/4", ans: "3√2", w: ["3", "6", "−3√2"], exp: "f'(x) = 3 sec(x)tan(x) → 3(√2)(1) = 3√2." },
          { f: "4 sin(x)", at: "0", ans: "4", w: ["0", "−4", "1"], exp: "f'(x) = 4 cos(x) → 4 cos(0) = 4." },
          { f: "2 sin(x) + 3 cos(x)", at: "0", ans: "2", w: ["3", "5", "−3"], exp: "f'(x) = 2 cos(x) − 3 sin(x) → 2(1) − 0 = 2." },
          { f: "5 tan(x)", at: "0", ans: "5", w: ["0", "1", "10"], exp: "f'(x) = 5 sec²(x) → 5(1)² = 5." },
          { f: "8 cos(x)", at: "π/3", ans: "−4√3", w: ["4√3", "−4", "4"], exp: "f'(x) = −8 sin(x) → −8(√3/2) = −4√3." },
        ];
        const c = pickAt(cases, r);
        return {
          type: "Numerical", topic: "Trigonometric Derivatives", diff: diffByRound(r),
          prompt: `Evaluate the exact derivative f'(${c.at}) for f(x) = ${c.f}.`,
          ans: c.ans, wrong: c.w, explanation: c.exp
        };
      },
      // Gen 8: Horizontal tangent x-location for quadratic/cubic
      (r) => {
        const a = pickAt([1, 2, 3, 1, 2, 4, 3, 2, 5, 1], r);
        const h = pickAt([2, 3, 4, 5, -2, -3, 1, 6, 2, -4], r);
        const b = -2 * a * h;
        return {
          type: "Numerical", topic: "Horizontal Tangent Location", diff: diffByRound(r),
          prompt: `At what x-value does f(x) = ${a === 1 ? "" : a}x² ${b >= 0 ? "+ " + b : "− " + Math.abs(b)}x + 9 have a horizontal tangent line?`,
          ans: `x = ${h}`,
          wrong: [`x = ${-h}`, `x = ${2 * h}`, `x = 0`],
          explanation: `Set f'(x) = ${2 * a}x ${b >= 0 ? "+ " + b : "− " + Math.abs(b)} = 0 → x = ${h}.`
        };
      },
      // Gen 9: Average rate of change from quadratic
      (r) => {
        const a = pickAt([1, 2, 3, 1, 2, 1, 3, 2, 1, 4], r);
        const x1 = pickAt([1, 0, 1, 2, 1, 2, 0, 1, 3, 0], r);
        const x2 = x1 + pickAt([2, 3, 2, 4, 3, 2, 3, 4, 2, 2], r);
        const avg = (a * x2 * x2 - a * x1 * x1) / (x2 - x1);
        return {
          type: "Numerical", topic: "Average Rate of Change", diff: diffByRound(r),
          prompt: `Compute the average rate of change of f(x) = ${a === 1 ? "" : a}x² + 5 on the interval [${x1}, ${x2}].`,
          ans: `${avg}`,
          wrong: [`${2 * a * x2}`, `${2 * a * x1}`, `${a * (x2 * x2 - x1 * x1)}`],
          explanation: `Average rate = [f(${x2}) − f(${x1})] / (${x2} − ${x1}) = ${a}(${x2} + ${x1}) = ${avg}.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 3: COMPOSITE, IMPLICIT & INVERSE DIFFERENTIATION (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u3",
    { title: "Unit 3: Chain Rule, Implicit & Inverse Differentiation", course: "AP Calculus AB / BC", prefix: "C3-PB" },
    [
      { type: "Conceptual", topic: "Chain Rule Structure", diff: "easy",
        prompt: "What is the derivative of a composite function h(x) = f(g(x))?",
        ans: "f'(g(x)) · g'(x) (outer derivative at inner, times derivative of inner!)",
        wrong: ["f'(g'(x))", "f'(x) · g'(x)", "f(g'(x))"],
        explanation: "Never plug g'(x) inside f'! Differentiate outer leaving inner intact, then multiply by g'(x)." },
      { type: "Conceptual", topic: "Implicit Differentiation dy/dx Factor", diff: "easy",
        prompt: "When differentiating y³ with respect to x implicitly, what is d/dx[y³]?",
        ans: "3y² · (dy/dx)",
        wrong: ["3y²", "3x²", "y³ · (dy/dx)"],
        explanation: "Because y is a function of x, Chain Rule attaches a factor of dy/dx to every y-term differentiated with respect to x!" },
      { type: "Conceptual", topic: "Implicit Product Rule Trap (xy)", diff: "medium",
        prompt: "AP MCQ Trap: What is d/dx [ x·y ] when differentiating an implicit curve?",
        ans: "y + x(dy/dx) (requires Product Rule!)",
        wrong: ["dy/dx", "x(dy/dx)", "y(dy/dx)"],
        explanation: "Treat x·y as a product of x and y(x): (1)·y + x·(dy/dx)!" },
      { type: "Conceptual", topic: "Derivative of Inverse Function Formula", diff: "medium",
        prompt: "AP Exam Favorite: If g(x) = f⁻¹(x) and f(3) = 7 with f'(3) = 5, what is g'(7)?",
        ans: "1/5 (use g'(b) = 1 / f'(a) where f(a) = b!)",
        wrong: ["1/7", "5", "−1/5"],
        explanation: "For inverse functions, swap (x, y) coordinates: since (3, 7) is on f, (7, 3) is on f⁻¹ and the slope is the reciprocal 1/f'(3) = 1/5!" },
      { type: "Conceptual", topic: "Derivative of General Exponential aˣ", diff: "easy",
        prompt: "What is d/dx [ 5ˣ ]?",
        ans: "5ˣ · ln(5)",
        wrong: ["x · 5ˣ⁻¹", "5ˣ", "5ˣ / ln(5)"],
        explanation: "For any constant base a > 0, d/dx[aˣ] = aˣ · ln(a)." },
      { type: "Conceptual", topic: "Derivative of arctan(x) & arcsin(x)", diff: "easy",
        prompt: "Which pair correctly gives d/dx[arctan x] and d/dx[arcsin x]?",
        ans: "1 / (1 + x²) and 1 / √(1 − x²)",
        wrong: ["1 / √(1 − x²) and 1 / (1 + x²)", "sec²(x) and cos(x)", "−1 / (1 + x²) and −1 / √(1 − x²)"],
        explanation: "Both are high-frequency AP formulas (especially backward for integration in Unit 6!)." },
      { type: "Conceptual", topic: "Derivative of ln(g(x))", diff: "easy",
        prompt: "What is d/dx [ ln(x² + 5) ]?",
        ans: "2x / (x² + 5) (g'(x) / g(x)!)",
        wrong: ["1 / (x² + 5)", "1 / (2x)", "2x · ln(x² + 5)"],
        explanation: "Chain Rule on natural log always yields g'(x) / g(x)!" },
      { type: "Conceptual", topic: "Circle Vertical Tangent Condition", diff: "medium",
        prompt: "On an implicit curve where dy/dx = −x / y, where does the curve have a VERTICAL tangent line?",
        ans: "Where the denominator y = 0 (and numerator −x ≠ 0)",
        wrong: ["Where x = 0", "Where x = y", "Where dy/dx = 0"],
        explanation: "Vertical tangents occur where dy/dx is undefined (denominator = 0, numerator ≠ 0); horizontal tangents occur where numerator = 0!" },
      { type: "Conceptual", topic: "Higher-Order Trig Cycle (4-Step)", diff: "medium",
        prompt: "What is the 100th derivative of f(x) = sin(x)?",
        ans: "sin(x) (100 is divisible by 4, completing 25 full 4-step cycles!)",
        wrong: ["cos(x)", "−sin(x)", "−cos(x)"],
        explanation: "Derivatives of sin(x) repeat every 4 steps: sin → cos → −sin → −cos → sin. Since 100 mod 4 = 0, f^(100)(x) = sin(x)!" },
      { type: "Conceptual", topic: "Implicit 2nd Derivative Trap", diff: "hard",
        prompt: "AP Exam Favorite: Given dy/dx = −x/y on the circle x² + y² = 25, what is d²y/dx² simplified?",
        ans: "−25 / y³ (use Quotient Rule AND substitute dy/dx = −x/y and x² + y² = 25!)",
        wrong: ["−1 / y", "−x / y²", "25 / y³"],
        explanation: "d²y/dx² = [−y(1) − (−x)(dy/dx)]/y² = (−y − x²/y)/y² = −(y² + x²)/y³ = −25/y³!" },
      { type: "Conceptual", topic: "Logarithmic Differentiation for xˣ", diff: "hard",
        prompt: "How do you differentiate y = xˣ (variable in BOTH base and exponent)?",
        ans: "Take ln of both sides (ln y = x ln x), differentiate implicitly → y' = xˣ(ln x + 1)",
        wrong: ["Apply Power Rule: x · xˣ⁻¹ = xˣ", "Apply Exponential Rule: xˣ ln x", "It cannot be differentiated"],
        explanation: "When BOTH base and exponent contain x, use logarithmic differentiation: y'/y = 1·ln x + x(1/x) = ln x + 1!" },
      { type: "Conceptual", topic: "Derivative of sin²(3x) Triple Chain", diff: "medium",
        prompt: "Apply the double Chain Rule to find d/dx [ sin²(3x) ].",
        ans: "6 sin(3x) cos(3x)",
        wrong: ["2 sin(3x) cos(3x)", "6 cos²(3x)", "3 sin(3x) cos(3x)"],
        explanation: "Outer power (2 sin(3x)) × middle trig (cos(3x)) × inner linear (3) = 6 sin(3x) cos(3x)!" },
      { type: "Conceptual", topic: "Logarithm Base a ≠ e", diff: "medium",
        prompt: "What is d/dx [ log₁₀(x) ]?",
        ans: "1 / (x · ln 10)",
        wrong: ["1 / x", "ln(10) / x", "10 / x"],
        explanation: "Rewrite log₁₀(x) = ln(x) / ln(10), so its derivative is 1 / (x ln 10)." },
      { type: "Graph/Table", topic: "Inverse Derivative Trap (Wrong Input!)", diff: "hard",
        prompt: "AP MCQ Trap: Table gives f(2) = 5, f'(2) = 3, f(5) = 9, f'(5) = 7. What is (f⁻¹)'(5)?",
        ans: "1/3 (find x where f(x) = 5, which is x = 2, then take 1 / f'(2) = 1/3!)",
        wrong: ["1/7", "1/5", "3"],
        explanation: "Don't plug 5 into f'(5)! Ask: WHICH x gives f(x) = 5? Since f(2) = 5, (f⁻¹)'(5) = 1 / f'(2) = 1/3!" },
    ],
    [
      // Gen 1: Table Chain Rule (f(g(x)))'(a) = f'(g(a)) * g'(a)
      (r) => {
        const ga = pickAt([3, 4, 2, 5, 1, 3, 4, 2, 6, 5], r);
        const gpa = pickAt([2, -3, 5, 4, -2, 6, 3, -4, 2, -5], r);
        const fpga = pickAt([4, 5, -2, 3, 7, -1, 4, 3, -5, 2], r);
        const fpa = pickAt([9, 8, 6, -7, 1, 4, -2, 5, 3, 8], r); // distractor!
        const ans = fpga * gpa;
        return {
          type: "Graph/Table", topic: "Chain Rule from Tables (AP Style)", diff: diffByRound(r),
          prompt: `Let h(x) = f(g(x)). Given g(2) = ${ga}, g'(2) = ${gpa}, f'(2) = ${fpa}, and f'(${ga}) = ${fpga}, find h'(2).`,
          ans: `${ans}`,
          wrong: [`${fpa * gpa}`, `${fpga}`, `${fpga + gpa}`],
          explanation: `h'(2) = f'(g(2))·g'(2) = f'(${ga})·(${gpa}) = (${fpga})(${gpa}) = ${ans} (notice f'(2) is a classic AP distractor!).`
        };
      },
      // Gen 2: Inverse function derivative (f^-1)'(b)
      (r) => {
        const a = pickAt([2, 3, 1, 4, 2, 5, 1, 3, 2, 4], r);
        const b = pickAt([6, 8, 5, 10, 7, 12, 4, 9, 11, 3], r);
        const fpa = pickAt([4, 5, 3, 7, 6, 8, 2, 9, 5, 11], r);
        const fpb = pickAt([9, 2, 8, 3, 4, 5, 7, 6, 3, 2], r);
        return {
          type: "Graph/Table", topic: "Derivative of Inverse Function", diff: diffByRound(r),
          prompt: `A strictly increasing differentiable function satisfies f(${a}) = ${b}, f'(${a}) = ${fpa}, and f'(${b}) = ${fpb}. Find (f⁻¹)'(${b}).`,
          ans: `1/${fpa}`,
          wrong: [`1/${fpb}`, `${fpa}`, `−1/${fpa}`],
          explanation: `Since f(${a}) = ${b}, f⁻¹(${b}) = ${a}. Therefore (f⁻¹)'(${b}) = 1 / f'(${a}) = 1/${fpa}.`
        };
      },
      // Gen 3: Power chain rule d/dx [(ax + b)^n] at x0
      (r) => {
        const a = pickAt([2, 3, 2, 4, 3, 2, 5, 2, 3, 4], r);
        const n = pickAt([3, 3, 4, 2, 3, 5, 2, 4, 3, 2], r);
        const b = pickAt([1, -2, -1, 1, -5, -1, -4, 0, -2, -3], r);
        const x0 = pickAt([0, 1, 1, 0, 2, 1, 1, 1, 1, 1], r);
        const inner = a * x0 + b;
        const ans = n * Math.pow(inner, n - 1) * a;
        return {
          type: "Numerical", topic: "Chain Rule on Powers", diff: diffByRound(r),
          prompt: `Compute f'(${x0}) for f(x) = (${a}x ${b >= 0 ? "+ " + b : "− " + Math.abs(b)})^${n}.`,
          ans: `${ans}`,
          wrong: [`${n * Math.pow(inner, n - 1)}`, `${Math.pow(inner, n)}`, `${ans + a}`],
          explanation: `f'(x) = ${n}(${a}x ${b >= 0 ? "+ " + b : "− " + Math.abs(b)})^${n - 1} · ${a}. At x = ${x0}: ${n}(${inner})^${n - 1}(${a}) = ${ans}.`
        };
      },
      // Gen 4: Circle implicit slope dy/dx = -x/y
      (r) => {
        const pts = [[3, 4], [4, 3], [-3, 4], [3, -4], [5, 12], [12, 5], [6, 8], [8, 6], [-6, 8], [8, -6]];
        const [x0, y0] = pickAt(pts, r);
        const R2 = x0 * x0 + y0 * y0;
        const slope = -x0 / y0;
        return {
          type: "Numerical", topic: "Implicit Differentiation (Circle Tangent)", diff: diffByRound(r),
          prompt: `Find the exact slope dy/dx of the circle x² + y² = ${R2} at the point (${x0}, ${y0}).`,
          ans: `${slope.toFixed(2)}`,
          wrong: [`${(-slope).toFixed(2)}`, `${(y0 / x0).toFixed(2)}`, `${(-y0 / x0).toFixed(2)}`],
          explanation: `2x + 2y(dy/dx) = 0 → dy/dx = −x/y = −(${x0})/${y0} = ${slope.toFixed(2)}.`
        };
      },
      // Gen 5: Exponential chain rule d/dx [c e^(kx)] at x = 0
      (r) => {
        const c = pickAt([2, 3, 4, 5, 2, 6, 3, 4, 5, 7], r);
        const k = pickAt([3, 4, -2, 3, 5, -3, 6, 2, -4, 3], r);
        const ans = c * k;
        return {
          type: "Numerical", topic: "Exponential Chain Rule", diff: diffByRound(r),
          prompt: `Evaluate f'(0) for f(x) = ${c}e^(${k}x).`,
          ans: `${ans}`,
          wrong: [`${c}`, `${k}`, `${c + k}`],
          explanation: `f'(x) = ${c}·(${k})e^(${k}x) = ${ans}e^(${k}x). At x = 0, e⁰ = 1 → f'(0) = ${ans}.`
        };
      },
      // Gen 6: Inverse trig chain rule d/dx [arctan(kx)] at x0
      (r) => {
        const k = pickAt([2, 3, 4, 5, 2, 3, 6, 4, 2, 5], r);
        const x0 = pickAt([0, 0, 1, 0, 1, 1, 0, 0.5, 0.5, 0.2], r);
        const den = 1 + k * k * x0 * x0;
        const val = k / den;
        return {
          type: "Numerical", topic: "Inverse Trig Chain Rule (arctan kx)", diff: diffByRound(r),
          prompt: `Compute f'(${x0}) for f(x) = arctan(${k}x).`,
          ans: `${val.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}`,
          wrong: [`${(1 / den).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}`, `${k}`, `${(k / (1 + x0 * x0)).toFixed(2)}`],
          explanation: `d/dx[arctan(${k}x)] = ${k} / (1 + (${k}x)²). Plugging x = ${x0} gives ${k} / ${den.toFixed(2).replace(/\.00$/, "")} = ${val.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}.`
        };
      },
      // Gen 7: Higher-order derivative of sin(kx)
      (r) => {
        const n = pickAt([13, 14, 15, 16, 21, 22, 23, 24, 27, 30], r);
        const cyc = ["sin(x)", "cos(x)", "−sin(x)", "−cos(x)"];
        const ans = cyc[n % 4];
        return {
          type: "Numerical", topic: "Higher-Order Derivative Cycles", diff: diffByRound(r),
          prompt: `Find the ${n}th derivative of f(x) = sin(x) using the 4-step trig cycle.`,
          ans,
          wrong: cyc.filter((c) => c !== ans),
          explanation: `${n} mod 4 = ${n % 4}, which lands on ${ans} in the cycle [sin, cos, −sin, −cos].`
        };
      },
      // Gen 8: Implicit linear + product curve xy + y^2 = c
      (r) => {
        const x0 = pickAt([1, 2, 3, 4, 2, 3, 1, 5, 4, 2], r);
        const y0 = pickAt([2, 1, 2, 1, 3, 1, 3, 1, 2, 4], r);
        const c = x0 * y0 + y0 * y0;
        const num = -y0;
        const den = x0 + 2 * y0;
        return {
          type: "Numerical", topic: "Implicit Differentiation with Product xy", diff: diffByRound(r),
          prompt: `Find dy/dx for the implicit curve xy + y² = ${c} at the point (${x0}, ${y0}).`,
          ans: `${num}/${den}`,
          wrong: [`${-num}/${den}`, `${-x0}/${2 * y0}`, `${num}/${x0 + y0}`],
          explanation: `Differentiate: y + x(dy/dx) + 2y(dy/dx) = 0 → dy/dx = −y / (x + 2y) = ${num}/${den}.`
        };
      },
      // Gen 9: ln(ax^2 + b) derivative at x = 1
      (r) => {
        const a = pickAt([2, 3, 4, 5, 1, 3, 2, 6, 4, 5], r);
        const b = pickAt([3, 1, 2, 4, 5, 7, 6, 2, 5, 3], r);
        const num = 2 * a;
        const den = a + b;
        return {
          type: "Numerical", topic: "Logarithmic Chain Rule", diff: diffByRound(r),
          prompt: `Evaluate f'(1) for f(x) = ln(${a === 1 ? "" : a}x² + ${b}).`,
          ans: `${num}/${den}`,
          wrong: [`1/${den}`, `${a}/${den}`, `${num}/${b}`],
          explanation: `f'(x) = ${2 * a}x / (${a}x² + ${b}). At x = 1: ${num}/${den}.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 4: CONTEXTUAL APPLICATIONS OF DIFFERENTIATION (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u4",
    { title: "Unit 4: Particle Motion, Related Rates, Linearization & L'Hôpital", course: "AP Calculus AB / BC", prefix: "C4-PB" },
    [
      { type: "Conceptual", topic: "Speeding Up vs. Slowing Down (AP Style)", diff: "easy",
        prompt: "AP Exam Favorite: At t = 4 s, a particle has velocity v(4) = −6 m/s and acceleration a(4) = −2 m/s². Is its speed increasing or decreasing?",
        ans: "INCREASING (speeding up because v(4) and a(4) have the SAME sign!)",
        wrong: ["Decreasing because a(4) < 0", "Decreasing because v(4) < 0", "Constant speed"],
        explanation: "AP Rubric: Speed increases whenever v(t) and a(t) share the same sign (both + or both −)!" },
      { type: "Conceptual", topic: "Particle Direction Reversal", diff: "easy",
        prompt: "When does a particle moving along the x-axis change direction?",
        ans: "At times where v(t) CHANGES SIGN (from + to − or − to +)",
        wrong: ["Whenever v(t) = 0 (even without changing sign)", "Whenever a(t) = 0", "Whenever x(t) = 0"],
        explanation: "If v(t) = (t − 2)², v(2) = 0 yet v stays positive, so the particle pauses and keeps moving right! A sign change is required." },
      { type: "Conceptual", topic: "Tangent Line Overestimate vs. Underestimate", diff: "medium",
        prompt: "AP Style Classic: A tangent line to y = f(x) at x = 2 is used to approximate f(2.3). If f''(x) < 0 (concave down) on [2, 2.3], is the tangent approximation an OVERESTIMATE or UNDERESTIMATE?",
        ans: "OVERESTIMATE (a tangent line sits ABOVE a concave-down curve!)",
        wrong: ["Underestimate", "Exact value", "Depends on whether f'(2) is positive or negative"],
        explanation: "Concavity alone decides tangent error! Concave down (f'' < 0) → tangent lies ABOVE → overestimate. Concave up (f'' > 0) → tangent lies BELOW → underestimate." },
      { type: "Conceptual", topic: "L'Hôpital's Rule Notation Trap (AP Rubric!)", diff: "medium",
        prompt: "AP Exam Warning: When applying L'Hôpital's Rule to lim_{x→0} (sin x)/x, what mistake costs you rubric credit immediately?",
        ans: "Writing '= 0/0' directly in a chain of equalities (must show lim numerator = 0 and lim denominator = 0 separately!)",
        wrong: ["Taking derivatives of top and bottom separately", "Checking continuity first", "Evaluating at x = 0 after differentiating"],
        explanation: "College Board strictly deducts linkage points for writing '= 0/0'! Always state lim(top) = 0 and lim(bottom) = 0 separately." },
      { type: "Conceptual", topic: "L'Hôpital's Rule Trap — When It Does NOT Apply!", diff: "hard",
        prompt: "Evaluate lim_{x→0} [ (x + 2) / (x + 1) ]. Can you apply L'Hôpital's Rule here?",
        ans: "NO! Direct substitution gives 2/1 = 2 (NOT indeterminate 0/0 or ∞/∞ — L'Hôpital would falsely give 1/1 = 1!)",
        wrong: ["Yes, giving 1", "Yes, giving 0", "Does not exist"],
        explanation: "ALWAYS check for 0/0 or ∞/∞ BEFORE differentiating! Applying L'Hôpital to a determinate fraction gives a wrong answer." },
      { type: "Conceptual", topic: "Related Rates — Sliding Ladder Constant Length", diff: "easy",
        prompt: "A 10 ft ladder slides down a wall so x² + y² = 100. When you differentiate implicitly with respect to time t, what is d/dt[100]?",
        ans: "0 (the ladder's length is CONSTANT, giving 2x(dx/dt) + 2y(dy/dt) = 0)",
        wrong: ["100", "20(dL/dt)", "10"],
        explanation: "Plug in CONSTANT quantities (like ladder length 10) BEFORE differentiating, and changing snapshots (like x = 6) AFTER differentiating!" },
      { type: "Conceptual", topic: "Rate-In vs. Rate-Out Maximum Amount (AP Style)", diff: "medium",
        prompt: "AP Exam Pattern: Water enters a tank at rate E(t) and drains out at rate L(t). When is the amount of water in the tank INCREASING?",
        ans: "Whenever E(t) > L(t) (Rate In exceeds Rate Out)",
        wrong: ["Whenever E'(t) > 0", "Whenever L'(t) < 0", "Whenever E(t) > 0"],
        explanation: "Total amount W(t) satisfies W'(t) = E(t) − L(t). Water rises whenever W'(t) > 0, i.e., E(t) > L(t)!" },
      { type: "Conceptual", topic: "Conical Tank Similar Triangles", diff: "medium",
        prompt: "In a conical water tank draining from the tip (V = ⅓πr²h), why do we substitute r = (R/H)h BEFORE differentiating?",
        ans: "To eliminate dr/dt using similar triangles so V depends only on h: V = ⅓π(R/H)²h³!",
        wrong: ["Because r is constant", "Because h is constant", "To avoid using π"],
        explanation: "Replacing r with a constant multiple of h turns a 2-variable product rule into a clean 1-variable power rule!" },
      { type: "Conceptual", topic: "Interpreting Units of a Derivative", diff: "easy",
        prompt: "If W(t) measures water in a tank in gallons at time t in hours, what are the units and meaning of W'(3) = −15?",
        ans: "At t = 3 hours, the amount of water in the tank is DECREASING at a rate of 15 gallons per hour",
        wrong: ["The tank holds −15 gallons at t = 3", "15 gallons left during the first 3 hours", "Water is decreasing by 15 gallons per hour²"],
        explanation: "AP Context Rule: Include the exact time (at t = 3 hr), direction (decreasing), magnitude (15), and rate units (gallons per hour)!" },
      { type: "Conceptual", topic: "Spherical Balloon Area vs. Volume Rates", diff: "medium",
        prompt: "As a spherical balloon inflates at a CONSTANT volume rate dV/dt = 10 cm³/s, how does the radius growth rate dr/dt behave as r gets larger?",
        ans: "dr/dt DECREASES (since dr/dt = (dV/dt)/(4πr²) ∝ 1/r² — same air spreads over a bigger surface!)",
        wrong: ["dr/dt stays constant", "dr/dt increases proportionally to r", "dr/dt increases proportionally to r²"],
        explanation: "From dV/dt = 4πr²(dr/dt), larger surface area 4πr² means a constant air inflow expands the radius more and more slowly!" },
      { type: "Graph/Table", topic: "Approximating f'(c) from a Table", diff: "easy",
        prompt: "A table gives temperature T(t): T(2) = 68°F, T(5) = 74°F, T(8) = 86°F. What is the best AP-accepted estimate for T'(5) using the symmetric interval [2, 8]?",
        ans: "(86 − 68) / (8 − 2) = 3.0 °F/min",
        wrong: ["74 / 5 = 14.8 °F/min", "86 − 68 = 18 °F/min", "74 °F/min"],
        explanation: "Symmetric difference quotient [T(8) − T(2)] / (8 − 2) = 18/6 = 3.0 °F/min." },
      { type: "Conceptual", topic: "Shadow Tip Speed vs. Person Speed", diff: "hard",
        prompt: "A 6 ft person walks away from an 18 ft lamppost at a constant 4 ft/s. How fast is the TIP of their shadow moving along the ground?",
        ans: "6 ft/s (similar triangles give s/6 = (x + s)/18 → s = ½x → tip position x + s = 1.5x → 1.5 × 4 = 6 ft/s!)",
        wrong: ["4 ft/s", "2 ft/s", "12 ft/s"],
        explanation: "Be careful! Shadow LENGTH grows at ds/dt = 2 ft/s, while shadow TIP moves at d(x + s)/dt = 4 + 2 = 6 ft/s!" },
    ],
    [
      // Gen 1: Sliding ladder dy/dt = -(x/y)*(dx/dt)
      (r) => {
        const trips = [[6, 8, 10], [8, 6, 10], [3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [15, 8, 17]];
        const [x, y, L] = pickAt(trips, r);
        const dxdt = pickAt([2, 3, 2, 3, 4, 2, 4, 3, 3, 2], r);
        const dydt = -(x / y) * dxdt;
        return {
          type: "Numerical", topic: "Related Rates — Sliding Ladder", diff: diffByRound(r),
          prompt: `A ${L} ft ladder leans against a wall. Its base slides away at ${dxdt} ft/s. When the base is ${x} ft from the wall (so top is ${y} ft high), what is dy/dt of the top?`,
          ans: `${dydt.toFixed(2)} ft/s`,
          wrong: [`${(-dydt).toFixed(2)} ft/s`, `${(-(y / x) * dxdt).toFixed(2)} ft/s`, `${(-dxdt).toFixed(2)} ft/s`],
          explanation: `2x(dx/dt) + 2y(dy/dt) = 0 → dy/dt = −(${x}/${y})(${dxdt}) = ${dydt.toFixed(2)} ft/s.`
        };
      },
      // Gen 2: Expanding circle area dA/dt = 2*pi*r*(dr/dt)
      (r) => {
        const rad = pickAt([3, 4, 5, 6, 7, 8, 10, 2, 9, 12], r);
        const drdt = pickAt([2, 3, 2, 4, 3, 2, 5, 4, 3, 2], r);
        const coef = 2 * rad * drdt;
        return {
          type: "Numerical", topic: "Related Rates — Expanding Ripple Area", diff: diffByRound(r),
          prompt: `A circular oil spill expands so its radius grows at ${drdt} m/min. How fast is its area growing when r = ${rad} m?`,
          ans: `${coef}π m²/min`,
          wrong: [`${rad * rad * drdt}π m²/min`, `${rad * drdt}π m²/min`, `${4 * rad * drdt}π m²/min`],
          explanation: `A = πr² → dA/dt = 2πr(dr/dt) = 2π(${rad})(${drdt}) = ${coef}π m²/min.`
        };
      },
      // Gen 3: Expanding sphere volume dV/dt = 4*pi*r^2*(dr/dt)
      (r) => {
        const rad = pickAt([2, 3, 4, 5, 2, 3, 6, 4, 5, 3], r);
        const drdt = pickAt([2, 1, 2, 1, 3, 2, 1, 3, 2, 4], r);
        const coef = 4 * rad * rad * drdt;
        return {
          type: "Numerical", topic: "Related Rates — Inflating Sphere", diff: diffByRound(r),
          prompt: `A spherical balloon inflates with dr/dt = ${drdt} cm/s. Find dV/dt at the instant r = ${rad} cm.`,
          ans: `${coef}π cm³/s`,
          wrong: [`${2 * rad * drdt}π cm³/s`, `${(4 / 3 * rad * rad * rad).toFixed(1)}π cm³/s`, `${rad * rad * drdt}π cm³/s`],
          explanation: `V = (4/3)πr³ → dV/dt = 4πr²(dr/dt) = 4π(${rad}²)(${drdt}) = ${coef}π cm³/s.`
        };
      },
      // Gen 4: Tangent line linear approximation L(x) = f(a) + f'(a)(x - a)
      (r) => {
        const fa = pickAt([5, 8, 12, -3, 10, 4, 7, 15, -2, 6], r);
        const fpa = pickAt([4, -2, 3, 5, -4, 6, 2, -3, 5, 4], r);
        const dx = pickAt([0.2, 0.1, 0.5, 0.2, 0.3, 0.1, 0.4, 0.2, 0.3, 0.5], r);
        const approx = fa + fpa * dx;
        return {
          type: "Numerical", topic: "Linearization (Tangent Approximation)", diff: diffByRound(r),
          prompt: `Given f(2) = ${fa} and f'(2) = ${fpa}, use the tangent line at x = 2 to approximate f(${(2 + dx).toFixed(1)}).`,
          ans: `${approx.toFixed(2)}`,
          wrong: [`${(fa - fpa * dx).toFixed(2)}`, `${(fa + fpa).toFixed(2)}`, `${(fpa * (2 + dx)).toFixed(2)}`],
          explanation: `L(${(2 + dx).toFixed(1)}) = f(2) + f'(2)(${dx}) = ${fa} + (${fpa})(${dx}) = ${approx.toFixed(2)}.`
        };
      },
      // Gen 5: L'Hopital 0/0 limit lim_{x->0} (e^(kx) - 1) / (mx) = k/m
      (r) => {
        const k = pickAt([4, 6, 3, 8, 5, 9, 10, 7, 12, 6], r);
        const m = pickAt([2, 2, 2, 4, 2, 3, 4, 2, 3, 5], r);
        const val = k / m;
        return {
          type: "Numerical", topic: "L'Hôpital's Rule (0/0 Form)", diff: diffByRound(r),
          prompt: `Use L'Hôpital's Rule to evaluate lim_{x→0} [ (e^(${k}x) − 1) / (${m}x) ].`,
          ans: `${val.toFixed(2).replace(/\.00$/, "")}`,
          wrong: ["0", "1", `${k}`],
          explanation: `Both numerator and denominator approach 0. Differentiate top (${k}e^(${k}x)) and bottom (${m}) → at x = 0 gives ${k}/${m} = ${val.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 6: Particle motion acceleration & speeding up check
      (r) => {
        const t = pickAt([2, 3, 1, 4, 2, 3, 1, 2, 4, 3], r);
        const b = pickAt([6, 12, 6, 18, 9, 15, 3, 12, 21, 9], r);
        // x(t) = t^3 - (b/2)t^2 -> v(t) = 3t^2 - bt -> a(t) = 6t - b
        const v = 3 * t * t - b * t;
        const a = 6 * t - b;
        return {
          type: "Numerical", topic: "Rectilinear Particle Motion (v & a)", diff: diffByRound(r),
          prompt: `A particle moves along the x-axis with velocity v(t) = 3t² − ${b}t. What is its acceleration a(${t})?`,
          ans: `${a}`,
          wrong: [`${v}`, `${3 * t - b}`, `${6 * t}`],
          explanation: `Differentiate velocity: a(t) = v'(t) = 6t − ${b}. At t = ${t}: a(${t}) = ${6 * t} − ${b} = ${a}.`
        };
      },
      // Gen 7: Expanding cube volume dV/dt = 3s^2 (ds/dt)
      (r) => {
        const s = pickAt([2, 3, 4, 5, 6, 2, 3, 4, 5, 10], r);
        const ds = pickAt([2, 2, 3, 2, 1, 5, 4, 2, 3, 1], r);
        const dV = 3 * s * s * ds;
        return {
          type: "Numerical", topic: "Related Rates — Expanding Cube", diff: diffByRound(r),
          prompt: `Each edge of a metal cube expands at ${ds} cm/s when heated. How fast is the cube's volume increasing when each edge is ${s} cm?`,
          ans: `${dV} cm³/s`,
          wrong: [`${s * s * s * ds} cm³/s`, `${6 * s * ds} cm³/s`, `${s * s * ds} cm³/s`],
          explanation: `V = s³ → dV/dt = 3s²(ds/dt) = 3(${s}²)(${ds}) = ${dV} cm³/s.`
        };
      },
      // Gen 8: Rate-in minus rate-out net rate at t0
      (r) => {
        const inR = pickAt([18, 25, 14, 30, 22, 16, 40, 28, 12, 35], r);
        const outR = pickAt([12, 32, 20, 18, 29, 10, 48, 21, 19, 25], r);
        const net = inR - outR;
        return {
          type: "AP Style/Lab", topic: "Rate-In vs. Rate-Out Net Rate (AP Style)", diff: diffByRound(r),
          prompt: `Water enters a reservoir at ${inR} gal/min and drains out at ${outR} gal/min at t = 4 min. How is the volume of water changing at t = 4 min?`,
          ans: `${net >= 0 ? "Increasing" : "Decreasing"} at ${Math.abs(net)} gal/min`,
          wrong: [`${net >= 0 ? "Decreasing" : "Increasing"} at ${Math.abs(net)} gal/min`, `Increasing at ${inR + outR} gal/min`, "Staying constant"],
          explanation: `Net rate W'(4) = Rate In − Rate Out = ${inR} − ${outR} = ${net} gal/min (${net >= 0 ? "increasing" : "decreasing"} at ${Math.abs(net)} gal/min).`
        };
      },
      // Gen 9: Square root linear approximation sqrt(a^2 + d)
      (r) => {
        const a = pickAt([2, 3, 4, 5, 6, 7, 8, 9, 10, 5], r);
        const d = pickAt([0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8, 2.0, -1.0], r);
        const approx = a + d / (2 * a);
        return {
          type: "Numerical", topic: "Tangent Approximation of √x", diff: diffByRound(r),
          prompt: `Use the tangent line to f(x) = √x at x = ${a * a} to approximate √(${(a * a + d).toFixed(1)}).`,
          ans: `${approx.toFixed(2)}`,
          wrong: [`${(a + d / a).toFixed(2)}`, `${(a + d).toFixed(2)}`, `${(a - d / (2 * a)).toFixed(2)}`],
          explanation: `f'(${a * a}) = 1/(2√${a * a}) = 1/${2 * a}. So L = ${a} + (1/${2 * a})(${d}) = ${approx.toFixed(2)} (an overestimate since √x is concave down!).`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 5: ANALYTICAL APPLICATIONS OF DIFFERENTIATION (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u5",
    { title: "Unit 5: MVT, EVT, Curve Sketching, f' Graphs & Optimization", course: "AP Calculus AB / BC", prefix: "C5-PB" },
    [
      { type: "Conceptual", topic: "Mean Value Theorem (MVT) Hypotheses", diff: "easy",
        prompt: "AP Rubric: To apply the Mean Value Theorem on [a, b] to guarantee f'(c) = [f(b) − f(a)]/(b − a), which TWO hypotheses MUST be stated?",
        ans: "f is continuous on the closed interval [a, b] AND differentiable on the open interval (a, b)",
        wrong: ["f is continuous on [a, b] only", "f(a) = f(b) only", "f''(x) exists on [a, b]"],
        explanation: "Unlike IVT (continuity only), MVT strictly requires continuity on [a, b] AND differentiability on (a, b)!" },
      { type: "Conceptual", topic: "Reading Local Maxima from Graph of f'", diff: "easy",
        prompt: "AP Exam Staple: Given the graph of the DERIVATIVE f'(x), where does the original function f(x) have a local MAXIMUM?",
        ans: "Where f'(x) crosses the x-axis from POSITIVE to NEGATIVE",
        wrong: ["At the highest peak of the f' graph", "Where f'(x) crosses from negative to positive", "Where f'(x) has a horizontal tangent"],
        explanation: "NEVER pick peaks of f'! Peaks of f' are inflection points of f. Local max of f occurs where f' changes sign + → −!" },
      { type: "Conceptual", topic: "Reading Inflection Points from Graph of f'", diff: "easy",
        prompt: "Given the graph of f'(x), where does the original function f(x) have a POINT OF INFLECTION?",
        ans: "Where f'(x) changes from increasing to decreasing (or vice versa) — i.e., local extrema of f'!",
        wrong: ["Where f'(x) = 0", "Where f'(x) > 0", "Where f'(x) crosses the y-axis"],
        explanation: "Inflection points occur where f'' changes sign, which is where the slope of f' changes sign (peaks and valleys of f'!)." },
      { type: "Conceptual", topic: "Critical Numbers Include Undefined f'", diff: "medium",
        prompt: "What is the exact definition of a CRITICAL NUMBER c of a function f (where c is in the domain of f)?",
        ans: "f'(c) = 0 OR f'(c) is undefined",
        wrong: ["f'(c) = 0 only", "f''(c) = 0", "f(c) = 0"],
        explanation: "Always check BOTH f'(c) = 0 and where f'(c) DNE (like sharp corners or cusps, e.g., x^(2/3) at x = 0!)." },
      { type: "Conceptual", topic: "Candidates Test for Absolute Extrema (EVT)", diff: "easy",
        prompt: "AP Exam Essential: To find the ABSOLUTE maximum and minimum of a continuous function f on a closed interval [a, b], what values must you compare?",
        ans: "Evaluate f(x) at ALL critical numbers in (a, b) AND at BOTH endpoints x = a and x = b!",
        wrong: ["Only where f'(x) = 0", "Only at the endpoints a and b", "Only where f''(x) = 0"],
        explanation: "By the Extreme Value Theorem (Candidates Test), absolute extrema on [a, b] MUST occur at an interior critical point or an endpoint!" },
      { type: "Conceptual", topic: "Second Derivative Test for Local Extrema", diff: "easy",
        prompt: "Suppose f'(4) = 0 and f''(4) = −7. What does the Second Derivative Test conclude at x = 4?",
        ans: "Local MAXIMUM (horizontal tangent + concave down like an upside-down frown!)",
        wrong: ["Local minimum", "Point of inflection", "Test is inconclusive"],
        explanation: "f'(4) = 0 with f''(4) < 0 (concave down) guarantees a local maximum! (If f''(4) = 0, the test is inconclusive — fall back to 1st Derivative Test.)" },
      { type: "Conceptual", topic: "Inflection Point Trap (f'' = 0 Without Sign Change)", diff: "medium",
        prompt: "For f(x) = x⁴, we have f''(0) = 0. Does f have an inflection point at x = 0?",
        ans: "NO! f''(x) = 12x² stays ≥ 0 on both sides of 0 — concavity NEVER changes sign!",
        wrong: ["Yes, because f''(0) = 0", "Yes, because f'(0) = 0", "Cannot determine"],
        explanation: "Just like extrema need f' to CHANGE sign, inflection points strictly require f'' to CHANGE sign!" },
      { type: "Conceptual", topic: "Rolle's Theorem Special Case", diff: "easy",
        prompt: "If f is continuous on [1, 5], differentiable on (1, 5), and f(1) = f(5) = 9, what does Rolle's Theorem guarantee?",
        ans: "There exists at least one c in (1, 5) where f'(c) = 0",
        wrong: ["f(c) = 0 somewhere in (1, 5)", "f''(c) = 0 somewhere in (1, 5)", "f is constant on [1, 5]"],
        explanation: "Rolle's Theorem is MVT with equal endpoints: [f(5) − f(1)]/4 = 0 → f'(c) = 0 for some c in (1, 5)." },
      { type: "Conceptual", topic: "Global Extrema Justification on Open Interval", diff: "hard",
        prompt: "AP Justification: On (0, ∞), f has ONLY ONE critical number x = 3, with f'(x) < 0 for 0 < x < 3 and f'(x) > 0 for x > 3. Why is x = 3 the ABSOLUTE minimum?",
        ans: "Because f decreases on the ENTIRE interval (0, 3) and increases on the ENTIRE interval (3, ∞) — a single local sign check isn't enough!",
        wrong: ["Because f'(3) = 0", "By the Intermediate Value Theorem", "Because f(0) > f(3)"],
        explanation: "AP graders require global monotonic reasoning (decreasing everywhere left of 3, increasing everywhere right of 3) to justify an absolute extremum on an open interval!" },
      { type: "Graph/Table", topic: "Reading f' Table for MVT on f'", diff: "hard",
        prompt: "A twice-differentiable function f has f'(1) = 4 and f'(5) = 4. Which theorem guarantees f''(c) = 0 for some c in (1, 5)?",
        ans: "Mean Value Theorem (or Rolle's Theorem) applied to f'(x) on [1, 5]!",
        wrong: ["Intermediate Value Theorem on f", "Extreme Value Theorem on f", "Fundamental Theorem of Calculus"],
        explanation: "Since f' is continuous on [1, 5] and differentiable on (1, 5) with f'(1) = f'(5), MVT on f' guarantees f''(c) = (4 − 4)/4 = 0!" },
      { type: "Conceptual", topic: "River-Side Rectangular Fence Optimization", diff: "medium",
        prompt: "You have L feet of fencing to enclose a 3-sided rectangular pasture along a straight river (no fence along the water). What ratio of length (parallel to river) to width maximizes area?",
        ans: "Length = 2 × Width (half the fence goes parallel to the river, and a quarter to each side!)",
        wrong: ["A perfect square (Length = Width)", "Length = 3 × Width", "Width = 2 × Length"],
        explanation: "Maximize A = x(L − 2x) → A' = L − 4x = 0 → x = L/4 and y = L/2 = 2x!" },
      { type: "Conceptual", topic: "Decreasing & Concave Up Meaning", diff: "easy",
        prompt: "If a function f(x) is decreasing and concave up on (2, 5), what are the signs of f'(x) and f''(x)?",
        ans: "f'(x) < 0 and f''(x) > 0",
        wrong: ["f'(x) < 0 and f''(x) < 0", "f'(x) > 0 and f''(x) > 0", "f'(x) > 0 and f''(x) < 0"],
        explanation: "Decreasing means f' < 0; concave up means f'' > 0 (f' is negative but rising toward zero)." },
    ],
    [
      // Gen 1: MVT find exact c for quadratic f(x) = ax^2 + bx on [p, q] -> always midpoint (p+q)/2!
      (r) => {
        const a = pickAt([1, 2, 3, 1, 2, 4, 1, 3, 2, 5], r);
        const p = pickAt([0, 1, 2, -1, 1, 0, 2, -2, 1, 3], r);
        const q = p + pickAt([4, 6, 4, 6, 8, 4, 6, 8, 4, 6], r);
        const c = (p + q) / 2;
        return {
          type: "Numerical", topic: "Mean Value Theorem (Find c)", diff: diffByRound(r),
          prompt: `Find the exact value c guaranteed by the Mean Value Theorem for f(x) = ${a === 1 ? "" : a}x² − 3x + 2 on [${p}, ${q}].`,
          ans: `c = ${c}`,
          wrong: [`c = ${p}`, `c = ${q}`, `c = ${c + 1}`],
          explanation: `For any quadratic, the MVT tangent point is always the exact midpoint: c = (${p} + ${q})/2 = ${c}!`
        };
      },
      // Gen 2: Cubic local max/min critical points from f'(x) = 3(x-r1)(x-r2)
      (r) => {
        const r1 = pickAt([1, -1, 0, 2, -2, 1, 0, -1, 2, -3], r);
        const r2 = r1 + pickAt([2, 4, 4, 2, 6, 4, 2, 2, 4, 6], r);
        const sum = r1 + r2;
        const prod = r1 * r2;
        // f'(x) = 3x^2 - 3(r1+r2)x + 3(r1*r2): + left of r1, - between r1 & r2, + right of r2 -> local MAX at r1, local MIN at r2!
        const askMax = r % 2 === 0;
        return {
          type: "Numerical", topic: "First Derivative Test (Local Extrema)", diff: diffByRound(r),
          prompt: `Given f'(x) = 3(x ${r1 >= 0 ? "− " + r1 : "+ " + Math.abs(r1)})(x ${r2 >= 0 ? "− " + r2 : "+ " + Math.abs(r2)}), at what x-value does f have a local ${askMax ? "MAXIMUM" : "MINIMUM"}?`,
          ans: `x = ${askMax ? r1 : r2}`,
          wrong: [`x = ${askMax ? r2 : r1}`, `x = ${(sum / 2)}`, `x = ${prod}`],
          explanation: `f' changes + → − at x = ${r1} (local max) and − → + at x = ${r2} (local min)!`
        };
      },
      // Gen 3: Cubic inflection point from f(x) = x^3 - 3h x^2 + ...
      (r) => {
        const h = pickAt([2, 3, -1, 4, -2, 5, 1, -3, 6, -4], r);
        const b = -3 * h;
        return {
          type: "Numerical", topic: "Concavity & Inflection Point", diff: diffByRound(r),
          prompt: `Find the x-coordinate of the inflection point of f(x) = x³ ${b >= 0 ? "+ " + b : "− " + Math.abs(b)}x² + 7x − 1.`,
          ans: `x = ${h}`,
          wrong: [`x = ${-h}`, `x = ${2 * h}`, `x = 0`],
          explanation: `f''(x) = 6x ${2 * b >= 0 ? "+ " + 2 * b : "− " + Math.abs(2 * b)} = 0 → x = ${h} (and f'' changes sign − → +).`
        };
      },
      // Gen 4: River-side fence max area A_max = L^2 / 8
      (r) => {
        const L = pickAt([40, 80, 120, 160, 200, 60, 100, 240, 320, 400], r);
        const aMax = (L * L) / 8;
        return {
          type: "Numerical", topic: "Optimization — 3-Sided Fence Max Area", diff: diffByRound(r),
          prompt: `A farmer has ${L} m of fencing to enclose a 3-sided rectangular pen alongside a straight river. What is the MAXIMUM possible enclosed area?`,
          ans: `${aMax} m²`,
          wrong: [`${(L * L) / 16} m²`, `${(L * L) / 4} m²`, `${Math.round((L * L) / 9)} m²`],
          explanation: `Optimal dimensions are width x = L/4 = ${L / 4} m and length y = L/2 = ${L / 2} m → A_max = ${L / 4} × ${L / 2} = ${aMax} m².`
        };
      },
      // Gen 5: Candidates Test absolute max of quadratic on [a, b]
      (r) => {
        const h = pickAt([2, 3, 1, 4, 2, 3, 1, 2, 5, 3], r);
        const c = pickAt([10, 12, 8, 15, 20, 14, 9, 16, 25, 18], r);
        // f(x) = -(x - h)^2 + c on [0, h + 3] -> abs max is c at x = h; abs min at right endpoint h+3 is c - 9
        const askMax = r % 2 === 0;
        const ans = askMax ? c : c - 9;
        return {
          type: "Numerical", topic: "Candidates Test (Absolute Extrema)", diff: diffByRound(r),
          prompt: `Find the absolute ${askMax ? "MAXIMUM" : "MINIMUM"} value of f(x) = −(x − ${h})² + ${c} on the closed interval [0, ${h + 3}].`,
          ans: `${ans}`,
          wrong: [`${askMax ? c - 9 : c}`, `${c - h * h}`, `${h}`],
          explanation: `Evaluate endpoints & critical point x = ${h}: f(0) = ${c - h * h}, f(${h}) = ${c} (abs max), f(${h + 3}) = ${c - 9} (abs min).`
        };
      },
      // Gen 6: Graph of f' -> interval where f is decreasing & concave up
      (r) => {
        const r1 = pickAt([1, 2, 0, 1, 3, 2, 0, 1, 2, 4], r);
        const r2 = r1 + pickAt([4, 4, 6, 6, 4, 6, 4, 2, 4, 4], r);
        const mid = (r1 + r2) / 2;
        return {
          type: "Graph/Table", topic: "Reading f from f' (Decreasing + Concave Up)", diff: diffByRound(r),
          prompt: `Given f'(x) = (x − ${r1})(x − ${r2}), on what open interval is f(x) BOTH decreasing AND concave up?`,
          ans: `(${mid}, ${r2})`,
          wrong: [`(${r1}, ${mid})`, `(${r1}, ${r2})`, `(${r2}, ∞)`],
          explanation: `f' < 0 on (${r1}, ${r2}) and f'' = 2x − ${r1 + r2} > 0 for x > ${mid}. Their overlap is (${mid}, ${r2})!`
        };
      },
      // Gen 7: Two positive numbers summing to S maximizing product P = x(S-x)
      (r) => {
        const S = pickAt([12, 16, 20, 24, 30, 10, 18, 22, 28, 40], r);
        const maxP = (S / 2) * (S / 2);
        return {
          type: "Numerical", topic: "Optimization — Maximum Product", diff: diffByRound(r),
          prompt: `Find the maximum possible product of two positive numbers whose sum is ${S}.`,
          ans: `${maxP}`,
          wrong: [`${S * S}`, `${S * 2}`, `${maxP - 4}`],
          explanation: `Maximize P(x) = x(${S} − x): P'(x) = ${S} − 2x = 0 → x = ${S / 2}, giving max product (${S / 2})² = ${maxP}.`
        };
      },
      // Gen 8: Second Derivative Test classification
      (r) => {
        const c = pickAt([2, -3, 5, 1, 4, -2, 6, 3, -1, 7], r);
        const fpp = pickAt([-5, 6, -3, 8, -9, 4, -2, 10, -7, 3], r);
        const isMax = fpp < 0;
        return {
          type: "Graph/Table", topic: "Second Derivative Test", diff: diffByRound(r),
          prompt: `A smooth function satisfies f'(${c}) = 0 and f''(${c}) = ${fpp}. What occurs at x = ${c}?`,
          ans: isMax ? "Local maximum" : "Local minimum",
          wrong: [isMax ? "Local minimum" : "Local maximum", "Inflection point", "Vertical asymptote"],
          explanation: `With f'(${c}) = 0 and f''(${c}) = ${fpp} (${isMax ? "concave down" : "concave up"}), the Second Derivative Test guarantees a local ${isMax ? "maximum" : "minimum"}!`
        };
      },
      // Gen 9: MVT average slope check from table
      (r) => {
        const a = pickAt([1, 2, 0, 3, 1, 2, 0, 4, 2, 1], r);
        const w = pickAt([3, 4, 5, 2, 4, 3, 6, 2, 5, 4], r);
        const fa = pickAt([4, 7, -2, 5, 10, 3, -4, 8, 1, 6], r);
        const slope = pickAt([3, -2, 4, 5, -3, 6, 2, -4, 3, 5], r);
        const fb = fa + slope * w;
        return {
          type: "AP Style/Lab", topic: "MVT Guaranteed Derivative Value", diff: diffByRound(r),
          prompt: `A differentiable function f has f(${a}) = ${fa} and f(${a + w}) = ${fb}. What exact value of f'(c) is guaranteed by the Mean Value Theorem for some c in (${a}, ${a + w})?`,
          ans: `${slope}`,
          wrong: [`${fb - fa}`, `${(fa + fb) / 2}`, `${-slope}`],
          explanation: `By MVT, f'(c) = [f(${a + w}) − f(${a})] / (${a + w} − ${a}) = (${fb} − ${fa}) / ${w} = ${slope}.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 6: INTEGRATION & ACCUMULATION OF CHANGE (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u6",
    { title: "Unit 6: Riemann Sums, FTC, u-Sub, IBP & Partial Fractions", course: "AP Calculus AB / BC", prefix: "C6-PB" },
    [
      { type: "Conceptual", topic: "Left & Right Riemann Over/Underestimate", diff: "easy",
        prompt: "If f(x) is positive and STRICTLY INCREASING on [a, b], how do Left and Right Riemann sums compare to the exact integral ∫_a^b f(x) dx?",
        ans: "Left sum is an UNDERESTIMATE; Right sum is an OVERESTIMATE (depends on monotonicity, NOT concavity!)",
        wrong: ["Left is overestimate; Right is underestimate", "Depends on concavity f''", "Both are exact"],
        explanation: "Increasing/decreasing determines Left/Right Riemann error; CONCAVITY determines Trapezoidal sum error!" },
      { type: "Conceptual", topic: "Trapezoidal Sum Over/Underestimate", diff: "easy",
        prompt: "If f(x) is CONCAVE UP (f''(x) > 0) on [a, b], is a Trapezoidal sum an overestimate or underestimate of ∫_a^b f(x) dx?",
        ans: "OVERESTIMATE (secant chords sit ABOVE a concave-up curve!)",
        wrong: ["Underestimate", "Depends on whether f is increasing or decreasing", "Exact"],
        explanation: "Draw a U-shaped cup: the straight top edge of every trapezoid sits ABOVE the curve → overestimate!" },
      { type: "Conceptual", topic: "FTC Part 1 with Chain Rule", diff: "medium",
        prompt: "AP MCQ Staple: What is d/dx [ ∫_2^(x³) sin(t²) dt ]?",
        ans: "3x² · sin(x⁶) (plug upper bound x³ into integrand AND multiply by its derivative 3x²!)",
        wrong: ["sin(x⁶)", "sin(x³)", "3x² · cos(x⁶)"],
        explanation: "By FTC Part 1 + Chain Rule: d/dx ∫_a^{g(x)} f(t)dt = f(g(x))·g'(x) = sin((x³)²)·3x²!" },
      { type: "Conceptual", topic: "FTC Part 1 with Variable in LOWER Bound", diff: "medium",
        prompt: "What is d/dx [ ∫_x^5 √(t³ + 1) dt ]?",
        ans: "−√(x³ + 1) (flipping limits to put x on top introduces a negative sign!)",
        wrong: ["+√(x³ + 1)", "√(126) − √(x³ + 1)", "0"],
        explanation: "Rewrite as −∫_5^x √(t³ + 1) dt, then apply FTC Part 1 → −√(x³ + 1)!" },
      { type: "Conceptual", topic: "u-Substitution Bound Transformation Trap!", diff: "medium",
        prompt: "AP MCQ Favorite: Using u = x² + 1 to rewrite ∫_0^2 2x·f(x² + 1) dx produces which definite integral in u?",
        ans: "∫_1^5 f(u) du (transform x = 0 → u = 1 and x = 2 → u = 5!)",
        wrong: ["∫_0^2 f(u) du", "2 ∫_1^5 f(u) du", "½ ∫_1^5 f(u) du"],
        explanation: "When changing variables in a definite integral, ALWAYS convert the x-bounds into u-bounds: u(0) = 1, u(2) = 5!" },
      { type: "Conceptual", topic: "Net Change Theorem (FTC Part 2)", diff: "easy",
        prompt: "If f'(x) is continuous, what does f(1) + ∫_1^5 f'(x) dx equal?",
        ans: "f(5) (starting value + net change = ending value!)",
        wrong: ["f(5) − f(1)", "f'(5)", "f(4)"],
        explanation: "By FTC Part 2, ∫_1^5 f'(x) dx = f(5) − f(1), so adding f(1) recovers f(5)!" },
      { type: "Conceptual", topic: "Riemann Sum Limit → Definite Integral", diff: "hard",
        prompt: "AP MCQ Classic: Convert lim_{n→∞} Σ_{k=1}^n (3/n)·(2 + 3k/n)⁴ into a definite integral.",
        ans: "∫_2^5 x⁴ dx (width Δx = 3/n on interval of length 3 starting at a = 2!)",
        wrong: ["∫_0^3 x⁴ dx", "3 ∫_0^1 x⁴ dx", "∫_2^3 x⁴ dx"],
        explanation: "Identify Δx = (b − a)/n = 3/n and x_k = a + kΔx = 2 + 3k/n → a = 2, b = 5, integrand x⁴!" },
      { type: "Conceptual", topic: "Odd & Even Function Integral Shortcuts", diff: "medium",
        prompt: "Evaluate ∫_{−5}^5 (x³ cos(x) + 4) dx using symmetry.",
        ans: "40 (x³ cos x is ODD so its symmetric integral is 0, leaving ∫_{−5}^5 4 dx = 40!)",
        wrong: ["0", "20", "80"],
        explanation: "Any odd function integrates to 0 on [−a, a]! Only the constant 4 survives: 4 × (5 − (−5)) = 40." },
      { type: "Conceptual", topic: "[BC] Integration by Parts LIATE Priority", diff: "medium",
        prompt: "[BC] When evaluating ∫ x² · ln(x) dx by Integration by Parts (∫ u dv = uv − ∫ v du), which choice for u works cleanly?",
        ans: "u = ln(x) and dv = x² dx (Logs beat Algebraic polynomials in LIATE!)",
        wrong: ["u = x² and dv = ln(x) dx", "u = x and dv = x ln(x) dx", "u = x² ln(x) and dv = dx"],
        explanation: "LIATE order: Logs > Inverse trig > Algebraic > Trig > Exponential. Setting u = ln x yields du = dx/x which cancels cleanly with v = x³/3!" },
      { type: "Conceptual", topic: "[BC] Improper Integral p-Test Threshold", diff: "medium",
        prompt: "[BC] For which values of p does the improper integral ∫_1^∞ (1 / xᵖ) dx CONVERGE?",
        ans: "p > 1 ONLY (for p = 1, ln(x) → ∞ diverges; for p < 1, it diverges!)",
        wrong: ["p ≥ 1", "p > 0", "0 < p < 1"],
        explanation: "At infinity, ∫_1^∞ x⁻ᵖ dx converges iff p > 1 (and equals 1/(p − 1)!). Notice at x = 0, ∫_0^1 x⁻ᵖ dx flips: converges iff p < 1!" },
      { type: "Conceptual", topic: "[BC] Hidden Vertical Asymptote Improper Integral", diff: "hard",
        prompt: "[BC] AP Trap: Evaluate ∫_{−1}^1 (1 / x²) dx!",
        ans: "Diverges to +∞ (there is an interior vertical asymptote at x = 0 — NEVER naively plug in [−1/x] from −1 to 1 to get −2!)",
        wrong: ["−2", "0", "2"],
        explanation: "1/x² > 0 everywhere so its integral can NEVER be −2! Always check for interior discontinuities where FTC fails." },
      { type: "Graph/Table", topic: "Accumulation Function g(x) = ∫_0^x f(t) dt", diff: "medium",
        prompt: "AP Style Classic: Let g(x) = ∫_0^x f(t) dt. How are g'(x) and g''(x) related to the given graph of f?",
        ans: "g'(x) = f(x) and g''(x) = f'(x) (heights of f are slopes of g; slopes of f give concavity of g!)",
        wrong: ["g'(x) = f'(x) and g''(x) = f''(x)", "g(x) = f'(x)", "g'(x) = −f(x)"],
        explanation: "By FTC Part 1, g' = f and g'' = f'. So g increases where f > 0, has extrema where f crosses zero, and inflects at peaks/valleys of f!" },
      { type: "Conceptual", topic: "Antiderivative of 1 / (1 + x²)", diff: "easy",
        prompt: "What is ∫ [ 1 / (1 + x²) ] dx?",
        ans: "arctan(x) + C",
        wrong: ["ln(1 + x²) + C", "arcsin(x) + C", "−1 / (1 + x²)² + C"],
        explanation: "Recognize d/dx[arctan x] = 1/(1 + x²) immediately — one of the most tested AP integrals!" },
      { type: "Conceptual", topic: "Splitting Fraction / Long Division Before Integrating", diff: "medium",
        prompt: "What is the cleanest first step to evaluate ∫ [ (x² + 3) / x ] dx?",
        ans: "Split into ∫ (x + 3/x) dx = ½x² + 3 ln|x| + C",
        wrong: ["Integration by parts", "u-substitution with u = x² + 3", "Partial fractions"],
        explanation: "Whenever denominator is a single monomial, split the fraction term-by-term immediately!" },
    ],
    [
      // Gen 1: Definite polynomial integral ∫_0^b (a x^2 + c) dx
      (r) => {
        const a = pickAt([3, 6, 3, 9, 3, 6, 3, 12, 6, 3], r);
        const b = pickAt([2, 2, 3, 2, 4, 1, 2, 1, 3, 3], r);
        const c = pickAt([1, 2, -1, 3, 0, 5, 4, 2, -2, 1], r);
        const ans = (a / 3) * b * b * b + c * b;
        return {
          type: "Numerical", topic: "Definite Integral via FTC Part 2", diff: diffByRound(r),
          prompt: `Evaluate the exact definite integral ∫_0^${b} (${a}x² ${c >= 0 ? "+ " + c : "− " + Math.abs(c)}) dx.`,
          ans: `${ans}`,
          wrong: [`${a * b * b + c}`, `${ans + b}`, `${(a / 2) * b * b + c * b}`],
          explanation: `Antiderivative is ${a / 3}x³ ${c >= 0 ? "+ " + c : "− " + Math.abs(c)}x. Evaluating from 0 to ${b} gives ${ans}.`
        };
      },
      // Gen 2: Left Riemann Sum from a 4-point uneven table (AP Style!)
      (r) => {
        const y0 = pickAt([2, 4, 3, 5, 6, 1, 4, 2, 5, 3], r);
        const y1 = pickAt([5, 6, 7, 4, 8, 5, 9, 6, 3, 8], r);
        const y2 = pickAt([8, 10, 4, 9, 5, 7, 6, 10, 7, 4], r);
        const w1 = pickAt([2, 3, 2, 2, 3, 2, 4, 2, 3, 2], r);
        const w2 = pickAt([3, 2, 4, 3, 2, 3, 2, 4, 2, 3], r);
        const w3 = pickAt([2, 3, 2, 4, 2, 3, 3, 2, 4, 2], r);
        const x1 = w1, x2 = x1 + w2, x3 = x2 + w3;
        const leftSum = y0 * w1 + y1 * w2 + y2 * w3;
        return {
          type: "Graph/Table", topic: "Uneven Left Riemann Sum (AP Table Style)", diff: diffByRound(r),
          prompt: `Table values: f(0)=${y0}, f(${x1})=${y1}, f(${x2})=${y2}, f(${x3})=11. Compute the Left Riemann sum with 3 subintervals [0,${x1}], [${x1},${x2}], [${x2},${x3}].`,
          ans: `${leftSum}`,
          wrong: [`${y1 * w1 + y2 * w2 + 11 * w3}`, `${(y0 + y1 + y2) * 2}`, `${leftSum + 11}`],
          explanation: `Multiply each subinterval width by its LEFT height: ${w1}(${y0}) + ${w2}(${y1}) + ${w3}(${y2}) = ${leftSum}.`
        };
      },
      // Gen 3: Integral linearity properties
      (r) => {
        const i1 = pickAt([5, 8, -3, 6, 10, 4, -5, 7, 9, 12], r);
        const i2 = pickAt([3, -2, 7, 4, -6, 9, 8, -3, 2, -5], r);
        const c = pickAt([2, 3, 2, 4, 2, 3, 2, 3, 4, 2], r);
        const ans = c * i1 - i2;
        return {
          type: "Numerical", topic: "Definite Integral Properties", diff: diffByRound(r),
          prompt: `If ∫_1^5 f(x) dx = ${i1} and ∫_1^5 g(x) dx = ${i2}, find ∫_1^5 [${c}f(x) − g(x)] dx.`,
          ans: `${ans}`,
          wrong: [`${c * i1 + i2}`, `${i1 - i2}`, `${-ans || ans + 3}`],
          explanation: `By linearity: ${c}(${i1}) − (${i2}) = ${ans}.`
        };
      },
      // Gen 4: Net Change FTC f(b) = f(a) + ∫ f'
      (r) => {
        const fa = pickAt([4, 7, -3, 10, 5, -6, 12, 2, 8, -1], r);
        const net = pickAt([9, -5, 11, -4, 13, 8, -7, 15, -6, 10], r);
        const fb = fa + net;
        return {
          type: "Numerical", topic: "FTC Part 2 (Net Change)", diff: diffByRound(r),
          prompt: `If f(2) = ${fa} and ∫_2^6 f'(x) dx = ${net}, what is the exact value of f(6)?`,
          ans: `${fb}`,
          wrong: [`${net}`, `${fa - net}`, `${net - fa}`],
          explanation: `f(6) = f(2) + ∫_2^6 f'(x) dx = ${fa} + (${net}) = ${fb}.`
        };
      },
      // Gen 5: u-Substitution definite integral ∫_0^a 2x (x^2+1)^n dx
      (r) => {
        const a = pickAt([1, 2, 1, 2, 1, 3, 2, 3, 1, 2], r);
        const n = pickAt([2, 2, 3, 1, 4, 1, 3, 2, 5, 4], r);
        const u1 = 1, u2 = a * a + 1;
        const val = (Math.pow(u2, n + 1) - Math.pow(u1, n + 1)) / (n + 1);
        return {
          type: "Numerical", topic: "Definite Integral via u-Substitution", diff: diffByRound(r),
          prompt: `Evaluate ∫_0^${a} 2x(x² + 1)^${n} dx using u = x² + 1.`,
          ans: `${val.toFixed(2).replace(/\.00$/, "")}`,
          wrong: [`${(Math.pow(u2, n + 1) / (n + 1)).toFixed(2).replace(/\.00$/, "")}`, `${(val * 2).toFixed(2).replace(/\.00$/, "")}`, `${Math.pow(a, n + 1)}`],
          explanation: `With u = x² + 1, du = 2x dx, bounds become u = 1 to u = ${u2}: [u^${n + 1}/${n + 1}]_1^${u2} = ${val.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 6: FTC Part 1 chain rule evaluation at a point
      (r) => {
        const k = pickAt([2, 3, 4, 2, 3, 5, 2, 3, 4, 2], r);
        const x0 = pickAt([2, 1, 1, 3, 2, 1, 4, 2, 2, 3], r);
        // g(x) = ∫_0^(kx) (t + 1) dt -> g'(x) = (kx + 1) * k
        const ans = (k * x0 + 1) * k;
        return {
          type: "Numerical", topic: "FTC Part 1 with Chain Rule", diff: diffByRound(r),
          prompt: `Let g(x) = ∫_0^(${k}x) (t + 1) dt. Find g'(${x0}).`,
          ans: `${ans}`,
          wrong: [`${k * x0 + 1}`, `${x0 + 1}`, `${k * x0}`],
          explanation: `By FTC Part 1 + Chain Rule: g'(x) = (${k}x + 1)·${k}. At x = ${x0}: (${k * x0 + 1})(${k}) = ${ans}.`
        };
      },
      // Gen 7: [BC] Improper integral ∫_1^∞ c / x^p dx = c / (p - 1)
      (r) => {
        const c = pickAt([3, 4, 6, 8, 5, 10, 9, 12, 6, 15], r);
        const p = pickAt([2, 3, 4, 5, 2, 3, 4, 5, 3, 4], r);
        const ans = c / (p - 1);
        return {
          type: "Numerical", topic: "[BC] Convergent Improper Integral", diff: diffByRound(r),
          prompt: `[BC] Evaluate the improper integral ∫_1^∞ (${c} / x^${p}) dx.`,
          ans: `${ans.toFixed(2).replace(/\.00$/, "")}`,
          wrong: ["Diverges", `${(c / p).toFixed(2).replace(/\.00$/, "")}`, `${c}`],
          explanation: `Since p = ${p} > 1, it converges to ${c} / (${p} − 1) = ${ans.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 8: Trapezoidal sum for 2 equal subintervals
      (r) => {
        const y0 = pickAt([2, 4, 6, 1, 3, 5, 2, 4, 8, 0], r);
        const y1 = pickAt([6, 8, 4, 5, 7, 9, 10, 6, 4, 6], r);
        const y2 = pickAt([10, 12, 8, 9, 11, 7, 6, 10, 12, 10], r);
        const h = pickAt([2, 3, 2, 4, 2, 3, 2, 4, 3, 2], r);
        const trap = 0.5 * h * (y0 + 2 * y1 + y2);
        return {
          type: "Graph/Table", topic: "Trapezoidal Rule Approximation", diff: diffByRound(r),
          prompt: `Given f(0) = ${y0}, f(${h}) = ${y1}, f(${2 * h}) = ${y2}, compute the Trapezoidal sum on [0, ${2 * h}] with 2 equal subintervals.`,
          ans: `${trap}`,
          wrong: [`${h * (y0 + y1)}`, `${h * (y1 + y2)}`, `${0.5 * h * (y0 + y1 + y2)}`],
          explanation: `Trapezoidal sum = ½(${h})(${y0} + ${y1}) + ½(${h})(${y1} + ${y2}) = ${trap}.`
        };
      },
      // Gen 9: [BC] Partial fractions coefficient A in k / (x(x+a))
      (r) => {
        const a = pickAt([2, 3, 4, 5, 2, 3, 4, 6, 5, 2], r);
        const k = pickAt([6, 9, 8, 10, 10, 12, 16, 12, 15, 14], r);
        const A = k / a;
        return {
          type: "Numerical", topic: "[BC] Partial Fractions Decomposition", diff: diffByRound(r),
          prompt: `[BC] When decomposing ${k} / [x(x + ${a})] = A/x + B/(x + ${a}) before integrating, what is the value of A?`,
          ans: `${A}`,
          wrong: [`${-A}`, `${k}`, `${a}`],
          explanation: `Multiply through by x(x + ${a}): ${k} = A(x + ${a}) + Bx. Setting x = 0 gives ${k} = ${a}A → A = ${A} (and B = −${A}).`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 7: DIFFERENTIAL EQUATIONS (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u7",
    { title: "Unit 7: Slope Fields, Separation of Variables, Euler & Logistic", course: "AP Calculus AB / BC", prefix: "C7-PB" },
    [
      { type: "Conceptual", topic: "Slope Field Pattern — Depends Only on x vs. Only on y", diff: "easy",
        prompt: "On a slope field, all line segments along any HORIZONTAL row have the exact same slope. What does this tell you about dy/dx?",
        ans: "dy/dx depends ONLY on y (autonomous DiffEq like dy/dx = y − 2)",
        wrong: ["dy/dx depends only on x", "dy/dx is constant everywhere", "dy/dx = x + y"],
        explanation: "Identical slopes across a horizontal row (constant y) means x does not appear in dy/dx! Identical slopes down a vertical column means y does not appear." },
      { type: "Conceptual", topic: "AP Separation of Variables Rubric!", diff: "easy",
        prompt: "AP Exam Critical Rule: When solving a separable differential equation on the AP exam, what happens if you FAIL to separate variables correctly in Step 1?",
        ans: "0 out of 5 points automatically — separation of variables is a strict gatekeeping point!",
        wrong: ["Only 1 point off", "Partial credit for +C", "Full credit if final guess is close"],
        explanation: "Always separate ALL y's with dy on the left and ALL x's with dx on the right FIRST, and add +C immediately upon integrating!" },
      { type: "Conceptual", topic: "Exponential Growth Model dy/dt = ky", diff: "easy",
        prompt: "A population grows at a rate proportional to its current size: dP/dt = kP with P(0) = P₀. What is the exact general solution?",
        ans: "P(t) = P₀ · e^(kt)",
        wrong: ["P(t) = P₀ + kt", "P(t) = P₀ · t^k", "P(t) = k · e^(P₀t)"],
        explanation: "Recognizing dP/dt = kP → P(t) = P₀e^(kt) immediately saves massive time on the AP exam!" },
      { type: "Conceptual", topic: "Domain & Sign of Square Root in Particular Solution", diff: "hard",
        prompt: "When solving dy/dx = x/y with initial condition y(0) = −3, you obtain y² = x² + 9. Which branch is the particular solution?",
        ans: "y = −√(x² + 9) (must choose the NEGATIVE root to pass through y(0) = −3!)",
        wrong: ["y = +√(x² + 9)", "y = ±√(x² + 9)", "y = x − 3"],
        explanation: "A function y(x) can have only ONE branch! Always pick the + or − sign that satisfies the initial condition y(0) = −3." },
      { type: "Conceptual", topic: "[BC] Logistic Growth Fastest Rate (P = L/2)", diff: "easy",
        prompt: "[BC] A wildlife population follows the logistic model dP/dt = 0.002 P(400 − P). At what population P is the population growing FASTEST?",
        ans: "P = 200 (exactly HALF the carrying capacity L = 400!)",
        wrong: ["P = 400", "P = 100", "P = 0"],
        explanation: "Logistic growth rate dP/dt is an upside-down parabola in P peaking at the inflection point P = L/2 = 200!" },
      { type: "Conceptual", topic: "[BC] Logistic Limit as t → ∞ (Even Above L!)", diff: "medium",
        prompt: "[BC] For dP/dt = kP(1 − P/500), suppose initial population starts ABOVE carrying capacity at P(0) = 700. What is lim_{t→∞} P(t)?",
        ans: "500 (since P > 500 makes dP/dt < 0, the population decreases smoothly down to L = 500!)",
        wrong: ["∞", "0", "700"],
        explanation: "For any positive starting population P(0) > 0 (whether below OR above L), lim_{t→∞} P(t) = L = 500!" },
      { type: "Conceptual", topic: "[BC] Euler's Method Over/Underestimate", diff: "medium",
        prompt: "[BC] AP Exam Favorite: You use Euler's Method to approximate y(2) for a curve that is strictly CONCAVE UP (d²y/dx² > 0) on [0, 2]. Is Euler's approximation an overestimate or underestimate?",
        ans: "UNDERESTIMATE (Euler steps walk along tangent segments, which sit BELOW any concave-up curve!)",
        wrong: ["Overestimate", "Exact value", "Depends only on dy/dx sign"],
        explanation: "Every step of Euler's Method is a short tangent line! On a concave-up curve (d²y/dx² > 0), tangent lines lie underneath → underestimate." },
      { type: "Conceptual", topic: "Implicit Second Derivative from dy/dx", diff: "medium",
        prompt: "AP Style Classic: Given dy/dx = 2x − y, what is d²y/dx² in terms of x and y?",
        ans: "2 − dy/dx = 2 − (2x − y) = 2 − 2x + y (don't forget to substitute dy/dx back in!)",
        wrong: ["2 − 1 = 1", "2 − y", "2x − 1"],
        explanation: "Differentiating −y with respect to x yields −dy/dx, NOT −1! Substitute dy/dx = 2x − y to express d²y/dx² purely in x and y." },
      { type: "Conceptual", topic: "Newton's Law of Cooling Equilibrium", diff: "easy",
        prompt: "Hot coffee cools in a 70°F room according to dT/dt = −0.1(T − 70). As t → ∞, what happens to T(t) and dT/dt?",
        ans: "T(t) → 70°F and cooling rate dT/dt → 0",
        wrong: ["T(t) → 0°F", "dT/dt stays constant at −0.1", "T(t) drops below 70°F"],
        explanation: "The equilibrium solution where dT/dt = 0 is ambient room temperature T = 70°F." },
      { type: "Conceptual", topic: "Slope Field Zero-Slope Isocline", diff: "medium",
        prompt: "On the slope field for dy/dx = x − y, along which line are ALL slope segments completely HORIZONTAL?",
        ans: "Along the diagonal line y = x (where x − y = 0)",
        wrong: ["Along the x-axis (y = 0)", "Along the y-axis (x = 0)", "Along y = −x"],
        explanation: "Horizontal segments have slope 0: set dy/dx = x − y = 0 → y = x!" },
      { type: "Conceptual", topic: "Verifying a DiffEq Solution", diff: "easy",
        prompt: "How do you verify whether y = 3e^(2x) is a solution to dy/dx = 2y with y(0) = 3?",
        ans: "Compute dy/dx = 6e^(2x), check it equals 2y = 6e^(2x), AND check y(0) = 3e⁰ = 3",
        wrong: ["Only check y(0) = 3", "Integrate 2y directly without separating", "Check dy/dx = 0"],
        explanation: "Both the differential equation (LHS = RHS) AND the initial condition must hold!" },
      { type: "Conceptual", topic: "[BC] Disguised Logistic Equation Form", diff: "medium",
        prompt: "[BC] AP MCQ Favorite: Given dP/dt = 6P − 0.015P², what is the carrying capacity L?",
        ans: "L = 400 (factor out 6P → 6P(1 − P/400), or simply set dP/dt = 0 → P = 6 / 0.015 = 400!)",
        wrong: ["L = 6", "L = 600", "L = 200"],
        explanation: "In dP/dt = aP − bP², the non-zero equilibrium where dP/dt = 0 is ALWAYS L = a / b = 6 / 0.015 = 400!" },
    ],
    [
      // Gen 1: [BC] 2-step Euler's method for dy/dx = x + y or 2x - y
      (r) => {
        const y0 = pickAt([1, 2, 0, 3, -1, 2, 1, 4, 0, 2], r);
        const h = pickAt([0.5, 0.5, 1.0, 0.5, 1.0, 0.5, 1.0, 0.5, 0.5, 1.0], r);
        // dy/dx = x + y starting at (0, y0)
        const y1 = y0 + h * (0 + y0);
        const y2 = y1 + h * (h + y1);
        return {
          type: "Numerical", topic: "[BC] Euler's Method (2 Steps)", diff: diffByRound(r),
          prompt: `[BC] Use Euler's Method with 2 equal steps of Δx = ${h} starting at (0, ${y0}) for dy/dx = x + y to approximate y(${(2 * h).toFixed(1)}).`,
          ans: `${y2.toFixed(2)}`,
          wrong: [`${y1.toFixed(2)}`, `${(y0 + 2 * h * y0).toFixed(2)}`, `${(y2 + h).toFixed(2)}`],
          explanation: `Step 1: y(${h}) = ${y0} + ${h}(0 + ${y0}) = ${y1.toFixed(2)}. Step 2: y(${2 * h}) = ${y1.toFixed(2)} + ${h}(${h} + ${y1.toFixed(2)}) = ${y2.toFixed(2)}.`
        };
      },
      // Gen 2: Disguised logistic carrying capacity L = a / b
      (r) => {
        const a = pickAt([4, 6, 8, 5, 10, 3, 9, 12, 7, 2], r);
        const L = pickAt([200, 300, 400, 500, 1000, 600, 450, 800, 350, 250], r);
        const b = a / L;
        const askHalf = r % 2 === 1;
        return {
          type: "Numerical", topic: "[BC] Logistic Carrying Capacity & Max Growth", diff: diffByRound(r),
          prompt: `[BC] A population obeys dP/dt = ${a}P − ${b}P². At what population P is the ${askHalf ? "growth rate dP/dt MAXIMUM" : "carrying capacity L reached"}?`,
          ans: `${askHalf ? L / 2 : L}`,
          wrong: [`${askHalf ? L : L / 2}`, `${a}`, `${L * 2}`],
          explanation: `Set dP/dt = 0 → L = a/b = ${a}/${b} = ${L}. Maximum growth rate happens at L/2 = ${L / 2}!`
        };
      },
      // Gen 3: Separation of variables dy/dx = k*x*y^2 with y(0) = y0 -> find y(1)
      (r) => {
        const k = pickAt([2, 4, 2, 6, 2, 4, 2, 6, 4, 2], r);
        const invY0 = pickAt([2, 3, 4, 5, 3, 5, 6, 4, 6, 5], r);
        // -1/y = (k/2)x^2 - invY0 -> at x=1: 1/y(1) = invY0 - k/2 -> y(1) = 1 / (invY0 - k/2)
        const den = invY0 - k / 2;
        const y0Str = `1/${invY0}`;
        const ansStr = den === 1 ? "1" : `1/${den}`;
        return {
          type: "AP Style/Lab", topic: "Separation of Variables (dy/dx = kx·y²)", diff: diffByRound(r),
          prompt: `Solve dy/dx = ${k}x·y² with initial condition y(0) = ${y0Str}. What is the exact value of y(1)?`,
          ans: ansStr,
          wrong: [`1/${invY0 + k / 2}`, `${den}`, `−${ansStr}`],
          explanation: `Separate: y⁻² dy = ${k}x dx → −1/y = ${k / 2}x² + C. Using y(0) = 1/${invY0} gives C = −${invY0}, so 1/y(1) = ${invY0} − ${k / 2} = ${den} → y(1) = ${ansStr}.`
        };
      },
      // Gen 4: Find d^2y/dx^2 at a point from dy/dx = ax + by
      (r) => {
        const a = pickAt([2, 3, 4, 1, 5, 2, 3, 4, 2, 1], r);
        const b = pickAt([-1, 2, -2, 3, -1, 1, -3, 2, -2, 4], r);
        const x0 = pickAt([1, 2, 1, 0, 2, 3, 1, 1, 2, 1], r);
        const y0 = pickAt([2, 1, 3, 2, 1, 1, 2, 2, 1, 1], r);
        const dydx = a * x0 + b * y0;
        const d2 = a + b * dydx;
        return {
          type: "Numerical", topic: "Find d²y/dx² from dy/dx (AP Style)", diff: diffByRound(r),
          prompt: `Given dy/dx = ${a === 1 ? "" : a}x ${b >= 0 ? "+ " + (b === 1 ? "" : b) : "− " + (Math.abs(b) === 1 ? "" : Math.abs(b))}y, evaluate d²y/dx² at the point (${x0}, ${y0}).`,
          ans: `${d2}`,
          wrong: [`${a + b}`, `${dydx}`, `${a + b * y0}`],
          explanation: `d²y/dx² = ${a} + (${b})(dy/dx). At (${x0}, ${y0}), dy/dx = ${dydx}, so d²y/dx² = ${a} + (${b})(${dydx}) = ${d2}.`
        };
      },
      // Gen 5: Slope field evaluation at (x0, y0)
      (r) => {
        const x0 = pickAt([2, -1, 3, 2, -2, 1, 4, -3, 2, 3], r);
        const y0 = pickAt([1, 2, 1, -2, 3, -1, 2, 1, 3, -1], r);
        const m = x0 - 2 * y0;
        return {
          type: "Graph/Table", topic: "Reading Slope Field Value at a Point", diff: diffByRound(r),
          prompt: `On the slope field for dy/dx = x − 2y, what is the exact slope of the segment drawn at (${x0}, ${y0})?`,
          ans: `${m}`,
          wrong: [`${x0 + 2 * y0}`, `${2 * x0 - y0}`, `${-m || m + 2}`],
          explanation: `Plug (${x0}, ${y0}) directly into dy/dx = x − 2y: ${x0} − 2(${y0}) = ${m}.`
        };
      },
      // Gen 6: Exponential half-life / doubling time k = ln(2)/T
      (r) => {
        const P0 = pickAt([100, 200, 50, 400, 80, 120, 500, 60, 160, 300], r);
        const doublings = pickAt([2, 3, 4, 2, 3, 2, 3, 4, 2, 3], r);
        const T = pickAt([3, 4, 5, 6, 2, 5, 4, 3, 7, 6], r);
        const t = T * doublings;
        const ans = P0 * Math.pow(2, doublings);
        return {
          type: "Numerical", topic: "Exponential Growth (dy/dt = ky)", diff: diffByRound(r),
          prompt: `A bacteria colony obeys dP/dt = kP, starts at ${P0} cells, and doubles every ${T} hours. How many cells are present after ${t} hours?`,
          ans: `${ans}`,
          wrong: [`${P0 * 2 * doublings}`, `${P0 + 2 * t}`, `${ans / 2}`],
          explanation: `In ${t} hours, the colony doubles ${doublings} times: P(${t}) = ${P0} × 2^${doublings} = ${ans}.`
        };
      },
      // Gen 7: Exponential decay half-life
      (r) => {
        const N0 = pickAt([160, 320, 80, 240, 400, 640, 128, 96, 200, 480], r);
        const halves = pickAt([2, 3, 2, 3, 4, 3, 4, 2, 3, 4], r);
        const T = pickAt([5, 4, 6, 3, 2, 5, 3, 8, 4, 6], r);
        const ans = N0 / Math.pow(2, halves);
        return {
          type: "Numerical", topic: "Radioactive Decay (dN/dt = −kN)", diff: diffByRound(r),
          prompt: `A ${N0} g radioactive sample obeys dN/dt = −kN with a half-life of ${T} days. How much remains after ${T * halves} days?`,
          ans: `${ans} g`,
          wrong: [`${(N0 / halves).toFixed(1).replace(/\.0$/, "")} g`, `${ans * 2} g`, `${ans / 2} g`],
          explanation: `After ${halves} half-lives, N = ${N0} / 2^${halves} = ${ans} g.`
        };
      },
      // Gen 8: Newton's Law of Cooling initial rate
      (r) => {
        const T0 = pickAt([190, 170, 200, 150, 180, 160, 210, 140, 175, 195], r);
        const Troom = pickAt([70, 70, 80, 70, 60, 70, 70, 60, 75, 75], r);
        const k = pickAt([0.1, 0.2, 0.1, 0.25, 0.05, 0.1, 0.05, 0.2, 0.15, 0.05], r);
        const rate = -k * (T0 - Troom);
        return {
          type: "Numerical", topic: "Newton's Law of Cooling", diff: diffByRound(r),
          prompt: `Coffee at ${T0}°F sits in a ${Troom}°F room obeying dT/dt = −${k}(T − ${Troom}). What is the initial cooling rate dT/dt at t = 0?`,
          ans: `${rate.toFixed(1)} °F/min`,
          wrong: [`${(-k * T0).toFixed(1)} °F/min`, `${(-rate).toFixed(1)} °F/min`, `${(T0 - Troom).toFixed(1)} °F/min`],
          explanation: `Plug T = ${T0} directly into dT/dt = −${k}(${T0} − ${Troom}) = ${rate.toFixed(1)} °F/min.`
        };
      },
      // Gen 9: Verifying k in y = C e^(kx)
      (r) => {
        const k = pickAt([2, 3, -4, 5, -2, 6, -3, 7, -5, 4], r);
        const c = pickAt([3, 5, 2, 4, 7, 2, 6, 3, 5, 8], r);
        return {
          type: "Scaling", topic: "Verifying Exponential DiffEq Solution", diff: diffByRound(r),
          prompt: `For what constant m does y = ${c}e^(${k}x) satisfy the differential equation dy/dx = m·y?`,
          ans: `m = ${k}`,
          wrong: [`m = ${c * k}`, `m = ${c}`, `m = ${-k}`],
          explanation: `dy/dx = ${k}(${c}e^(${k}x)) = ${k}·y, so m = ${k} (independent of initial value ${c}!).`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 8: APPLICATIONS OF INTEGRATION (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u8",
    { title: "Unit 8: Average Value, Area, Cross-Sections, Disks/Washers & Arc Length", course: "AP Calculus AB / BC", prefix: "C8-PB" },
    [
      { type: "Conceptual", topic: "Average Value of a Function Formula", diff: "easy",
        prompt: "What is the exact formula for the AVERAGE VALUE of a continuous function f(x) on [a, b]?",
        ans: "[ 1 / (b − a) ] · ∫_a^b f(x) dx",
        wrong: ["[ f(b) − f(a) ] / (b − a)", "∫_a^b f(x) dx", "[ f(a) + f(b) ] / 2"],
        explanation: "Don't confuse Average VALUE (1/(b−a) ∫ f dx) with Average RATE OF CHANGE ([f(b) − f(a)]/(b − a))!" },
      { type: "Conceptual", topic: "Displacement vs. Total Distance Traveled", diff: "easy",
        prompt: "AP Exam Staple: Given velocity v(t) on [a, b], how do Displacement and Total Distance Traveled differ?",
        ans: "Displacement = ∫_a^b v(t) dt; Total Distance = ∫_a^b |v(t)| dt",
        wrong: ["Displacement = |∫ v(t) dt|; Total Distance = ∫ v(t) dt", "Both equal ∫ v(t) dt", "Total Distance = ∫ a(t) dt"],
        explanation: "Absolute value INSIDE the integral flips backward motion positive to measure total odometer distance!" },
      { type: "Conceptual", topic: "Washer Method Trap — (R² − r²) NOT (R − r)²!", diff: "easy",
        prompt: "Top AP Exam Mistake: Revolving the region between outer curve R(x) and inner curve r(x) around the x-axis produces what volume integral?",
        ans: "π ∫_a^b [ (R(x))² − (r(x))² ] dx",
        wrong: ["π ∫_a^b [ R(x) − r(x) ]² dx", "2π ∫_a^b [ R(x) − r(x) ] dx", "π ∫_a^b [ R(x) − r(x) ] dx"],
        explanation: "Square EACH radius separately BEFORE subtracting: outer disk area πR² minus inner hole area πr²!" },
      { type: "Conceptual", topic: "Shifted Axis of Revolution (y = k)", diff: "medium",
        prompt: "A region sits BELOW the horizontal line y = 5, bounded by y = f(x) on top and y = g(x) on bottom. Revolving around y = 5, what are the outer radius R(x) and inner radius r(x)?",
        ans: "Outer R(x) = 5 − g(x) (farther from y = 5!), Inner r(x) = 5 − f(x)",
        wrong: ["Outer R(x) = 5 − f(x), Inner r(x) = 5 − g(x)", "Outer R(x) = f(x) − 5, Inner r(x) = g(x) − 5", "Outer R(x) = f(x), Inner r(x) = g(x)"],
        explanation: "Always measure distance from the axis: Top minus Bottom! The curve FARTHER from y = 5 (the bottom curve g) forms the OUTER radius!" },
      { type: "Conceptual", topic: "Cross-Section Volume — Semicircles Factor (π/8)", diff: "medium",
        prompt: "AP Style Classic: A solid has base bounded by y = f(x) and y = g(x), and cross-sections perpendicular to the x-axis are SEMICIRCLES with diameter s = f(x) − g(x). What is the volume integral?",
        ans: "(π / 8) ∫_a^b [ f(x) − g(x) ]² dx (since radius r = s/2 → ½π(s/2)² = (π/8)s²!)",
        wrong: ["(π / 2) ∫_a^b [ f(x) − g(x) ]² dx", "π ∫_a^b [ f(x) − g(x) ]² dx", "(π / 4) ∫_a^b [ f(x) − g(x) ]² dx"],
        explanation: "Don't forget s is the DIAMETER! Radius = s/2, so semicircle area = ½π(s/2)² = (π/8)s²!" },
      { type: "Conceptual", topic: "Cross-Section Volume — Equilateral Triangles", diff: "medium",
        prompt: "If cross-sections perpendicular to the x-axis are EQUILATERAL TRIANGLES of side length s = f(x) − g(x), what constant sits in front of ∫ s² dx?",
        ans: "√3 / 4",
        wrong: ["1 / 2", "√3 / 2", "π / 4"],
        explanation: "Area of an equilateral triangle of side s is (√3 / 4)s²." },
      { type: "Conceptual", topic: "Horizontal Slicing (dy) Setup", diff: "easy",
        prompt: "When slicing a 2D region horizontally with thickness dy, how do you set up the area between x = g(y) (right) and x = h(y) (left) from y = c to y = d?",
        ans: "∫_c^d [ Right(y) − Left(y) ] dy",
        wrong: ["∫_c^d [ Left(y) − Right(y) ] dy", "∫_a^b [ Top(x) − Bottom(x) ] dy", "π ∫_c^d [ Right(y) ]² dy"],
        explanation: "Just like Top − Bottom for dx, horizontal slices use Right − Left for dy!" },
      { type: "Conceptual", topic: "[BC] Cartesian Arc Length Formula", diff: "easy",
        prompt: "[BC] What is the exact formula for the arc length of a smooth curve y = f(x) from x = a to x = b?",
        ans: "∫_a^b √(1 + [f'(x)]²) dx",
        wrong: ["∫_a^b √(1 + [f(x)]²) dx", "∫_a^b (1 + [f'(x)]²) dx", "2π ∫_a^b f(x)√(1 + [f'(x)]²) dx"],
        explanation: "By Pythagorean theorem ds = √(dx² + dy²) = √(1 + (dy/dx)²) dx!" },
      { type: "Conceptual", topic: "Position from Velocity + Initial Condition", diff: "easy",
        prompt: "A particle starts at x(0) = 7 and moves with velocity v(t). What is its position x(4)?",
        ans: "7 + ∫_0^4 v(t) dt (NEVER forget to add the initial position x(0) = 7!)",
        wrong: ["∫_0^4 v(t) dt", "7 + v(4) − v(0)", "7 + ∫_0^4 |v(t)| dt"],
        explanation: "∫_0^4 v(t) dt gives displacement Δx; adding initial position x(0) = 7 gives exact position x(4)!" },
      { type: "Conceptual", topic: "Square Cross-Sections (NO π!)", diff: "easy",
        prompt: "AP Trap: Cross-sections of a solid perpendicular to the x-axis are SQUARES of side s = f(x). Should your volume integral have a factor of π in front?",
        ans: "NO! Volume = ∫_a^b [f(x)]² dx (π only belongs to circular disks, washers, and semicircles!)",
        wrong: ["Yes, π ∫ [f(x)]² dx", "Yes, 2π ∫ [f(x)]² dx", "½ ∫ [f(x)]² dx"],
        explanation: "Many students automatically slap π in front of every volume integral — only circles/disks/washers have π!" },
      { type: "Conceptual", topic: "Area Between Crossing Curves", diff: "medium",
        prompt: "If f(x) and g(x) cross at x = c inside [a, b], how do you find the TOTAL positive area between them?",
        ans: "Split at the crossing point c and integrate |f(x) − g(x)| = ∫_a^c (top − bot) + ∫_c^b (new top − new bot)",
        wrong: ["Compute ∫_a^b (f(x) − g(x)) dx directly without splitting", "Take |∫_a^b (f − g) dx|", "Multiply the first half by 2"],
        explanation: "Without splitting at c (or using |f − g|), regions where g > f subtract negatively from the area!" },
      { type: "Conceptual", topic: "Average Velocity via Integral", diff: "easy",
        prompt: "For a particle with velocity v(t) on [0, 6], which expression equals its AVERAGE VELOCITY?",
        ans: "(1/6) ∫_0^6 v(t) dt (which also equals [x(6) − x(0)] / 6!)",
        wrong: ["(1/6) ∫_0^6 |v(t)| dt", "[v(6) − v(0)] / 6", "∫_0^6 v(t) dt"],
        explanation: "Average value of v(t) is (1/6)∫_0^6 v(t) dt = Δx / Δt! (Note: [v(6)−v(0)]/6 is average ACCELERATION!)" },
    ],
    [
      // Gen 1: Average value of f(x) = a*x^2 on [0, b] -> (a/3) b^2
      (r) => {
        const a = pickAt([3, 6, 3, 9, 3, 6, 12, 3, 6, 9], r);
        const b = pickAt([2, 2, 3, 2, 4, 3, 2, 5, 4, 3], r);
        const avg = (a / 3) * b * b;
        return {
          type: "Numerical", topic: "Average Value of a Function", diff: diffByRound(r),
          prompt: `Find the exact average value of f(x) = ${a}x² on the interval [0, ${b}].`,
          ans: `${avg}`,
          wrong: [`${avg * b}`, `${(a * b * b) / 2}`, `${a * b}`],
          explanation: `f_avg = (1/${b}) ∫_0^${b} ${a}x² dx = (1/${b})·(${a / 3}·${b}³) = ${avg}.`
        };
      },
      // Gen 2: Area between y = kx and y = x^2 on [0, k] -> k^3 / 6
      (r) => {
        const k = pickAt([2, 3, 4, 5, 6, 7, 8, 9, 10, 12], r);
        const num = k * k * k;
        const val = num / 6;
        return {
          type: "Numerical", topic: "Area Between Two Curves", diff: diffByRound(r),
          prompt: `Find the area of the region enclosed between y = ${k}x and y = x² (they intersect at x = 0 and x = ${k}).`,
          ans: `${val.toFixed(2).replace(/\.00$/, "")}`,
          wrong: [`${(num / 3).toFixed(2).replace(/\.00$/, "")}`, `${(num / 2).toFixed(2).replace(/\.00$/, "")}`, `${k * k}`],
          explanation: `∫_0^${k} (${k}x − x²) dx = [${k}x²/2 − x³/3]_0^${k} = ${k}³/6 = ${val.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 3: Disk method volume for y = sqrt(kx) on [0, b] -> pi * k * b^2 / 2
      (r) => {
        const k = pickAt([2, 4, 6, 2, 4, 8, 10, 6, 4, 12], r);
        const b = pickAt([2, 3, 2, 4, 5, 2, 3, 3, 4, 2], r);
        const coef = (k * b * b) / 2;
        return {
          type: "Numerical", topic: "Volume by Disk Method", diff: diffByRound(r),
          prompt: `The region under y = √(${k}x) on [0, ${b}] is revolved about the x-axis. What is the exact volume of the solid?`,
          ans: `${coef}π`,
          wrong: [`${k * b * b}π`, `${coef}`, `${((k * b * b * b) / 3).toFixed(2).replace(/\.00$/, "")}π`],
          explanation: `V = π ∫_0^${b} (√(${k}x))² dx = π ∫_0^${b} ${k}x dx = π[${k / 2 === 1 ? "" : k / 2}x²]_0^${b} = ${coef}π.`
        };
      },
      // Gen 4: Square cross-sections under y = c on [0, b] or y = x on [0, b]
      (r) => {
        const b = pickAt([3, 6, 2, 3, 4, 6, 5, 3, 7, 9], r);
        const k = pickAt([1, 1, 2, 2, 1, 2, 1, 3, 1, 1], r);
        const vol = (k * k * b * b * b) / 3;
        return {
          type: "Numerical", topic: "Volume by Square Cross-Sections", diff: diffByRound(r),
          prompt: `A solid's base is bounded by y = ${k === 1 ? "" : k}x, y = 0, and x = ${b}. Cross-sections perpendicular to the x-axis are SQUARES. Find the volume.`,
          ans: `${vol.toFixed(2).replace(/\.00$/, "")}`,
          wrong: [`${vol.toFixed(2).replace(/\.00$/, "")}π`, `${(k * b * b) / 2}`, `${(vol / 2).toFixed(2).replace(/\.00$/, "")}`],
          explanation: `No π for squares! V = ∫_0^${b} (${k}x)² dx = ${k * k}·${b}³/3 = ${vol.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 5: Displacement vs Total Distance for linear v(t) = 2t - 2a on [0, b]
      (r) => {
        const a = pickAt([2, 3, 1, 4, 2, 3, 1, 2, 3, 4], r);
        const b = a + pickAt([2, 2, 3, 2, 4, 3, 2, 3, 4, 2], r);
        // v(t) = 2(t - a): neg area from 0 to a is a^2, pos area from a to b is (b-a)^2
        const dist = a * a + (b - a) * (b - a);
        const disp = (b - a) * (b - a) - a * a;
        return {
          type: "Numerical", topic: "Total Distance Traveled (∫|v| dt)", diff: diffByRound(r),
          prompt: `A particle has velocity v(t) = 2t − ${2 * a} on [0, ${b}]. What is the TOTAL DISTANCE traveled on [0, ${b}]?`,
          ans: `${dist}`,
          wrong: [`${Math.abs(disp)}`, `${a * a}`, `${(b - a) * (b - a)}`],
          explanation: `v(t) changes sign at t = ${a}. Triangle areas: |−${a * a}| + |+${(b - a) * (b - a)}| = ${dist} (while net displacement is only ${disp}!).`
        };
      },
      // Gen 6: Position x(t) = x0 + ∫ v dt
      (r) => {
        const x0 = pickAt([5, -3, 8, 4, -6, 10, 2, -4, 7, 12], r);
        const b = pickAt([2, 3, 2, 4, 3, 2, 4, 3, 2, 3], r);
        // v(t) = 3t^2 + 2 -> ∫_0^b = b^3 + 2b
        const dx = b * b * b + 2 * b;
        const xf = x0 + dx;
        return {
          type: "Numerical", topic: "Position from Velocity + Initial Point", diff: diffByRound(r),
          prompt: `A particle starts at x(0) = ${x0} with velocity v(t) = 3t² + 2. What is its position x(${b})?`,
          ans: `${xf}`,
          wrong: [`${dx}`, `${x0 + 3 * b * b + 2}`, `${xf - 2 * b}`],
          explanation: `x(${b}) = x(0) + ∫_0^${b} (3t² + 2) dt = ${x0} + (${b}³ + ${2 * b}) = ${xf}.`
        };
      },
      // Gen 7: Washer volume between y = R and y = r (constant cylinder shell / clean powers)
      (r) => {
        const R = pickAt([3, 4, 5, 4, 5, 6, 3, 5, 6, 4], r);
        const ri = pickAt([1, 2, 3, 1, 2, 2, 2, 4, 3, 3], r);
        const w = pickAt([2, 3, 2, 4, 3, 2, 5, 2, 3, 4], r);
        const vol = (R * R - ri * ri) * w;
        return {
          type: "Numerical", topic: "Washer Method Volume (R² − r²)", diff: diffByRound(r),
          prompt: `The rectangle bounded by y = ${ri}, y = ${R}, x = 0, and x = ${w} is revolved about the x-axis. Find its exact washer volume.`,
          ans: `${vol}π`,
          wrong: [`${(R - ri) * (R - ri) * w}π`, `${R * R * w}π`, `${vol}`],
          explanation: `V = π ∫_0^${w} (${R}² − ${ri}²) dx = π(${R * R - ri * ri})(${w}) = ${vol}π (NOT (${R}−${ri})²!).`
        };
      },
      // Gen 8: [BC] Arc length of straight/clean curve y = mx + c on [0, b]
      (r) => {
        const trips = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [6, 8, 10], [8, 6, 10], [9, 12, 15], [7, 24, 25], [24, 7, 25]];
        const [a, b, c] = pickAt(trips, r);
        const dx = b;
        return {
          type: "Numerical", topic: "[BC] Arc Length Integral", diff: diffByRound(r),
          prompt: `[BC] Evaluate the arc length ∫_0^${dx} √(1 + [f'(x)]²) dx for the line f(x) = (${a}/${b})x + 7.`,
          ans: `${c}`,
          wrong: [`${a + b}`, `${a}`, `${b}`],
          explanation: `f'(x) = ${a}/${b}, so √(1 + (${a}/${b})²) = ${c}/${b}. Integrating from 0 to ${b} gives (${c}/${b})·${b} = ${c}.`
        };
      },
      // Gen 9: Shifted axis outer radius identification
      (r) => {
        const axis = pickAt([5, 6, 7, 8, 10, 4, 9, 12, 5, 8], r);
        const top = pickAt([3, 4, 5, 4, 6, 3, 5, 7, 2, 5], r);
        const bot = pickAt([1, 1, 2, 1, 2, 1, 2, 3, 0, 2], r);
        return {
          type: "AP Style/Lab", topic: "Shifted Revolution Axis (y = k)", diff: diffByRound(r),
          prompt: `A region between y = ${top} (top) and y = ${bot} (bottom) is revolved around the horizontal line y = ${axis} (above the region). What are the outer radius R and inner radius r?`,
          ans: `R = ${axis - bot}, r = ${axis - top}`,
          wrong: [`R = ${axis - top}, r = ${axis - bot}`, `R = ${top}, r = ${bot}`, `R = ${axis + top}, r = ${axis + bot}`],
          explanation: `Measure downward from y = ${axis}: the bottom curve y = ${bot} is FARTHER from y = ${axis} (R = ${axis - bot}) and y = ${top} is CLOSER (r = ${axis - top})!`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 9: PARAMETRIC, POLAR & VECTOR-VALUED FUNCTIONS [BC] (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u9",
    { title: "Unit 9 [BC]: Parametric Curves, Vectors & Polar Calculus", course: "AP Calculus BC", prefix: "C9-PB" },
    [
      { type: "Conceptual", topic: "[BC] Parametric Second Derivative Trap!", diff: "hard",
        prompt: "[BC] AP #1 Parametric Trap: Given x(t) and y(t), what is the TRUE formula for d²y/dx²?",
        ans: "[ d/dt (dy/dx) ] / (dx/dt) — NEVER forget to divide by dx/dt a SECOND time!",
        wrong: ["(d²y/dt²) / (d²x/dt²)", "d/dt (dy/dx)", "(dy/dt) / (dx/dt)²"],
        explanation: "By Chain Rule, d²y/dx² = d/dx(dy/dx) = [d/dt(dy/dx)] / (dx/dt)! Simply dividing y''/x'' is the #1 BC trap." },
      { type: "Conceptual", topic: "[BC] Horizontal vs. Vertical Parametric Tangents", diff: "easy",
        prompt: "[BC] For a smooth parametric curve (x(t), y(t)), when does a VERTICAL tangent line occur?",
        ans: "When dx/dt = 0 AND dy/dt ≠ 0",
        wrong: ["When dy/dt = 0 and dx/dt ≠ 0", "When both dx/dt = 0 and dy/dt = 0", "When x(t) = 0"],
        explanation: "dy/dx = (dy/dt)/(dx/dt) is vertical (infinite) when denominator dx/dt = 0 while numerator dy/dt ≠ 0!" },
      { type: "Conceptual", topic: "[BC] Speed vs. Velocity Vector", diff: "easy",
        prompt: "[BC] A particle moves in the xy-plane with velocity vector v(t) = ⟨x'(t), y'(t)⟩. What is its SPEED at time t?",
        ans: "√( [x'(t)]² + [y'(t)]² ) (a scalar magnitude — NEVER a vector!)",
        wrong: ["⟨x''(t), y''(t)⟩", "x'(t) + y'(t)", "y'(t) / x'(t)"],
        explanation: "Speed is the magnitude of the velocity vector: |v(t)| = √((x')² + (y')²), and total distance is ∫ |v(t)| dt!" },
      { type: "Conceptual", topic: "[BC] Polar Distance to Origin Trap (dr/dθ)", diff: "medium",
        prompt: "[BC] AP Style Classic: For a polar curve r = f(θ) with r > 0, what tells you whether the curve is moving CLOSER TO or FARTHER FROM the origin?",
        ans: "The sign of dr/dθ (if r > 0 and dr/dθ < 0, distance to origin is DECREASING!)",
        wrong: ["The sign of dy/dx", "The sign of dx/dθ", "Whether θ > π/2"],
        explanation: "When r > 0, distance to origin IS r! So dr/dθ > 0 moves away, dr/dθ < 0 moves closer (watch signs if r < 0!)." },
      { type: "Conceptual", topic: "[BC] Polar Slope dy/dx Formula", diff: "medium",
        prompt: "[BC] How do you compute the Cartesian slope dy/dx of a polar curve r = f(θ)?",
        ans: "Convert x = r cos θ, y = r sin θ and compute (dy/dθ) / (dx/dθ) using Product Rule!",
        wrong: ["Simply compute dr/dθ", "Compute (r sin θ) / (r cos θ) = tan θ", "Compute r' · tan θ"],
        explanation: "dy/dx is NOT dr/dθ! Always use x(θ) = r(θ)cos θ and y(θ) = r(θ)sin θ, then divide y'(θ) / x'(θ)." },
      { type: "Conceptual", topic: "[BC] Polar Area Formula (½ ∫ r² dθ)", diff: "easy",
        prompt: "[BC] What is the exact area enclosed by a polar curve r = f(θ) from θ = α to θ = β?",
        ans: "½ ∫_α^β [r(θ)]² dθ (triangular sectors of area ½r² dθ!)",
        wrong: ["∫_α^β r(θ) dθ", "π ∫_α^β [r(θ)]² dθ", "∫_α^β [r(θ)]² dθ"],
        explanation: "Polar sectors are skinny wedges of area ½r² dθ — don't forget the ½ and don't add a stray π!" },
      { type: "Conceptual", topic: "[BC] Area Between Two Polar Curves", diff: "medium",
        prompt: "[BC] What is the area inside outer polar curve r_out(θ) and outside inner curve r_in(θ) from α to β?",
        ans: "½ ∫_α^β [ (r_out)² − (r_in)² ] dθ",
        wrong: ["½ ∫_α^β [ r_out − r_in ]² dθ", "π ∫_α^β [ r_out² − r_in² ] dθ", "∫_α^β (r_out − r_in) dθ"],
        explanation: "Just like washers, square EACH polar radius BEFORE subtracting, with ½ in front!" },
      { type: "Conceptual", topic: "[BC] Polar Rose Petal Count Rule", diff: "easy",
        prompt: "[BC] How many petals do the polar roses r = 3 cos(4θ) and r = 3 sin(5θ) have?",
        ans: "cos(4θ) has 8 petals (even n → 2n); sin(5θ) has 5 petals (odd n → n)!",
        wrong: ["4 petals and 5 petals", "8 petals and 10 petals", "4 petals and 10 petals"],
        explanation: "For r = a cos(nθ) or a sin(nθ): odd n gives n petals (traced on [0, π]); even n gives 2n petals (traced on [0, 2π])!" },
      { type: "Conceptual", topic: "[BC] 2D Position Vector from Velocity + Start Point", diff: "easy",
        prompt: "[BC] AP Exam Pattern: A particle starts at (3, −2) at t = 0 with velocity ⟨x'(t), y'(t)⟩. How do you find its exact position at t = 4?",
        ans: "⟨ 3 + ∫_0^4 x'(t) dt ,  −2 + ∫_0^4 y'(t) dt ⟩",
        wrong: ["⟨ ∫_0^4 x'(t) dt , ∫_0^4 y'(t) dt ⟩", "⟨ 3 + x'(4), −2 + y'(4) ⟩", "⟨ 3 + ∫_0^4 |x'| dt, −2 + ∫_0^4 |y'| dt ⟩"],
        explanation: "Apply FTC component-by-component: x(4) = x(0) + ∫_0^4 x'(t) dt and y(4) = y(0) + ∫_0^4 y'(t) dt!" },
      { type: "Conceptual", topic: "[BC] Parametric Arc Length Formula", diff: "easy",
        prompt: "[BC] What integral gives the total distance traveled by a parametric particle (x(t), y(t)) from t = a to t = b?",
        ans: "∫_a^b √( [x'(t)]² + [y'(t)]² ) dt",
        wrong: ["∫_a^b √( 1 + [y'(t)/x'(t)]² ) dt", "∫_a^b [x'(t) + y'(t)] dt", "√( [x(b)−x(a)]² + [y(b)−y(a)]² )"],
        explanation: "Arc length / total distance is the integral of speed: ∫_a^b √((dx/dt)² + (dy/dt)²) dt!" },
      { type: "Conceptual", topic: "[BC] Acceleration Vector from Position Vector", diff: "easy",
        prompt: "[BC] Given position vector r(t) = ⟨t³, cos(2t)⟩, what is the acceleration vector a(t)?",
        ans: "⟨6t, −4 cos(2t)⟩ (differentiate each component twice!)",
        wrong: ["⟨3t², −2 sin(2t)⟩", "⟨6t, 4 cos(2t)⟩", "⟨6t, −2 cos(2t)⟩"],
        explanation: "v(t) = ⟨3t², −2 sin(2t)⟩ → a(t) = ⟨6t, −4 cos(2t)⟩." },
      { type: "Conceptual", topic: "[BC] Polar Area Intersection Bounds", diff: "hard",
        prompt: "[BC] To find the area inside r = 2 and outside r = 2(1 − cos θ), how do you find the integration limits α and β?",
        ans: "Set 2 = 2(1 − cos θ) → cos θ = 0 → θ = −π/2 to θ = +π/2!",
        wrong: ["Always integrate from 0 to 2π", "Set r = 0 → θ = 0 to π", "Integrate from 0 to π/4"],
        explanation: "Always solve r₁(θ) = r₂(θ) AND sketch/check which interval puts r_out > r_in!" },
    ],
    [
      // Gen 1: Parametric slope dy/dx = y'(t) / x'(t)
      (r) => {
        const a = pickAt([2, 3, 4, 2, 5, 3, 4, 2, 6, 3], r);
        const b = pickAt([3, 2, 3, 5, 2, 4, 5, 3, 2, 5], r);
        const t0 = pickAt([1, 2, 1, 2, 1, 2, 1, 3, 1, 2], r);
        // x(t) = a t^2, y(t) = b t^3 -> x'=2at, y'=3bt^2 -> dy/dx = (3b*t)/(2a)
        const num = 3 * b * t0;
        const den = 2 * a;
        return {
          type: "Numerical", topic: "[BC] Parametric Slope dy/dx", diff: diffByRound(r),
          prompt: `[BC] A curve is given by x(t) = ${a}t² and y(t) = ${b}t³. Find the exact slope dy/dx at t = ${t0}.`,
          ans: `${num}/${den} (${(num / den).toFixed(2)})`,
          wrong: [`${den}/${num}`, `${3 * b * t0 * t0}`, `${2 * a * t0}`],
          explanation: `dy/dt = ${3 * b}t² = ${3 * b * t0 * t0}, dx/dt = ${2 * a}t = ${2 * a * t0} → dy/dx = ${num}/${den}.`
        };
      },
      // Gen 2: Parametric 2nd derivative d^2y/dx^2 for x(t) = t^2, y(t) = a t^3
      (r) => {
        const a = pickAt([2, 4, 6, 2, 4, 8, 2, 6, 4, 10], r);
        const t0 = pickAt([1, 1, 2, 2, 3, 2, 3, 3, 2, 5], r);
        // dy/dx = (3a/2)t -> d/dt(dy/dx) = 3a/2 -> divide by dx/dt = 2t -> 3a / (4t)
        const val = (3 * a) / (4 * t0);
        return {
          type: "Numerical", topic: "[BC] Parametric 2nd Derivative (d²y/dx²)", diff: diffByRound(r),
          prompt: `[BC] For x(t) = t² and y(t) = ${a}t³, compute the exact second derivative d²y/dx² at t = ${t0}.`,
          ans: `${val.toFixed(2)}`,
          wrong: [`${(1.5 * a).toFixed(2)}`, `${(3 * a * t0).toFixed(2)}`, `${(val * 2).toFixed(2)}`],
          explanation: `dy/dx = ${1.5 * a}t, so d/dt(dy/dx) = ${1.5 * a}. Dividing by dx/dt = 2t = ${2 * t0} gives ${val.toFixed(2)}!`
        };
      },
      // Gen 3: Vector speed |v(t)| = sqrt(x'^2 + y'^2)
      (r) => {
        const trips = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [4, 3, 5], [12, 5, 13], [12, 16, 20], [7, 24, 25], [15, 8, 17]];
        const [vx, vy, spd] = pickAt(trips, r);
        return {
          type: "Numerical", topic: "[BC] Particle Speed from Velocity Vector", diff: diffByRound(r),
          prompt: `[BC] At t = 2, a particle has velocity vector v(2) = ⟨${vx}, −${vy}⟩. What is its speed at t = 2?`,
          ans: `${spd}`,
          wrong: [`${vx + vy}`, `${Math.abs(vx - vy)}`, `${spd * spd}`],
          explanation: `Speed = |v(2)| = √(${vx}² + (−${vy})²) = ${spd}.`
        };
      },
      // Gen 4: Vertical tangent t-value for x(t) = t^2 - 2h t
      (r) => {
        const h = pickAt([2, 3, 4, 5, 1, 6, 7, 8, -2, -3], r);
        return {
          type: "Numerical", topic: "[BC] Parametric Vertical Tangent", diff: diffByRound(r),
          prompt: `[BC] At what t-value does the curve x(t) = t² ${h >= 0 ? "− " + 2 * h : "+ " + Math.abs(2 * h)}t, y(t) = eᵗ have a VERTICAL tangent line?`,
          ans: `t = ${h}`,
          wrong: [`t = ${2 * h}`, `t = 0`, `t = ${-h}`],
          explanation: `Set dx/dt = 2t ${h >= 0 ? "− " + 2 * h : "+ " + Math.abs(2 * h)} = 0 → t = ${h} (and dy/dt = e^${h} ≠ 0!).`
        };
      },
      // Gen 5: Polar circle area r = a cos(theta) -> pi * (a/2)^2
      (r) => {
        const d = pickAt([2, 4, 6, 8, 10, 12, 14, 16, 18, 20], r);
        const rad = d / 2;
        return {
          type: "Numerical", topic: "[BC] Polar Area of Circle r = d cos θ", diff: diffByRound(r),
          prompt: `[BC] Find the exact area enclosed by the polar circle r = ${d} cos(θ) (traced once on [0, π]).`,
          ans: `${rad * rad}π`,
          wrong: [`${d * d}π`, `${(rad * rad) / 2}π`, `${d}π`],
          explanation: `r = ${d} cos θ is a circle of diameter ${d} (radius ${rad}), so Area = ½∫_0^π ${d * d} cos²θ dθ = π(${rad})² = ${rad * rad}π.`
        };
      },
      // Gen 6: Polar rose total area r = a sin(n theta)
      (r) => {
        const a = pickAt([2, 4, 6, 2, 4, 6, 8, 2, 4, 6], r);
        const n = pickAt([3, 2, 3, 4, 5, 2, 3, 6, 3, 4], r);
        // Total area of r = a sin(n theta): if n odd -> 1/4 pi a^2; if n even -> 1/2 pi a^2
        const areaCoef = n % 2 === 1 ? (a * a) / 4 : (a * a) / 2;
        return {
          type: "Numerical", topic: "[BC] Polar Rose Total Area", diff: diffByRound(r),
          prompt: `[BC] What is the total area enclosed by ALL petals of the polar rose r = ${a} sin(${n}θ)?`,
          ans: `${areaCoef}π`,
          wrong: [`${a * a}π`, `${areaCoef * 2}π`, `${areaCoef / 2}π`],
          explanation: `Odd n=${n} traces ${n} petals on [0, π] giving ¼πa²; even n=${n} traces ${2 * n} petals on [0, 2π] giving ½πa² → ${areaCoef}π.`
        };
      },
      // Gen 7: 2D position vector from velocity integration
      (r) => {
        const x0 = pickAt([2, 5, -1, 3, 4, -2, 6, 1, 7, -3], r);
        const y0 = pickAt([3, -2, 4, 1, -5, 6, 2, 8, -1, 4], r);
        const ax = pickAt([2, 4, 6, 2, 4, 2, 6, 4, 2, 6], r);
        const ay = pickAt([3, 6, 3, 9, 3, 6, 3, 6, 9, 3], r);
        // v(t) = <ax*t, ay*t^2> on [0, 2] -> dx = 2*ax, dy = (8/3)*ay
        const xf = x0 + 2 * ax;
        const yf = y0 + (8 * ay) / 3;
        return {
          type: "AP Style/Lab", topic: "[BC] Position Vector from Velocity (AP BC Style)", diff: diffByRound(r),
          prompt: `[BC] A particle starts at (${x0}, ${y0}) at t = 0 with velocity v(t) = ⟨${ax}t, ${ay}t²⟩. Find its exact position at t = 2.`,
          ans: `(${xf}, ${yf})`,
          wrong: [`(${2 * ax}, ${(8 * ay) / 3})`, `(${x0 + 2 * ax}, ${y0 + 4 * ay})`, `(${x0 + ax}, ${y0 + ay})`],
          explanation: `x(2) = ${x0} + ∫_0^2 ${ax}t dt = ${xf}; y(2) = ${y0} + ∫_0^2 ${ay}t² dt = ${yf}.`
        };
      },
      // Gen 8: Polar distance to origin dr/dtheta check
      (r) => {
        const a = pickAt([3, 4, 5, 2, 6, 4, 3, 5, 2, 4], r);
        const k = pickAt([2, 3, 2, 4, 2, 3, 4, 2, 3, 2], r);
        // r = a + k cos(theta) at theta = pi/2: r = a > 0, dr/dtheta = -k sin(pi/2) = -k < 0 -> closer!
        return {
          type: "Numerical", topic: "[BC] Polar Rate dr/dθ (Distance to Origin)", diff: diffByRound(r),
          prompt: `[BC] For the polar curve r = ${a} + ${k} cos(θ), find dr/dθ at θ = π/2 and determine if the curve is moving toward or away from the origin.`,
          ans: `dr/dθ = −${k} (moving CLOSER to origin since r = ${a} > 0 and dr/dθ < 0)`,
          wrong: [`dr/dθ = +${k} (moving farther)`, `dr/dθ = 0 (constant distance)`, `dr/dθ = −${a}`],
          explanation: `dr/dθ = −${k} sin(θ) → at π/2 equals −${k}. Since r = ${a} > 0 and dr/dθ < 0, distance to the origin is decreasing!`
        };
      },
      // Gen 9: Parametric constant-speed arc length
      (r) => {
        const R = pickAt([3, 4, 5, 6, 2, 7, 8, 9, 10, 12], r);
        const w = pickAt([2, 3, 2, 4, 5, 2, 3, 2, 4, 3], r);
        // x = R cos(wt), y = R sin(wt) on [0, pi] -> speed = R*w -> length = R*w*pi
        return {
          type: "Numerical", topic: "[BC] Parametric Arc Length (Circular Motion)", diff: diffByRound(r),
          prompt: `[BC] Find the total distance traveled by x(t) = ${R} cos(${w}t), y(t) = ${R} sin(${w}t) on [0, π].`,
          ans: `${R * w}π`,
          wrong: [`${R}π`, `${2 * R}π`, `${R * w * w}π`],
          explanation: `Speed = √((−${R * w} sin) + (${R * w} cos)²) = ${R * w} constant! Distance = ∫_0^π ${R * w} dt = ${R * w}π.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 10: INFINITE SEQUENCES & SERIES [BC] (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "calc-u10",
    { title: "Unit 10 [BC]: Convergence Tests, Power Series & Taylor Polynomials", course: "AP Calculus BC", prefix: "C10-PB" },
    [
      { type: "Conceptual", topic: "[BC] nth-Term Divergence Test Trap!", diff: "easy",
        prompt: "[BC] AP #1 Series Trap: If lim_{n→∞} a_n = 0, what can you conclude about Σ a_n?",
        ans: "INCONCLUSIVE — lim a_n = 0 is necessary, NOT sufficient (e.g., Harmonic Σ 1/n diverges even though 1/n → 0!)",
        wrong: ["The series must converge", "The series converges conditionally", "The series diverges"],
        explanation: "The nth-Term Test can ONLY prove DIVERGENCE (when lim a_n ≠ 0). It NEVER proves convergence!" },
      { type: "Conceptual", topic: "[BC] Alternating Harmonic Series Classification", diff: "easy",
        prompt: "[BC] Classify the Alternating Harmonic Series Σ_{n=1}^∞ (−1)ⁿ⁺¹ / n.",
        ans: "CONDITIONALLY CONVERGENT (converges by AST, but Σ 1/n diverges!)",
        wrong: ["Absolutely convergent", "Divergent", "Converges by geometric test"],
        explanation: "This is the textbook example of conditional convergence: alternating version converges (to ln 2), absolute version Σ 1/n diverges." },
      { type: "Conceptual", topic: "[BC] Geometric Series Convergence Condition", diff: "easy",
        prompt: "[BC] When does the geometric series Σ_{n=0}^∞ a·rⁿ converge, and what is its sum?",
        ans: "Converges iff |r| < 1, with exact sum S = a / (1 − r)",
        wrong: ["Converges iff |r| ≤ 1, sum a / (1 − r)", "Converges iff r < 1, sum a / (1 + r)", "Converges for all r"],
        explanation: "Strict inequality |r| < 1 (at r = ±1 it diverges by nth-term test!), and always use FIRST term divided by (1 − r)!" },
      { type: "Conceptual", topic: "[BC] p-Series Convergence Threshold", diff: "easy",
        prompt: "[BC] For which values of p does the p-series Σ_{n=1}^∞ 1 / nᵖ converge?",
        ans: "p > 1 strictly (p = 1 harmonic diverges; p = 2 converges to π²/6)",
        wrong: ["p ≥ 1", "p > 0", "0 < p < 1"],
        explanation: "p-series matches improper integral ∫_1^∞ dx/xᵖ: converges iff p > 1." },
      { type: "Conceptual", topic: "[BC] Ratio Test Inconclusive Case (L = 1)", diff: "easy",
        prompt: "[BC] When the Ratio Test gives L = lim |a_{n+1} / a_n| = 1, what do you conclude?",
        ans: "INCONCLUSIVE — must use another test (like p-series, Comparison, or AST; e.g., both 1/n and 1/n² give L = 1!)",
        wrong: ["Series converges conditionally", "Series diverges", "Series converges absolutely"],
        explanation: "Ratio Test proves absolute convergence for L < 1, divergence for L > 1, and tells you NOTHING when L = 1 (which is why you must test power series endpoints separately!)." },
      { type: "Conceptual", topic: "[BC] Four Must-Memorize Maclaurin Series", diff: "easy",
        prompt: "[BC] AP Exam Essential: Which Maclaurin series equals cos(x)?",
        ans: "1 − x²/2! + x⁴/4! − x⁶/6! + … (even powers with alternating signs!)",
        wrong: ["x − x³/3! + x⁵/5! − …", "1 + x + x²/2! + x³/3! + …", "1 − x + x² − x³ + …"],
        explanation: "Memorize all 4: eˣ (all terms), sin x (odd alternating), cos x (even alternating), 1/(1−x) (geometric Σ xⁿ)!" },
      { type: "Conceptual", topic: "[BC] Taylor Coefficient Formula c_n = f^(n)(c) / n!", diff: "medium",
        prompt: "[BC] AP Exam Staple: If the 4th-degree Taylor polynomial for f about x = 2 has coefficient c₄ = 5 on the (x − 2)⁴ term, what is f⁽⁴⁾(2)?",
        ans: "120 (since c₄ = f⁽⁴⁾(2) / 4! → f⁽⁴⁾(2) = 5 × 24 = 120!)",
        wrong: ["5", "5 / 24", "20"],
        explanation: "DON'T forget the factorial! c_n = f^(n)(c) / n! → f^(n)(c) = n! · c_n." },
      { type: "Conceptual", topic: "[BC] Alternating Series Error Bound Conditions", diff: "medium",
        prompt: "[BC] AP Exam Rubric: To bound |S − S_n| ≤ |a_{n+1}| using the Alternating Series Error Bound, what MUST be verified?",
        ans: "Terms alternate in sign, decrease in magnitude (|a_{k+1}| ≤ |a_k|), AND lim |a_k| = 0",
        wrong: ["Only that terms alternate", "Only that |r| < 1", "Only that f''(x) < 0"],
        explanation: "State all three AST conditions explicitly on the AP BC exam before citing the first omitted term |a_{n+1}|!" },
      { type: "Conceptual", topic: "[BC] Lagrange Error Bound Formula", diff: "hard",
        prompt: "[BC] What is the Lagrange Error Bound for a degree-n Taylor polynomial P_n(x) centered at c?",
        ans: "|R_n(x)| ≤ [ M / (n + 1)! ] · |x − c|^(n + 1), where M = max |f^(n+1)(z)| between c and x",
        wrong: ["|R_n(x)| ≤ (M / n!) · |x − c|ⁿ", "|R_n(x)| ≤ M · |x − c|", "|R_n(x)| ≤ f^(n)(c) / (n+1)!"],
        explanation: "Use the (n + 1)st derivative max M, (n + 1)!, and |x − c|^(n + 1) — one degree higher than P_n!" },
      { type: "Conceptual", topic: "[BC] Differentiating/Integrating Power Series Radius R", diff: "medium",
        prompt: "[BC] If a power series Σ c_n (x − 3)ⁿ has Radius of Convergence R = 4, what is the Radius of Convergence of its derivative Σ n c_n (x − 3)ⁿ⁻¹?",
        ans: "Still R = 4 (differentiating or integrating NEVER changes R, though endpoints can change!)",
        wrong: ["R = 3", "R = 2", "R = 8"],
        explanation: "Term-by-term differentiation/integration preserves exact radius R (only endpoints need re-testing!)." },
      { type: "Conceptual", topic: "[BC] Power Series Symmetry Around Center c", diff: "medium",
        prompt: "[BC] AP MCQ Favorite: A power series centered at x = 3 CONVERGES at x = 7 and DIVERGES at x = −3. Must it converge at x = 0?",
        ans: "YES! Converging at 7 (distance 4 from center 3) guarantees R ≥ 4, so every point strictly inside (−1, 7) — including 0 — converges!",
        wrong: ["No, it diverges at 0", "Cannot determine", "Only converges for x > 3"],
        explanation: "Convergence is symmetric about center c = 3: distance |7 − 3| = 4 gives open disk (−1, 7) ⊂ IOC!" },
      { type: "Conceptual", topic: "[BC] Radius of Convergence for eˣ, sin x, cos x", diff: "easy",
        prompt: "[BC] What is the Radius of Convergence R for the Maclaurin series of eˣ, sin(x), and cos(x)?",
        ans: "R = ∞ (all three converge for every real x ∈ (−∞, ∞)!)",
        wrong: ["R = 1", "R = π", "R = e"],
        explanation: "By the Ratio Test, the n! in the denominator forces L = 0 < 1 for EVERY x ∈ ℝ!" },
    ],
    [
      // Gen 1: Geometric series sum a / (1 - r)
      (r) => {
        const a = pickAt([4, 6, 9, 10, 12, 8, 5, 15, 3, 14], r);
        const rStrs = [
          { s: "1/2", v: 0.5 }, { s: "1/3", v: 1 / 3 }, { s: "−1/2", v: -0.5 }, { s: "1/4", v: 0.25 },
          { s: "−1/3", v: -1 / 3 }, { s: "2/3", v: 2 / 3 }, { s: "1/5", v: 0.2 }, { s: "−1/4", v: -0.25 },
          { s: "3/4", v: 0.75 }, { s: "−2/3", v: -2 / 3 }
        ];
        const rr = pickAt(rStrs, r);
        const sum = a / (1 - rr.v);
        return {
          type: "Numerical", topic: "[BC] Infinite Geometric Series Sum", diff: diffByRound(r),
          prompt: `[BC] Find the exact sum of the infinite geometric series with first term a = ${a} and common ratio r = ${rr.s}.`,
          ans: `${sum.toFixed(2).replace(/\.00$/, "")}`,
          wrong: [`${(a / (1 + rr.v)).toFixed(2).replace(/\.00$/, "")}`, `${(a / Math.abs(rr.v)).toFixed(1)}`, "Diverges"],
          explanation: `Since |r| < 1, S = a / (1 − r) = ${a} / (1 − (${rr.s})) = ${sum.toFixed(2).replace(/\.00$/, "")}.`
        };
      },
      // Gen 2: Taylor coefficient -> find f^(n)(c) = c_n * n!
      (r) => {
        const n = pickAt([3, 4, 3, 4, 5, 3, 4, 3, 4, 5], r);
        const fact = n === 3 ? 6 : n === 4 ? 24 : 120;
        const cn = pickAt([2, 3, -4, 5, 2, 7, -2, 5, 6, -1], r);
        const ans = cn * fact;
        return {
          type: "AP Style/Lab", topic: "[BC] Taylor Coefficient → Derivative Value", diff: diffByRound(r),
          prompt: `[BC] In the Taylor series for f centered at x = 1, the coefficient of (x − 1)^${n} is ${cn}. What is the exact value of f^(${n})(1)?`,
          ans: `${ans}`,
          wrong: [`${cn}`, `${(cn / fact).toFixed(4)}`, `${cn * n}`],
          explanation: `c_${n} = f^(${n})(1) / ${n}! → f^(${n})(1) = (${cn}) × ${fact} = ${ans}.`
        };
      },
      // Gen 3: Radius of Convergence of Σ (x - c)^n / k^n -> R = k
      (r) => {
        const c = pickAt([2, -3, 5, 1, -4, 3, 0, -2, 6, 4], r);
        const k = pickAt([3, 4, 5, 2, 6, 7, 8, 5, 3, 9], r);
        return {
          type: "Numerical", topic: "[BC] Radius of Convergence (Ratio Test)", diff: diffByRound(r),
          prompt: `[BC] Find the Radius of Convergence R for the power series Σ_{n=1}^∞ [ (x ${c >= 0 ? "− " + c : "+ " + Math.abs(c)})ⁿ / (n · ${k}ⁿ) ].`,
          ans: `R = ${k}`,
          wrong: [`R = 1/${k}`, `R = ${Math.abs(c) || 1}`, "R = ∞"],
          explanation: `Ratio Test gives L = |x − (${c})| / ${k} < 1 → |x − (${c})| < ${k}, so R = ${k}.`
        };
      },
      // Gen 4: Alternating Series Error Bound = first omitted term
      (r) => {
        const k = pickAt([2, 3, 4, 5, 2, 3, 4, 6, 5, 8], r);
        const nTerms = pickAt([3, 4, 3, 4, 5, 3, 4, 3, 5, 4], r);
        const nxt = nTerms + 1;
        const bound = 1 / (nxt * nxt * k);
        return {
          type: "AP Style/Lab", topic: "[BC] Alternating Series Error Bound", diff: diffByRound(r),
          prompt: `[BC] The convergent alternating series Σ_{n=1}^∞ (−1)ⁿ⁺¹ / (${k}n²) is approximated by its first ${nTerms} terms. What is the Alternating Series Error Bound?`,
          ans: `1 / ${k * nxt * nxt} (${bound.toFixed(5)})`,
          wrong: [`1 / ${k * nTerms * nTerms}`, `1 / ${k * nxt}`, `1 / ${nxt * nxt}`],
          explanation: `Error is bounded by the magnitude of the FIRST omitted term (n = ${nxt}): 1 / (${k}·${nxt}²) = 1 / ${k * nxt * nxt}.`
        };
      },
      // Gen 5: Lagrange Error Bound M * |x - c|^(n+1) / (n+1)!
      (r) => {
        const deg = pickAt([2, 3, 2, 3, 2, 3, 2, 3, 2, 3], r);
        const dx = pickAt([0.5, 0.5, 1.0, 1.0, 0.2, 0.4, 0.3, 0.6, 0.8, 0.2], r);
        const M = pickAt([6, 24, 3, 12, 6, 24, 12, 48, 9, 36], r);
        const fact = deg === 2 ? 6 : 24;
        const bound = (M * Math.pow(dx, deg + 1)) / fact;
        return {
          type: "AP Style/Lab", topic: "[BC] Lagrange Error Bound (AP BC Style)", diff: diffByRound(r),
          prompt: `[BC] A degree-${deg} Taylor polynomial centered at x = 0 approximates f(${dx}). Given max |f^(${deg + 1})(z)| ≤ ${M} on [0, ${dx}], find the Lagrange Error Bound.`,
          ans: `${bound.toFixed(4)}`,
          wrong: [`${(bound * (deg + 1)).toFixed(4)}`, `${(M * Math.pow(dx, deg) / (deg === 2 ? 2 : 6)).toFixed(4)}`, `${(M / fact).toFixed(4)}`],
          explanation: `|R_${deg}(${dx})| ≤ (${M} / ${deg + 1}!) · (${dx})^${deg + 1} = (${M}/${fact})(${Math.pow(dx, deg + 1).toFixed(4)}) = ${bound.toFixed(4)}.`
        };
      },
      // Gen 6: Limit Comparison Test p-series exponent check
      (r) => {
        const top = pickAt([1, 2, 1, 3, 2, 1, 2, 3, 1, 4], r);
        const bot = pickAt([3, 3, 2, 5, 4, 4, 3, 4, 3, 5], r);
        const effP = bot - top;
        const conv = effP > 1;
        return {
          type: "Numerical", topic: "[BC] Limit Comparison to p-Series", diff: diffByRound(r),
          prompt: `[BC] Does Σ_{n=1}^∞ (n^${top} + 5) / (n^${bot} + 3n) converge or diverge, and why?`,
          ans: conv ? `Converges — behaves like p-series 1/n^${effP} with p = ${effP} > 1` : `Diverges — behaves like p-series 1/n^${effP} with p = ${effP} ≤ 1`,
          wrong: [
            conv ? `Diverges — behaves like 1/n^${effP}` : `Converges — behaves like 1/n^${effP}`,
            "Diverges by nth-term test since limit is non-zero",
            "Converges by geometric series test"
          ],
          explanation: `Compare dominant powers: n^${top}/n^${bot} = 1/n^${effP}. Since p = ${effP} ${conv ? "> 1, it CONVERGES" : "≤ 1, it DIVERGES"} by Limit Comparison Test!`
        };
      },
      // Gen 7: Maclaurin substitution series term for e^(kx) or sin(kx)
      (r) => {
        const k = pickAt([2, 3, 4, -2, 5, -3, 6, -4, 7, -5], r);
        const isExp = r % 2 === 0;
        if (isExp) {
          const c3 = (k * k * k) / 6;
          return {
            type: "Numerical", topic: "[BC] Build Taylor Series by Substitution", diff: diffByRound(r),
            prompt: `[BC] What is the coefficient of x³ in the Maclaurin series for f(x) = e^(${k}x)?`,
            ans: `${k * k * k}/6 (${c3.toFixed(2).replace(/\.00$/, "")})`,
            wrong: [`${k}/6`, `${k * k * k}`, `${k * k}/2`],
            explanation: `Substitute ${k}x into e^u = 1 + u + u²/2! + u³/3! + … → (${k}x)³/6 = (${k * k * k}/6)x³.`
          };
        }
        return {
          type: "Numerical", topic: "[BC] Build Series from 1/(1 − u)", diff: diffByRound(r),
          prompt: `[BC] What is the coefficient of x² in the Maclaurin series for f(x) = 1 / (1 − ${k}x)?`,
          ans: `${k * k}`,
          wrong: [`${k}`, `${-k * k}`, `${k * k / 2}`],
          explanation: `1/(1 − ${k}x) = 1 + (${k}x) + (${k}x)² + … → x² coefficient is (${k})² = ${k * k}.`
        };
      },
      // Gen 8: Interval of Convergence center & radius -> open interval
      (r) => {
        const c = pickAt([3, -2, 4, 1, -5, 2, 6, -1, 5, -3], r);
        const R = pickAt([2, 3, 5, 4, 2, 6, 3, 4, 2, 5], r);
        return {
          type: "Numerical", topic: "[BC] Open Interval of Convergence", diff: diffByRound(r),
          prompt: `[BC] A power series centered at x = ${c} has Radius of Convergence R = ${R}. What is its open interval of convergence (before testing endpoints)?`,
          ans: `(${c - R}, ${c + R})`,
          wrong: [`(${-R}, ${R})`, `(${c}, ${c + R})`, `(${c - 2 * R}, ${c + 2 * R})`],
          explanation: `|x − (${c})| < ${R} unpacks cleanly to (${c} − ${R}, ${c} + ${R}) = (${c - R}, ${c + R}).`
        };
      },
      // Gen 9: Recognizing exact sum of a disguised Maclaurin series
      (r) => {
        const evals = [
          { expr: "1 + 2 + 2²/2! + 2³/3! + …", ans: "e²", w: ["2e", "sin(2)", "ln(3)"], exp: "Matches eˣ = Σ xⁿ/n! evaluated at x = 2 → e²." },
          { expr: "1 − 1/2! + 1/4! − 1/6! + …", ans: "cos(1)", w: ["sin(1)", "e⁻¹", "ln(2)"], exp: "Matches cos(x) = Σ (−1)ⁿ x^(2n)/(2n)! at x = 1 → cos(1)." },
          { expr: "π/2 − (π/2)³/3! + (π/2)⁵/5! − …", ans: "sin(π/2) = 1", w: ["cos(π/2) = 0", "e^(π/2)", "π/2"], exp: "Matches sin(x) at x = π/2 → sin(π/2) = 1." },
          { expr: "1 − 1/2 + 1/3 − 1/4 + …", ans: "ln(2)", w: ["1/2", "e", "π/4"], exp: "Matches ln(1 + x) = x − x²/2 + x³/3 − … at x = 1 → ln(2)." },
          { expr: "1 − 1/3 + 1/5 − 1/7 + …", ans: "arctan(1) = π/4", w: ["ln(2)", "sin(1)", "π/2"], exp: "Matches arctan(x) = x − x³/3 + x⁵/5 − … at x = 1 → π/4." },
          { expr: "1 + 3 + 3²/2! + 3³/3! + …", ans: "e³", w: ["3e", "cos(3)", "1/(1−3)"], exp: "Matches eˣ at x = 3 → e³." },
          { expr: "1 − 2²/2! + 2⁴/4! − 2⁶/6! + …", ans: "cos(2)", w: ["sin(2)", "e⁻²", "−cos(2)"], exp: "Matches cos(x) at x = 2 → cos(2)." },
          { expr: "1 + (−1) + (−1)²/2! + (−1)³/3! + …", ans: "e⁻¹ = 1/e", w: ["0", "cos(1)", "−e"], exp: "Matches eˣ at x = −1 → e⁻¹." },
          { expr: "π − π³/3! + π⁵/5! − …", ans: "sin(π) = 0", w: ["cos(π) = −1", "e^π", "1"], exp: "Matches sin(x) at x = π → sin(π) = 0." },
          { expr: "1 − π²/2! + π⁴/4! − …", ans: "cos(π) = −1", w: ["sin(π) = 0", "1", "e^(−π)"], exp: "Matches cos(x) at x = π → cos(π) = −1." },
        ];
        const e = pickAt(evals, r);
        return {
          type: "AP Style/Lab", topic: "[BC] Recognize Exact Sum of Maclaurin Series", diff: diffByRound(r),
          prompt: `[BC] AP MCQ Favorite: What is the exact sum of the infinite series ${e.expr}?`,
          ans: e.ans, wrong: e.w, explanation: e.exp
        };
      },
    ]
  );
})();
