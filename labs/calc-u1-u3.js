// STEMinAction — AP Calculus AB & BC Units 1–3 (29 Interactive Problems)
// Unit 1: Limits & Continuity (10) · Unit 2: Differentiation Fundamentals (10) · Unit 3: Chain, Implicit & Inverse (9)
(() => {
  const C = window.CALC_LAB;
  if (!C) return;
  const { pickD } = C;

  // =========================================================================
  // UNIT 1: LIMITS & CONTINUITY (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u1",
    num: 1,
    shortTitle: "Limits",
    title: "Limits & Continuity",
    bcOnly: false,
    sections: [
      {
        id: "u1-limits",
        tabLabel: "🎯 Graphical & Algebraic Limits",
        label: "Evaluating Limits",
        problems: [
          {
            code: "C1-L-01",
            name: "Removable Hole (Factor & Cancel)",
            build(custom) {
              const p = custom || { a: 3, k: 1 };
              const lim = 2 * p.a * p.k;
              return {
                title: "Removable Hole Limit — Factor & Cancel 0/0",
                params: p,
                sliders: [
                  { key: "a", label: "Target x = a", unit: "", min: 1, max: 6, step: 0.5 },
                  { key: "k", label: "Scale k", unit: "", min: 0.5, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>lim<sub>x→${p.a}</sub> [ ${p.k}(x² − ${(p.a * p.a).toFixed(2)}) / (x − ${p.a}) ]</strong>. Direct substitution gives <strong>0/0</strong> (an open hole!).</p>
                  <p class="prompt-question"><strong>Watch:</strong> Points approach x = ${p.a} from both left and right, converging to the exact limit <strong>L = ${lim.toFixed(1)}</strong> even though f(${p.a}) is undefined!</p>`,
                quiz: {
                  promptHTML: `When direct substitution yields <strong>0/0</strong> for a rational function, what graph feature occurs at x = a?`,
                  options: [
                    { label: "Vertical asymptote", correct: false },
                    { label: "Removable discontinuity (open hole)", correct: true },
                    { label: "Jump discontinuity", correct: false },
                    { label: "Horizontal asymptote", correct: false },
                  ],
                  correctMsg: `Spot on! Factoring out (x − ${p.a}) removes the hole and reveals lim = ${p.k}(${p.a} + ${p.a}) = ${lim.toFixed(1)}!`,
                  wrongMsg: "0/0 means a common factor (x − a) cancels out, creating a removable open hole whose limit still exists!",
                },
                solHTML: `<p class="mono-block">${p.k}(x² − ${(p.a * p.a).toFixed(2)})/(x − ${p.a}) = ${p.k}(x − ${p.a})(x + ${p.a})/(x − ${p.a}) = ${p.k}(x + ${p.a})<br />Plug in x = ${p.a}: L = ${p.k}(${2 * p.a}) = <strong>${lim.toFixed(2)}</strong></p>`,
                telemetry: (prog) => {
                  const dx = 1.6 * (1 - prog * 0.96);
                  return [
                    { label: "Left f(a − δ)", val: `${(p.k * (2 * p.a - dx)).toFixed(2)}` },
                    { label: "Right f(a + δ)", val: `${(p.k * (2 * p.a + dx)).toFixed(2)}` },
                    { label: "Exact Limit L", val: `${lim.toFixed(2)}` },
                  ];
                },
                preds: [{ label: "Limit L", val: `${lim.toFixed(2)}` }, { label: "Value f(a)", val: "Undefined (Hole)" }],
                eq: `lim_{x→${p.a}} ${p.k}(x² − ${(p.a * p.a).toFixed(2)})/(x − ${p.a}) = ${lim.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, p.a + 3, 0, lim + 6);
                  const fn = (x) => p.k * (x + p.a);
                  pl.plot(fn, "#2563eb", 3);
                  pl.dot(p.a, lim, "#dc2626", 7, true);
                  const dx = 1.6 * (1 - prog * 0.95);
                  pl.dot(p.a - dx, fn(p.a - dx), "#059669", 6);
                  pl.dot(p.a + dx, fn(p.a + dx), "#ea580c", 6);
                  g.pill(`Hole at (${p.a}, ${lim.toFixed(1)}) · Limit STILL = ${lim.toFixed(1)}!`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ a: pickD([2, 3, 4], [2, 3, 4, 5], [1.5, 2.5, 3.5, 4.5, 5.5], p.a), k: pickD([1, 2], [0.5, 1, 1.5, 2], [0.5, 1.5, 2.5, 3], p.k) }),
          },
          {
            code: "C1-L-02",
            name: "One-Sided Limits & Jumps",
            build(custom) {
              const p = custom || { c: 2, leftY: 3, rightY: 6 };
              const exists = Math.abs(p.leftY - p.rightY) < 0.05;
              return {
                title: "One-Sided Limits — Jump Discontinuity vs. Two-Sided Limit",
                params: p,
                sliders: [
                  { key: "c", label: "Split Point (c)", unit: "", min: 0, max: 4, step: 0.5 },
                  { key: "leftY", label: "Left Limit L⁻", unit: "", min: 0, max: 8, step: 0.5 },
                  { key: "rightY", label: "Right Limit L⁺", unit: "", min: 0, max: 8, step: 0.5 },
                ],
                promptHTML: `<p>For a piecewise function split at <strong>x = ${p.c}</strong>, the left-hand limit is <strong>${p.leftY}</strong> and the right-hand limit is <strong>${p.rightY}</strong>.</p>
                  <p class="prompt-question"><strong>Check:</strong> Does the two-sided limit <strong>lim<sub>x→${p.c}</sub> f(x)</strong> exist? Try matching L⁻ and L⁺!</p>`,
                quiz: {
                  promptHTML: `When does a two-sided limit <strong>lim<sub>x→c</sub> f(x)</strong> exist?`,
                  options: [
                    { label: "Whenever f(c) is defined", correct: false },
                    { label: "Only when lim(x→c⁻) f(x) = lim(x→c⁺) f(x)", correct: true },
                    { label: "Whenever the slope is positive", correct: false },
                    { label: "Only for polynomials", correct: false },
                  ],
                  correctMsg: "Yes! A two-sided limit exists if and only if both one-sided limits exist and are equal!",
                  wrongMsg: "Left and right limits must match! If L⁻ ≠ L⁺, there is a jump and the two-sided limit DNE.",
                },
                solHTML: `<p class="mono-block">lim<sub>x→${p.c}⁻</sub> f(x) = ${p.leftY} · lim<sub>x→${p.c}⁺</sub> f(x) = ${p.rightY}<br />Two-sided limit: <strong>${exists ? p.leftY : "DNE (Jump of " + Math.abs(p.rightY - p.leftY).toFixed(1) + ")"}</strong></p>`,
                telemetry: () => [
                  { label: "Left lim (c⁻)", val: `${p.leftY}` },
                  { label: "Right lim (c⁺)", val: `${p.rightY}` },
                  { label: "Two-Sided lim", val: exists ? `${p.leftY}` : "DNE" },
                ],
                preds: [{ label: "Two-Sided Limit", val: exists ? `${p.leftY}` : "DNE" }, { label: "Jump Gap", val: `${Math.abs(p.rightY - p.leftY).toFixed(1)}` }],
                eq: exists ? `L⁻ = L⁺ = ${p.leftY} → Limit EXISTS!` : `L⁻ (${p.leftY}) ≠ L⁺ (${p.rightY}) → Limit DNE!`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-2, 6, -1, 10);
                  const fL = (x) => p.leftY - 0.5 * (p.c - x);
                  const fR = (x) => p.rightY + 0.4 * (x - p.c);
                  pl.plot(fL, "#2563eb", 3, [], -2, p.c);
                  pl.plot(fR, "#ea580c", 3, [], p.c, 6);
                  pl.dot(p.c, p.leftY, "#2563eb", 6, false);
                  pl.dot(p.c, p.rightY, "#ea580c", 6, true);
                  const d = 1.6 * (1 - prog * 0.92);
                  pl.dot(p.c - d, fL(p.c - d), "#059669", 6);
                  pl.dot(p.c + d, fR(p.c + d), "#dc2626", 6);
                  g.pill(exists ? "Branches Meet → Two-Sided Limit Exists!" : `Jump Gap = ${Math.abs(p.rightY - p.leftY).toFixed(1)} → Limit DNE`, 450, 22, exists ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 2, 3], [0, 1, 2, 3, 4], [0.5, 1.5, 2.5, 3.5], p.c), leftY: pickD([2, 4, 6], [1, 3, 5, 7], [1.5, 2.5, 4.5, 6.5], p.leftY), rightY: pickD([2, 5, 6], [2, 3, 6, 8], [1.5, 3.5, 5.5, 7.5], p.rightY) }),
          },
          {
            code: "C1-L-03",
            name: "Rationalize Radical (√x − a)",
            build(custom) {
              const p = custom || { c: 4 };
              const lim = 1 / (2 * Math.sqrt(p.c));
              return {
                title: "Conjugate Rationalization — lim (√x − √c)/(x − c)",
                params: p,
                sliders: [{ key: "c", label: "Target x = c", unit: "", min: 1, max: 16, step: 1 }],
                promptHTML: `<p>Evaluate <strong>lim<sub>x→${p.c}</sub> [ (√x − √${p.c}) / (x − ${p.c}) ]</strong> by multiplying numerator and denominator by the conjugate <strong>(√x + √${p.c})</strong>.</p>
                  <p class="prompt-question"><strong>Bonus AP insight:</strong> Notice this limit is literally the derivative of √x at x = ${p.c}!</p>`,
                quiz: {
                  promptHTML: `After multiplying top and bottom of <strong>(√x − 3)/(x − 9)</strong> by <strong>(√x + 3)</strong>, what is the limit as x → 9?`,
                  options: [
                    { label: "0", correct: false },
                    { label: "1/6", correct: true },
                    { label: "1/3", correct: false },
                    { label: "6", correct: false },
                  ],
                  correctMsg: "Spot on! (x − 9) cancels, leaving 1/(√9 + 3) = 1/6!",
                  wrongMsg: "(√x − 3)(√x + 3) = x − 9 cancels the denominator, leaving 1 / (√x + 3) → 1/6!",
                },
                solHTML: `<p class="mono-block">(√x − √${p.c})/(x − ${p.c}) · (√x + √${p.c})/(√x + √${p.c}) = 1 / (√x + √${p.c})<br />As x → ${p.c}: L = 1 / (2√${p.c}) = <strong>${lim.toFixed(4)}</strong></p>`,
                telemetry: () => [
                  { label: "Target c", val: `${p.c}` },
                  { label: "2√c", val: `${(2 * Math.sqrt(p.c)).toFixed(2)}` },
                  { label: "Limit 1/(2√c)", val: `${lim.toFixed(4)}` },
                ],
                preds: [{ label: "Exact Limit", val: `${lim.toFixed(4)}` }, { label: "1 / (2√c)", val: `1 / ${(2 * Math.sqrt(p.c)).toFixed(2)}` }],
                eq: `lim_{x→${p.c}} (√x − √${p.c})/(x − ${p.c}) = 1/(2√${p.c}) ≈ ${lim.toFixed(4)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, Math.max(10, p.c + 4), 0, 1.1);
                  const fn = (x) => 1 / (Math.sqrt(Math.max(0.01, x)) + Math.sqrt(p.c));
                  pl.plot(fn, "#2563eb", 3);
                  pl.dot(p.c, lim, "#dc2626", 7, true);
                  const xNow = p.c + 2.5 * (1 - prog * 0.96);
                  pl.dot(xNow, fn(xNow), "#059669", 6);
                  g.pill(`Converges to 1/(2√${p.c}) ≈ ${lim.toFixed(3)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 4, 9], [1, 4, 9, 16], [2, 3, 5, 7, 12], p.c) }),
          },
          {
            code: "C1-L-04",
            name: "Special Trig Limit (sin kx / mx)",
            build(custom) {
              const p = custom || { k: 5, m: 2 };
              const lim = p.k / p.m;
              return {
                title: "Special Trig Limit — lim_{x→0} sin(kx) / (mx) = k / m",
                params: p,
                sliders: [
                  { key: "k", label: "Inner Coeff (k)", unit: "", min: 1, max: 10, step: 0.5 },
                  { key: "m", label: "Denom Coeff (m)", unit: "", min: 1, max: 8, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>lim<sub>x→0</sub> [ sin(${p.k}x) / (${p.m}x) ]</strong> using the fundamental AP limit <strong>lim<sub>u→0</sub> (sin u)/u = 1</strong>.</p>
                  <p class="prompt-question"><strong>Shortcut:</strong> Rewrite as (${p.k}/${p.m}) · [sin(${p.k}x)/(${p.k}x)] → <strong>${lim.toFixed(2)}</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>lim<sub>x→0</sub> [ sin(7x) / (3x) ]</strong>?`,
                  options: [
                    { label: "0", correct: false },
                    { label: "1", correct: false },
                    { label: "7/3", correct: true },
                    { label: "3/7", correct: false },
                  ],
                  correctMsg: "Yes! Multiply top and bottom by 7 so sin(7x)/(7x) → 1, leaving 7/3!",
                  wrongMsg: "Match the angle inside sine: (7/3) · [sin(7x)/(7x)] → (7/3) · 1 = 7/3!",
                },
                solHTML: `<p class="mono-block">lim<sub>x→0</sub> sin(${p.k}x)/(${p.m}x) = (${p.k}/${p.m}) · lim<sub>x→0</sub> sin(${p.k}x)/(${p.k}x) = (${p.k}/${p.m})·1 = <strong>${lim.toFixed(3)}</strong></p>`,
                telemetry: (prog) => {
                  const x = Math.max(0.01, 1.5 * (1 - prog * 0.99));
                  return [
                    { label: "x → 0", val: `${x.toFixed(3)}` },
                    { label: "sin(kx)/(mx)", val: `${(Math.sin(p.k * x) / (p.m * x)).toFixed(3)}` },
                    { label: "Exact k/m", val: `${lim.toFixed(3)}` },
                  ];
                },
                preds: [{ label: "Exact Limit k/m", val: `${lim.toFixed(3)}` }, { label: "Hole at x = 0", val: `(0, ${lim.toFixed(2)})` }],
                eq: `lim_{x→0} sin(${p.k}x)/(${p.m}x) = ${p.k}/${p.m} = ${lim.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const yTop = Math.max(3, lim + 1.5);
                  const pl = g.makePlane(-3, 3, -1.5, yTop);
                  const fn = (x) => (Math.abs(x) < 1e-4 ? lim : Math.sin(p.k * x) / (p.m * x));
                  pl.plot(fn, "#2563eb", 3);
                  pl.dot(0, lim, "#dc2626", 7, true);
                  const x = 2.2 * (1 - prog * 0.97);
                  pl.dot(x, fn(x), "#059669", 6);
                  pl.dot(-x, fn(-x), "#ea580c", 6);
                  g.pill(`Peak Limit at x = 0 is k/m = ${lim.toFixed(2)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([2, 4, 6], [3, 5, 7, 8], [2.5, 4.5, 6.5, 9.5], p.k), m: pickD([1, 2], [2, 3, 4, 5], [1.5, 3.5, 5.5, 7.5], p.m) }),
          },
        ],
      },
      {
        id: "u1-asymptotes",
        tabLabel: "♾️ Continuity & Asymptotes",
        label: "Continuity & Infinite Limits",
        problems: [
          {
            code: "C1-D-01",
            name: "Make Piecewise Continuous (Find k)",
            build(custom) {
              const p = custom || { c: 2, a: 1, b: 3 };
              const kReq = p.a * p.c * p.c + p.b - p.c;
              return {
                title: "Continuity at a Point — Solve for Parameter k",
                params: p,
                sliders: [
                  { key: "c", label: "Split x = c", unit: "", min: 1, max: 4, step: 0.5 },
                  { key: "a", label: "Quad Coeff (a)", unit: "", min: 0.5, max: 3, step: 0.5 },
                  { key: "b", label: "Shift (b)", unit: "", min: -2, max: 6, step: 1 },
                ],
                promptHTML: `<p>Find the constant <strong>k</strong> that makes <strong>f(x) = ${p.a}x² + ${p.b}</strong> (for x &le; ${p.c}) and <strong>f(x) = x + k</strong> (for x &gt; ${p.c}) continuous at <strong>x = ${p.c}</strong>.</p>
                  <p class="prompt-question"><strong>AP 3-Part Continuity Test:</strong> (1) f(c) exists, (2) lim<sub>x→c</sub> f(x) exists, (3) lim<sub>x→c</sub> f(x) = f(c)!</p>`,
                quiz: {
                  promptHTML: `To justify continuity at x = c on the AP Calculus exam, what MUST you equate?`,
                  options: [
                    { label: "f'(c⁻) = f'(c⁺)", correct: false },
                    { label: "lim(x→c⁻) f(x) = lim(x→c⁺) f(x) = f(c)", correct: true },
                    { label: "f(c) = 0", correct: false },
                    { label: "f''(c) = 0", correct: false },
                  ],
                  correctMsg: `Yes! Setting ${p.a}(${p.c})² + ${p.b} = ${p.c} + k gives k = ${kReq.toFixed(2)} so the two pieces glue smoothly together!`,
                  wrongMsg: "Continuity requires left limit = right limit = function value f(c)!",
                },
                solHTML: `<p class="mono-block">Left: ${p.a}(${p.c})² + ${p.b} = ${(p.a * p.c * p.c + p.b).toFixed(2)}<br />Right: ${p.c} + k → k = <strong>${kReq.toFixed(2)}</strong></p>`,
                telemetry: () => [
                  { label: "Left f(c)", val: `${(p.a * p.c * p.c + p.b).toFixed(2)}` },
                  { label: "Required k", val: `${kReq.toFixed(2)}` },
                  { label: "Status", val: "Continuous!" },
                ],
                preds: [{ label: "Required k", val: `${kReq.toFixed(2)}` }, { label: "Join Height", val: `${(p.a * p.c * p.c + p.b).toFixed(2)}` }],
                eq: `f(c⁻) = f(c⁺) → k = ${kReq.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const yJoin = p.a * p.c * p.c + p.b;
                  const pl = g.makePlane(-1, p.c + 3, -2, Math.max(12, yJoin + 5));
                  const kAnim = (kReq + 4) * (1 - prog) + kReq * prog;
                  pl.plot((x) => p.a * x * x + p.b, "#2563eb", 3, [], -1, p.c);
                  pl.plot((x) => x + kAnim, "#ea580c", 3, [], p.c, p.c + 3);
                  pl.dot(p.c, yJoin, "#059669", 7);
                  g.pill(prog > 0.9 ? `Snapped Continuous at k = ${kReq.toFixed(2)}!` : `Sliding right branch down toward k = ${kReq.toFixed(2)}...`, 450, 22, prog > 0.9 ? "#047857" : "#c2410c");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3.5], p.c), a: pickD([1, 2], [0.5, 1, 2], [1.5, 2.5, 3], p.a), b: pickD([0, 2], [-1, 1, 3, 5], [-2, 1.5, 4.5, 6], p.b) }),
          },
          {
            code: "C1-D-02",
            name: "Vertical Asymptotes (Infinite Limits)",
            build(custom) {
              const p = custom || { a: 2, c: 3 };
              return {
                title: "Infinite Limits & Vertical Asymptotes — Nonzero / 0",
                params: p,
                sliders: [
                  { key: "a", label: "Asymptote x = a", unit: "", min: -2, max: 4, step: 0.5 },
                  { key: "c", label: "Numerator c", unit: "", min: -5, max: 5, step: 1 },
                ],
                promptHTML: `<p>Inspect <strong>f(x) = ${p.c} / (x − ${p.a})</strong> near <strong>x = ${p.a}</strong>. Because the numerator is nonzero while the denominator hits 0, f(x) blows up to <strong>±∞</strong>!</p>
                  <p class="prompt-question"><strong>Check signs:</strong> As x approaches ${p.a} from the right vs. left, does f(x) shoot to +∞ or −∞?</p>`,
                quiz: {
                  promptHTML: `For <strong>f(x) = 3 / (x − 2)</strong>, what is <strong>lim<sub>x→2⁻</sub> f(x)</strong>?`,
                  options: [
                    { label: "+∞", correct: false },
                    { label: "−∞", correct: true },
                    { label: "0", correct: false },
                    { label: "3/2", correct: false },
                  ],
                  correctMsg: "Correct! For x = 1.999, (x − 2) is tiny and NEGATIVE, so 3 / (−0.001) → −∞!",
                  wrongMsg: "Plug in x = 1.999 (just left of 2): numerator is +3, denominator is −0.001 → −∞!",
                },
                solHTML: `<p class="mono-block">Denominator = 0 at x = ${p.a} while numerator = ${p.c} ≠ 0 → Vertical Asymptote x = ${p.a}<br />Right (x→${p.a}⁺): <strong>${p.c >= 0 ? "+∞" : "−∞"}</strong> · Left (x→${p.a}⁻): <strong>${p.c >= 0 ? "−∞" : "+∞"}</strong></p>`,
                telemetry: () => [
                  { label: "VA Line", val: `x = ${p.a}` },
                  { label: "lim (a⁻)", val: p.c === 0 ? "0" : p.c > 0 ? "−∞" : "+∞" },
                  { label: "lim (a⁺)", val: p.c === 0 ? "0" : p.c > 0 ? "+∞" : "−∞" },
                ],
                preds: [{ label: "Vertical Asymp", val: `x = ${p.a}` }, { label: "Sign Flip", val: "Odd power (1st)" }],
                eq: `f(x) = ${p.c} / (x − ${p.a}) → VA at x = ${p.a}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(p.a - 4, p.a + 4, -12, 12);
                  const fn = (x) => (Math.abs(x - p.a) < 0.08 ? NaN : p.c / (x - p.a));
                  pl.vline(p.a, "#dc2626");
                  pl.plot(fn, "#2563eb", 3);
                  const d = 1.8 * (1 - prog * 0.85);
                  pl.dot(p.a + d, fn(p.a + d), "#059669", 6);
                  pl.dot(p.a - d, fn(p.a - d), "#ea580c", 6);
                  g.pill(`Vertical Asymptote at x = ${p.a}`, 450, 22, "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2, 3], [-1, 0, 1, 2, 3], [-1.5, 0.5, 2.5, 3.5], p.a), c: pickD([2, 3, 4], [-3, -2, 2, 4, 5], [-5, -4, 3, 5], p.c) }),
          },
          {
            code: "C1-D-03",
            name: "Horizontal Asymptotes (x → ±∞)",
            build(custom) {
              const p = custom || { a: 6, b: 2 };
              const ha = p.a / p.b;
              return {
                title: "End Behavior & Horizontal Asymptotes (Leading Term Ratio)",
                params: p,
                sliders: [
                  { key: "a", label: "Top Leading Coeff", unit: "", min: 1, max: 12, step: 1 },
                  { key: "b", label: "Bottom Leading Coeff", unit: "", min: 1, max: 6, step: 1 },
                ],
                promptHTML: `<p>Find <strong>lim<sub>x→∞</sub> [ (${p.a}x² + 5x − 1) / (${p.b}x² + 3) ]</strong> by comparing the highest powers of x in numerator and denominator.</p>
                  <p class="prompt-question"><strong>Watch:</strong> As x grows large, the curve flattens onto the green horizontal asymptote <strong>y = ${ha.toFixed(2)}</strong>!</p>`,
                quiz: {
                  promptHTML: `For <strong>f(x) = (4x² + 9) / (2x³ − x)</strong>, what is <strong>lim<sub>x→∞</sub> f(x)</strong>?`,
                  options: [
                    { label: "2", correct: false },
                    { label: "0 (bottom degree is bigger!)", correct: true },
                    { label: "∞", correct: false },
                    { label: "−9", correct: false },
                  ],
                  correctMsg: "Yes! Bottom-heavy (deg 2 < deg 3) always goes to 0 as x → ±∞!",
                  wrongMsg: "Compare degrees: deg(top) = 2 < deg(bottom) = 3 → bottom grows faster → limit is 0!",
                },
                solHTML: `<p class="mono-block">Same degree (x² / x²): take ratio of leading coefficients!<br />lim<sub>x→∞</sub> = ${p.a} / ${p.b} = <strong>${ha.toFixed(2)}</strong> (Horizontal Asymptote y = ${ha.toFixed(2)})</p>`,
                telemetry: (prog) => {
                  const x = 1 + prog * 25;
                  const val = (p.a * x * x + 5 * x - 1) / (p.b * x * x + 3);
                  return [
                    { label: "Current x", val: `${x.toFixed(1)}` },
                    { label: "f(x)", val: `${val.toFixed(3)}` },
                    { label: "HA y = a/b", val: `${ha.toFixed(3)}` },
                  ];
                },
                preds: [{ label: "Horizontal Asymp", val: `y = ${ha.toFixed(2)}` }, { label: "Degree Rule", val: "Equal → Ratio a/b" }],
                eq: `lim_{x→∞} (${p.a}x²+5x−1)/(${p.b}x²+3) = ${p.a}/${p.b} = ${ha.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const yTop = Math.max(6, ha + 3);
                  const pl = g.makePlane(0, 25, 0, yTop);
                  const fn = (x) => (p.a * x * x + 5 * x - 1) / (p.b * x * x + 3);
                  pl.hline(ha, "#059669");
                  pl.plot(fn, "#2563eb", 3);
                  const x = 1 + prog * 23;
                  pl.dot(x, fn(x), "#ea580c", 6);
                  g.pill(`Horizontal Asymptote y = ${ha.toFixed(2)}`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ a: pickD([4, 6, 8], [3, 5, 6, 9, 10], [5, 7, 11, 12], p.a), b: pickD([2, 4], [2, 3, 4, 5], [3, 5, 6], p.b) }),
          },
        ],
      },
      {
        id: "u1-theorems",
        tabLabel: "📐 Squeeze & IVT",
        label: "Limit Theorems (Squeeze & IVT)",
        problems: [
          {
            code: "C1-T-01",
            name: "Squeeze Theorem (x² sin(1/x))",
            build(custom) {
              const p = custom || { c: 2, a: 1 };
              return {
                title: "Squeeze Theorem — Trapped Between Upper & Lower Envelopes",
                params: p,
                sliders: [
                  { key: "c", label: "Target Height (L)", unit: "", min: -2, max: 5, step: 0.5 },
                  { key: "a", label: "Envelope Coeff (a)", unit: "", min: 0.5, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Since <strong>${p.c} − ${p.a}x² &le; f(x) &le; ${p.c} + ${p.a}x²</strong> everywhere near x = 0, watch the oscillating middle curve get pinched to <strong>L = ${p.c}</strong>!</p>
                  <p class="prompt-question"><strong>AP Justification:</strong> Both bounding functions converge to <strong>${p.c}</strong> as x → 0, so f(x) MUST converge to <strong>${p.c}</strong> too!</p>`,
                quiz: {
                  promptHTML: `If <strong>3 − x² ≤ f(x) ≤ 3 + x²</strong> for all x ≠ 0, what is <strong>lim<sub>x→0</sub> f(x)</strong>?`,
                  options: [
                    { label: "0", correct: false },
                    { label: "3 (by Squeeze Theorem!)", correct: true },
                    { label: "DNE (oscillates)", correct: false },
                    { label: "∞", correct: false },
                  ],
                  correctMsg: "Yes! Both 3 − x² and 3 + x² hit 3 at x = 0, squeezing f(x) right to 3!",
                  wrongMsg: "Plug x = 0 into both bounds: lower = 3, upper = 3 → Squeeze Theorem guarantees lim f(x) = 3!",
                },
                solHTML: `<p class="mono-block">lim<sub>x→0</sub>(${p.c} − ${p.a}x²) = ${p.c} and lim<sub>x→0</sub>(${p.c} + ${p.a}x²) = ${p.c}<br />By the Squeeze Theorem, lim<sub>x→0</sub> f(x) = <strong>${p.c}</strong>!</p>`,
                telemetry: (prog) => {
                  const x = Math.max(0.02, 1.8 * (1 - prog * 0.98));
                  return [
                    { label: "Lower Bound", val: `${(p.c - p.a * x * x).toFixed(3)}` },
                    { label: "Upper Bound", val: `${(p.c + p.a * x * x).toFixed(3)}` },
                    { label: "Pinched Limit", val: `${p.c}` },
                  ];
                },
                preds: [{ label: "Squeezed Limit", val: `${p.c}` }, { label: "Pinch Point", val: `(0, ${p.c})` }],
                eq: `${p.c} − ${p.a}x² ≤ f(x) ≤ ${p.c} + ${p.a}x² → lim = ${p.c}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-2, 2, p.c - 4.5, p.c + 4.5);
                  pl.plot((x) => p.c + p.a * x * x, "#059669", 2.2, [6, 4]);
                  pl.plot((x) => p.c - p.a * x * x, "#059669", 2.2, [6, 4]);
                  pl.plot((x) => p.c + p.a * x * x * Math.sin(10 / Math.max(0.06, Math.abs(x))), "#2563eb", 2.2);
                  pl.dot(0, p.c, "#dc2626", 7);
                  const x = 1.6 * (1 - prog * 0.97);
                  pl.dot(x, p.c + p.a * x * x, "#059669", 5);
                  pl.dot(x, p.c - p.a * x * x, "#059669", 5);
                  g.pill(`Pinched cleanly to L = ${p.c} at x = 0`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ c: pickD([0, 2, 3], [-1, 1, 2, 4], [-1.5, 1.5, 3.5, 4.5], p.c), a: pickD([1, 2], [0.5, 1, 1.5, 2], [0.8, 1.4, 2.2, 2.8], p.a) }),
          },
          {
            code: "C1-T-02",
            name: "Intermediate Value Theorem (IVT)",
            build(custom) {
              const p = custom || { yA: -3, yB: 5, k: 2 };
              const guaranteed = (p.k >= Math.min(p.yA, p.yB)) && (p.k <= Math.max(p.yA, p.yB));
              return {
                title: "Intermediate Value Theorem (IVT) — Guaranteed Crossing!",
                params: p,
                sliders: [
                  { key: "yA", label: "Start Value f(1)", unit: "", min: -5, max: 5, step: 1 },
                  { key: "yB", label: "End Value f(5)", unit: "", min: -5, max: 8, step: 1 },
                  { key: "k", label: "Target Height (k)", unit: "", min: -4, max: 7, step: 0.5 },
                ],
                promptHTML: `<p>A <strong>continuous</strong> function satisfies <strong>f(1) = ${p.yA}</strong> and <strong>f(5) = ${p.yB}</strong>. Does the IVT guarantee a value <strong>c ∈ (1, 5)</strong> where <strong>f(c) = ${p.k}</strong>?</p>
                  <p class="prompt-question"><strong>Check:</strong> Is target <strong>k = ${p.k}</strong> strictly between ${p.yA} and ${p.yB}?</p>`,
                quiz: {
                  promptHTML: `What hypothesis MUST you state on the AP exam before invoking the <strong>Intermediate Value Theorem (IVT)</strong>?`,
                  options: [
                    { label: "f is differentiable on [a, b]", correct: false },
                    { label: "f is CONTINUOUS on [a, b]", correct: true },
                    { label: "f is strictly increasing", correct: false },
                    { label: "f''(x) > 0", correct: false },
                  ],
                  correctMsg: "Yes! IVT ONLY requires continuity on [a, b] (differentiability isn't required, though differentiable implies continuous)!",
                  wrongMsg: "Always write: 'Because f is continuous on [a, b] and k lies between f(a) and f(b), by IVT...'",
                },
                solHTML: `<p class="mono-block">f(1) = ${p.yA}, f(5) = ${p.yB}, target k = ${p.k}<br />Since k ${guaranteed ? "IS" : "is NOT"} between ${p.yA} and ${p.yB}: <strong>${guaranteed ? "IVT GUARANTEES f(c) = " + p.k + "!" : "IVT does NOT guarantee a crossing!"}</strong></p>`,
                telemetry: () => [
                  { label: "f(1) → f(5)", val: `${p.yA} → ${p.yB}` },
                  { label: "Target k", val: `${p.k}` },
                  { label: "IVT Result", val: guaranteed ? "Guaranteed!" : "Not Guaranteed" },
                ],
                preds: [{ label: "IVT Crossing", val: guaranteed ? "YES (Guaranteed)" : "NO (Outside)" }, { label: "Requirement", val: "Continuous on [1,5]" }],
                eq: `Continuous on [1,5] & k ∈ [min, max] ⇒ ∃ c with f(c) = ${p.k}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 6, -6, 9);
                  pl.hline(p.k, "#dc2626");
                  const fn = (x) => p.yA + ((p.yB - p.yA) / 4) * (x - 1) + 1.1 * Math.sin((x - 1) * Math.PI * 0.5);
                  pl.plot(fn, "#2563eb", 3, [], 1, 1 + 4 * Math.max(0.05, prog));
                  pl.dot(1, p.yA, "#2563eb", 6);
                  pl.dot(5, p.yB, "#2563eb", 6);
                  g.pill(guaranteed ? `Continuous curve MUST cross y = ${p.k}!` : `y = ${p.k} is outside [${Math.min(p.yA, p.yB)}, ${Math.max(p.yA, p.yB)}]`, 450, 22, guaranteed ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ yA: pickD([-2, -3, 0], [-4, -2, 1, 3], [-5, -3, 2, 4], p.yA), yB: pickD([4, 6], [2, 5, 7], [-3, 1, 6, 8], p.yB), k: pickD([0, 2], [0, 1, 3, 5], [-3.5, 0.5, 4.5, 6.5], p.k) }),
          },
          {
            code: "C1-T-03",
            name: "Composite Limit (lim f(g(x)))",
            build(custom) {
              const p = custom || { a: 2, gVal: 3, k: 2 };
              const fOfG = p.k * p.gVal + 1;
              return {
                title: "Composite Function Limit — Inside-Out Evaluation",
                params: p,
                sliders: [
                  { key: "a", label: "x → a", unit: "", min: 1, max: 5, step: 1 },
                  { key: "gVal", label: "Inner lim g(x)", unit: "", min: 1, max: 6, step: 0.5 },
                  { key: "k", label: "Outer Slope k", unit: "", min: 1, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>Given <strong>lim<sub>x→${p.a}</sub> g(x) = ${p.gVal}</strong> and continuous outer function <strong>f(u) = ${p.k}u + 1</strong>, find <strong>lim<sub>x→${p.a}</sub> f(g(x))</strong>.</p>
                  <p class="prompt-question"><strong>Key AP rule:</strong> When f is continuous at L = lim g(x), you can bring the limit INSIDE: <strong>f(lim g(x)) = ${fOfG.toFixed(1)}</strong>!</p>`,
                quiz: {
                  promptHTML: `If g(x) → 3⁻ as x → 2, and f has a jump at u = 3 with f(3⁻) = 5 and f(3⁺) = 9, what is <strong>lim<sub>x→2</sub> f(g(x))</strong>?`,
                  options: [
                    { label: "5 (follow the approach side 3⁻!)", correct: true },
                    { label: "9", correct: false },
                    { label: "7", correct: false },
                    { label: "Always DNE", correct: false },
                  ],
                  correctMsg: "Elite AP MCQ skill! Always track WHICH SIDE g(x) approaches 3 from (above = 3⁺, below = 3⁻)!",
                  wrongMsg: "Since g(x) approaches 3 from BELOW (3⁻), feed 3⁻ into f to get f(3⁻) = 5!",
                },
                solHTML: `<p class="mono-block">Inner limit: u = lim<sub>x→${p.a}</sub> g(x) = ${p.gVal}<br />Outer (continuous): f(${p.gVal}) = ${p.k}(${p.gVal}) + 1 = <strong>${fOfG.toFixed(1)}</strong></p>`,
                telemetry: () => [
                  { label: "Inner u = lim g", val: `${p.gVal}` },
                  { label: "Outer f(u)", val: `${p.k}u + 1` },
                  { label: "Composite lim", val: `${fOfG.toFixed(1)}` },
                ],
                preds: [{ label: "Composite Limit", val: `${fOfG.toFixed(1)}` }, { label: "Inner Value", val: `u = ${p.gVal}` }],
                eq: `lim f(g(x)) = f(lim g(x)) = ${fOfG.toFixed(1)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 7, 0, Math.max(14, fOfG + 3));
                  pl.plot((u) => p.k * u + 1, "#2563eb", 3);
                  const uNow = p.gVal - 2.2 * (1 - prog);
                  pl.dot(uNow, p.k * uNow + 1, "#ea580c", 7);
                  pl.dot(p.gVal, fOfG, "#059669", 7, true);
                  g.pill(`u = g(x) → ${p.gVal} drives f(u) → ${fOfG.toFixed(1)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3, 4], [2, 3, 4, 5], p.a), gVal: pickD([2, 3, 4], [1.5, 2.5, 3, 4.5], [1.5, 2.5, 3.5, 5.5], p.gVal), k: pickD([2, 3], [1, 2, 2.5, 3], [1.5, 2.5, 3.5, 4], p.k) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 2: DIFFERENTIATION FUNDAMENTALS (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u2",
    num: 2,
    shortTitle: "Derivatives",
    title: "Differentiation: Definition & Rules",
    bcOnly: false,
    sections: [
      {
        id: "u2-def",
        tabLabel: "📈 Limit Definition & Differentiability",
        label: "Definition of Derivative",
        problems: [
          {
            code: "C2-D-01",
            name: "Secant → Tangent Derivative",
            build(custom) {
              const p = custom || { a: 0.5, x0: 2.0, h: 1.5 };
              const f = (x) => p.a * x * x;
              const df = (x) => 2 * p.a * x;
              const secSlope = (f(p.x0 + p.h) - f(p.x0)) / p.h;
              const tanSlope = df(p.x0);
              return {
                title: "Secant Line → Tangent Derivative (h → 0)",
                params: p,
                sliders: [
                  { key: "a", label: "Coeff a in ax²", unit: "", min: 0.25, max: 2, step: 0.25 },
                  { key: "x0", label: "Anchor Point (x₀)", unit: "", min: 0.5, max: 3.5, step: 0.5 },
                  { key: "h", label: "Step Δx = h", unit: "", min: 0.05, max: 2.5, step: 0.05 },
                ],
                promptHTML: `<p>Watch the secant line through <strong>x₀ = ${p.x0}</strong> and <strong>x₀ + h</strong> on <strong>f(x) = ${p.a}x²</strong> snap onto the exact tangent line as <strong>h → 0</strong>!</p>
                  <p class="prompt-question"><strong>Compare:</strong> Average Rate of Change (secant = <strong>${secSlope.toFixed(2)}</strong>) vs. Instantaneous Rate <strong>f'(${p.x0}) = ${tanSlope.toFixed(2)}</strong>.</p>`,
                quiz: {
                  promptHTML: `What does <strong>lim<sub>h→0</sub> [ f(x + h) − f(x) ] / h</strong> represent geometrically?`,
                  options: [
                    { label: "Area under the curve", correct: false },
                    { label: "Slope of the tangent line at x", correct: true },
                    { label: "Average y-value on [0, x]", correct: false },
                    { label: "Concavity of f", correct: false },
                  ],
                  correctMsg: `Yes! Shrinking h → 0 turns the secant slope into the exact tangent slope f'(${p.x0}) = ${tanSlope.toFixed(2)}!`,
                  wrongMsg: "The difference quotient [f(x+h)−f(x)]/h is the secant slope; taking h→0 gives the tangent slope f'(x)!",
                },
                solHTML: `<p class="mono-block">f(x) = ${p.a}x² → f'(x) = ${(2 * p.a).toFixed(2)}x<br />At x₀ = ${p.x0}: f'(${p.x0}) = <strong>${tanSlope.toFixed(2)}</strong> (Secant with h=${p.h}: ${secSlope.toFixed(2)})</p>`,
                telemetry: (prog) => {
                  const hNow = Math.max(0.01, p.h * (1 - prog * 0.99));
                  const sNow = (f(p.x0 + hNow) - f(p.x0)) / hNow;
                  return [
                    { label: "Live h", val: `${hNow.toFixed(2)}` },
                    { label: "Secant Slope", val: `${sNow.toFixed(2)}` },
                    { label: "Exact f'(x₀)", val: `${tanSlope.toFixed(2)}` },
                  ];
                },
                preds: [{ label: "Exact f'(x₀)", val: `${tanSlope.toFixed(2)}` }, { label: "Secant Error", val: `${Math.abs(secSlope - tanSlope).toFixed(2)}` }],
                eq: `f'(${p.x0}) = lim_{h→0} [f(${p.x0}+h)−f(${p.x0})]/h = ${tanSlope.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 5.5, 0, Math.max(12, f(4.8)));
                  pl.plot(f, "#2563eb", 3);
                  pl.lineThrough(p.x0, f(p.x0), tanSlope, "#059669", 2.2, [6, 4]);
                  const hNow = Math.max(0.02, p.h * (1 - prog * 0.98));
                  const sNow = (f(p.x0 + hNow) - f(p.x0)) / hNow;
                  pl.lineThrough(p.x0, f(p.x0), sNow, "#ea580c", 2.6);
                  pl.dot(p.x0, f(p.x0), "#059669", 6);
                  pl.dot(p.x0 + hNow, f(p.x0 + hNow), "#ea580c", 6);
                  g.pill(`Secant (${sNow.toFixed(2)}) → Tangent (${tanSlope.toFixed(2)})`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0.5, 1], [0.5, 1, 1.5], [0.25, 0.75, 1.25, 1.75], p.a), x0: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3.5], p.x0), h: pickD([1, 2], [1, 1.5, 2], [0.5, 1.25, 2.25], p.h) }),
          },
          {
            code: "C2-D-02",
            name: "Differentiable vs. Sharp Corner",
            build(custom) {
              const p = custom || { c: 2, m: 2 };
              return {
                title: "Continuous ≠ Differentiable — Sharp Corner |x − c|",
                params: p,
                sliders: [
                  { key: "c", label: "Corner x = c", unit: "", min: 0, max: 4, step: 0.5 },
                  { key: "m", label: "Slope Mag (m)", unit: "", min: 0.5, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>Inspect <strong>f(x) = ${p.m}|x − ${p.c}|</strong> at <strong>x = ${p.c}</strong>. It is <strong>continuous</strong>, yet its left slope (<strong>−${p.m}</strong>) and right slope (<strong>+${p.m}</strong>) never agree!</p>
                  <p class="prompt-question"><strong>Key AP rule:</strong> Differentiable ALWAYS implies continuous, but continuous does NOT guarantee differentiable (corners, cusps, vertical tangents)!</p>`,
                quiz: {
                  promptHTML: `Which statement is <strong>ALWAYS TRUE</strong> in AP Calculus?`,
                  options: [
                    { label: "Continuous at c ⇒ Differentiable at c", correct: false },
                    { label: "Differentiable at c ⇒ Continuous at c", correct: true },
                    { label: "f'(c) = 0 ⇒ Jump at c", correct: false },
                    { label: "Undefined at c ⇒ Differentiable at c", correct: false },
                  ],
                  correctMsg: "100%! Differentiability guarantees continuity — never the reverse (just look at |x − c|!).",
                  wrongMsg: "Remember |x|: continuous everywhere, yet NOT differentiable at the sharp corner x = 0!",
                },
                solHTML: `<p class="mono-block">Left derivative f'(${p.c}⁻) = −${p.m} ≠ Right derivative f'(${p.c}⁺) = +${p.m}<br />Therefore f is <strong>continuous</strong> at x = ${p.c}, but <strong>f'(${p.c}) DNE</strong>!</p>`,
                telemetry: () => [
                  { label: "Left Slope", val: `−${p.m}` },
                  { label: "Right Slope", val: `+${p.m}` },
                  { label: "f'(c)", val: "DNE (Corner!)" },
                ],
                preds: [{ label: "Continuous?", val: "YES" }, { label: "Differentiable?", val: "NO (Corner)" }],
                eq: `f'(${p.c}⁻) = −${p.m} ≠ f'(${p.c}⁺) = +${p.m} → f'(${p.c}) DNE`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-1, 5, -1, 10);
                  const fn = (x) => p.m * Math.abs(x - p.c) + 1;
                  pl.plot(fn, "#2563eb", 3);
                  pl.dot(p.c, 1, "#dc2626", 7);
                  const tilt = -p.m + 2 * p.m * prog;
                  pl.lineThrough(p.c, 1, tilt, "#ea580c", 2.2, [5, 4]);
                  g.pill(`No unique tangent at corner x = ${p.c} (left −${p.m} vs right +${p.m})`, 450, 22, "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 2, 3], [0, 1, 2, 3, 4], [0.5, 1.5, 2.5, 3.5], p.c), m: pickD([1, 2], [1, 2, 3], [0.5, 1.5, 2.5, 3.5], p.m) }),
          },
          {
            code: "C2-D-03",
            name: "Recognize Derivative from Limit",
            build(custom) {
              const p = custom || { n: 3, a: 2 };
              const val = p.n * Math.pow(p.a, p.n - 1);
              return {
                title: "Disguised Derivative — lim_{h→0} [(a+h)ⁿ − aⁿ] / h",
                params: p,
                sliders: [
                  { key: "n", label: "Exponent (n)", unit: "", min: 2, max: 5, step: 1 },
                  { key: "a", label: "Point (a)", unit: "", min: 1, max: 4, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP MCQ Trap:</strong> Evaluate <strong>lim<sub>h→0</sub> [ (${p.a} + h)<sup>${p.n}</sup> − ${p.a}<sup>${p.n}</sup> ] / h</strong> WITHOUT expanding the binomial!</p>
                  <p class="prompt-question"><strong>Shortcut:</strong> Recognize it as <strong>f'(${p.a})</strong> for <strong>f(x) = x<sup>${p.n}</sup></strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>lim<sub>h→0</sub> [ sin(π/3 + h) − sin(π/3) ] / h</strong>?`,
                  options: [
                    { label: "0", correct: false },
                    { label: "√3 / 2", correct: false },
                    { label: "1/2 (= cos(π/3)!)", correct: true },
                    { label: "−1/2", correct: false },
                  ],
                  correctMsg: "Spot on! That limit IS the derivative of sin(x) at x = π/3, which is cos(π/3) = 1/2!",
                  wrongMsg: "Spot the pattern: lim [f(a+h)−f(a)]/h = f'(a). Here f(x) = sin x, so f'(π/3) = cos(π/3) = 1/2!",
                },
                solHTML: `<p class="mono-block">Identify f(x) = x<sup>${p.n}</sup> at a = ${p.a}<br />f'(x) = ${p.n}x<sup>${p.n - 1}</sup> → f'(${p.a}) = ${p.n}(${p.a})<sup>${p.n - 1}</sup> = <strong>${val}</strong></p>`,
                telemetry: () => [
                  { label: "Hidden f(x)", val: `x^${p.n}` },
                  { label: "Power Rule f'(x)", val: `${p.n}x^${p.n - 1}` },
                  { label: "Exact Limit", val: `${val}` },
                ],
                preds: [{ label: "Exact Value", val: `${val}` }, { label: "Point a", val: `x = ${p.a}` }],
                eq: `lim_{h→0} [(${p.a}+h)^${p.n} − ${p.a}^${p.n}]/h = ${p.n}(${p.a})^${p.n - 1} = ${val}`,
                draw(g, prog) {
                  g.clear();
                  const f = (x) => Math.pow(x, p.n);
                  const yTop = Math.max(12, f(p.a + 1.2));
                  const pl = g.makePlane(0, p.a + 1.5, 0, yTop);
                  pl.plot(f, "#2563eb", 3);
                  pl.lineThrough(p.a, f(p.a), val, "#059669", 2.5);
                  pl.dot(p.a, f(p.a), "#dc2626", 7);
                  const h = 1.0 * (1 - prog * 0.96);
                  pl.dot(p.a + h, f(p.a + h), "#ea580c", 6);
                  g.pill(`Recognized as f'(${p.a}) = ${val}!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ n: pickD([2, 3], [2, 3, 4], [3, 4, 5], p.n), a: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.a) }),
          },
        ],
      },
      {
        id: "u2-rules",
        tabLabel: "⚡ Power, Trig, Exp & Log",
        label: "Basic Derivative Rules",
        problems: [
          {
            code: "C2-R-01",
            name: "Power Rule & Tangent Line",
            build(custom) {
              const p = custom || { a: 1, b: -3, x0: 2 };
              const f = (x) => p.a * x * x * x + p.b * x;
              const df = (x) => 3 * p.a * x * x + p.b;
              const y0 = f(p.x0), m = df(p.x0);
              return {
                title: "Power Rule & Tangent Line Equation y − y₀ = m(x − x₀)",
                params: p,
                sliders: [
                  { key: "a", label: "Cubic Coeff (a)", unit: "", min: 0.5, max: 3, step: 0.5 },
                  { key: "b", label: "Linear Coeff (b)", unit: "", min: -6, max: 6, step: 1 },
                  { key: "x0", label: "Tangent Point (x₀)", unit: "", min: -2, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>For <strong>f(x) = ${p.a}x³ ${p.b >= 0 ? "+" : "−"} ${Math.abs(p.b)}x</strong>, find <strong>f'(${p.x0})</strong> and the equation of the tangent line at <strong>x = ${p.x0}</strong>.</p>`,
                quiz: {
                  promptHTML: `What is the derivative of <strong>g(x) = 4 / x² = 4x⁻²</strong>?`,
                  options: [
                    { label: "4 / (2x)", correct: false },
                    { label: "−8 / x³", correct: true },
                    { label: "−8 / x", correct: false },
                    { label: "8x⁻³", correct: false },
                  ],
                  correctMsg: "Yes! Bring down −2 and subtract 1 from the exponent: 4(−2)x⁻³ = −8/x³!",
                  wrongMsg: "Rewrite 4/x² as 4x⁻² first, then Power Rule: −8x⁻³ = −8/x³!",
                },
                solHTML: `<p class="mono-block">f'(x) = ${(3 * p.a).toFixed(1)}x² ${p.b >= 0 ? "+" : "−"} ${Math.abs(p.b)}<br />At x₀ = ${p.x0}: y₀ = ${y0.toFixed(2)}, slope m = <strong>${m.toFixed(2)}</strong><br />Tangent: y = ${y0.toFixed(2)} + ${m.toFixed(2)}(x − ${p.x0})</p>`,
                telemetry: () => [{ label: "Point (x₀, y₀)", val: `(${p.x0}, ${y0.toFixed(1)})` }, { label: "Slope f'(x₀)", val: `${m.toFixed(2)}` }, { label: "y-intercept", val: `${(y0 - m * p.x0).toFixed(1)}` }],
                preds: [{ label: "Slope m", val: `${m.toFixed(2)}` }, { label: "f(x₀)", val: `${y0.toFixed(2)}` }],
                eq: `y = ${y0.toFixed(2)} + ${m.toFixed(2)}(x − ${p.x0})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3, 4, -15, 25);
                  pl.plot(f, "#2563eb", 3);
                  const xCur = -2 + prog * (p.x0 + 2);
                  pl.lineThrough(xCur, f(xCur), df(xCur), "#ea580c", 2.5);
                  pl.dot(xCur, f(xCur), "#dc2626", 6);
                  g.pill(`Tangent slope at x = ${xCur.toFixed(1)} is ${df(xCur).toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [0.5, 1, 2], [0.5, 1.5, 2.5], p.a), b: pickD([-2, 0, 2], [-4, -2, 1, 3], [-5, -3, 4, 6], p.b), x0: pickD([1, 2], [-1, 1, 2], [-1.5, 0.5, 1.5, 2.5], p.x0) }),
          },
          {
            code: "C2-R-02",
            name: "Sin & Cos Derivatives",
            build(custom) {
              const p = custom || { A: 3, x0: 1.0 };
              const f = (x) => p.A * Math.sin(x);
              const df = (x) => p.A * Math.cos(x);
              return {
                title: "Trig Derivatives — d/dx[sin x] = cos x, d/dx[cos x] = −sin x",
                params: p,
                sliders: [
                  { key: "A", label: "Amplitude (A)", unit: "", min: 1, max: 5, step: 0.5 },
                  { key: "x0", label: "Point x₀ (rad)", unit: "", min: 0, max: 6.2, step: 0.2 },
                ],
                promptHTML: `<p>Track both <strong>f(x) = ${p.A} sin(x)</strong> (blue) and its live slope <strong>f'(x) = ${p.A} cos(x)</strong> (orange dashed). Notice wherever sin peaks, cos crosses zero!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ 5 cos(x) − 2 sin(x) ]</strong>?`,
                  options: [
                    { label: "5 sin(x) − 2 cos(x)", correct: false },
                    { label: "−5 sin(x) − 2 cos(x)", correct: true },
                    { label: "−5 sin(x) + 2 cos(x)", correct: false },
                    { label: "5 cos(x) + 2 sin(x)", correct: false },
                  ],
                  correctMsg: "Yes! Every 'co-' trig derivative carries a negative sign: d/dx[cos x] = −sin x!",
                  wrongMsg: "Remember the negative sign on cos: d/dx[cos x] = −sin x, while d/dx[sin x] = +cos x!",
                },
                solHTML: `<p class="mono-block">f(x) = ${p.A} sin(x) → f'(x) = ${p.A} cos(x)<br />At x₀ = ${p.x0}: f(${p.x0}) = ${f(p.x0).toFixed(2)}, slope f'(${p.x0}) = <strong>${df(p.x0).toFixed(2)}</strong></p>`,
                telemetry: (prog) => {
                  const x = prog * 2 * Math.PI;
                  return [{ label: "x (rad)", val: `${x.toFixed(2)}` }, { label: "f(x) = A sin x", val: `${f(x).toFixed(2)}` }, { label: "f'(x) = A cos x", val: `${df(x).toFixed(2)}` }];
                },
                preds: [{ label: "f'(x₀)", val: `${df(p.x0).toFixed(2)}` }, { label: "Zero Slope at", val: "x = π/2, 3π/2" }],
                eq: `d/dx[${p.A} sin x] = ${p.A} cos x`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 6.4, -p.A - 1.5, p.A + 1.5);
                  pl.plot(f, "#2563eb", 3);
                  pl.plot(df, "#ea580c", 2.2, [6, 4]);
                  const x = prog > 0 ? prog * 6.28 : p.x0;
                  pl.lineThrough(x, f(x), df(x), "#059669", 2);
                  pl.dot(x, f(x), "#2563eb", 6);
                  pl.dot(x, df(x), "#ea580c", 6);
                  g.pill(`Blue: sin(x) · Orange dashed: slope cos(x) = ${df(x).toFixed(2)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ A: pickD([1, 2, 3], [2, 3, 4, 5], [1.5, 2.5, 3.5, 4.5], p.A), x0: pickD([0, 1.0, 3.0], [0.6, 1.0, 2.0, 4.0], [0.8, 1.8, 2.8, 4.6], p.x0) }),
          },
          {
            code: "C2-R-03",
            name: "Exponential (eˣ) & Natural Log (ln x)",
            build(custom) {
              const p = custom || { c: 2, x0: 1.0 };
              const fExp = (x) => p.c * Math.exp(x);
              const fLn = (x) => p.c * Math.log(x);
              return {
                title: "eˣ (Its Own Derivative!) & ln(x) (Derivative = 1/x)",
                params: p,
                sliders: [
                  { key: "c", label: "Multiplier (c)", unit: "", min: 1, max: 4, step: 0.5 },
                  { key: "x0", label: "Point x₀", unit: "", min: 0.5, max: 2.5, step: 0.25 },
                ],
                promptHTML: `<p>Compare <strong>f(x) = ${p.c}e<sup>x</sup></strong> (whose slope ALWAYS equals its height!) with <strong>g(x) = ${p.c} ln(x)</strong> (whose slope is <strong>${p.c}/x</strong>).</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ 3eˣ + 4 ln(x) ]</strong> at <strong>x = 1</strong>?`,
                  options: [
                    { label: "3e + 4", correct: true },
                    { label: "3 + 4", correct: false },
                    { label: "3e + 0", correct: false },
                    { label: "3e + 4 ln(1)", correct: false },
                  ],
                  correctMsg: "Spot on! Derivative is 3eˣ + 4/x; plugging x = 1 gives 3e¹ + 4/1 = 3e + 4!",
                  wrongMsg: "d/dx[eˣ] = eˣ and d/dx[ln x] = 1/x → at x = 1, 3e¹ + 4/1 = 3e + 4!",
                },
                solHTML: `<p class="mono-block">d/dx[${p.c}e<sup>x</sup>] = ${p.c}e<sup>x</sup> → at x₀=${p.x0}: height = slope = <strong>${fExp(p.x0).toFixed(2)}</strong><br />d/dx[${p.c} ln x] = ${p.c}/x → at x₀=${p.x0}: slope = <strong>${(p.c / p.x0).toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "ce^x₀ = slope", val: `${fExp(p.x0).toFixed(2)}` }, { label: "d/dx[c ln x]", val: `${(p.c / p.x0).toFixed(2)}` }, { label: "Point x₀", val: `${p.x0}` }],
                preds: [{ label: "Slope of ceˣ", val: `${fExp(p.x0).toFixed(2)}` }, { label: "Slope of c ln x", val: `${(p.c / p.x0).toFixed(2)}` }],
                eq: `d/dx[eˣ] = eˣ · d/dx[ln x] = 1/x`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0.1, 3.2, -3, 22);
                  pl.plot(fExp, "#2563eb", 3);
                  pl.plot(fLn, "#059669", 3);
                  const x = 0.4 + prog * (p.x0 - 0.4 + 0.01);
                  pl.lineThrough(x, fExp(x), fExp(x), "#ea580c", 2);
                  pl.dot(x, fExp(x), "#2563eb", 6);
                  pl.dot(x, fLn(x), "#059669", 6);
                  g.pill(`At x = ${x.toFixed(2)}: ceˣ height = slope = ${fExp(x).toFixed(2)}!`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3.5], p.c), x0: pickD([1, 2], [0.5, 1, 1.5, 2], [0.75, 1.25, 1.75, 2.25], p.x0) }),
          },
          {
            code: "C2-R-04",
            name: "Tan, Sec, Cot & Csc Rules",
            build(custom) {
              const p = custom || { x0: 0.785 };
              const sec2 = 1 / (Math.cos(p.x0) * Math.cos(p.x0));
              return {
                title: "Other Trig Derivatives — d/dx[tan x] = sec²x & d/dx[sec x] = sec x tan x",
                params: p,
                sliders: [{ key: "x0", label: "Angle x₀ (rad)", unit: "", min: -1.1, max: 1.1, step: 0.05 }],
                promptHTML: `<p>Inspect <strong>f(x) = tan(x)</strong> at <strong>x₀ = ${p.x0.toFixed(2)} rad</strong>. Its slope is <strong>sec²(x₀) = ${sec2.toFixed(2)}</strong> — always &ge; 1 and strictly increasing!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ sec(x) ]</strong>?`,
                  options: [
                    { label: "sec²(x)", correct: false },
                    { label: "sec(x) tan(x)", correct: true },
                    { label: "−csc²(x)", correct: false },
                    { label: "cos(x)", correct: false },
                  ],
                  correctMsg: "Yes! d/dx[tan x] = sec²x, d/dx[sec x] = sec x tan x!",
                  wrongMsg: "Write sec(x) = (cos x)⁻¹ → −(cos x)⁻²(−sin x) = sec(x)tan(x)!",
                },
                solHTML: `<p class="mono-block">d/dx[tan x] = sec²(x) = 1 / cos²(x)<br />At x₀ = ${p.x0.toFixed(2)}: tan(x₀) = ${Math.tan(p.x0).toFixed(2)}, slope sec²(x₀) = <strong>${sec2.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "tan(x₀)", val: `${Math.tan(p.x0).toFixed(2)}` }, { label: "Slope sec²(x₀)", val: `${sec2.toFixed(2)}` }, { label: "Min Slope", val: "1.00 (at x=0)" }],
                preds: [{ label: "sec²(x₀)", val: `${sec2.toFixed(2)}` }, { label: "tan(x₀)", val: `${Math.tan(p.x0).toFixed(2)}` }],
                eq: `d/dx[tan x] = sec²x · d/dx[sec x] = sec x tan x`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-1.45, 1.45, -6, 6);
                  pl.plot((x) => Math.tan(x), "#2563eb", 3, [], -1.38, 1.38);
                  const x = -1.0 + prog * (p.x0 + 1.0);
                  const s = 1 / (Math.cos(x) * Math.cos(x));
                  pl.lineThrough(x, Math.tan(x), s, "#ea580c", 2.4);
                  pl.dot(x, Math.tan(x), "#dc2626", 6);
                  g.pill(`Slope of tan(x) is ALWAYS ≥ 1 (here ${s.toFixed(2)})`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([0, 0.785], [-0.8, 0, 0.5, 0.8, 1.0], [-1.05, -0.45, 0.35, 0.95, 1.05], p.x0) }),
          },
        ],
      },
      {
        id: "u2-prodquot",
        tabLabel: "✖️ Product & Quotient Rules",
        label: "Product & Quotient Rules",
        problems: [
          {
            code: "C2-P-01",
            name: "Product Rule (f'g + fg')",
            build(custom) {
              const p = custom || { n: 2, x0: 1.0 };
              const f = (x) => Math.pow(x, p.n) * Math.exp(x);
              const df = (x) => (p.n * Math.pow(x, p.n - 1) + Math.pow(x, p.n)) * Math.exp(x);
              return {
                title: "Product Rule — d/dx[xⁿ · eˣ] = nxⁿ⁻¹eˣ + xⁿeˣ",
                params: p,
                sliders: [
                  { key: "n", label: "Power (n)", unit: "", min: 1, max: 4, step: 1 },
                  { key: "x0", label: "Evaluate x₀", unit: "", min: 0, max: 2, step: 0.5 },
                ],
                promptHTML: `<p>Differentiate the product <strong>h(x) = x<sup>${p.n}</sup> · e<sup>x</sup></strong> at <strong>x₀ = ${p.x0}</strong> using <strong>(uv)' = u'v + uv'</strong>.</p>`,
                quiz: {
                  promptHTML: `If f(2)=3, f'(2)=4, g(2)=−1, g'(2)=5, what is <strong>(fg)'(2)</strong>?`,
                  options: [
                    { label: "20", correct: false },
                    { label: "11 (= 4(−1) + 3(5))", correct: true },
                    { label: "−19", correct: false },
                    { label: "19", correct: false },
                  ],
                  correctMsg: "Yes! Never just multiply f'·g' — always use f'g + fg' = (4)(−1) + (3)(5) = 11!",
                  wrongMsg: "Product Rule is f'(2)g(2) + f(2)g'(2) = (4)(−1) + (3)(5) = −4 + 15 = 11!",
                },
                solHTML: `<p class="mono-block">u = x<sup>${p.n}</sup> (u' = ${p.n}x<sup>${p.n - 1}</sup>), v = e<sup>x</sup> (v' = e<sup>x</sup>)<br />h'(x) = e<sup>x</sup>(${p.n}x<sup>${p.n - 1}</sup> + x<sup>${p.n}</sup>) → h'(${p.x0}) = <strong>${df(p.x0).toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "h(x₀)", val: `${f(p.x0).toFixed(2)}` }, { label: "h'(x₀)", val: `${df(p.x0).toFixed(2)}` }, { label: "Factor e^x₀", val: `${Math.exp(p.x0).toFixed(2)}` }],
                preds: [{ label: "h'(x₀)", val: `${df(p.x0).toFixed(2)}` }, { label: "h(x₀)", val: `${f(p.x0).toFixed(2)}` }],
                eq: `(x^${p.n}eˣ)' = eˣ(${p.n}x^${p.n - 1} + x^${p.n})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-0.5, 2.3, -2, Math.max(12, f(2.1)));
                  pl.plot(f, "#2563eb", 3);
                  const x = prog * p.x0;
                  pl.lineThrough(x, f(x), df(x), "#ea580c", 2.4);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`Product Rule slope at x = ${x.toFixed(2)} is ${df(x).toFixed(2)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ n: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.n), x0: pickD([0, 1], [0, 0.5, 1, 1.5], [0.5, 1.5, 2], p.x0) }),
          },
          {
            code: "C2-P-02",
            name: "Quotient Rule ((lo·dhi − hi·dlo)/lo²)",
            build(custom) {
              const p = custom || { a: 2, b: 1, x0: 1 };
              const f = (x) => (p.a * x + p.b) / (x * x + 1);
              const df = (x) => (p.a * (x * x + 1) - (p.a * x + p.b) * 2 * x) / Math.pow(x * x + 1, 2);
              return {
                title: "Quotient Rule — Rational Function Slope",
                params: p,
                sliders: [
                  { key: "a", label: "Top Slope (a)", unit: "", min: 1, max: 5, step: 1 },
                  { key: "b", label: "Top Shift (b)", unit: "", min: -3, max: 4, step: 1 },
                  { key: "x0", label: "Point x₀", unit: "", min: -2, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Differentiate <strong>f(x) = (${p.a}x + ${p.b}) / (x² + 1)</strong> at <strong>x₀ = ${p.x0}</strong> using <strong>(lo·dhi − hi·dlo) / lo²</strong>.</p>`,
                quiz: {
                  promptHTML: `In the Quotient Rule for <strong>f(x) / g(x)</strong>, what goes in the denominator?`,
                  options: [
                    { label: "g'(x)", correct: false },
                    { label: "[g(x)]²", correct: true },
                    { label: "2g(x)", correct: false },
                    { label: "f(x)g(x)", correct: false },
                  ],
                  correctMsg: "Yes! Always (g·f' − f·g') / [g(x)]² — never forget the minus order or squaring g!",
                  wrongMsg: "Quotient rule: (lo·dhi − hi·dlo) / lo² = (g·f' − f·g') / [g(x)]²!",
                },
                solHTML: `<p class="mono-block">f'(x) = [${p.a}(x²+1) − (${p.a}x+${p.b})(2x)] / (x²+1)²<br />At x₀ = ${p.x0}: f'(${p.x0}) = <strong>${df(p.x0).toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "f(x₀)", val: `${f(p.x0).toFixed(2)}` }, { label: "f'(x₀)", val: `${df(p.x0).toFixed(3)}` }, { label: "lo² = (x₀²+1)²", val: `${Math.pow(p.x0 * p.x0 + 1, 2).toFixed(2)}` }],
                preds: [{ label: "Slope f'(x₀)", val: `${df(p.x0).toFixed(3)}` }, { label: "f(x₀)", val: `${f(p.x0).toFixed(2)}` }],
                eq: `(hi/lo)' = (lo·dhi − hi·dlo) / lo²`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3, 4, -3, 5);
                  pl.plot(f, "#2563eb", 3);
                  const x = -2 + prog * (p.x0 + 2);
                  pl.lineThrough(x, f(x), df(x), "#ea580c", 2.4);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`Quotient Rule slope at x = ${x.toFixed(1)} is ${df(x).toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3, 4], [2, 3, 4, 5], p.a), b: pickD([0, 1], [-2, 0, 1, 3], [-3, -1, 2, 4], p.b), x0: pickD([0, 1], [-1, 0, 1, 2], [-1.5, 0.5, 1.5, 2.5], p.x0) }),
          },
          {
            code: "C2-P-03",
            name: "Table-Based Derivative Rules (AP Style)",
            build(custom) {
              const p = custom || { f2: 4, df2: -3, g2: 2, dg2: 5 };
              const prodD = p.df2 * p.g2 + p.f2 * p.dg2;
              const quotD = (p.g2 * p.df2 - p.f2 * p.dg2) / (p.g2 * p.g2);
              return {
                title: "AP Table Question — Product & Quotient Without Formulas!",
                params: p,
                sliders: [
                  { key: "f2", label: "f(2)", unit: "", min: -6, max: 8, step: 1 },
                  { key: "df2", label: "f'(2)", unit: "", min: -6, max: 8, step: 1 },
                  { key: "g2", label: "g(2)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "dg2", label: "g'(2)", unit: "", min: -6, max: 8, step: 1 },
                ],
                promptHTML: `<p><strong>Guaranteed AP Table Question:</strong> Given <strong>f(2) = ${p.f2}</strong>, <strong>f'(2) = ${p.df2}</strong>, <strong>g(2) = ${p.g2}</strong>, <strong>g'(2) = ${p.dg2}</strong>, find both <strong>(f·g)'(2)</strong> and <strong>(f/g)'(2)</strong>!</p>`,
                quiz: {
                  promptHTML: `Using the given values, what is <strong>(f · g)'(2)</strong>?`,
                  options: [
                    { label: `${p.df2 * p.dg2}`, correct: false },
                    { label: `${prodD}`, correct: true },
                    { label: `${p.f2 * p.g2}`, correct: false },
                    { label: `${prodD + 4}`, correct: false },
                  ],
                  correctMsg: `Spot on! f'(2)g(2) + f(2)g'(2) = (${p.df2})(${p.g2}) + (${p.f2})(${p.dg2}) = ${prodD}!`,
                  wrongMsg: `Apply f'g + fg' = (${p.df2})(${p.g2}) + (${p.f2})(${p.dg2}) = ${prodD}!`,
                },
                solHTML: `<p class="mono-block">Product: (${p.df2})(${p.g2}) + (${p.f2})(${p.dg2}) = <strong>${prodD}</strong><br />Quotient: [(${p.g2})(${p.df2}) − (${p.f2})(${p.dg2})] / ${p.g2}² = <strong>${quotD.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "(f·g)'(2)", val: `${prodD}` }, { label: "(f/g)'(2)", val: `${quotD.toFixed(2)}` }, { label: "g(2)²", val: `${p.g2 * p.g2}` }],
                preds: [{ label: "(fg)'(2)", val: `${prodD}` }, { label: "(f/g)'(2)", val: `${quotD.toFixed(2)}` }],
                eq: `(fg)' = f'g + fg' = ${prodD} · (f/g)' = ${quotD.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 4, -8, 12);
                  pl.lineThrough(2, p.f2, p.df2, "#2563eb", 3);
                  pl.lineThrough(2, p.g2, p.dg2, "#ea580c", 3);
                  pl.dot(2, p.f2, "#2563eb", 7);
                  pl.dot(2, p.g2, "#ea580c", 7);
                  g.pill(`Blue tangent: f (m=${p.df2}) · Orange tangent: g (m=${p.dg2})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ f2: pickD([2, 4], [-3, 2, 4, 6], [-5, -2, 5, 7], p.f2), df2: pickD([1, 3], [-3, -1, 2, 4], [-6, -4, 5, 7], p.df2), g2: pickD([2, 3], [1, 2, 3, 4], [2, 3, 5, 6], p.g2), dg2: pickD([2, 4], [-2, 1, 3, 5], [-5, -3, 4, 7], p.dg2) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 3: CHAIN, IMPLICIT & INVERSE DIFFERENTIATION (9 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u3",
    num: 3,
    shortTitle: "Chain & Implicit",
    title: "Composite, Implicit & Inverse Derivatives",
    bcOnly: false,
    sections: [
      {
        id: "u3-chain",
        tabLabel: "⛓️ Chain Rule",
        label: "The Chain Rule",
        problems: [
          {
            code: "C3-C-01",
            name: "Composite Power & Trig Chain Rule",
            build(custom) {
              const p = custom || { k: 3, x0: 0.5 };
              const f = (x) => Math.sin(p.k * x);
              const df = (x) => p.k * Math.cos(p.k * x);
              return {
                title: "Chain Rule — Outer'(Inner) · Inner' (d/dx[sin(kx)] = k cos(kx))",
                params: p,
                sliders: [
                  { key: "k", label: "Inner Multiplier (k)", unit: "", min: 1, max: 6, step: 0.5 },
                  { key: "x0", label: "Point x₀", unit: "", min: 0, max: 3, step: 0.25 },
                ],
                promptHTML: `<p>Differentiate <strong>f(x) = sin(${p.k}x)</strong>. Notice squeezing the wave by factor <strong>${p.k}</strong> makes every slope <strong>${p.k}× steeper</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ (3x² + 1)⁴ ]</strong>?`,
                  options: [
                    { label: "4(3x² + 1)³", correct: false },
                    { label: "4(6x)³", correct: false },
                    { label: "24x(3x² + 1)³", correct: true },
                    { label: "12x(3x² + 1)³", correct: false },
                  ],
                  correctMsg: "Spot on! Outer' = 4(3x²+1)³ times Inner' = 6x gives 24x(3x²+1)³!",
                  wrongMsg: "Don't forget to multiply by the inner derivative d/dx[3x²+1] = 6x!",
                },
                solHTML: `<p class="mono-block">Outer: sin(u) → cos(u) · Inner: u = ${p.k}x → u' = ${p.k}<br />f'(x) = ${p.k} cos(${p.k}x) → f'(${p.x0}) = <strong>${df(p.x0).toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Inner u = kx₀", val: `${(p.k * p.x0).toFixed(2)}` }, { label: "Outer' cos(u)", val: `${Math.cos(p.k * p.x0).toFixed(2)}` }, { label: "Full f'(x₀)", val: `${df(p.x0).toFixed(2)}` }],
                preds: [{ label: "f'(x₀)", val: `${df(p.x0).toFixed(2)}` }, { label: "Max Slope", val: `±${p.k}` }],
                eq: `d/dx[sin(${p.k}x)] = ${p.k} cos(${p.k}x)`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 3.2, -1.6, 1.6);
                  pl.plot(f, "#2563eb", 3);
                  const x = prog * p.x0;
                  pl.lineThrough(x, f(x), df(x), "#ea580c", 2.4);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`Frequency ${p.k}× multiplies slope by ${p.k} (here ${df(x).toFixed(2)})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([2, 3], [2, 3, 4, 5], [1.5, 2.5, 3.5, 5.5], p.k), x0: pickD([0, 0.5, 1], [0.25, 0.5, 1, 1.5], [0.4, 0.85, 1.35, 2.1], p.x0) }),
          },
          {
            code: "C3-C-02",
            name: "Chain Rule from Tables (f(g(x)))'",
            build(custom) {
              const p = custom || { g2: 5, dg2: 3, df5: -4 };
              const ans = p.df5 * p.dg2;
              return {
                title: "AP Table Chain Rule — h(x) = f(g(x)) → h'(2) = f'(g(2)) · g'(2)",
                params: p,
                sliders: [
                  { key: "g2", label: "g(2)", unit: "", min: 1, max: 8, step: 1 },
                  { key: "dg2", label: "g'(2)", unit: "", min: -6, max: 6, step: 1 },
                  { key: "df5", label: "f'(g(2))", unit: "", min: -6, max: 6, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP MCQ:</strong> Let <strong>h(x) = f(g(x))</strong>. Given <strong>g(2) = ${p.g2}</strong>, <strong>g'(2) = ${p.dg2}</strong>, and <strong>f'(${p.g2}) = ${p.df5}</strong>, find <strong>h'(2)</strong>!</p>`,
                quiz: {
                  promptHTML: `If g(2) = 5, g'(2) = 3, f'(2) = 7, and f'(5) = −4, what is <strong>(f(g(x)))' at x = 2</strong>?`,
                  options: [
                    { label: "21 (= f'(2)·g'(2))", correct: false },
                    { label: "−12 (= f'(5)·g'(2))", correct: true },
                    { label: "−20", correct: false },
                    { label: "35", correct: false },
                  ],
                  correctMsg: "Yes! AP loves putting distractor f'(2) in the table — ALWAYS plug g(2) = 5 into f'!",
                  wrongMsg: "Watch the trap! Chain rule is f'(g(2)) · g'(2) = f'(5) · g'(2) = (−4)(3) = −12!",
                },
                solHTML: `<p class="mono-block">h'(2) = f'(g(2)) · g'(2) = f'(${p.g2}) · (${p.dg2}) = (${p.df5})(${p.dg2}) = <strong>${ans}</strong></p>`,
                telemetry: () => [{ label: "Inner g(2)", val: `${p.g2}` }, { label: "f'(g(2))", val: `${p.df5}` }, { label: "h'(2)", val: `${ans}` }],
                preds: [{ label: "h'(2)", val: `${ans}` }, { label: "Rule", val: "f'(g(2))·g'(2)" }],
                eq: `h'(2) = f'(${p.g2})·g'(2) = (${p.df5})(${p.dg2}) = ${ans}`,
                draw(g) {
                  g.clear();
                  g.pill(`Input x = 2  ──[g' = ${p.dg2}]──▶  u = g(2) = ${p.g2}  ──[f' = ${p.df5}]──▶  Total Rate = ${ans}`, 450, 200, "#1d4ed8");
                  g.pill("Chain Rule multiplies local stretch factors along the pipeline!", 450, 120, "#475569");
                },
              };
            },
            randomize: (p) => ({ g2: pickD([3, 5], [1, 3, 5, 7], [2, 4, 6, 8], p.g2), dg2: pickD([2, 3], [-3, -2, 2, 4], [-6, -4, 5, 6], p.dg2), df5: pickD([-2, 3], [-4, -2, 3, 5], [-6, -5, 4, 6], p.df5) }),
          },
          {
            code: "C3-C-03",
            name: "Exponential & Log Chain (e^(kx), ln(g))",
            build(custom) {
              const p = custom || { a: 2, x0: 1.0 };
              const f = (x) => Math.log(x * x + p.a);
              const df = (x) => (2 * x) / (x * x + p.a);
              return {
                title: "Logarithmic Chain Rule — d/dx[ln(u)] = u' / u",
                params: p,
                sliders: [
                  { key: "a", label: "Constant (a)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "x0", label: "Point x₀", unit: "", min: -2, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Differentiate <strong>f(x) = ln(x² + ${p.a})</strong> at <strong>x₀ = ${p.x0}</strong> using the golden rule <strong>d/dx[ln(u)] = u' / u</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ ln(5x³ + 2) ]</strong>?`,
                  options: [
                    { label: "1 / (5x³ + 2)", correct: false },
                    { label: "15x² / (5x³ + 2)", correct: true },
                    { label: "1 / (15x²)", correct: false },
                    { label: "15x² ln(5x³ + 2)", correct: false },
                  ],
                  correctMsg: "Spot on! u'/u puts the derivative 15x² on top and the original inner function (5x³+2) on bottom!",
                  wrongMsg: "Chain rule for logs: d/dx[ln(u)] = u' / u = 15x² / (5x³ + 2)!",
                },
                solHTML: `<p class="mono-block">u = x² + ${p.a}, u' = 2x → f'(x) = 2x / (x² + ${p.a})<br />At x₀ = ${p.x0}: f'(${p.x0}) = ${(2 * p.x0).toFixed(1)} / ${(p.x0 * p.x0 + p.a).toFixed(2)} = <strong>${df(p.x0).toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "u(x₀)", val: `${(p.x0 * p.x0 + p.a).toFixed(2)}` }, { label: "u'(x₀)", val: `${(2 * p.x0).toFixed(2)}` }, { label: "f'(x₀) = u'/u", val: `${df(p.x0).toFixed(3)}` }],
                preds: [{ label: "Slope u'/u", val: `${df(p.x0).toFixed(3)}` }, { label: "f(x₀)", val: `${f(p.x0).toFixed(2)}` }],
                eq: `d/dx[ln(x²+${p.a})] = 2x / (x²+${p.a})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3, 4, -0.5, 4);
                  pl.plot(f, "#2563eb", 3);
                  const x = -2 + prog * (p.x0 + 2);
                  pl.lineThrough(x, f(x), df(x), "#ea580c", 2.4);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`u'/u slope at x = ${x.toFixed(1)} is ${df(x).toFixed(3)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3, 4], [2, 3, 5, 6], p.a), x0: pickD([1, 2], [-1, 1, 2], [-1.5, 0.5, 1.5, 2.5], p.x0) }),
          },
        ],
      },
      {
        id: "u3-implicit",
        tabLabel: "⭕ Implicit Differentiation",
        label: "Implicit Differentiation",
        problems: [
          {
            code: "C3-I-01",
            name: "Circle Tangent (x² + y² = R²)",
            build(custom) {
              const p = custom || { R: 5, angle: 37 };
              const rad = (p.angle * Math.PI) / 180;
              const x0 = p.R * Math.cos(rad), y0 = p.R * Math.sin(rad);
              const slope = -x0 / y0;
              return {
                title: "Implicit Differentiation — Circle x² + y² = R² → dy/dx = −x/y",
                params: p,
                sliders: [
                  { key: "R", label: "Circle Radius (R)", unit: "", min: 2, max: 8, step: 1 },
                  { key: "angle", label: "Point Angle (θ)", unit: "°", min: 15, max: 165, step: 5 },
                ],
                promptHTML: `<p>Differentiate <strong>x² + y² = ${p.R * p.R}</strong> implicitly with respect to x: <strong>2x + 2y(dy/dx) = 0 → dy/dx = −x/y</strong>.</p>
                  <p class="prompt-question"><strong>Watch:</strong> The tangent slope −x/y is ALWAYS perpendicular to the radius slope y/x!</p>`,
                quiz: {
                  promptHTML: `When differentiating <strong>y³</strong> with respect to <strong>x</strong>, what do you get by the Chain Rule?`,
                  options: [
                    { label: "3y²", correct: false },
                    { label: "3y² · (dy/dx)", correct: true },
                    { label: "3x²", correct: false },
                    { label: "y³ · (dy/dx)", correct: false },
                  ],
                  correctMsg: "Yes! Because y is a hidden function of x, EVERY y-derivative picks up a factor of dy/dx!",
                  wrongMsg: "Always attach dy/dx whenever differentiating a y-term with respect to x: d/dx[y³] = 3y²(dy/dx)!",
                },
                solHTML: `<p class="mono-block">2x + 2y(dy/dx) = 0 → dy/dx = −x / y<br />At (${x0.toFixed(2)}, ${y0.toFixed(2)}): dy/dx = <strong>${slope.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Point (x₀, y₀)", val: `(${x0.toFixed(1)}, ${y0.toFixed(1)})` }, { label: "Radius Slope", val: `${(y0 / x0).toFixed(2)}` }, { label: "Tangent −x/y", val: `${slope.toFixed(2)}` }],
                preds: [{ label: "dy/dx = −x/y", val: `${slope.toFixed(2)}` }, { label: "Radius R", val: `${p.R}` }],
                eq: `x² + y² = ${p.R * p.R} ⇒ dy/dx = −x/y = ${slope.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-p.R - 2, p.R + 2, -p.R - 1.5, p.R + 1.5);
                  const pts = [];
                  for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2; pts.push([p.R * Math.cos(a), p.R * Math.sin(a)]); }
                  pl.poly(pts, null, "#2563eb", 3);
                  const aNow = (15 + prog * (p.angle - 15)) * (Math.PI / 180);
                  const cx = p.R * Math.cos(aNow), cy = p.R * Math.sin(aNow);
                  pl.lineThrough(cx, cy, -cx / cy, "#ea580c", 2.6);
                  pl.dot(cx, cy, "#dc2626", 6);
                  g.pill(`Tangent slope dy/dx = −x/y = ${(-cx / cy).toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ R: pickD([3, 5], [4, 5, 6], [3, 6, 7, 8], p.R), angle: pickD([45, 60], [30, 37, 53, 120], [20, 40, 75, 135, 155], p.angle) }),
          },
          {
            code: "C3-I-02",
            name: "Implicit Product Term (xy + y² = c)",
            build(custom) {
              const p = custom || { x0: 2, y0: 2 };
              const c = p.x0 * p.y0 + p.y0 * p.y0;
              const slope = -p.y0 / (p.x0 + 2 * p.y0);
              return {
                title: "AP Style Classic — Implicit Curve with Product Term xy + y² = c",
                params: p,
                sliders: [
                  { key: "x0", label: "Point x₀", unit: "", min: 1, max: 5, step: 1 },
                  { key: "y0", label: "Point y₀", unit: "", min: 1, max: 4, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP Style:</strong> For <strong>xy + y² = ${c}</strong>, use the Product Rule on <strong>xy</strong> to find <strong>dy/dx</strong> at <strong>(${p.x0}, ${p.y0})</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ x · y ]</strong> using the Product Rule?`,
                  options: [
                    { label: "dy/dx", correct: false },
                    { label: "y + x(dy/dx)", correct: true },
                    { label: "x + y(dy/dx)", correct: false },
                    { label: "1 · (dy/dx)", correct: false },
                  ],
                  correctMsg: `Spot on! (1)·y + x·(dy/dx) → solving y + (x + 2y)(dy/dx) = 0 gives dy/dx = −y/(x + 2y) = ${slope.toFixed(3)}!`,
                  wrongMsg: "Treat x·y as a product: (d/dx[x])·y + x·(d/dx[y]) = y + x(dy/dx)!",
                },
                solHTML: `<p class="mono-block">y + x(dy/dx) + 2y(dy/dx) = 0 → dy/dx = −y / (x + 2y)<br />At (${p.x0}, ${p.y0}): dy/dx = −${p.y0} / (${p.x0} + ${2 * p.y0}) = <strong>${slope.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Curve Const c", val: `${c}` }, { label: "Point (x₀, y₀)", val: `(${p.x0}, ${p.y0})` }, { label: "dy/dx", val: `${slope.toFixed(3)}` }],
                preds: [{ label: "Slope dy/dx", val: `${slope.toFixed(3)}` }, { label: "Vertical Tan?", val: "Where x = −2y" }],
                eq: `dy/dx = −y / (x + 2y) = ${slope.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-2, 7, 0.2, 6);
                  pl.plot((x) => (-x + Math.sqrt(Math.max(0, x * x + 4 * c))) / 2, "#2563eb", 3);
                  pl.lineThrough(p.x0, p.y0, slope, "#ea580c", 2.6);
                  pl.dot(p.x0, p.y0, "#dc2626", 7);
                  g.pill(`Tangent at (${p.x0}, ${p.y0}) has slope ${slope.toFixed(3)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([1, 2], [1, 2, 3, 4], [2, 3, 4, 5], p.x0), y0: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.y0) }),
          },
          {
            code: "C3-I-03",
            name: "Implicit 2nd Derivative (d²y/dx²)",
            build(custom) {
              const p = custom || { R: 5, x0: 3, y0: 4 };
              const rSq = p.x0 * p.x0 + p.y0 * p.y0;
              const d1 = -p.x0 / p.y0;
              const d2 = -rSq / Math.pow(p.y0, 3);
              return {
                title: "Implicit Second Derivative — Substitute dy/dx Back In!",
                params: p,
                sliders: [
                  { key: "x0", label: "Point x₀", unit: "", min: 1, max: 5, step: 1 },
                  { key: "y0", label: "Point y₀", unit: "", min: 1, max: 5, step: 1 },
                ],
                promptHTML: `<p>On the circle <strong>x² + y² = ${rSq}</strong>, we have <strong>dy/dx = −x/y</strong>. Differentiate a second time (Quotient Rule!) to find <strong>d²y/dx²</strong> at <strong>(${p.x0}, ${p.y0})</strong>!</p>`,
                quiz: {
                  promptHTML: `After applying Quotient Rule to <strong>dy/dx = −x/y</strong>, what is the simplified formula for <strong>d²y/dx²</strong>?`,
                  options: [
                    { label: "−1/y", correct: false },
                    { label: "−(x² + y²) / y³ = −R² / y³", correct: true },
                    { label: "x / y²", correct: false },
                    { label: "0", correct: false },
                  ],
                  correctMsg: `Spot on! Always substitute dy/dx = −x/y back in: −(y − x(−x/y))/y² = −(y²+x²)/y³ = ${d2.toFixed(3)} (concave down on top half)!`,
                  wrongMsg: "Differentiate −x/y: −[y(1) − x(dy/dx)]/y², then replace dy/dx with −x/y → −(x²+y²)/y³!",
                },
                solHTML: `<p class="mono-block">d²y/dx² = −[y − x(−x/y)] / y² = −(x² + y²) / y³ = −${rSq} / ${Math.pow(p.y0, 3)} = <strong>${d2.toFixed(3)}</strong> (Concave Down!)</p>`,
                telemetry: () => [{ label: "dy/dx", val: `${d1.toFixed(2)}` }, { label: "d²y/dx²", val: `${d2.toFixed(3)}` }, { label: "Concavity", val: "Concave Down" }],
                preds: [{ label: "d²y/dx²", val: `${d2.toFixed(3)}` }, { label: "R² = x₀²+y₀²", val: `${rSq}` }],
                eq: `d²y/dx² = −R²/y³ = ${d2.toFixed(3)} < 0`,
                draw(g) {
                  g.clear();
                  const R = Math.sqrt(rSq);
                  const pl = g.makePlane(-R - 1.5, R + 1.5, -1, R + 1.5);
                  pl.plot((x) => Math.sqrt(Math.max(0, rSq - x * x)), "#2563eb", 3, [], -R, R);
                  pl.lineThrough(p.x0, p.y0, d1, "#ea580c", 2.4);
                  pl.dot(p.x0, p.y0, "#dc2626", 7);
                  g.pill(`Upper semicircle is Concave Down (d²y/dx² = ${d2.toFixed(3)} < 0)`, 450, 22, "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ R: 5, x0: pickD([3, 4], [1, 2, 3, 4], [2, 3, 4, 5], p.x0), y0: pickD([4, 3], [2, 3, 4, 5], [1, 2, 3, 5], p.y0) }),
          },
        ],
      },
      {
        id: "u3-inverse",
        tabLabel: "🔁 Inverse & Inverse Trig",
        label: "Inverse & Higher-Order Derivatives",
        problems: [
          {
            code: "C3-V-01",
            name: "Derivative of Inverse (1 / f'(f⁻¹(b)))",
            build(custom) {
              const p = custom || { a: 2 };
              const f = (x) => x * x * x + x;
              const df = (x) => 3 * x * x + 1;
              const b = f(p.a);
              const invSlope = 1 / df(p.a);
              return {
                title: "Inverse Function Derivative — Reciprocal Slope at Swapped Point!",
                params: p,
                sliders: [{ key: "a", label: "Original x = a", unit: "", min: 0, max: 3, step: 1 }],
                promptHTML: `<p><strong>High-Yield AP MCQ:</strong> Let <strong>f(x) = x³ + x</strong> (note <strong>f(${p.a}) = ${b}</strong>). Without solving for f⁻¹, find <strong>(f⁻¹)'(${b})</strong>!</p>
                  <p class="prompt-question"><strong>Golden Rule:</strong> Reflect across <strong>y = x</strong> → slopes flip to reciprocals: <strong>(f⁻¹)'(${b}) = 1 / f'(${p.a})</strong>!</p>`,
                quiz: {
                  promptHTML: `If <strong>f(2) = 10</strong> and <strong>f'(2) = 13</strong>, what is <strong>(f⁻¹)'(10)</strong>?`,
                  options: [
                    { label: "1 / 10", correct: false },
                    { label: "1 / 13", correct: true },
                    { label: "−13", correct: false },
                    { label: "1 / 2", correct: false },
                  ],
                  correctMsg: "Spot on! (f⁻¹)'(b) = 1 / f'(a) where f(a) = b → 1 / f'(2) = 1/13!",
                  wrongMsg: "Swap x and y: (2, 10) on f becomes (10, 2) on f⁻¹, and slope flips to 1 / f'(2) = 1/13!",
                },
                solHTML: `<p class="mono-block">f(${p.a}) = ${b} ⇒ f⁻¹(${b}) = ${p.a}<br />f'(x) = 3x² + 1 → f'(${p.a}) = ${df(p.a)}<br />(f⁻¹)'(${b}) = 1 / ${df(p.a)} = <strong>${invSlope.toFixed(4)}</strong></p>`,
                telemetry: () => [{ label: "Point on f", val: `(${p.a}, ${b})` }, { label: "Point on f⁻¹", val: `(${b}, ${p.a})` }, { label: "(f⁻¹)'(b)", val: `1/${df(p.a)} = ${invSlope.toFixed(3)}` }],
                preds: [{ label: "f'(a)", val: `${df(p.a)}` }, { label: "(f⁻¹)'(b)", val: `1 / ${df(p.a)}` }],
                eq: `(f⁻¹)'(${b}) = 1 / f'(${p.a}) = 1/${df(p.a)}`,
                draw(g) {
                  g.clear();
                  const lim = Math.max(6, b + 2);
                  const pl = g.makePlane(-1, lim, -1, lim);
                  pl.plot((x) => x, "#94a3b8", 1.8, [6, 5]);
                  pl.plot(f, "#2563eb", 3, [], -1, 3.2);
                  pl.dot(p.a, b, "#2563eb", 7);
                  pl.dot(b, p.a, "#ea580c", 7);
                  pl.lineThrough(p.a, b, df(p.a), "#2563eb", 2, [4, 4]);
                  pl.lineThrough(b, p.a, invSlope, "#ea580c", 2.5);
                  g.pill(`Reflect across y = x: slope ${df(p.a)} flips to 1/${df(p.a)}!`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [0, 1, 2], [1, 2, 3], p.a) }),
          },
          {
            code: "C3-V-02",
            name: "Inverse Trig (arctan & arcsin)",
            build(custom) {
              const p = custom || { k: 2, x0: 1 };
              const f = (x) => Math.atan(p.k * x);
              const df = (x) => p.k / (1 + p.k * p.k * x * x);
              return {
                title: "Inverse Trig Derivatives — d/dx[arctan(kx)] = k / (1 + k²x²)",
                params: p,
                sliders: [
                  { key: "k", label: "Inner Coeff (k)", unit: "", min: 1, max: 5, step: 1 },
                  { key: "x0", label: "Point x₀", unit: "", min: -2, max: 2, step: 0.5 },
                ],
                promptHTML: `<p>Differentiate <strong>f(x) = arctan(${p.k}x)</strong> at <strong>x₀ = ${p.x0}</strong> using <strong>d/dx[arctan(u)] = u' / (1 + u²)</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ arcsin(x) ]</strong>?`,
                  options: [
                    { label: "1 / (1 + x²)", correct: false },
                    { label: "1 / √(1 − x²)", correct: true },
                    { label: "−1 / √(1 − x²)", correct: false },
                    { label: "1 / √(1 + x²)", correct: false },
                  ],
                  correctMsg: "Yes! Memorize the AP Big Two: d/dx[arcsin x] = 1/√(1−x²) and d/dx[arctan x] = 1/(1+x²)!",
                  wrongMsg: "arcsin has the square root √(1 − x²); arctan has (1 + x²) with no square root!",
                },
                solHTML: `<p class="mono-block">u = ${p.k}x, u' = ${p.k} → f'(x) = ${p.k} / (1 + ${p.k * p.k}x²)<br />At x₀ = ${p.x0}: f'(${p.x0}) = ${p.k} / ${(1 + p.k * p.k * p.x0 * p.x0).toFixed(2)} = <strong>${df(p.x0).toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "arctan(kx₀)", val: `${f(p.x0).toFixed(2)} rad` }, { label: "Slope f'(x₀)", val: `${df(p.x0).toFixed(3)}` }, { label: "HA as x→∞", val: "π/2 ≈ 1.57" }],
                preds: [{ label: "Slope f'(x₀)", val: `${df(p.x0).toFixed(3)}` }, { label: "Max Slope (x=0)", val: `${p.k}` }],
                eq: `d/dx[arctan(${p.k}x)] = ${p.k} / (1 + ${p.k * p.k}x²)`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3, 3, -2, 2);
                  pl.hline(Math.PI / 2, "#94a3b8"); pl.hline(-Math.PI / 2, "#94a3b8");
                  pl.plot(f, "#2563eb", 3);
                  const x = -2 + prog * (p.x0 + 2);
                  pl.lineThrough(x, f(x), df(x), "#ea580c", 2.4);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`Slope of arctan(${p.k}x) peaks at x = 0 (slope = ${p.k})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([1, 2], [1, 2, 3], [2, 3, 4, 5], p.k), x0: pickD([0, 1], [-1, 0, 1], [-1.5, -0.5, 0.5, 1.5], p.x0) }),
          },
          {
            code: "C3-V-03",
            name: "Higher-Order Derivatives (f''' & Cycles)",
            build(custom) {
              const p = custom || { n: 27, k: 2 };
              const names = ["sin", "cos", "−sin", "−cos"];
              const rem = p.n % 4;
              return {
                title: "Higher-Order Derivative Cycles — 27th Derivative of sin(kx)!",
                params: p,
                sliders: [
                  { key: "n", label: "Order (n)", unit: "", min: 1, max: 40, step: 1 },
                  { key: "k", label: "Inner Coeff (k)", unit: "", min: 1, max: 3, step: 1 },
                ],
                promptHTML: `<p>Find the <strong>${p.n}-th derivative</strong> of <strong>f(x) = sin(${p.k}x)</strong> using the 4-step trig cycle (sin → cos → −sin → −cos → sin)!</p>`,
                quiz: {
                  promptHTML: `What is the <strong>100th derivative</strong> of <strong>f(x) = cos(x)</strong>?`,
                  options: [
                    { label: "sin(x)", correct: false },
                    { label: "−sin(x)", correct: false },
                    { label: "cos(x) (100 is divisible by 4!)", correct: true },
                    { label: "−cos(x)", correct: false },
                  ],
                  correctMsg: "Yes! Trig derivatives cycle every 4 steps: 100 mod 4 = 0 → back to cos(x)!",
                  wrongMsg: "Divide the order by 4 and check the remainder: 100 ÷ 4 = 25 remainder 0 → original function cos(x)!",
                },
                solHTML: `<p class="mono-block">${p.n} mod 4 = <strong>${rem}</strong> → trig piece is <strong>${names[rem]}(${p.k}x)</strong><br />Chain Rule brings out k each time: <strong>${p.k}<sup>${p.n}</sup> · ${names[rem]}(${p.k}x)</strong></p>`,
                telemetry: () => [{ label: "Order n", val: `${p.n}` }, { label: "n mod 4", val: `${rem}` }, { label: "Trig Form", val: `${names[rem]}(${p.k}x)` }],
                preds: [{ label: "Remainder", val: `${rem}` }, { label: "Derivative", val: `${p.k}^${p.n} ${names[rem]}(${p.k}x)` }],
                eq: `d^${p.n}/dx^${p.n}[sin(${p.k}x)] = ${p.k}^${p.n} ${names[rem]}(${p.k}x)`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 6.28, -1.6, 1.6);
                  const fns = [(x) => Math.sin(p.k * x), (x) => Math.cos(p.k * x), (x) => -Math.sin(p.k * x), (x) => -Math.cos(p.k * x)];
                  pl.plot(fns[0], "#cbd5e1", 2, [5, 5]);
                  pl.plot(fns[rem], "#2563eb", 3);
                  g.pill(`Order ${p.n} (mod 4 = ${rem}) → Normalized shape: ${names[rem]}(${p.k}x)`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ n: pickD([4, 5, 8], [13, 19, 27, 34], [21, 29, 35, 39], p.n), k: pickD([1], [1, 2], [2, 3], p.k) }),
          },
          {
            code: "C3-V-04",
            name: "Exponential Base aˣ & Logarithmic Diff (xˣ)",
            build(custom) {
              const p = custom || { base: 3, x0: 1.5 };
              const f = (x) => Math.pow(p.base, x);
              const df = (x) => Math.pow(p.base, x) * Math.log(p.base);
              const y0 = f(p.x0);
              const slope = df(p.x0);
              return {
                title: "Derivative of General Exponential aˣ & Log Differentiation Trap",
                params: p,
                sliders: [
                  { key: "base", label: "Base (a)", unit: "", min: 2, max: 6, step: 1 },
                  { key: "x0", label: "Point (x₀)", unit: "", min: 0, max: 2.5, step: 0.5 },
                ],
                promptHTML: `<p><strong>Classic AP MCQ Trap:</strong> Find the derivative of <strong>f(x) = ${p.base}<sup>x</sup></strong> at <strong>x₀ = ${p.x0}</strong>! Never apply the Power Rule x·${p.base}<sup>x−1</sup> when x is in the EXPONENT!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ ${p.base}<sup>x</sup> ]</strong>?`,
                  options: [
                    { label: `${p.base}ˣ · ln(${p.base})`, correct: true },
                    { label: `x · ${p.base}ˣ⁻¹`, correct: false },
                    { label: `${p.base}ˣ`, correct: false },
                    { label: `${p.base}ˣ / ln(${p.base})`, correct: false },
                  ],
                  correctMsg: `Spot on! Taking ln of both sides gives ln y = x·ln(${p.base}) → y'/y = ln(${p.base}) → y' = ${p.base}ˣ·ln(${p.base}) = ${slope.toFixed(2)} at x₀ = ${p.x0}!`,
                  wrongMsg: "Power Rule only applies when the variable is the BASE! For aˣ, d/dx[aˣ] = aˣ · ln(a).",
                },
                solHTML: `<p class="mono-block">1. Rewrite using natural log: ln(y) = x·ln(${p.base})<br />2. Differentiate: y'/y = ln(${p.base}) → f'(x) = ${p.base}<sup>x</sup>·ln(${p.base})<br />3. At x₀ = ${p.x0}: f'(${p.x0}) = ${y0.toFixed(2)} × ${Math.log(p.base).toFixed(3)} = <strong>${slope.toFixed(2)}</strong></p>`,
                telemetry: (prog) => {
                  const x = -0.5 + prog * 3.0;
                  return [{ label: "x", val: x.toFixed(2) }, { label: `${p.base}ˣ`, val: f(x).toFixed(2) }, { label: "Slope f'(x)", val: df(x).toFixed(2) }];
                },
                preds: [{ label: `f'(${p.x0})`, val: slope.toFixed(2) }, { label: `Factor ln(${p.base})`, val: Math.log(p.base).toFixed(3) }],
                eq: `d/dx[${p.base}ˣ] = ${p.base}ˣ·ln(${p.base}) · f'(${p.x0}) = ${slope.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-1, 3, -1, Math.max(12, f(2.6)));
                  pl.plot(f, "#2563eb", 3);
                  pl.lineThrough(p.x0, y0, slope, "#ea580c", 2.5, [6, 4]);
                  pl.dot(p.x0, y0, "#dc2626", 7);
                  g.pill(`f(x) = ${p.base}ˣ · Tangent slope at x=${p.x0} is ${slope.toFixed(2)} (includes ln ${p.base}!)`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ base: pickD([2, 3], [2, 3, 4, 5], [3, 4, 5, 6], p.base), x0: pickD([0, 1], [0.5, 1, 1.5, 2], [0.5, 1.5, 2.0, 2.5], p.x0) }),
          },
        ],
      },
    ],
  });
})();
