// STEMinAction — AP Calculus AB & BC Units 6–8 (30 Interactive Problems)
// Unit 6: Integration & FTC (11, incl. 3 BC) · Unit 7: Differential Equations (9, incl. 3 BC) · Unit 8: Apps of Integration (10, incl. 1 BC)
(() => {
  const C = window.CALC_LAB;
  if (!C) return;
  const { pickD, numInt } = C;

  // =========================================================================
  // UNIT 6: INTEGRATION & ACCUMULATION OF CHANGE (11 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u6",
    num: 6,
    shortTitle: "Integration",
    title: "Integration & Accumulation of Change",
    bcOnly: false,
    sections: [
      {
        id: "u6-riemann",
        tabLabel: "📊 Riemann & Trapezoidal Sums",
        label: "Riemann & Trapezoidal Sums",
        problems: [
          {
            code: "C6-R-01",
            name: "Left, Right & Midpoint Riemann Sums",
            build(custom) {
              const p = custom || { n: 6, b: 4, mode: 0 };
              const f = (x) => 0.5 * x * x + 0.5;
              const exact = (p.b ** 3) / 6 + 0.5 * p.b;
              const dx = p.b / p.n;
              const modes = ["Left", "Right", "Midpoint"];
              const mName = modes[Math.round(p.mode)] || "Left";
              let sum = 0;
              for (let i = 0; i < p.n; i++) {
                const xs = mName === "Left" ? i * dx : mName === "Right" ? (i + 1) * dx : (i + 0.5) * dx;
                sum += f(xs) * dx;
              }
              return {
                title: "Riemann Sums → Exact Definite Integral as n → ∞",
                params: p,
                sliders: [
                  { key: "n", label: "Rectangles (n)", unit: "", min: 2, max: 24, step: 1 },
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 2, max: 5, step: 0.5 },
                  { key: "mode", label: "Method (0=L,1=R,2=M)", unit: "", min: 0, max: 2, step: 1 },
                ],
                promptHTML: `<p>Approximate <strong>∫<sub>0</sub><sup>${p.b}</sup> (0.5x² + 0.5) dx</strong> with <strong>n = ${p.n}</strong> rectangles using a <strong>${mName}</strong> Riemann Sum (Δx = ${dx.toFixed(2)})!</p>`,
                quiz: {
                  promptHTML: `For a strictly <strong>INCREASING</strong> function like f(x) = 0.5x² + 0.5, which Riemann sum is ALWAYS an <strong>OVERESTIMATE</strong>?`,
                  options: [
                    { label: "Left Riemann Sum", correct: false },
                    { label: "Right Riemann Sum (right edge is tallest!)", correct: true },
                    { label: "Midpoint Sum", correct: false },
                    { label: "Neither", correct: false },
                  ],
                  correctMsg: "100% AP rubric! Increasing function ⇒ Left = Underestimate, Right = Overestimate (concavity does NOT decide Left/Right)!",
                  wrongMsg: "Left/Right over-vs-under depends ONLY on whether f is increasing or decreasing — for increasing f, Right is always taller (overestimate)!",
                },
                solHTML: `<p class="mono-block">Δx = ${p.b} / ${p.n} = ${dx.toFixed(3)} · ${mName} Sum = <strong>${sum.toFixed(3)}</strong><br />Exact Integral = [x³/6 + 0.5x]<sub>0</sub><sup>${p.b}</sup> = <strong>${exact.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: `${mName} Sum`, val: `${sum.toFixed(3)}` }, { label: "Exact ∫", val: `${exact.toFixed(3)}` }, { label: "Error", val: `${Math.abs(sum - exact).toFixed(3)}` }],
                preds: [{ label: "Riemann Sum", val: `${sum.toFixed(3)}` }, { label: "Exact Area", val: `${exact.toFixed(3)}` }],
                eq: `Σ f(x_i*)Δx = ${sum.toFixed(3)} → ∫ = ${exact.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.4, 0, f(p.b) + 1.5);
                  const nDraw = Math.max(2, Math.round(p.n + prog * 18));
                  const step = p.b / nDraw;
                  for (let i = 0; i < nDraw; i++) {
                    const xL = i * step;
                    const xs = mName === "Left" ? xL : mName === "Right" ? xL + step : xL + 0.5 * step;
                    pl.rect(xL, 0, xL + step, f(xs), "rgba(234,88,12,0.25)", "#ea580c");
                  }
                  pl.plot(f, "#2563eb", 3);
                  g.pill(`${mName} Sum (n = ${nDraw}) converging to exact ∫ = ${exact.toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ n: pickD([4, 6], [4, 6, 8, 10], [5, 7, 12, 16], p.n), b: pickD([2, 4], [3, 4, 5], [2.5, 3.5, 4.5], p.b), mode: pickD([0, 1], [0, 1, 2], [0, 1, 2], p.mode) }),
          },
          {
            code: "C6-R-02",
            name: "Trapezoidal Sum & Concavity Over/Under",
            build(custom) {
              const p = custom || { n: 4, b: 4 };
              const f = (x) => 0.4 * x * x + 1;
              const dx = p.b / p.n;
              let trap = 0;
              for (let i = 0; i < p.n; i++) trap += 0.5 * (f(i * dx) + f((i + 1) * dx)) * dx;
              const exact = (0.4 * p.b ** 3) / 3 + p.b;
              return {
                title: "Trapezoidal Approximation — Concave Up ⇒ Overestimate!",
                params: p,
                sliders: [
                  { key: "n", label: "Trapezoids (n)", unit: "", min: 2, max: 12, step: 1 },
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 2, max: 5, step: 0.5 },
                ],
                promptHTML: `<p>Approximate <strong>∫<sub>0</sub><sup>${p.b}</sup> (0.4x² + 1) dx</strong> with <strong>${p.n} equal trapezoids</strong>: Area = <strong>½(h₁ + h₂)·Δx</strong>!</p>`,
                quiz: {
                  promptHTML: `For a <strong>CONCAVE UP (f'' > 0)</strong> curve, is a Trapezoidal Sum an overestimate or an underestimate?`,
                  options: [
                    { label: "Overestimate (secant chords sit ABOVE a concave-up curve!)", correct: true },
                    { label: "Underestimate", correct: false },
                    { label: "Depends on increasing/decreasing", correct: false },
                    { label: "Always exact", correct: false },
                  ],
                  correctMsg: "AP exam essential! Trapezoids use secant chords → Concave UP means chords sit ABOVE (Overestimate); Concave DOWN means BELOW (Underestimate)!",
                  wrongMsg: "Draw a U-shape (concave up) and connect two points with a straight top edge — the chord sits ABOVE the curve → Overestimate!",
                },
                solHTML: `<p class="mono-block">Δx = ${dx.toFixed(2)} · Trap Sum = <strong>${trap.toFixed(3)}</strong> vs. Exact = <strong>${exact.toFixed(3)}</strong><br />Since f''(x) = 0.8 &gt; 0 (concave up), Trap Sum is an <strong>OVERESTIMATE</strong>!</p>`,
                telemetry: () => [{ label: "Trap Sum", val: `${trap.toFixed(3)}` }, { label: "Exact ∫", val: `${exact.toFixed(3)}` }, { label: "Over by", val: `+${(trap - exact).toFixed(3)}` }],
                preds: [{ label: "Trapezoid Sum", val: `${trap.toFixed(3)}` }, { label: "Exact Area", val: `${exact.toFixed(3)}` }],
                eq: `T_${p.n} = Σ ½(y_i + y_{i+1})Δx = ${trap.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.4, 0, f(p.b) + 1.5);
                  for (let i = 0; i < p.n; i++) {
                    const x0 = i * dx, x1 = (i + 1) * dx;
                    pl.poly([[x0, 0], [x0, f(x0)], [x1, f(x1)], [x1, 0]], "rgba(5,150,105,0.22)", "#059669", 1.8);
                  }
                  pl.plot(f, "#2563eb", 3);
                  g.pill(`Concave Up (f'' > 0) ⇒ Trapezoid tops sit ABOVE curve (Overestimate!)`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ n: pickD([2, 4], [3, 4, 6, 8], [5, 7, 9, 12], p.n), b: pickD([2, 4], [3, 4, 5], [2.5, 3.5, 4.5], p.b) }),
          },
          {
            code: "C6-R-03",
            name: "Signed Area & Integral Properties",
            build(custom) {
              const p = custom || { c: 2, b: 6 };
              // f(x) = x - c from 0 to b -> neg triangle on [0,c], pos triangle on [c,b]
              const negA = -0.5 * p.c * p.c;
              const posA = 0.5 * (p.b - p.c) * (p.b - p.c);
              const net = negA + posA;
              return {
                title: "Signed Definite Integral — Area Below x-Axis Counts NEGATIVE!",
                params: p,
                sliders: [
                  { key: "c", label: "Zero Crossing (c)", unit: "", min: 1, max: 4, step: 0.5 },
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 4, max: 7, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>∫<sub>0</sub><sup>${p.b}</sup> (x − ${p.c}) dx</strong> purely with triangle geometry! Remember: reversing bounds flips sign (<strong>∫<sub>b</sub><sup>a</sup> = −∫<sub>a</sub><sup>b</sup></strong>).</p>`,
                quiz: {
                  promptHTML: `If <strong>∫<sub>1</sub><sup>5</sup> f(x) dx = 10</strong> and <strong>∫<sub>3</sub><sup>5</sup> f(x) dx = 4</strong>, what is <strong>∫<sub>3</sub><sup>1</sup> f(x) dx</strong>?`,
                  options: [
                    { label: "6", correct: false },
                    { label: "−6 (reversed bounds flip the sign!)", correct: true },
                    { label: "14", correct: false },
                    { label: "−14", correct: false },
                  ],
                  correctMsg: "Spot on! ∫[1→3] = 10 − 4 = 6, so flipping bounds ∫[3→1] = −6!",
                  wrongMsg: "First find ∫[1→3] = ∫[1→5] − ∫[3→5] = 6, then flip the bounds to get −6!",
                },
                solHTML: `<p class="mono-block">Below axis [0, ${p.c}]: Area = −½(${p.c})² = <strong>${negA.toFixed(2)}</strong><br />Above axis [${p.c}, ${p.b}]: Area = +½(${(p.b - p.c).toFixed(1)})² = <strong>+${posA.toFixed(2)}</strong><br />Net Signed Integral = <strong>${net.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Neg Area", val: `${negA.toFixed(2)}` }, { label: "Pos Area", val: `+${posA.toFixed(2)}` }, { label: "Net Integral", val: `${net.toFixed(2)}` }],
                preds: [{ label: "Net Signed ∫", val: `${net.toFixed(2)}` }, { label: "Total |Area|", val: `${(posA - negA).toFixed(2)}` }],
                eq: `∫₀^${p.b} (x−${p.c})dx = ${negA.toFixed(1)} + ${posA.toFixed(1)} = ${net.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.5, -p.c - 1, p.b - p.c + 1.5);
                  const f = (x) => x - p.c;
                  pl.shade(f, 0, p.c, "rgba(220,38,38,0.25)");
                  pl.shade(f, p.c, p.b, "rgba(5,150,105,0.25)");
                  pl.plot(f, "#2563eb", 3);
                  g.pill(`Red (−${Math.abs(negA).toFixed(1)}) + Green (+${posA.toFixed(1)}) = Net ${net.toFixed(1)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ c: pickD([2, 3], [1, 2, 3, 4], [1.5, 2.5, 3.5], p.c), b: pickD([4, 6], [4, 5, 6, 7], [4.5, 5.5, 6.5], p.b) }),
          },
        ],
      },
      {
        id: "u6-ftc",
        tabLabel: "🏛️ Fundamental Theorem (FTC)",
        label: "Fundamental Theorem of Calculus",
        problems: [
          {
            code: "C6-F-01",
            name: "FTC Part 1 (d/dx ∫[a→g(x)] f(t) dt)",
            build(custom) {
              const p = custom || { k: 2, x0: 2 };
              // d/dx ∫_1^(x^k) sqrt(t + 1) dt = sqrt(x^k + 1) * k*x^(k-1)
              const upper = Math.pow(p.x0, p.k);
              const gPrime = p.k * Math.pow(p.x0, p.k - 1);
              const ans = Math.sqrt(upper + 1) * gPrime;
              return {
                title: "FTC Part 1 + Chain Rule — d/dx [ ∫ₐ^{g(x)} f(t) dt ] = f(g(x)) · g'(x)",
                params: p,
                sliders: [
                  { key: "k", label: "Upper Power (xᵏ)", unit: "", min: 1, max: 3, step: 1 },
                  { key: "x0", label: "Evaluate x₀", unit: "", min: 1, max: 3, step: 0.5 },
                ],
                promptHTML: `<p><strong>Guaranteed AP MCQ:</strong> Let <strong>F(x) = ∫<sub>1</sub><sup>x<sup>${p.k}</sup></sup> √(t + 1) dt</strong>. Find <strong>F'(${p.x0})</strong> without integrating!</p>`,
                quiz: {
                  promptHTML: `What is <strong>d/dx [ ∫<sub>3</sub><sup>x²</sup> cos(t³) dt ]</strong>?`,
                  options: [
                    { label: "cos(x⁶)", correct: false },
                    { label: "2x · cos(x⁶) (multiply by upper limit derivative 2x!)", correct: true },
                    { label: "cos(x⁶) − cos(27)", correct: false },
                    { label: "−sin(x⁶) · 2x", correct: false },
                  ],
                  correctMsg: "Yes! Plug upper bound g(x) = x² into the integrand, then multiply by g'(x) = 2x (constant lower bound 3 vanishes)!",
                  wrongMsg: "FTC Part 1 + Chain Rule: replace t with upper bound x², then multiply by d/dx[x²] = 2x!",
                },
                solHTML: `<p class="mono-block">F'(x) = √(x<sup>${p.k}</sup> + 1) · (${p.k}x<sup>${p.k - 1}</sup>)<br />At x₀ = ${p.x0}: √(${upper.toFixed(1)} + 1) × ${gPrime.toFixed(1)} = <strong>${ans.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Upper g(x₀)", val: `${upper.toFixed(2)}` }, { label: "Chain g'(x₀)", val: `${gPrime.toFixed(2)}` }, { label: "F'(x₀)", val: `${ans.toFixed(3)}` }],
                preds: [{ label: "Exact F'(x₀)", val: `${ans.toFixed(3)}` }, { label: "f(g(x₀))", val: `${Math.sqrt(upper + 1).toFixed(3)}` }],
                eq: `F'(x) = f(g(x))·g'(x) = ${ans.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, Math.max(5, upper + 1.5), 0, Math.sqrt(upper + 1) + 1.5);
                  const f = (t) => Math.sqrt(t + 1);
                  const uCur = 1 + prog * (upper - 1);
                  pl.shade(f, 1, Math.max(1.01, uCur), "rgba(37,99,235,0.22)");
                  pl.plot(f, "#2563eb", 3);
                  pl.dot(uCur, f(uCur), "#dc2626", 7);
                  g.pill(`Right boundary moves at g'(x) = ${gPrime.toFixed(1)} → area grows at ${ans.toFixed(2)}!`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([1, 2], [1, 2, 3], [2, 3], p.k), x0: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3], p.x0) }),
          },
          {
            code: "C6-F-02",
            name: "FTC Part 2 (Net Change ∫ f' = f(b) − f(a))",
            build(custom) {
              const p = custom || { f1: 5, area: -8 };
              const f5 = p.f1 + p.area;
              return {
                title: "FTC Part 2 (Net Change Theorem) — f(b) = f(a) + ∫ₐᵇ f'(x) dx",
                params: p,
                sliders: [
                  { key: "f1", label: "Initial f(1)", unit: "", min: -6, max: 12, step: 1 },
                  { key: "area", label: "Integral ∫₁⁵ f'(x)dx", unit: "", min: -12, max: 12, step: 1 },
                ],
                promptHTML: `<p><strong>Most Useful Formula on the AP Exam:</strong> Given initial value <strong>f(1) = ${p.f1}</strong> and signed area <strong>∫<sub>1</sub><sup>5</sup> f'(x) dx = ${p.area}</strong>, find <strong>f(5)</strong>!</p>`,
                quiz: {
                  promptHTML: `If <strong>f(2) = 7</strong> and <strong>∫<sub>2</sub><sup>6</sup> f'(x) dx = −10</strong>, what is <strong>f(6)</strong>?`,
                  options: [
                    { label: "−10", correct: false },
                    { label: "17", correct: false },
                    { label: "−3 (= 7 + (−10))", correct: true },
                    { label: "3", correct: false },
                  ],
                  correctMsg: "Spot on! NEVER forget the initial condition: Final = Initial + Net Change = 7 + (−10) = −3!",
                  wrongMsg: "Write FTC as f(6) = f(2) + ∫[2→6] f'(x) dx = 7 − 10 = −3!",
                },
                solHTML: `<p class="mono-block">f(5) = f(1) + ∫<sub>1</sub><sup>5</sup> f'(x) dx = ${p.f1} + (${p.area}) = <strong>${f5}</strong></p>`,
                telemetry: () => [{ label: "Start f(1)", val: `${p.f1}` }, { label: "Net Change", val: `${p.area >= 0 ? "+" : ""}${p.area}` }, { label: "End f(5)", val: `${f5}` }],
                preds: [{ label: "Final f(5)", val: `${f5}` }, { label: "Formula", val: "Start + ∫ Rate" }],
                eq: `f(5) = f(1) + ∫₁⁵ f'(x)dx = ${p.f1} + (${p.area}) = ${f5}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 6, Math.min(-6, p.f1, f5) - 2, Math.max(12, p.f1, f5) + 2);
                  const slope = p.area / 4;
                  const f = (x) => p.f1 + slope * (x - 1) + 0.8 * Math.sin((x - 1) * Math.PI * 0.5);
                  pl.plot(f, "#2563eb", 3, [], 1, 1 + 4 * Math.max(0.02, prog));
                  pl.dot(1, p.f1, "#059669", 7);
                  pl.dot(5, f5, "#ea580c", 7);
                  g.pill(`f(1) = ${p.f1}  +  Net Change (${p.area})  =  f(5) = ${f5}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ f1: pickD([2, 5, 10], [-4, 3, 5, 8], [-5, -1, 7, 11], p.f1), area: pickD([-4, 6], [-10, -6, 4, 8], [-11, -7, 5, 9], p.area) }),
          },
          {
            code: "C6-F-03",
            name: "AP Style Classic: g(x) = ∫₀ˣ f(t) dt Graph",
            build(custom) {
              const p = custom || { zeroX: 3 };
              // f(t) = zeroX - t -> positive on [0, zeroX], negative after -> g(x) = zeroX*x - 0.5*x^2 peaks at x = zeroX!
              const f = (t) => p.zeroX - t;
              const gFn = (x) => p.zeroX * x - 0.5 * x * x;
              const gPeak = gFn(p.zeroX);
              return {
                title: "Guaranteed AP Style — Accumulation Function g(x) = ∫₀ˣ f(t) dt",
                params: p,
                sliders: [{ key: "zeroX", label: "Zero of f (x = c)", unit: "", min: 1.5, max: 5.0, step: 0.5 }],
                promptHTML: `<p><strong>Classic AP Style:</strong> Let <strong>g(x) = ∫<sub>0</sub><sup>x</sup> f(t) dt</strong> where the blue line is <strong>f(t) = ${p.zeroX} − t</strong>. By FTC, <strong>g'(x) = f(x)</strong> and <strong>g''(x) = f'(x)</strong>!</p>`,
                quiz: {
                  promptHTML: `Where does the accumulation function <strong>g(x) = ∫<sub>0</sub><sup>x</sup> f(t) dt</strong> achieve its <strong>maximum value</strong>?`,
                  options: [
                    { label: "Where f(x) peaks", correct: false },
                    { label: `At x = ${p.zeroX}, where g'(x) = f(x) changes from POSITIVE to NEGATIVE!`, correct: true },
                    { label: "At x = 0 always", correct: false },
                    { label: "Where f'(x) = 0", correct: false },
                  ],
                  correctMsg: `Spot on! Write 'g'(x) = f(x)' first on EVERY AP accumulation problem — then f changing + to − at x = ${p.zeroX} proves g has its max (${gPeak.toFixed(2)}) there!`,
                  wrongMsg: "Always write g'(x) = f(x)! Area stops growing and starts subtracting right when f crosses from + to −!",
                },
                solHTML: `<p class="mono-block">g'(x) = f(x) = ${p.zeroX} − x → switches + to − at <strong>x = ${p.zeroX}</strong><br />Max Value g(${p.zeroX}) = triangle area = ½(${p.zeroX})² = <strong>${gPeak.toFixed(2)}</strong><br />g''(x) = f'(x) = −1 &lt; 0 ⇒ g is always Concave Down!</p>`,
                telemetry: (prog) => {
                  const x = prog * 6;
                  return [{ label: "Current x", val: `${x.toFixed(1)}` }, { label: "g(x) = Area", val: `${gFn(x).toFixed(2)}` }, { label: "g'(x) = f(x)", val: `${f(x).toFixed(2)}` }];
                },
                preds: [{ label: "g Max at", val: `x = ${p.zeroX}` }, { label: "Max g(c)", val: `${gPeak.toFixed(2)}` }],
                eq: `g'(x) = f(x) · g''(x) = f'(x) · Max g = ${gPeak.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 6.2, -5, Math.max(8, gPeak + 2));
                  const x = prog * 6;
                  if (x > 0) pl.shade(f, 0, Math.min(x, p.zeroX), "rgba(5,150,105,0.22)");
                  if (x > p.zeroX) pl.shade(f, p.zeroX, x, "rgba(220,38,38,0.22)");
                  pl.plot(f, "#2563eb", 3);
                  pl.plot(gFn, "#7c3aed", 2.6, [6, 4]);
                  pl.dot(x, gFn(x), "#7c3aed", 7);
                  g.pill(`Blue: f(t) · Purple dashed: g(x) = ∫f peaks at x = ${p.zeroX}!`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ zeroX: pickD([2, 3, 4], [2, 3, 4, 5], [1.5, 2.5, 3.5, 4.5], p.zeroX) }),
          },
        ],
      },
      {
        id: "u6-tech",
        tabLabel: "🛠️ u-Sub, Parts & Improper [BC]",
        label: "Integration Techniques (AB & BC)",
        problems: [
          {
            code: "C6-T-01",
            name: "u-Substitution (+ Change Bounds!)",
            build(custom) {
              const p = custom || { a: 1, b: 3 };
              // ∫_a^b 2x * (x^2 + 1) dx = [0.5*(x^2+1)^2]_a^b
              const u1 = p.a * p.a + 1, u2 = p.b * p.b + 1;
              const val = 0.5 * (u2 * u2 - u1 * u1);
              return {
                title: "u-Substitution on Definite Integrals — Change the Limits to u!",
                params: p,
                sliders: [
                  { key: "a", label: "Lower x = a", unit: "", min: 0, max: 2, step: 0.5 },
                  { key: "b", label: "Upper x = b", unit: "", min: 2, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>∫<sub>${p.a}</sub><sup>${p.b}</sup> 2x(x² + 1) dx</strong> by letting <strong>u = x² + 1</strong>, <strong>du = 2x dx</strong>, and converting bounds from <strong>[${p.a}, ${p.b}]</strong> to <strong>[${u1.toFixed(1)}, ${u2.toFixed(1)}]</strong>!</p>`,
                quiz: {
                  promptHTML: `When substituting <strong>u = x² + 1</strong> into <strong>∫<sub>1</sub><sup>3</sup> 2x(x² + 1)⁴ dx</strong>, what is the transformed u-integral?`,
                  options: [
                    { label: "∫₁³ u⁴ du", correct: false },
                    { label: "∫₂¹⁰ u⁴ du (bounds become 1²+1=2 and 3²+1=10!)", correct: true },
                    { label: "2 ∫₂¹⁰ u⁴ du", correct: false },
                    { label: "½ ∫₁³ u⁴ du", correct: false },
                  ],
                  correctMsg: "Favorite AP MCQ! Always convert BOTH limits to u-values (u(1)=2, u(3)=10) — never keep x-bounds on a u-integral!",
                  wrongMsg: "Plug the x-bounds into u = x² + 1: x=1 → u=2, x=3 → u=10, giving ∫[2→10] u⁴ du!",
                },
                solHTML: `<p class="mono-block">u = x² + 1, du = 2x dx · New bounds: u(${p.a}) = ${u1.toFixed(2)}, u(${p.b}) = ${u2.toFixed(2)}<br />∫<sub>${u1.toFixed(1)}</sub><sup>${u2.toFixed(1)}</sup> u du = [½u²] = <strong>${val.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "u-Bounds", val: `[${u1.toFixed(1)}, ${u2.toFixed(1)}]` }, { label: "∫ u du", val: `${val.toFixed(2)}` }, { label: "du = 2x dx", val: "Exact match!" }],
                preds: [{ label: "Exact Value", val: `${val.toFixed(2)}` }, { label: "u-Interval", val: `[${u1.toFixed(1)}, ${u2.toFixed(1)}]` }],
                eq: `∫_${p.a}^${p.b} 2x(x²+1)dx = ∫_${u1.toFixed(1)}^${u2.toFixed(1)} u du = ${val.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, Math.max(4.5, p.b + 0.5), 0, Math.max(20, 2 * p.b * (p.b * p.b + 1) + 5));
                  const f = (x) => 2 * x * (x * x + 1);
                  pl.shade(f, p.a, p.b, "rgba(37,99,235,0.25)");
                  pl.plot(f, "#2563eb", 3);
                  g.pill(`Shaded x-area = u-integral ∫[${u1.toFixed(1)} → ${u2.toFixed(1)}] u du = ${val.toFixed(2)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0, 1], [0, 1, 2], [0.5, 1.5], p.a), b: pickD([2, 3], [2, 3, 4], [2.5, 3.5], p.b) }),
          },
          {
            code: "C6-T-02",
            name: "Arctan & Log Antiderivatives",
            build(custom) {
              const p = custom || { a: 2, b: 2 };
              // ∫_0^b 1/(a^2 + x^2) dx = (1/a)*atan(b/a)
              const val = (1 / p.a) * Math.atan(p.b / p.a);
              return {
                title: "Inverse Trig Antiderivative — ∫ 1/(a² + x²) dx = (1/a) arctan(x/a)",
                params: p,
                sliders: [
                  { key: "a", label: "Constant (a)", unit: "", min: 1, max: 5, step: 1 },
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 1, max: 6, step: 1 },
                ],
                promptHTML: `<p>Evaluate <strong>∫<sub>0</sub><sup>${p.b}</sup> [ 1 / (${p.a * p.a} + x²) ] dx</strong>. Spot the denominator <strong>a² + x²</strong> with no x on top → <strong>arctan</strong>!</p>`,
                quiz: {
                  promptHTML: `Compare <strong>∫ x/(1+x²) dx</strong> vs. <strong>∫ 1/(1+x²) dx</strong> — which antiderivative matches each?`,
                  options: [
                    { label: "Both are ln(1+x²)", correct: false },
                    { label: "x/(1+x²) → ½ ln(1+x²) (u-sub) · 1/(1+x²) → arctan(x)!", correct: true },
                    { label: "Both are arctan(x)", correct: false },
                    { label: "Reversed", correct: false },
                  ],
                  correctMsg: "Classic AP decision tree! An x in the numerator unlocks u-sub → ln(1+x²); a constant numerator means arctan(x)!",
                  wrongMsg: "Check the numerator! If x is on top, u=1+x² gives ½ln(1+x²); if 1 is on top, it's arctan(x)!",
                },
                solHTML: `<p class="mono-block">∫<sub>0</sub><sup>${p.b}</sup> dx/(${p.a}² + x²) = (1/${p.a}) arctan(${p.b}/${p.a}) = <strong>${val.toFixed(4)}</strong></p>`,
                telemetry: () => [{ label: "1/a", val: `${(1 / p.a).toFixed(3)}` }, { label: "arctan(b/a)", val: `${Math.atan(p.b / p.a).toFixed(3)}` }, { label: "Exact ∫", val: `${val.toFixed(4)}` }],
                preds: [{ label: "Exact Value", val: `${val.toFixed(4)}` }, { label: "Form", val: "(1/a)arctan(x/a)" }],
                eq: `∫₀^${p.b} dx/(${p.a * p.a}+x²) = (1/${p.a})arctan(${p.b}/${p.a}) ≈ ${val.toFixed(4)}`,
                draw(g) {
                  g.clear();
                  const f = (x) => 1 / (p.a * p.a + x * x);
                  const pl = g.makePlane(0, Math.max(5, p.b + 1), 0, f(0) * 1.3);
                  pl.shade(f, 0, p.b, "rgba(124,58,237,0.24)");
                  pl.plot(f, "#7c3aed", 3);
                  g.pill(`Area = (1/${p.a}) arctan(${p.b}/${p.a}) = ${val.toFixed(4)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3], [2, 3, 4, 5], p.a), b: pickD([1, 2], [1, 2, 3, 4], [2, 3, 5, 6], p.b) }),
          },
          {
            code: "C6-T-03",
            name: "Integration by Parts (∫ u dv) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { b: 2, k: 1 };
              // ∫_0^b x * e^(kx) dx = [ (x/k - 1/k^2) e^(kx) ]_0^b
              const F = (x) => (x / p.k - 1 / (p.k * p.k)) * Math.exp(p.k * x);
              const val = F(p.b) - F(0);
              return {
                title: "[BC] Integration by Parts — ∫ u dv = uv − ∫ v du (LIATE Rule)",
                params: p,
                sliders: [
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 1, max: 3, step: 0.5 },
                  { key: "k", label: "Exp Coeff (k)", unit: "", min: 0.5, max: 2, step: 0.5 },
                ],
                promptHTML: `<p><strong>AP Calc BC Essential:</strong> Evaluate <strong>∫<sub>0</sub><sup>${p.b}</sup> x·e<sup>${p.k}x</sup> dx</strong> by choosing <strong>u = x</strong> (differentiates to 0!) and <strong>dv = e<sup>${p.k}x</sup> dx</strong>.</p>`,
                quiz: {
                  promptHTML: `Using LIATE (Log, Inverse trig, Algebraic, Trig, Exponential), what should you pick for <strong>u</strong> in <strong>∫ x² ln(x) dx</strong>?`,
                  options: [
                    { label: "u = x²", correct: false },
                    { label: "u = ln(x) (Logs beat Algebraic because ln(x) differentiates cleanly to 1/x!)", correct: true },
                    { label: "u = dx", correct: false },
                    { label: "u = x² ln(x)", correct: false },
                  ],
                  correctMsg: "BC classic! Always choose u = ln(x) when a log appears — its derivative 1/x wipes out the log!",
                  wrongMsg: "Follow LIATE: L (ln x) comes BEFORE A (x²), so let u = ln(x) and dv = x² dx!",
                },
                solHTML: `<p class="mono-block">u = x, du = dx · dv = e<sup>${p.k}x</sup>dx, v = (1/${p.k})e<sup>${p.k}x</sup><br />uv − ∫v du = [(x/${p.k} − 1/${(p.k * p.k).toFixed(2)})e<sup>${p.k}x</sup>]<sub>0</sub><sup>${p.b}</sup> = <strong>${val.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Choice u", val: "x (du = dx)" }, { label: "Choice dv", val: `e^(${p.k}x)dx` }, { label: "Exact ∫", val: `${val.toFixed(3)}` }],
                preds: [{ label: "Exact Value", val: `${val.toFixed(3)}` }, { label: "BC Rule", val: "uv − ∫v du" }],
                eq: `∫₀^${p.b} x e^(${p.k}x) dx = ${val.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const f = (x) => x * Math.exp(p.k * x);
                  const pl = g.makePlane(0, p.b + 0.4, 0, f(p.b) * 1.2);
                  pl.shade(f, 0, p.b, "rgba(124,58,237,0.24)");
                  pl.plot(f, "#7c3aed", 3);
                  g.pill(`[BC] Integration by Parts Area = ${val.toFixed(3)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ b: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3], p.b), k: pickD([1], [0.5, 1, 2], [0.5, 1.5, 2], p.k) }),
          },
          {
            code: "C6-T-04",
            name: "Partial Fractions (Non-Repeating) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 1, b: 3 };
              // ∫_4^6 (b-a)/((x-a)(x-b)) dx = ∫ (1/(x-b) - 1/(x-a)) dx = ln|(6-b)/(6-a)| - ln|(4-b)/(4-a)|
              const lo = p.b + 1, hi = p.b + 3;
              const val = Math.log((hi - p.b) / (hi - p.a)) - Math.log((lo - p.b) / (lo - p.a));
              return {
                title: "[BC] Partial Fractions — Split Denominator into A/(x−a) + B/(x−b)",
                params: p,
                sliders: [
                  { key: "a", label: "Root 1 (a)", unit: "", min: 0, max: 2, step: 1 },
                  { key: "b", label: "Root 2 (b)", unit: "", min: 3, max: 5, step: 1 },
                ],
                promptHTML: `<p><strong>AP Calc BC Classic:</strong> Evaluate <strong>∫<sub>${lo}</sub><sup>${hi}</sup> [ ${p.b - p.a} / ((x − ${p.a})(x − ${p.b})) ] dx</strong> by decomposing into <strong>1/(x − ${p.b}) − 1/(x − ${p.a})</strong>!</p>`,
                quiz: {
                  promptHTML: `When splitting <strong>6 / [(x − 1)(x + 2)] = A/(x − 1) + B/(x + 2)</strong>, what is <strong>A</strong> (cover-up method at x = 1)?`,
                  options: [
                    { label: "A = 6", correct: false },
                    { label: "A = 2 (= 6 / (1 + 2))!", correct: true },
                    { label: "A = −2", correct: false },
                    { label: "A = 3", correct: false },
                  ],
                  correctMsg: "Heaviside Cover-Up magic! Plug x = 1 into 6/(x + 2) → A = 6/3 = 2 (and x = −2 gives B = −2)!",
                  wrongMsg: "Multiply by (x−1)(x+2): 6 = A(x+2) + B(x−1). Plug x = 1 → 6 = 3A → A = 2!",
                },
                solHTML: `<p class="mono-block">${p.b - p.a}/[(x−${p.a})(x−${p.b})] = 1/(x−${p.b}) − 1/(x−${p.a})<br />Antiderivative: ln|(x−${p.b})/(x−${p.a})| from ${lo} to ${hi} = <strong>${val.toFixed(4)}</strong></p>`,
                telemetry: () => [{ label: "Split", val: `1/(x−${p.b}) − 1/(x−${p.a})` }, { label: "Bounds", val: `[${lo}, ${hi}]` }, { label: "Exact ∫", val: `${val.toFixed(4)}` }],
                preds: [{ label: "Exact Value", val: `${val.toFixed(4)}` }, { label: "Antideriv", val: "ln|(x−b)/(x−a)|" }],
                eq: `∫_${lo}^${hi} ${p.b - p.a}/[(x−${p.a})(x−${p.b})]dx = ${val.toFixed(4)}`,
                draw(g) {
                  g.clear();
                  const f = (x) => (p.b - p.a) / ((x - p.a) * (x - p.b));
                  const pl = g.makePlane(p.b + 0.3, hi + 1, 0, f(lo) * 1.6);
                  pl.shade(f, lo, hi, "rgba(124,58,237,0.25)");
                  pl.plot(f, "#7c3aed", 3);
                  g.pill(`[BC] Partial Fractions Area on [${lo}, ${hi}] = ${val.toFixed(4)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0, 1], [0, 1, 2], [0, 1, 2], p.a), b: pickD([3, 4], [3, 4, 5], [3, 4, 5], p.b) }),
          },
          {
            code: "C6-T-05",
            name: "Improper Integrals (∫₁^∞ 1/xᵖ dx) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { pow: 2.0 };
              const conv = p.pow > 1;
              const val = conv ? 1 / (p.pow - 1) : Infinity;
              return {
                title: "[BC] Improper Integrals — Limit Notation & p-Convergence (p > 1)",
                params: p,
                sliders: [{ key: "pow", label: "Exponent (p)", unit: "", min: 0.5, max: 3.5, step: 0.25 }],
                promptHTML: `<p><strong>AP Calc BC Essential:</strong> Evaluate <strong>lim<sub>b→∞</sub> ∫<sub>1</sub><sup>b</sup> (1 / x<sup>${p.pow}</sup>) dx</strong>! Slide <strong>p</strong> across the razor edge <strong>p = 1</strong>!</p>`,
                quiz: {
                  promptHTML: `On the AP BC exam, what notation MUST you write first when evaluating <strong>∫<sub>1</sub><sup>∞</sup> (1/x²) dx</strong>?`,
                  options: [
                    { label: "Plug ∞ directly into −1/x", correct: false },
                    { label: "Rewrite using a limit: lim_{b→∞} ∫₁ᵇ x⁻² dx!", correct: true },
                    { label: "Use Simpson's Rule", correct: false },
                    { label: "Set it equal to 0", correct: false },
                  ],
                  correctMsg: "Guaranteed BC rubric point! ALWAYS replace ∞ (or a vertical asymptote) with lim_{b→∞} before evaluating!",
                  wrongMsg: "College Board strictly requires explicit limit notation: lim_{b→∞} ∫[1→b] f(x) dx!",
                },
                solHTML: `<p class="mono-block">lim<sub>b→∞</sub> ∫<sub>1</sub><sup>b</sup> x<sup>−${p.pow}</sup> dx = ${conv ? `1 / (${p.pow} − 1) = <strong>${val.toFixed(3)} (CONVERGES!)</strong>` : "<strong>+∞ (DIVERGES because p ≤ 1!)</strong>"}</p>`,
                telemetry: () => [{ label: "Exponent p", val: `${p.pow}` }, { label: "Status", val: conv ? "CONVERGES" : "DIVERGES" }, { label: "Value", val: conv ? `${val.toFixed(3)}` : "+∞" }],
                preds: [{ label: "Convergence", val: conv ? "CONVERGES (p>1)" : "DIVERGES (p≤1)" }, { label: "Integral", val: conv ? `${val.toFixed(3)}` : "∞" }],
                eq: conv ? `∫₁^∞ x^−${p.pow} dx = 1/(${p.pow}−1) = ${val.toFixed(3)}` : `p = ${p.pow} ≤ 1 ⇒ Diverges to +∞!`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0.5, 10, 0, 1.4);
                  const f = (x) => 1 / Math.pow(x, p.pow);
                  const bNow = 1 + prog * 8.8;
                  pl.shade(f, 1, Math.max(1.05, bNow), conv ? "rgba(5,150,105,0.25)" : "rgba(220,38,38,0.25)");
                  pl.plot(f, conv ? "#059669" : "#dc2626", 3);
                  g.pill(conv ? `p = ${p.pow} > 1: Infinite tail has FINITE area = ${val.toFixed(2)}!` : `p = ${p.pow} ≤ 1: Tail stays too thick → DIVERGES to ∞!`, 450, 22, conv ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ pow: pickD([0.5, 1, 2], [0.5, 1, 1.5, 2, 3], [0.75, 1, 1.25, 2.25, 3.25], p.pow) }),
          },
          {
            code: "C6-T-06",
            name: "Completing the Square → Arctan Integral",
            build(custom) {
              const p = custom || { h: 1, a: 2 };
              // ∫ 1 / ((x - h)^2 + a^2) dx = (1/a) arctan((x - h)/a)
              const f = (x) => 1 / ((x - p.h) * (x - p.h) + p.a * p.a);
              const exact = (Math.atan((p.h + p.a - p.h) / p.a) - Math.atan((p.h - p.h) / p.a)) / p.a; // (pi/4)/a
              const bCoef = -2 * p.h;
              const cConst = p.h * p.h + p.a * p.a;
              return {
                title: "AP AB/BC Trick — Completing the Square for ∫ dx / (x² + bx + c)",
                params: p,
                sliders: [
                  { key: "h", label: "Shift (h)", unit: "", min: 1, max: 4, step: 1 },
                  { key: "a", label: "Scale (a)", unit: "", min: 1, max: 4, step: 1 },
                ],
                promptHTML: `<p><strong>AP Non-Calculator Favorite:</strong> Evaluate <strong>∫<sub>${p.h}</sub><sup>${p.h + p.a}</sup> dx / (x² ${bCoef < 0 ? "− " + Math.abs(bCoef) : "+ " + bCoef}x + ${cConst})</strong> by completing the square in the denominator!</p>`,
                quiz: {
                  promptHTML: `After rewriting <strong>x² − ${2 * p.h}x + ${cConst}</strong> as <strong>(x − ${p.h})² + ${p.a * p.a}</strong>, which antiderivative family appears?`,
                  options: [
                    { label: `(1/${p.a}) arctan((x − ${p.h}) / ${p.a})`, correct: true },
                    { label: `ln |x² − ${2 * p.h}x + ${cConst}|`, correct: false },
                    { label: `arcsin((x − ${p.h}) / ${p.a})`, correct: false },
                    { label: `−1 / (x − ${p.h})`, correct: false },
                  ],
                  correctMsg: `Yes! ∫ du / (u² + a²) = (1/a) arctan(u/a) → from u = 0 to u = ${p.a} gives (1/${p.a})·(π/4) = π/${4 * p.a} ≈ ${exact.toFixed(4)}!`,
                  wrongMsg: "Whenever an irreducible quadratic has NO linear term in the numerator, complete the square to get (u² + a²) → (1/a) arctan(u/a)!",
                },
                solHTML: `<p class="mono-block">1. Complete square: x² − ${2 * p.h}x + ${cConst} = (x − ${p.h})² + ${p.a}²<br />2. Let u = x − ${p.h}: (1/${p.a}) [arctan(u/${p.a})]<sub>0</sub><sup>${p.a}</sup> = (1/${p.a})(π/4 − 0) = <strong>π / ${4 * p.a} ≈ ${exact.toFixed(4)}</strong></p>`,
                telemetry: (prog) => {
                  const x = p.h + prog * p.a;
                  const cur = Math.atan((x - p.h) / p.a) / p.a;
                  return [{ label: "Upper x", val: x.toFixed(2) }, { label: "Area So Far", val: cur.toFixed(4) }, { label: "Exact π/(4a)", val: exact.toFixed(4) }];
                },
                preds: [{ label: "Exact Value", val: `π/${4 * p.a} (${exact.toFixed(3)})` }, { label: "Square Form", val: `(x−${p.h})²+${p.a * p.a}` }],
                eq: `∫ dx/((x−${p.h})²+${p.a}²) = (1/${p.a}) arctan((x−${p.h})/${p.a})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(p.h - 2, p.h + p.a + 2, -0.05, Math.max(0.4, f(p.h) * 1.25));
                  const xEnd = p.h + Math.max(0.05, prog) * p.a;
                  pl.shade(f, p.h, xEnd, "rgba(37,99,235,0.28)");
                  pl.plot(f, "#2563eb", 3);
                  g.pill(`Complete the square → (x−${p.h})² + ${p.a}² · Area = π/${4 * p.a} ≈ ${exact.toFixed(3)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ h: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.h), a: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.a) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 7: DIFFERENTIAL EQUATIONS (9 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u7",
    num: 7,
    shortTitle: "Diff Eq",
    title: "Differential Equations (Slope Fields, Separation, Euler & Logistic)",
    bcOnly: false,
    sections: [
      {
        id: "u7-slope",
        tabLabel: "🧭 Slope Fields & Concavity",
        label: "Slope Fields & DiffEq Analysis",
        problems: [
          {
            code: "C7-S-01",
            name: "Interactive Slope Field Matching",
            build(custom) {
              const p = custom || { mode: 0, y0: 1 };
              const m = Math.round(p.mode);
              const specs = [
                { eq: "dy/dx = x", fn: (x) => x, sol: (x) => 0.5 * x * x + p.y0, desc: "Depends ONLY on x (vertical columns have identical slopes!)" },
                { eq: "dy/dx = 0.5y", fn: (_, y) => 0.5 * y, sol: (x) => p.y0 * Math.exp(0.5 * x), desc: "Depends ONLY on y (horizontal rows have identical slopes!)" },
                { eq: "dy/dx = −x / y", fn: (x, y) => (Math.abs(y) < 0.15 ? NaN : -x / y), sol: (x) => Math.sqrt(Math.max(0, p.y0 * p.y0 + 4 - x * x)), desc: "Depends on both x & y (concentric circles!)" },
              ];
              const s = specs[m] || specs[0];
              return {
                title: `Slope Field Explorer — ${s.eq}`,
                params: p,
                sliders: [
                  { key: "mode", label: "Field (0=x, 1=y, 2=−x/y)", unit: "", min: 0, max: 2, step: 1 },
                  { key: "y0", label: "Initial Height y(0)", unit: "", min: -2, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Inspect the slope field for <strong>${s.eq}</strong> and the blue solution curve through <strong>(0, ${p.y0})</strong>. <em>${s.desc}</em></p>`,
                quiz: {
                  promptHTML: `If every segment along any <strong>horizontal line</strong> has the exact same slope, what does dy/dx depend on?`,
                  options: [
                    { label: "Only x", correct: false },
                    { label: "Only y (autonomous differential equation!)", correct: true },
                    { label: "Both x and y", correct: false },
                    { label: "Neither", correct: false },
                  ],
                  correctMsg: "Fastest AP MCQ trick! Same along rows = function of y only; same along columns = function of x only!",
                  wrongMsg: "Along a horizontal line, y is constant while x changes — identical slopes mean x doesn't appear in dy/dx!",
                },
                solHTML: `<p class="mono-block">${s.eq}: ${s.desc}<br />Solution curve passes smoothly tangent to every tick mark through (0, ${p.y0})!</p>`,
                telemetry: () => [{ label: "DiffEq", val: s.eq }, { label: "Start Pt", val: `(0, ${p.y0})` }, { label: "Slope @(0,y₀)", val: `${(s.fn(0, p.y0) || 0).toFixed(2)}` }],
                preds: [{ label: "Pattern", val: m === 0 ? "Same Columns" : m === 1 ? "Same Rows" : "Circles" }, { label: "DiffEq", val: s.eq }],
                eq: s.eq,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3, 3, -3.5, 4.5);
                  pl.slopeField(s.fn, 15, 10, "#94a3b8");
                  pl.plot(s.sol, "#2563eb", 3, [], -3, -3 + 6 * Math.max(0.05, prog));
                  pl.dot(0, p.y0, "#dc2626", 7);
                  g.pill(`Slope Field: ${s.eq} · Solution through (0, ${p.y0})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ mode: pickD([0, 1], [0, 1, 2], [0, 1, 2], p.mode), y0: pickD([1, 2], [-1, 1, 2], [-1.5, 0.5, 1.5, 2.5], p.y0) }),
          },
          {
            code: "C7-S-02",
            name: "Verify a Solution to a DiffEq",
            build(custom) {
              const p = custom || { c: 3, k: 2 };
              const f = (x) => p.c * Math.exp(p.k * x);
              return {
                title: "Verifying Solutions — Plug y & dy/dx Back into the DiffEq",
                params: p,
                sliders: [
                  { key: "c", label: "Initial C = y(0)", unit: "", min: 1, max: 5, step: 1 },
                  { key: "k", label: "Rate (k)", unit: "", min: -2, max: 2, step: 0.5 },
                ],
                promptHTML: `<p>Verify that <strong>y(x) = ${p.c}e<sup>${p.k}x</sup></strong> solves <strong>dy/dx = ${p.k}y</strong> with initial condition <strong>y(0) = ${p.c}</strong>!</p>`,
                quiz: {
                  promptHTML: `Which function satisfies the differential equation <strong>y'' + 4y = 0</strong>?`,
                  options: [
                    { label: "y = e^(2x)", correct: false },
                    { label: "y = sin(2x) (since y'' = −4 sin(2x) = −4y!)", correct: true },
                    { label: "y = 4x²", correct: false },
                    { label: "y = ln(2x)", correct: false },
                  ],
                  correctMsg: "Spot on! d²/dx²[sin(2x)] = −4 sin(2x), so y'' + 4y = −4y + 4y = 0!",
                  wrongMsg: "Take two derivatives of sin(2x): y' = 2 cos(2x), y'' = −4 sin(2x) = −4y!",
                },
                solHTML: `<p class="mono-block">LHS: dy/dx = ${p.c}·(${p.k})e<sup>${p.k}x</sup> = ${(p.c * p.k).toFixed(1)}e<sup>${p.k}x</sup><br />RHS: ${p.k}·y = ${p.k}(${p.c}e<sup>${p.k}x</sup>) = ${(p.c * p.k).toFixed(1)}e<sup>${p.k}x</sup> → LHS = RHS ✓</p>`,
                telemetry: () => [{ label: "y(0)", val: `${p.c}` }, { label: "y'(0) = k·y(0)", val: `${(p.c * p.k).toFixed(1)}` }, { label: "Verified?", val: "LHS = RHS ✓" }],
                preds: [{ label: "Solution", val: `${p.c}e^(${p.k}x)` }, { label: "Initial Pt", val: `(0, ${p.c})` }],
                eq: `dy/dx = ${p.k}y, y(0) = ${p.c} ⇒ y = ${p.c}e^(${p.k}x)`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-1, 2, -1, Math.max(10, f(1.2)));
                  pl.slopeField((_, y) => p.k * y, 14, 9, "#cbd5e1");
                  pl.plot(f, "#2563eb", 3);
                  pl.dot(0, p.c, "#dc2626", 7);
                  g.pill(`Verified: y = ${p.c}e^(${p.k}x) matches dy/dx = ${p.k}y everywhere!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], p.c), k: pickD([1, -1], [-1, 0.5, 1, 2], [-1.5, -0.5, 1.5, 2], p.k) }),
          },
          {
            code: "C7-S-03",
            name: "AP Style: Find d²y/dx² from dy/dx",
            build(custom) {
              const p = custom || { x0: 1, y0: 2 };
              // dy/dx = x + y -> d2y/dx2 = 1 + dy/dx = 1 + x + y
              const d1 = p.x0 + p.y0;
              const d2 = 1 + d1;
              return {
                title: "AP Exam Favorite — Differentiate dy/dx = x + y to Get d²y/dx²!",
                params: p,
                sliders: [
                  { key: "x0", label: "Point x₀", unit: "", min: -3, max: 3, step: 1 },
                  { key: "y0", label: "Point y₀", unit: "", min: -3, max: 3, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP Style:</strong> Given <strong>dy/dx = x + y</strong>, find <strong>d²y/dx²</strong> at <strong>(${p.x0}, ${p.y0})</strong> to determine concavity (and whether a tangent estimate is over/under)!</p>`,
                quiz: {
                  promptHTML: `If <strong>dy/dx = 2x − y</strong>, what is <strong>d²y/dx²</strong> in terms of x and y?`,
                  options: [
                    { label: "2 − 1 = 1", correct: false },
                    { label: "2 − dy/dx = 2 − 2x + y!", correct: true },
                    { label: "2x − y²", correct: false },
                    { label: "2", correct: false },
                  ],
                  correctMsg: "Spot on! Remember d/dx[y] = dy/dx, then substitute dy/dx = 2x − y right back in!",
                  wrongMsg: "Don't forget implicit differentiation: d/dx[2x − y] = 2 − (dy/dx) = 2 − (2x − y)!",
                },
                solHTML: `<p class="mono-block">dy/dx = x + y → at (${p.x0}, ${p.y0}): slope = <strong>${d1}</strong><br />d²y/dx² = 1 + dy/dx = 1 + x + y = <strong>${d2}</strong> (${d2 > 0 ? "Concave UP" : d2 < 0 ? "Concave DOWN" : "Zero"})</p>`,
                telemetry: () => [{ label: "dy/dx", val: `${d1}` }, { label: "d²y/dx²", val: `${d2}` }, { label: "Concavity", val: d2 > 0 ? "Concave UP" : d2 < 0 ? "Concave DOWN" : "Inflection" }],
                preds: [{ label: "Slope dy/dx", val: `${d1}` }, { label: "d²y/dx²", val: `${d2}` }],
                eq: `d²y/dx² = 1 + dy/dx = 1 + x + y = ${d2}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-4, 4, -4, 4);
                  pl.slopeField((x, y) => x + y, 14, 10, "#cbd5e1");
                  pl.lineThrough(p.x0, p.y0, d1, "#ea580c", 2.4);
                  pl.dot(p.x0, p.y0, "#dc2626", 7);
                  g.pill(`At (${p.x0},${p.y0}): dy/dx = ${d1}, d²y/dx² = ${d2} (${d2 > 0 ? "Concave Up" : d2 < 0 ? "Concave Down" : "Flat"})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([0, 1, 2], [-2, -1, 1, 2], [-3, -2, 2, 3], p.x0), y0: pickD([1, 2], [-2, 0, 1, 3], [-3, -1, 2, 3], p.y0) }),
          },
        ],
      },
      {
        id: "u7-sep",
        tabLabel: "✂️ Separation of Variables",
        label: "Separation of Variables",
        problems: [
          {
            code: "C7-E-01",
            name: "Exponential Growth/Decay (dy/dt = ky)",
            build(custom) {
              const p = custom || { y0: 100, k: 0.3, tMax: 5 };
              const yEnd = p.y0 * Math.exp(p.k * p.tMax);
              const tDouble = p.k > 0 ? Math.log(2) / p.k : Math.log(0.5) / p.k;
              return {
                title: "Exponential Model — dy/dt = ky ⇒ y(t) = y₀ e^{kt}",
                params: p,
                sliders: [
                  { key: "y0", label: "Initial y₀", unit: "", min: 20, max: 200, step: 10 },
                  { key: "k", label: "Growth Rate (k)", unit: "", min: -0.5, max: 0.5, step: 0.05 },
                  { key: "tMax", label: "Time (t)", unit: "hr", min: 1, max: 10, step: 1 },
                ],
                promptHTML: `<p>A population grows at a rate proportional to its size: <strong>dy/dt = ${p.k}y</strong> with <strong>y(0) = ${p.y0}</strong>. Separate variables to solve for <strong>y(${p.tMax})</strong>!</p>`,
                quiz: {
                  promptHTML: `If a radioactive isotope decays with <strong>dy/dt = −0.1y</strong>, what is its <strong>half-life</strong>?`,
                  options: [
                    { label: "5 years", correct: false },
                    { label: "ln(2) / 0.1 ≈ 6.93 years!", correct: true },
                    { label: "10 years", correct: false },
                    { label: "0.5 / 0.1 = 5 years", correct: false },
                  ],
                  correctMsg: "Spot on! Set ½y₀ = y₀e^(−0.1t) → −0.1t = −ln(2) → t = ln(2)/0.1 ≈ 6.93!",
                  wrongMsg: "Solve e^(−0.1t) = 1/2 by taking ln of both sides: t = ln(2) / 0.1 ≈ 6.93!",
                },
                solHTML: `<p class="mono-block">∫ dy/y = ∫ ${p.k} dt → ln|y| = ${p.k}t + C → y(t) = ${p.y0}e<sup>${p.k}t</sup><br />y(${p.tMax}) = <strong>${yEnd.toFixed(1)}</strong></p>`,
                telemetry: () => [{ label: "y(t)", val: `${yEnd.toFixed(1)}` }, { label: "Rate k", val: `${p.k}` }, { label: p.k >= 0 ? "Doubling t" : "Half-Life", val: p.k === 0 ? "∞" : `${Math.abs(tDouble).toFixed(2)} hr` }],
                preds: [{ label: `y(${p.tMax})`, val: `${yEnd.toFixed(1)}` }, { label: "Model", val: `${p.y0}e^(${p.k}t)` }],
                eq: `dy/dt = ${p.k}y ⇒ y(t) = ${p.y0}e^(${p.k}t)`,
                draw(g, prog) {
                  g.clear();
                  const f = (t) => p.y0 * Math.exp(p.k * t);
                  const yTop = Math.max(p.y0 * 1.4, yEnd * 1.15);
                  const pl = g.makePlane(0, p.tMax + 0.5, 0, yTop);
                  pl.plot(f, p.k >= 0 ? "#059669" : "#ea580c", 3, [], 0, Math.max(0.1, prog * p.tMax));
                  pl.dot(0, p.y0, "#2563eb", 6);
                  g.pill(`y(t) = ${p.y0}e^(${p.k}t) → y(${p.tMax}) = ${yEnd.toFixed(1)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ y0: pickD([50, 100], [40, 80, 100, 150], [30, 75, 125, 180], p.y0), k: pickD([0.2, -0.2], [-0.3, -0.15, 0.2, 0.35], [-0.45, -0.25, 0.25, 0.45], p.k), tMax: pickD([4, 5], [3, 5, 6, 8], [4, 7, 9, 10], p.tMax) }),
          },
          {
            code: "C7-E-02",
            name: "AP Style Classic: Separation dy/dx = 2x·y²",
            build(custom) {
              const p = custom || { y0: 0.5 };
              // dy/dx = -2x y^2 -> -1/y = -x^2 + C -> 1/y = x^2 + 1/y0 -> y = 1/(x^2 + 1/y0)
              const cVal = 1 / p.y0;
              const sol = (x) => 1 / (x * x + cVal);
              return {
                title: "AP Exam Classic — Separate Variables: dy/dx = −2xy²",
                params: p,
                sliders: [{ key: "y0", label: "Initial y(0)", unit: "", min: 0.2, max: 2.0, step: 0.2 }],
                promptHTML: `<p><strong>Guaranteed AP Style:</strong> Solve <strong>dy/dx = −2xy²</strong> with <strong>y(0) = ${p.y0}</strong> by separating: <strong>∫ y⁻² dy = ∫ −2x dx</strong>!</p>`,
                quiz: {
                  promptHTML: `On an AP Separation of Variables problem, what happens to your score if you forget to separate y to the left and x to the right in Step 1?`,
                  options: [
                    { label: "Lose 1 point", correct: false },
                    { label: "Automatic 0 out of 5 points on the entire separation part!", correct: true },
                    { label: "Half credit", correct: false },
                    { label: "Full credit if C is right", correct: false },
                  ],
                  correctMsg: "CRITICAL AP Rubric rule! Step 1 (Separation) is the gatekeeper — always move all y's with dy and x's with dx FIRST, and add +C right after integrating!",
                  wrongMsg: "College Board awards 0/5 if variables aren't separated properly on Line 1!",
                },
                solHTML: `<p class="mono-block">1. Separate: y⁻² dy = −2x dx<br />2. Integrate + C: −1/y = −x² + C → 1/y = x² + C₀<br />3. Initial y(0) = ${p.y0}: C₀ = ${cVal.toFixed(2)} → <strong>y = 1 / (x² + ${cVal.toFixed(2)})</strong></p>`,
                telemetry: () => [{ label: "y(0)", val: `${p.y0}` }, { label: "Const 1/y₀", val: `${cVal.toFixed(2)}` }, { label: "y(1)", val: `${sol(1).toFixed(3)}` }],
                preds: [{ label: "Particular Sol", val: `1/(x²+${cVal.toFixed(1)})` }, { label: "y(1)", val: `${sol(1).toFixed(3)}` }],
                eq: `y(x) = 1 / (x² + ${cVal.toFixed(2)})`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-3, 3, -0.2, Math.max(1.5, p.y0 * 1.3));
                  pl.slopeField((x, y) => -2 * x * y * y, 14, 9, "#cbd5e1");
                  pl.plot(sol, "#2563eb", 3);
                  pl.dot(0, p.y0, "#dc2626", 7);
                  g.pill(`Particular Solution: y = 1 / (x² + ${cVal.toFixed(2)})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ y0: pickD([0.5, 1.0], [0.25, 0.5, 1.0, 2.0], [0.2, 0.4, 0.8, 1.6], p.y0) }),
          },
          {
            code: "C7-E-03",
            name: "Newton's Law of Cooling (dT/dt = −k(T−T_room))",
            build(custom) {
              const p = custom || { t0: 90, tRoom: 20, k: 0.25 };
              const T = (t) => p.tRoom + (p.t0 - p.tRoom) * Math.exp(-p.k * t);
              return {
                title: "Newton's Law of Cooling — Coffee Approaching Room Temperature!",
                params: p,
                sliders: [
                  { key: "t0", label: "Start Temp T(0)", unit: "°C", min: 50, max: 100, step: 5 },
                  { key: "tRoom", label: "Room Temp", unit: "°C", min: 10, max: 35, step: 5 },
                  { key: "k", label: "Cooling k", unit: "/min", min: 0.05, max: 0.5, step: 0.05 },
                ],
                promptHTML: `<p>Hot coffee starts at <strong>${p.t0}°C</strong> in a <strong>${p.tRoom}°C</strong> room and cools via <strong>dT/dt = −${p.k}(T − ${p.tRoom})</strong>. Watch it decay exponentially onto the horizontal asymptote <strong>T = ${p.tRoom}°C</strong>!</p>`,
                quiz: {
                  promptHTML: `What is <strong>lim<sub>t→∞</sub> T(t)</strong> for <strong>dT/dt = −0.25(T − 20)</strong> with T(0) = 90°C?`,
                  options: [
                    { label: "0°C", correct: false },
                    { label: "20°C (room temperature equilibrium!)", correct: true },
                    { label: "70°C", correct: false },
                    { label: "−∞", correct: false },
                  ],
                  correctMsg: "Yes! Cooling stops when dT/dt = 0, i.e., T = 20°C (horizontal asymptote)!",
                  wrongMsg: "Look at the equilibrium where dT/dt = 0: T − 20 = 0 → T → 20°C!",
                },
                solHTML: `<p class="mono-block">T(t) = ${p.tRoom} + (${p.t0} − ${p.tRoom})e<sup>−${p.k}t</sup> = ${p.tRoom} + ${p.t0 - p.tRoom}e<sup>−${p.k}t</sup><br />At t = 5 min: T(5) = <strong>${T(5).toFixed(1)}°C</strong></p>`,
                telemetry: () => [{ label: "T(0)", val: `${p.t0}°C` }, { label: "T(5 min)", val: `${T(5).toFixed(1)}°C` }, { label: "Asymptote", val: `${p.tRoom}°C` }],
                preds: [{ label: "T(5 min)", val: `${T(5).toFixed(1)}°C` }, { label: "Limit t→∞", val: `${p.tRoom}°C` }],
                eq: `T(t) = ${p.tRoom} + ${p.t0 - p.tRoom}e^(−${p.k}t)`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 15, 0, 110);
                  pl.hline(p.tRoom, "#059669");
                  pl.plot(T, "#ea580c", 3, [], 0, Math.max(0.2, prog * 15));
                  g.pill(`Cools asymptotically toward Room Temp ${p.tRoom}°C`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ t0: pickD([80, 90, 100], [70, 85, 95], [65, 75, 90, 100], p.t0), tRoom: pickD([20], [15, 20, 25], [10, 20, 30], p.tRoom), k: pickD([0.2], [0.15, 0.25, 0.35], [0.1, 0.3, 0.45], p.k) }),
          },
        ],
      },
      {
        id: "u7-bc",
        tabLabel: "📐 Euler's Method & Logistic [BC]",
        label: "Euler's Method & Logistic Models (BC)",
        problems: [
          {
            code: "C7-B-01",
            name: "Euler's Method Step-by-Step [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { steps: 2, dx: 0.5, y0: 1 };
              // dy/dx = y, exact = y0 * e^x
              const pts = [[0, p.y0]];
              let x = 0, y = p.y0;
              for (let i = 0; i < p.steps; i++) {
                const m = y;
                y = y + m * p.dx;
                x = x + p.dx;
                pts.push([x, y]);
              }
              const xEnd = p.steps * p.dx;
              const exact = p.y0 * Math.exp(xEnd);
              return {
                title: "[BC] Euler's Method — Marching Along Tangent Steps (y_{n+1} = y_n + m·Δx)",
                params: p,
                sliders: [
                  { key: "steps", label: "Steps (N)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "dx", label: "Step Size (Δx)", unit: "", min: 0.2, max: 1.0, step: 0.1 },
                  { key: "y0", label: "Start y(0)", unit: "", min: 0.5, max: 3.0, step: 0.5 },
                ],
                promptHTML: `<p><strong>Guaranteed AP BC Classic:</strong> Use Euler&rsquo;s Method for <strong>dy/dx = y</strong> starting at <strong>(0, ${p.y0})</strong> with <strong>${p.steps} equal steps</strong> of <strong>Δx = ${p.dx}</strong> to approximate <strong>y(${xEnd.toFixed(1)})</strong>!</p>`,
                quiz: {
                  promptHTML: `Because the exact solution <strong>y = eˣ</strong> is <strong>CONCAVE UP (y'' > 0)</strong>, is Euler&rsquo;s Method an overestimate or underestimate?`,
                  options: [
                    { label: "Overestimate", correct: false },
                    { label: "Underestimate (each tangent step dips BELOW a concave-up curve!)", correct: true },
                    { label: "Exact", correct: false },
                    { label: "Alternates", correct: false },
                  ],
                  correctMsg: `Spot on! Euler's = ${y.toFixed(3)} sits BELOW exact ${exact.toFixed(3)} because tangent lines sit beneath concave-up curves!`,
                  wrongMsg: "Euler's Method chains tangent lines — on a concave-up curve, tangents stay BELOW → Underestimate!",
                },
                solHTML: `<p class="mono-block">${pts.map((pt, i) => `Step ${i}: (${pt[0].toFixed(1)}, ${pt[1].toFixed(3)})`).join(" → ")}<br />Euler ≈ <strong>${y.toFixed(3)}</strong> vs. Exact ${p.y0}e<sup>${xEnd.toFixed(1)}</sup> = <strong>${exact.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Euler Approx", val: `${y.toFixed(3)}` }, { label: "Exact y(x)", val: `${exact.toFixed(3)}` }, { label: "Error", val: `${(exact - y).toFixed(3)}` }],
                preds: [{ label: `Euler y(${xEnd.toFixed(1)})`, val: `${y.toFixed(3)}` }, { label: "Exact Value", val: `${exact.toFixed(3)}` }],
                eq: `y_{n+1} = y_n + (dy/dx)·Δx → ${y.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, Math.max(2, xEnd + 0.3), 0, Math.max(4, exact * 1.2));
                  pl.plot((t) => p.y0 * Math.exp(t), "#2563eb", 2.5, [6, 4]);
                  const show = Math.max(1, Math.round(prog * pts.length));
                  pl.poly(pts.slice(0, show), null, "#ea580c", 3);
                  pts.slice(0, show).forEach(([px, py]) => pl.dot(px, py, "#dc2626", 6));
                  g.pill(`[BC] Orange Euler Path (${y.toFixed(2)}) vs. Blue Exact (${exact.toFixed(2)})`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ steps: pickD([2, 3], [2, 3, 4], [3, 4, 5, 6], p.steps), dx: pickD([0.5], [0.25, 0.5], [0.2, 0.3, 0.4, 0.6], p.dx), y0: pickD([1, 2], [1, 1.5, 2], [0.5, 1.5, 2.5], p.y0) }),
          },
          {
            code: "C7-B-02",
            name: "Logistic Growth (dP/dt = kP(1 − P/L)) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { L: 500, k: 0.4, P0: 50 };
              const P = (t) => p.L / (1 + ((p.L - p.P0) / p.P0) * Math.exp(-p.k * t));
              const maxRate = (p.k * p.L) / 4;
              return {
                title: "[BC] Logistic Differential Equation — Fastest Growth at P = L / 2!",
                params: p,
                sliders: [
                  { key: "L", label: "Carrying Cap (L)", unit: "", min: 200, max: 1000, step: 50 },
                  { key: "k", label: "Rate (k)", unit: "", min: 0.1, max: 0.8, step: 0.1 },
                  { key: "P0", label: "Initial P(0)", unit: "", min: 20, max: 1200, step: 20 },
                ],
                promptHTML: `<p><strong>AP Calc BC Classic:</strong> A population obeys <strong>dP/dt = ${p.k}P(1 − P/${p.L})</strong> starting at <strong>P(0) = ${p.P0}</strong>. Never integrate a logistic equation on AP BC unless asked — read <strong>L = ${p.L}</strong> and inflection <strong>L/2 = ${p.L / 2}</strong> right off the formula!</p>`,
                quiz: {
                  promptHTML: `For <strong>dP/dt = 0.2P(1 − P/800)</strong> with P(0) = 50, at what population <strong>P</strong> is the population growing <strong>FASTEST</strong>?`,
                  options: [
                    { label: "P = 50", correct: false },
                    { label: "P = 400 (= L/2, half the carrying capacity!)", correct: true },
                    { label: "P = 800", correct: false },
                    { label: "P = 160", correct: false },
                  ],
                  correctMsg: `BC 5-Score fact! dP/dt is an upside-down parabola in P peaking right at the midpoint P = L/2 = ${p.L / 2}!`,
                  wrongMsg: "dP/dt = kP(1 − P/L) is maximized halfway between P = 0 and P = L → P = L/2!",
                },
                solHTML: `<p class="mono-block">Carrying Capacity: <strong>L = ${p.L}</strong> (lim<sub>t→∞</sub> P(t) = ${p.L})<br />Inflection Point (Max Growth Rate): P = L/2 = <strong>${p.L / 2}</strong> · Max dP/dt = kL/4 = <strong>${maxRate.toFixed(1)}/yr</strong></p>`,
                telemetry: () => [{ label: "Carrying Cap L", val: `${p.L}` }, { label: "Fastest at L/2", val: `${p.L / 2}` }, { label: "Max dP/dt", val: `${maxRate.toFixed(1)}/yr` }],
                preds: [{ label: "lim_{t→∞} P", val: `${p.L}` }, { label: "Inflection P", val: `${p.L / 2}` }],
                eq: `dP/dt = ${p.k}P(1 − P/${p.L}) → Max Growth at P = ${p.L / 2}`,
                draw(g, prog) {
                  g.clear();
                  const yTop = Math.max(p.L, p.P0) * 1.15;
                  const pl = g.makePlane(0, 16, 0, yTop);
                  pl.hline(p.L, "#059669");
                  pl.hline(p.L / 2, "#ea580c", [4, 4]);
                  pl.plot(P, "#2563eb", 3, [], 0, Math.max(0.2, prog * 16));
                  g.pill(`Green: Carrying Cap L = ${p.L} · Orange: Inflection L/2 = ${p.L / 2}`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ L: pickD([400, 600, 800], [300, 500, 700, 900], [250, 450, 650, 950], p.L), k: pickD([0.4, 0.5], [0.2, 0.4, 0.6], [0.25, 0.45, 0.75], p.k), P0: pickD([50, 100], [40, 80, 150, 800], [60, 140, 700, 1100], p.P0) }),
          },
          {
            code: "C7-B-03",
            name: "Rewrite Logistic Form (kP(L − P)) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 6, b: 0.01 };
              const L = p.a / p.b;
              return {
                title: "[BC] Disguised Logistic — Factor dP/dt = aP − bP² to Find L = a/b!",
                params: p,
                sliders: [
                  { key: "a", label: "Linear Coeff (a)", unit: "", min: 2, max: 10, step: 1 },
                  { key: "b", label: "Quad Coeff (b)", unit: "", min: 0.005, max: 0.04, step: 0.005 },
                ],
                promptHTML: `<p><strong>Classic BC MCQ:</strong> Given <strong>dP/dt = ${p.a}P − ${p.b}P²</strong>, factor out <strong>${p.a}P</strong> to spot the carrying capacity <strong>L = a / b = ${L.toFixed(0)}</strong>!</p>`,
                quiz: {
                  promptHTML: `For <strong>dP/dt = 3P − 0.005P²</strong>, what is the carrying capacity <strong>L</strong>?`,
                  options: [
                    { label: "3", correct: false },
                    { label: "300", correct: false },
                    { label: "600 (= 3 / 0.005)!", correct: true },
                    { label: "150", correct: false },
                  ],
                  correctMsg: "Fastest BC trick! Set dP/dt = 0 (with P > 0): 3 − 0.005P = 0 → P = L = 600!",
                  wrongMsg: "Find the nonzero equilibrium where dP/dt = 0: aP − bP² = 0 → P = a / b = 3 / 0.005 = 600!",
                },
                solHTML: `<p class="mono-block">Factor: dP/dt = ${p.a}P(1 − P / ${L.toFixed(0)})<br />Carrying Capacity L = ${p.a} / ${p.b} = <strong>${L.toFixed(0)}</strong> · Inflection at <strong>${(L / 2).toFixed(0)}</strong></p>`,
                telemetry: () => [{ label: "k = a", val: `${p.a}` }, { label: "Carrying Cap L", val: `${L.toFixed(0)}` }, { label: "Fastest P=L/2", val: `${(L / 2).toFixed(0)}` }],
                preds: [{ label: "Carrying Cap L", val: `${L.toFixed(0)}` }, { label: "Inflection L/2", val: `${(L / 2).toFixed(0)}` }],
                eq: `dP/dt = ${p.a}P − ${p.b}P² ⇒ L = a/b = ${L.toFixed(0)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, L * 1.15, 0, (p.a * L) / 3.2);
                  pl.plot((P) => p.a * P - p.b * P * P, "#7c3aed", 3);
                  pl.dot(L / 2, (p.a * L) / 4, "#dc2626", 7);
                  pl.dot(L, 0, "#059669", 7);
                  g.pill(`Phase Plot dP/dt vs. P · Peaks at L/2 = ${(L / 2).toFixed(0)}, hits 0 at L = ${L.toFixed(0)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([4, 6, 8], [3, 5, 6, 8], [2, 5, 7, 9], p.a), b: pickD([0.01, 0.02], [0.005, 0.01, 0.02], [0.005, 0.015, 0.025, 0.035], p.b) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 8: APPLICATIONS OF INTEGRATION (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u8",
    num: 8,
    shortTitle: "Area & Volume",
    title: "Applications of Integration (Area, Volumes, Motion & Arc Length)",
    bcOnly: false,
    sections: [
      {
        id: "u8-area",
        tabLabel: "📐 Average Value & Area",
        label: "Average Value & Area Between Curves",
        problems: [
          {
            code: "C8-A-01",
            name: "Average Value (1/(b−a) ∫ f(x) dx)",
            build(custom) {
              const p = custom || { a: 0, b: 3 };
              const f = (x) => x * x + 1;
              const area = ((p.b ** 3 - p.a ** 3) / 3) + (p.b - p.a);
              const avg = area / (p.b - p.a);
              return {
                title: "Average Value of a Continuous Function — Same Area as a Flat Rectangle!",
                params: p,
                sliders: [
                  { key: "a", label: "Start (a)", unit: "", min: 0, max: 2, step: 0.5 },
                  { key: "b", label: "End (b)", unit: "", min: 2.5, max: 4.5, step: 0.5 },
                ],
                promptHTML: `<p>Find the <strong>average value</strong> of <strong>f(x) = x² + 1</strong> on <strong>[${p.a}, ${p.b}]</strong>. Watch the green rectangle of height <strong>f<sub>avg</sub> = ${avg.toFixed(2)}</strong> enclose the EXACT same area!</p>`,
                quiz: {
                  promptHTML: `Don&rsquo;t mix these up! What is the difference between <strong>Average Value of f</strong> vs. <strong>Average Rate of Change of f</strong> on [a, b]?`,
                  options: [
                    { label: "They are identical", correct: false },
                    { label: "Avg Value = [1/(b−a)]∫f(x)dx · Avg Rate of Change = [f(b)−f(a)]/(b−a)!", correct: true },
                    { label: "Reversed", correct: false },
                    { label: "Neither divides by (b − a)", correct: false },
                  ],
                  correctMsg: "Huge AP exam saver! Average Value integrates f and divides by (b−a); Average Rate of Change is just secant slope!",
                  wrongMsg: "Remember: Avg VALUE = (1/(b−a))∫f(x)dx; Avg RATE OF CHANGE = (f(b)−f(a))/(b−a)!",
                },
                solHTML: `<p class="mono-block">f<sub>avg</sub> = [1 / (${p.b} − ${p.a})] ∫<sub>${p.a}</sub><sup>${p.b}</sup> (x² + 1) dx = ${area.toFixed(2)} / ${(p.b - p.a).toFixed(1)} = <strong>${avg.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Total ∫ Area", val: `${area.toFixed(2)}` }, { label: "Width (b−a)", val: `${(p.b - p.a).toFixed(1)}` }, { label: "Avg Height", val: `${avg.toFixed(2)}` }],
                preds: [{ label: "Average Value", val: `${avg.toFixed(3)}` }, { label: "Total Area", val: `${area.toFixed(2)}` }],
                eq: `f_avg = [1/(b−a)]∫ₐᵇ f(x)dx = ${avg.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.5, 0, f(p.b) + 2);
                  pl.shade(f, p.a, p.b, "rgba(37,99,235,0.22)");
                  pl.rect(p.a, 0, p.b, avg, "rgba(5,150,105,0.18)", "#059669");
                  pl.plot(f, "#2563eb", 3);
                  pl.hline(avg, "#059669");
                  g.pill(`Green flat rectangle (height ${avg.toFixed(2)}) has exact same area (${area.toFixed(1)})!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0, 1], [0, 1, 1.5], [0.5, 1.5, 2], p.a), b: pickD([3, 4], [2.5, 3, 4], [2.5, 3.5, 4.5], p.b) }),
          },
          {
            code: "C8-A-02",
            name: "Area Between Two Curves (Top − Bottom)",
            build(custom) {
              const p = custom || { k: 4 };
              // Top: y = k - x^2, Bottom: y = x^2 -> intersect at x = ±sqrt(k/2)
              const r = Math.sqrt(p.k / 2);
              const area = numInt((x) => (p.k - x * x) - (x * x), -r, r);
              return {
                title: "Area Between Curves — ∫ (Top − Bottom) dx",
                params: p,
                sliders: [{ key: "k", label: "Upper Peak (k)", unit: "", min: 2, max: 10, step: 1 }],
                promptHTML: `<p>Find the exact area enclosed between <strong>y = ${p.k} − x²</strong> (top) and <strong>y = x²</strong> (bottom). First solve <strong>${p.k} − x² = x²</strong> for intersection bounds <strong>x = ±${r.toFixed(2)}</strong>!</p>`,
                quiz: {
                  promptHTML: `If two curves cross in the middle of [a, b], how do you find the total geometric area between them?`,
                  options: [
                    { label: "Just integrate f − g from a to b", correct: false },
                    { label: "Split the integral at the crossing point (or integrate |f(x) − g(x)|)!", correct: true },
                    { label: "Add f + g", correct: false },
                    { label: "Square both functions", correct: false },
                  ],
                  correctMsg: "Yes! Always keep Top − Bottom ≥ 0 by splitting wherever the curves trade places!",
                  wrongMsg: "If curves cross, f − g turns negative on one side! Split at the intersection so you always do Top − Bottom!",
                },
                solHTML: `<p class="mono-block">Intersections: x² = ${p.k} − x² → x = ±√(${(p.k / 2).toFixed(1)}) = ±${r.toFixed(2)}<br />Area = ∫<sub>−${r.toFixed(2)}</sub><sup>${r.toFixed(2)}</sup> (${p.k} − 2x²) dx = <strong>${area.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Crossings ±x", val: `±${r.toFixed(2)}` }, { label: "Max Gap", val: `${p.k}` }, { label: "Enclosed Area", val: `${area.toFixed(3)}` }],
                preds: [{ label: "Total Area", val: `${area.toFixed(3)}` }, { label: "Bounds ±x", val: `±${r.toFixed(2)}` }],
                eq: `A = ∫ (−2x² + ${p.k}) dx = ${area.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-r - 1, r + 1, -1, p.k + 1.5);
                  pl.shade((x) => p.k - x * x, -r, r, "rgba(37,99,235,0.25)", (x) => x * x);
                  pl.plot((x) => p.k - x * x, "#2563eb", 3);
                  pl.plot((x) => x * x, "#ea580c", 3);
                  pl.dot(-r, r * r, "#dc2626", 6); pl.dot(r, r * r, "#dc2626", 6);
                  g.pill(`Enclosed Area = ∫ (Blue Top − Orange Bottom) dx = ${area.toFixed(2)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([2, 8], [2, 4, 6, 8], [3, 5, 7, 9, 10], p.k) }),
          },
          {
            code: "C8-A-03",
            name: "Horizontal Slicing (Right − Left dy)",
            build(custom) {
              const p = custom || { c: 4 };
              // Right: x = c, Left: x = y^2 -> y from -sqrt(c) to sqrt(c), Area = (4/3)*c^(3/2)
              const yr = Math.sqrt(p.c);
              const area = (4 / 3) * Math.pow(p.c, 1.5);
              return {
                title: "Horizontal Slicing — ∫ (Right − Left) dy for x = y²",
                params: p,
                sliders: [{ key: "c", label: "Right Wall (x = c)", unit: "", min: 1, max: 9, step: 1 }],
                promptHTML: `<p>Find the area bounded by the sideways parabola <strong>x = y²</strong> (left) and vertical line <strong>x = ${p.c}</strong> (right) by slicing horizontally with <strong>dy</strong>!</p>`,
                quiz: {
                  promptHTML: `When slicing horizontally with respect to <strong>y</strong> (dy), what is the length of each slice?`,
                  options: [
                    { label: "Top − Bottom", correct: false },
                    { label: "Right(y) − Left(y)!", correct: true },
                    { label: "Left(y) − Right(y)", correct: false },
                    { label: "x · y", correct: false },
                  ],
                  correctMsg: `Yes! Right (${p.c}) minus Left (y²) integrated from y = −${yr.toFixed(1)} to +${yr.toFixed(1)} gives ${area.toFixed(2)}!`,
                  wrongMsg: "For dy slices, larger x is on the RIGHT, so always integrate Right(y) − Left(y)!",
                },
                solHTML: `<p class="mono-block">y-bounds: y² = ${p.c} → y = ±${yr.toFixed(2)}<br />Area = ∫<sub>−${yr.toFixed(2)}</sub><sup>${yr.toFixed(2)}</sup> (${p.c} − y²) dy = (4/3)(${p.c})<sup>3/2</sup> = <strong>${area.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "y-Bounds", val: `[−${yr.toFixed(1)}, +${yr.toFixed(1)}]` }, { label: "Slice Width", val: `${p.c} − y²` }, { label: "Area", val: `${area.toFixed(2)}` }],
                preds: [{ label: "Exact Area", val: `${area.toFixed(2)}` }, { label: "Slice Rule", val: "Right − Left dy" }],
                eq: `A = ∫ (${p.c} − y²) dy = ${area.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-0.5, p.c + 1.5, -yr - 0.8, yr + 0.8);
                  pl.shade((x) => Math.sqrt(Math.max(0, x)), 0, p.c, "rgba(234,88,12,0.22)", (x) => -Math.sqrt(Math.max(0, x)));
                  pl.plot((x) => Math.sqrt(Math.max(0, x)), "#2563eb", 3, [], 0, p.c + 0.5);
                  pl.plot((x) => -Math.sqrt(Math.max(0, x)), "#2563eb", 3, [], 0, p.c + 0.5);
                  pl.vline(p.c, "#dc2626");
                  g.pill(`Horizontal dy slices: ∫ (${p.c} − y²) dy = ${area.toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ c: pickD([1, 4, 9], [1, 4, 9], [2, 3, 5, 6, 8], p.c) }),
          },
        ],
      },
      {
        id: "u8-vol",
        tabLabel: "🧊 Cross-Sections, Disks & Washers",
        label: "Volumes by Cross-Section & Revolution",
        problems: [
          {
            code: "C8-V-01",
            name: "Cross-Sections (Squares & Semicircles)",
            build(custom) {
              const p = custom || { b: 4, shape: 0 };
              // Base bounded by y = sqrt(x) and x-axis on [0, b] -> s(x) = sqrt(x), s^2 = x -> ∫_0^b x dx = 0.5*b^2
              const baseInt = 0.5 * p.b * p.b;
              const shapes = [
                { name: "Square", factor: 1, formula: "s²" },
                { name: "Semicircle (diam = s)", factor: Math.PI / 8, formula: "(π/8)s²" },
                { name: "Equilateral Triangle", factor: Math.sqrt(3) / 4, formula: "(√3/4)s²" },
              ];
              const sh = shapes[Math.round(p.shape)] || shapes[0];
              const vol = sh.factor * baseInt;
              return {
                title: `Volume by Known Cross-Sections — ${sh.name} (A = ${sh.formula})`,
                params: p,
                sliders: [
                  { key: "b", label: "Upper Bound (b)", unit: "", min: 1, max: 6, step: 0.5 },
                  { key: "shape", label: "0=Sq, 1=Semi, 2=Tri", unit: "", min: 0, max: 2, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP Style:</strong> A solid has base bounded by <strong>y = √x</strong> and the x-axis on <strong>[0, ${p.b}]</strong>. Cross-sections perpendicular to the x-axis are <strong>${sh.name}s</strong>!</p>`,
                quiz: {
                  promptHTML: `For <strong>semicircle cross-sections</strong> whose <strong>DIAMETER</strong> is s = Top − Bottom, what is the area formula A(x)?`,
                  options: [
                    { label: "(π/2) s²", correct: false },
                    { label: "(π/8) s² (because r = s/2 ⇒ ½π(s/2)² = πs²/8!)", correct: true },
                    { label: "π s²", correct: false },
                    { label: "(π/4) s²", correct: false },
                  ],
                  correctMsg: "HUGE AP trap avoided! Radius is HALF the base (r = s/2), so ½πr² = (π/8)s²!",
                  wrongMsg: "Watch radius vs. diameter! If diameter = s, radius = s/2, so semicircle area = ½π(s/2)² = (π/8)s²!",
                },
                solHTML: `<p class="mono-block">Base side s(x) = √x → s² = x · ∫<sub>0</sub><sup>${p.b}</sup> s² dx = ½(${p.b})² = ${baseInt.toFixed(2)}<br />${sh.name} Volume = ${sh.formula} integrated = <strong>${vol.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Shape", val: sh.name }, { label: "Area A(x)", val: sh.formula }, { label: "Volume", val: `${vol.toFixed(3)}` }],
                preds: [{ label: "Exact Volume", val: `${vol.toFixed(3)}` }, { label: "Formula", val: `∫ ${sh.formula} dx` }],
                eq: `V = ∫₀^${p.b} ${sh.formula} dx = ${vol.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.5, 0, Math.sqrt(p.b) + 1);
                  pl.shade((x) => Math.sqrt(x), 0, p.b, "rgba(37,99,235,0.22)");
                  pl.plot((x) => Math.sqrt(x), "#2563eb", 3);
                  for (let i = 1; i <= 7; i++) {
                    const x = (i / 8) * p.b;
                    pl.poly([[x, 0], [x, Math.sqrt(x)]], null, "#ea580c", 2.5);
                  }
                  g.pill(`Base slices s(x) = √x → ${sh.name} Volume = ${vol.toFixed(3)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ b: pickD([2, 4], [2, 3, 4, 5], [2.5, 3.5, 4.5, 5.5], p.b), shape: pickD([0, 1], [0, 1, 2], [0, 1, 2], p.shape) }),
          },
          {
            code: "C8-V-02",
            name: "Disk Method (V = π ∫ R² dx)",
            build(custom) {
              const p = custom || { b: 4 };
              // Revolve y = sqrt(x) around x-axis on [0, b] -> π ∫ x dx = 0.5 π b^2
              const vol = 0.5 * Math.PI * p.b * p.b;
              return {
                title: "Disk Method — Revolve y = √x Around x-Axis (V = π ∫ [R(x)]² dx)",
                params: p,
                sliders: [{ key: "b", label: "Upper Bound (b)", unit: "", min: 1, max: 6, step: 0.5 }],
                promptHTML: `<p>Revolve the region under <strong>y = √x</strong> on <strong>[0, ${p.b}]</strong> around the x-axis to form a paraboloid bowl! Every slice is a solid circular disk of radius <strong>R(x) = √x</strong>.</p>`,
                quiz: {
                  promptHTML: `What is the exact volume when <strong>y = √x</strong> on [0, 4] is revolved around the x-axis?`,
                  options: [
                    { label: "8", correct: false },
                    { label: "8π (don't forget the π!)", correct: true },
                    { label: "16π", correct: false },
                    { label: "4π", correct: false },
                  ],
                  correctMsg: "Spot on! π ∫[0→4] (√x)² dx = π [½x²]₀⁴ = 8π!",
                  wrongMsg: "Disk formula is π ∫ [R(x)]² dx = π ∫₀⁴ x dx = 8π!",
                },
                solHTML: `<p class="mono-block">V = π ∫<sub>0</sub><sup>${p.b}</sup> (√x)² dx = π [½x²]<sub>0</sub><sup>${p.b}</sup> = <strong>${(0.5 * p.b * p.b).toFixed(2)}π ≈ ${vol.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Radius R(x)", val: "√x" }, { label: "Exact (π)", val: `${(0.5 * p.b * p.b).toFixed(2)}π` }, { label: "Volume", val: `${vol.toFixed(2)}` }],
                preds: [{ label: "Volume", val: `${(0.5 * p.b * p.b).toFixed(1)}π` }, { label: "Decimal", val: `${vol.toFixed(2)}` }],
                eq: `V = π ∫₀^${p.b} (√x)² dx = ${(0.5 * p.b * p.b).toFixed(2)}π`,
                draw(g) {
                  g.clear();
                  const ym = Math.sqrt(p.b) + 0.8;
                  const pl = g.makePlane(0, p.b + 0.6, -ym, ym);
                  pl.shade((x) => Math.sqrt(x), 0, p.b, "rgba(37,99,235,0.22)", (x) => -Math.sqrt(x));
                  pl.plot((x) => Math.sqrt(x), "#2563eb", 3);
                  pl.plot((x) => -Math.sqrt(x), "#2563eb", 2, [5, 4]);
                  g.pill(`3D Revolved Paraboloid Volume = ${(0.5 * p.b * p.b).toFixed(1)}π ≈ ${vol.toFixed(1)}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ b: pickD([2, 4], [2, 3, 4, 5], [1.5, 2.5, 3.5, 5.5], p.b) }),
          },
          {
            code: "C8-V-03",
            name: "Washer Method (π ∫ (R² − r²) dx)",
            build(custom) {
              const p = custom || { a: 2 };
              // Revolve region between y = a*x (outer on [0,1]? Wait: y = sqrt(a*x) top vs y = x bottom on [0, a] -> intersect at x=0 and x=a)
              const vol = Math.PI * numInt((x) => p.a * x - x * x, 0, p.a);
              const piCoeff = (p.a ** 3) / 6;
              return {
                title: "Washer Method — Hollow Solid V = π ∫ (R_outer² − r_inner²) dx",
                params: p,
                sliders: [{ key: "a", label: "Scale (a)", unit: "", min: 1, max: 4, step: 0.5 }],
                promptHTML: `<p>Revolve the region between <strong>y = √(${p.a}x)</strong> (outer R) and <strong>y = x</strong> (inner r) on <strong>[0, ${p.a}]</strong> around the x-axis! Notice it&rsquo;s <strong>R² − r²</strong>, NEVER (R − r)²!</p>`,
                quiz: {
                  promptHTML: `What is the #1 mistake students make on the Washer Method?`,
                  options: [
                    { label: "Writing π ∫ (R − r)² dx instead of π ∫ (R² − r²) dx!", correct: true },
                    { label: "Multiplying by π", correct: false },
                    { label: "Finding intersections first", correct: false },
                    { label: "Using dx for vertical slices", correct: false },
                  ],
                  correctMsg: "YES! Area of a washer ring is πR² − πr² = π(R² − r²) — square FIRST, subtract SECOND!",
                  wrongMsg: "Square outer and inner radii SEPARATELY: π(R² − r²), NEVER π(R − r)²!",
                },
                solHTML: `<p class="mono-block">V = π ∫<sub>0</sub><sup>${p.a}</sup> [ (${p.a}x) − x² ] dx = π [${(p.a / 2).toFixed(2)}x² − x³/3]<sub>0</sub><sup>${p.a}</sup> = <strong>${piCoeff.toFixed(2)}π ≈ ${vol.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Outer R(x)", val: `√(${p.a}x)` }, { label: "Inner r(x)", val: "x" }, { label: "Volume", val: `${piCoeff.toFixed(2)}π` }],
                preds: [{ label: "Volume (π)", val: `${piCoeff.toFixed(2)}π` }, { label: "Decimal", val: `${vol.toFixed(2)}` }],
                eq: `V = π ∫ (R² − r²) dx = ${piCoeff.toFixed(2)}π`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.a + 0.5, -0.3, p.a + 0.6);
                  pl.shade((x) => Math.sqrt(p.a * x), 0, p.a, "rgba(124,58,237,0.25)", (x) => x);
                  pl.plot((x) => Math.sqrt(p.a * x), "#2563eb", 3);
                  pl.plot((x) => x, "#ea580c", 3);
                  g.pill(`Washer Volume = π ∫ (Blue² − Orange²) dx = ${piCoeff.toFixed(2)}π`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2, 3], [1, 2, 3, 4], [1.5, 2.5, 3.5], p.a) }),
          },
          {
            code: "C8-V-04",
            name: "AP Style Classic: Shifted Axis (y = k)",
            build(custom) {
              const p = custom || { k: 5 };
              // Region between y = x^2 and y = 4 on [0, 2], revolved around y = k (k >= 4)
              // Outer R = k - x^2, Inner r = k - 4
              const vol = Math.PI * numInt((x) => Math.pow(p.k - x * x, 2) - Math.pow(p.k - 4, 2), 0, 2);
              return {
                title: "AP Style Classic — Washer Around Shifted Horizontal Line y = k!",
                params: p,
                sliders: [{ key: "k", label: "Axis Line y = k", unit: "", min: 4, max: 8, step: 1 }],
                promptHTML: `<p><strong>Every Year on the AP Calc Exam:</strong> Revolve the region between <strong>y = x²</strong> and <strong>y = 4</strong> on [0, 2] around the horizontal line <strong>y = ${p.k}</strong>!</p>
                  <p class="prompt-question"><strong>Measure from the axis:</strong> Outer radius <strong>R(x) = ${p.k} − x²</strong> (farther!) · Inner radius <strong>r(x) = ${p.k} − 4</strong> (closer!).</p>`,
                quiz: {
                  promptHTML: `When revolving the region between y = x² and y = 4 around <strong>y = 6</strong> (ABOVE the region), which curve defines the <strong>OUTER radius R</strong>?`,
                  options: [
                    { label: "y = 4 (R = 6 − 4)", correct: false },
                    { label: "y = x² (farther from y = 6, so R = 6 − x²!)", correct: true },
                    { label: "R = x² + 6", correct: false },
                    { label: "R = x²", correct: false },
                  ],
                  correctMsg: "Spot on! Always measure distance from the axis of rotation: whichever curve is FARTHER from y = k is Outer R!",
                  wrongMsg: "Draw a vertical arrow from y = 6 down to the region: y = x² is FARTHER from y = 6, so R = 6 − x²!",
                },
                solHTML: `<p class="mono-block">Outer R(x) = ${p.k} − x² · Inner r(x) = ${p.k} − 4 = ${p.k - 4}<br />V = π ∫<sub>0</sub><sup>2</sup> [ (${p.k} − x²)² − ${p.k - 4}² ] dx = <strong>${(vol / Math.PI).toFixed(2)}π ≈ ${vol.toFixed(1)}</strong></p>`,
                telemetry: () => [{ label: "Outer R(x)", val: `${p.k} − x²` }, { label: "Inner r(x)", val: `${p.k - 4}` }, { label: "Volume", val: `${(vol / Math.PI).toFixed(2)}π` }],
                preds: [{ label: "Volume (π)", val: `${(vol / Math.PI).toFixed(2)}π` }, { label: "Decimal", val: `${vol.toFixed(1)}` }],
                eq: `V = π ∫₀² [(${p.k}−x²)² − (${p.k - 4})²] dx`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-0.2, 2.5, 0, p.k + 1.5);
                  pl.hline(p.k, "#dc2626");
                  pl.shade(() => 4, 0, 2, "rgba(37,99,235,0.22)", (x) => x * x);
                  pl.plot((x) => x * x, "#2563eb", 3);
                  pl.plot(() => 4, "#059669", 2.5);
                  g.pill(`Red Axis y = ${p.k} · Outer R = ${p.k} − x² · Inner r = ${p.k - 4}`, 450, 22, "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ k: pickD([4, 5, 6], [4, 5, 6, 7], [5, 6, 7, 8], p.k) }),
          },
        ],
      },
      {
        id: "u8-mot",
        tabLabel: "🚀 Motion Integrals & Arc Length [BC]",
        label: "Motion Integrals & Arc Length",
        problems: [
          {
            code: "C8-M-01",
            name: "Displacement ∫v vs. Total Distance ∫|v|",
            build(custom) {
              const p = custom || { c: 2, T: 5 };
              // v(t) = 2*(t - c) -> neg on [0, c], pos on [c, T]
              const negA = p.c * p.c;
              const posA = (p.T - p.c) * (p.T - p.c);
              const disp = posA - negA;
              const dist = posA + negA;
              return {
                title: "Particle Motion Integrals — Displacement ∫v(t)dt vs. Total Distance ∫|v(t)|dt",
                params: p,
                sliders: [
                  { key: "c", label: "Turnaround (t_c)", unit: "s", min: 1, max: 3.5, step: 0.5 },
                  { key: "T", label: "End Time (T)", unit: "s", min: 4, max: 6, step: 0.5 },
                ],
                promptHTML: `<p>A particle moves with <strong>v(t) = 2(t − ${p.c})</strong> on <strong>[0, ${p.T}]</strong>. Compare its <strong>net displacement ∫v dt</strong> against its <strong>total distance traveled ∫|v| dt</strong>!</p>`,
                quiz: {
                  promptHTML: `On a calculator AP problem, how do you compute <strong>TOTAL DISTANCE TRAVELED</strong> from t = a to t = b?`,
                  options: [
                    { label: "∫ₐᵇ v(t) dt", correct: false },
                    { label: "∫ₐᵇ |v(t)| dt (absolute value INSIDE the integral!)", correct: true },
                    { label: "|∫ₐᵇ v(t) dt|", correct: false },
                    { label: "v(b) − v(a)", correct: false },
                  ],
                  correctMsg: "Spot on! Put |v(t)| INSIDE the integral so backward motion adds positively to odometer distance!",
                  wrongMsg: "Big difference! |∫v dt| is just |displacement|, while ∫|v(t)| dt is total distance traveled!",
                },
                solHTML: `<p class="mono-block">Left travel [0,${p.c}]: ${negA.toFixed(1)} m · Right travel [${p.c},${p.T}]: ${posA.toFixed(1)} m<br />Displacement = ${posA.toFixed(1)} − ${negA.toFixed(1)} = <strong>${disp.toFixed(1)} m</strong> · Total Distance = ${posA.toFixed(1)} + ${negA.toFixed(1)} = <strong>${dist.toFixed(1)} m</strong></p>`,
                telemetry: () => [{ label: "Displacement", val: `${disp.toFixed(1)} m` }, { label: "Total Distance", val: `${dist.toFixed(1)} m` }, { label: "Turnaround", val: `t = ${p.c} s` }],
                preds: [{ label: "Displacement ∫v", val: `${disp.toFixed(1)} m` }, { label: "Distance ∫|v|", val: `${dist.toFixed(1)} m` }],
                eq: `Disp = ${disp.toFixed(1)} m · Total Distance = ∫|v|dt = ${dist.toFixed(1)} m`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, p.T + 0.5, -2 * p.c - 1, 2 * (p.T - p.c) + 1.5);
                  const v = (t) => 2 * (t - p.c);
                  pl.shade(v, 0, p.c, "rgba(220,38,38,0.25)");
                  pl.shade(v, p.c, p.T, "rgba(5,150,105,0.25)");
                  pl.plot(v, "#2563eb", 3);
                  g.pill(`Displacement = ${disp.toFixed(1)} m · Total Distance = ${dist.toFixed(1)} m`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ c: pickD([2, 3], [1, 2, 3], [1.5, 2.5, 3.5], p.c), T: pickD([4, 5], [4, 5, 6], [4.5, 5.5, 6], p.T) }),
          },
          {
            code: "C8-M-02",
            name: "Position from Velocity (x₀ + ∫ v dt)",
            build(custom) {
              const p = custom || { x0: 4, T: 3 };
              // v(t) = 3t^2 - 4t -> ∫_0^T v dt = T^3 - 2T^2
              const xEnd = p.x0 + p.T ** 3 - 2 * p.T * p.T;
              return {
                title: "Position Recovery — x(T) = x(0) + ∫₀ᵀ v(t) dt",
                params: p,
                sliders: [
                  { key: "x0", label: "Start Position x(0)", unit: "m", min: -5, max: 10, step: 1 },
                  { key: "T", label: "Target Time (T)", unit: "s", min: 1, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>A particle starts at <strong>x(0) = ${p.x0} m</strong> and moves with velocity <strong>v(t) = 3t² − 4t</strong>. Find its exact position <strong>x(${p.T})</strong>!</p>`,
                quiz: {
                  promptHTML: `Students lose points EVERY year by computing ∫₀ᵀ v(t) dt and forgetting what?`,
                  options: [
                    { label: "Multiplying by T", correct: false },
                    { label: "Adding the initial position x(0)!", correct: true },
                    { label: "Taking a derivative", correct: false },
                    { label: "Squaring v(t)", correct: false },
                  ],
                  correctMsg: `Yes! Position = Initial Position + Displacement: x(${p.T}) = ${p.x0} + ${(xEnd - p.x0).toFixed(2)} = ${xEnd.toFixed(2)} m!`,
                  wrongMsg: "∫₀ᵀ v(t) dt is only the CHANGE in position — ALWAYS add x(0)!",
                },
                solHTML: `<p class="mono-block">∫<sub>0</sub><sup>${p.T}</sup> (3t² − 4t) dt = [t³ − 2t²]<sub>0</sub><sup>${p.T}</sup> = ${(xEnd - p.x0).toFixed(2)} m<br />x(${p.T}) = ${p.x0} + ${(xEnd - p.x0).toFixed(2)} = <strong>${xEnd.toFixed(2)} m</strong></p>`,
                telemetry: () => [{ label: "x(0)", val: `${p.x0} m` }, { label: "∫ v dt", val: `${(xEnd - p.x0).toFixed(2)} m` }, { label: `x(${p.T})`, val: `${xEnd.toFixed(2)} m` }],
                preds: [{ label: `Position x(${p.T})`, val: `${xEnd.toFixed(2)} m` }, { label: "Displacement", val: `${(xEnd - p.x0).toFixed(2)} m` }],
                eq: `x(${p.T}) = ${p.x0} + ∫₀^${p.T} (3t²−4t)dt = ${xEnd.toFixed(2)} m`,
                draw(g, prog) {
                  g.clear();
                  const xFn = (t) => p.x0 + t ** 3 - 2 * t * t;
                  const pl = g.makePlane(0, p.T + 0.5, Math.min(-6, p.x0 - 3), Math.max(12, xEnd + 4));
                  pl.plot(xFn, "#2563eb", 3, [], 0, Math.max(0.05, prog * p.T));
                  pl.dot(0, p.x0, "#059669", 6); pl.dot(p.T, xEnd, "#ea580c", 6);
                  g.pill(`x(0) = ${p.x0} m → x(${p.T}) = ${xEnd.toFixed(2)} m`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([0, 4, 6], [-3, 2, 4, 8], [-5, -2, 5, 9], p.x0), T: pickD([2, 3], [2, 3, 4], [1.5, 2.5, 3.5], p.T) }),
          },
          {
            code: "C8-M-03",
            name: "Arc Length (∫ √(1 + [f']²) dx) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 0.5, b: 3 };
              const f = (x) => p.a * x * x;
              const df = (x) => 2 * p.a * x;
              const L = numInt((x) => Math.sqrt(1 + df(x) * df(x)), 0, p.b);
              const chord = Math.hypot(p.b, f(p.b));
              return {
                title: "[BC] Arc Length of a Smooth Curve — L = ∫ₐᵇ √(1 + [f'(x)]²) dx",
                params: p,
                sliders: [
                  { key: "a", label: "Parabola (a)", unit: "", min: 0.25, max: 1.5, step: 0.25 },
                  { key: "b", label: "End x = b", unit: "", min: 1, max: 4, step: 0.5 },
                ],
                promptHTML: `<p><strong>AP Calc BC Classic:</strong> Find the exact path length along <strong>y = ${p.a}x²</strong> from <strong>x = 0</strong> to <strong>x = ${p.b}</strong> by summing tiny Pythagorean hypotenuses <strong>√(dx² + dy²) = √(1 + [f'(x)]²) dx</strong>!</p>`,
                quiz: {
                  promptHTML: `Which integral gives the <strong>arc length</strong> of <strong>y = sin(x)</strong> from x = 0 to x = π?`,
                  options: [
                    { label: "∫₀^π √(1 + sin²x) dx", correct: false },
                    { label: "∫₀^π √(1 + cos²x) dx (square the DERIVATIVE f'(x) = cos x!)", correct: true },
                    { label: "∫₀^π (1 + cos x) dx", correct: false },
                    { label: "π ∫₀^π sin²x dx", correct: false },
                  ],
                  correctMsg: "Spot on! Arc length always uses [f'(x)]² inside the square root — never [f(x)]²!",
                  wrongMsg: "Plug the DERIVATIVE f'(x) = cos(x) into ∫ √(1 + [f'(x)]²) dx!",
                },
                solHTML: `<p class="mono-block">f'(x) = ${(2 * p.a).toFixed(2)}x → L = ∫<sub>0</sub><sup>${p.b}</sup> √(1 + ${(4 * p.a * p.a).toFixed(2)}x²) dx = <strong>${L.toFixed(3)}</strong><br />(Straight chord = ${chord.toFixed(3)} &lt; curved length ${L.toFixed(3)} ✓)</p>`,
                telemetry: () => [{ label: "Arc Length L", val: `${L.toFixed(3)}` }, { label: "Straight Chord", val: `${chord.toFixed(3)}` }, { label: "Extra Curve", val: `+${(L - chord).toFixed(3)}` }],
                preds: [{ label: "Arc Length L", val: `${L.toFixed(3)}` }, { label: "Chord Dist", val: `${chord.toFixed(3)}` }],
                eq: `L = ∫₀^${p.b} √(1 + ${(4 * p.a * p.a).toFixed(2)}x²) dx = ${L.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, p.b + 0.5, 0, f(p.b) + 1.5);
                  pl.poly([[0, 0], [p.b, f(p.b)]], null, "#94a3b8", 2);
                  pl.plot(f, "#7c3aed", 3.5, [], 0, Math.max(0.05, prog * p.b));
                  g.pill(`[BC] Purple Arc Length (${L.toFixed(2)}) > Gray Chord (${chord.toFixed(2)})`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0.5, 1], [0.25, 0.5, 1], [0.25, 0.75, 1.25, 1.5], p.a), b: pickD([2, 3], [2, 3, 4], [1.5, 2.5, 3.5], p.b) }),
          },
        ],
      },
    ],
  });
})();
