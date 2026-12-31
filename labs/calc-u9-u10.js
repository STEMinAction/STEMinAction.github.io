// STEMinAction — AP Calculus BC Units 9–10 (21 Interactive BC-ONLY Problems)
// Unit 9: Parametric, Polar & Vectors (10) · Unit 10: Infinite Sequences & Taylor Series (11)
(() => {
  const C = window.CALC_LAB;
  if (!C) return;
  const { pickD, numInt } = C;

  function fact(n) {
    let f = 1;
    for (let i = 2; i <= n; i++) f *= i;
    return f;
  }

  // =========================================================================
  // UNIT 9: PARAMETRIC, POLAR & VECTOR-VALUED FUNCTIONS [BC ONLY] (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u9",
    num: 9,
    shortTitle: "Param & Polar",
    title: "Parametric, Polar & Vector-Valued Functions",
    bcOnly: true,
    sections: [
      {
        id: "u9-param",
        tabLabel: "➰ Parametric Calculus",
        label: "Parametric Curves & Derivatives",
        problems: [
          {
            code: "C9-P-01",
            name: "Parametric Slope dy/dx = (dy/dt)/(dx/dt)",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 2, t0: 1.5 };
              // x(t) = t^2 - 2t, y(t) = a*t^2 - 4t -> dx/dt = 2t - 2, dy/dt = 2at - 4
              const x = (t) => t * t - 2 * t;
              const y = (t) => p.a * t * t - 4 * t;
              const dxdt = (t) => 2 * t - 2;
              const dydt = (t) => 2 * p.a * t - 4;
              const slope = Math.abs(dxdt(p.t0)) < 1e-4 ? Infinity : dydt(p.t0) / dxdt(p.t0);
              return {
                title: "[BC] Parametric Slope — dy/dx = (dy/dt) / (dx/dt) & Vertical/Horizontal Tangents",
                params: p,
                sliders: [
                  { key: "a", label: "y-Coeff (a)", unit: "", min: 1, max: 4, step: 0.5 },
                  { key: "t0", label: "Parameter t₀", unit: "", min: 0, max: 3, step: 0.25 },
                ],
                promptHTML: `<p><strong>AP Calc BC Essential:</strong> A curve is defined parametrically by <strong>x(t) = t² − 2t</strong> and <strong>y(t) = ${p.a}t² − 4t</strong>. Find <strong>dy/dx</strong> at <strong>t = ${p.t0}</strong>!</p>`,
                quiz: {
                  promptHTML: `When does a parametric curve have a <strong>VERTICAL tangent line</strong>?`,
                  options: [
                    { label: "dy/dt = 0 and dx/dt ≠ 0", correct: false },
                    { label: "dx/dt = 0 and dy/dt ≠ 0!", correct: true },
                    { label: "Both dx/dt = 0 and dy/dt = 0", correct: false },
                    { label: "x(t) = 0", correct: false },
                  ],
                  correctMsg: "Spot on! Vertical tangent means slope = ∞ → denominator dx/dt = 0 while numerator dy/dt ≠ 0 (horizontal is dy/dt = 0, dx/dt ≠ 0)!",
                  wrongMsg: "Look at dy/dx = (dy/dt)/(dx/dt): horizontal tangent when top = 0 (dy/dt = 0); vertical tangent when bottom = 0 (dx/dt = 0)!",
                },
                solHTML: `<p class="mono-block">dx/dt = 2t − 2 (Vertical tan at t = 1) · dy/dt = ${(2 * p.a).toFixed(1)}t − 4 (Horizontal tan at t = ${(2 / p.a).toFixed(2)})<br />At t = ${p.t0}: dy/dx = ${dydt(p.t0).toFixed(2)} / ${dxdt(p.t0).toFixed(2)} = <strong>${Number.isFinite(slope) ? slope.toFixed(2) : "Vertical (∞)"}</strong></p>`,
                telemetry: () => [{ label: "dx/dt", val: `${dxdt(p.t0).toFixed(2)}` }, { label: "dy/dt", val: `${dydt(p.t0).toFixed(2)}` }, { label: "dy/dx", val: Number.isFinite(slope) ? `${slope.toFixed(2)}` : "Vertical (∞)" }],
                preds: [{ label: "Slope dy/dx", val: Number.isFinite(slope) ? `${slope.toFixed(2)}` : "Vertical" }, { label: "Vertical Tan", val: "t = 1.00" }],
                eq: `dy/dx = (dy/dt) / (dx/dt) = ${Number.isFinite(slope) ? slope.toFixed(2) : "∞"}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-2, 5, -4, Math.max(8, y(3) + 2));
                  const pts = [];
                  for (let i = 0; i <= 100; i++) { const t = -0.5 + (i / 100) * 3.5; pts.push([x(t), y(t)]); }
                  pl.poly(pts, null, "#7c3aed", 3);
                  const tc = prog * p.t0;
                  pl.dot(x(tc), y(tc), "#dc2626", 7);
                  if (Math.abs(dxdt(tc)) > 0.05) pl.lineThrough(x(tc), y(tc), dydt(tc) / dxdt(tc), "#ea580c", 2.2);
                  g.pill(`Parametric curve traced as t increases · Slope at t=${tc.toFixed(2)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3], [1.5, 2.5, 3.5, 4], p.a), t0: pickD([0.5, 2], [0.5, 1.5, 2, 2.5], [0.25, 1.25, 1.75, 2.75], p.t0) }),
          },
          {
            code: "C9-P-02",
            name: "Parametric 2nd Deriv (d²y/dx² Trap!)",
            bcOnly: true,
            build(custom) {
              const p = custom || { t0: 2 };
              // x = t^2, y = t^3 -> dy/dx = 3t/2 -> d/dt(dy/dx) = 3/2 -> d2y/dx2 = (3/2) / (2t) = 3/(4t)
              const d1 = 1.5 * p.t0;
              const d2 = 3 / (4 * p.t0);
              return {
                title: "[BC] Parametric Concavity — d²y/dx² = [d/dt(dy/dx)] / (dx/dt)!",
                params: p,
                sliders: [{ key: "t0", label: "Time t₀", unit: "", min: 0.5, max: 4, step: 0.5 }],
                promptHTML: `<p><strong>#1 BC Formula Trap:</strong> Given <strong>x(t) = t²</strong> and <strong>y(t) = t³</strong>, we get <strong>dy/dx = (3/2)t</strong>. Now find <strong>d²y/dx²</strong> at <strong>t = ${p.t0}</strong> — remember to divide by <strong>dx/dt</strong> a SECOND time!</p>`,
                quiz: {
                  promptHTML: `Given <strong>dy/dx = 4t</strong> and <strong>dx/dt = 2t</strong>, what is <strong>d²y/dx²</strong>?`,
                  options: [
                    { label: "4", correct: false },
                    { label: "4 / (2t) = 2/t (MUST divide d/dt(dy/dx) by dx/dt!)", correct: true },
                    { label: "4 / 2 = 2", correct: false },
                    { label: "8t²", correct: false },
                  ],
                  correctMsg: "BC gold! Never write (d²y/dt²)/(d²x/dt²)! Always differentiate dy/dx with respect to t, then divide by dx/dt!",
                  wrongMsg: "Chain Rule: d/dx[dy/dx] = [d/dt(dy/dx)] / (dx/dt) = 4 / (2t) = 2/t!",
                },
                solHTML: `<p class="mono-block">dy/dx = 3t² / 2t = 1.5t · d/dt(dy/dx) = 1.5<br />Divide by dx/dt = 2t: d²y/dx² = 1.5 / (2t) = 3 / (4t) = <strong>${d2.toFixed(3)}</strong> (&gt; 0 ⇒ Concave Up!)</p>`,
                telemetry: () => [{ label: "dy/dx", val: `${d1.toFixed(2)}` }, { label: "d/dt(dy/dx)", val: "1.50" }, { label: "d²y/dx²", val: `${d2.toFixed(3)}` }],
                preds: [{ label: "d²y/dx²", val: `${d2.toFixed(3)}` }, { label: "Concavity", val: "Concave Up" }],
                eq: `d²y/dx² = [d/dt(dy/dx)] / (dx/dt) = 3/(4t) = ${d2.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 17, 0, 68);
                  pl.plot((x) => Math.pow(Math.max(0, x), 1.5), "#7c3aed", 3);
                  pl.dot(p.t0 * p.t0, p.t0 ** 3, "#dc2626", 7);
                  g.pill(`Divide by dx/dt AGAIN → d²y/dx² = ${d2.toFixed(3)} > 0 (Concave Up!)`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ t0: pickD([1, 2, 3], [1, 2, 3, 4], [0.5, 1.5, 2.5, 3.5], p.t0) }),
          },
          {
            code: "C9-P-03",
            name: "Parametric Distance ∫ √(x'² + y'²) dt",
            bcOnly: true,
            build(custom) {
              const p = custom || { R: 3, tMax: 3.14 };
              // x = R cos t, y = R sin t -> speed = R -> distance = R * tMax
              const dist = p.R * p.tMax;
              return {
                title: "[BC] Parametric Total Distance / Arc Length — ∫ √([x'(t)]² + [y'(t)]²) dt",
                params: p,
                sliders: [
                  { key: "R", label: "Orbit Radius (R)", unit: "", min: 1, max: 6, step: 0.5 },
                  { key: "tMax", label: "End Angle (t)", unit: "rad", min: 1, max: 6.28, step: 0.5 },
                ],
                promptHTML: `<p>A particle traces <strong>x(t) = ${p.R} cos(t)</strong>, <strong>y(t) = ${p.R} sin(t)</strong> from <strong>t = 0</strong> to <strong>t = ${p.tMax}</strong>. Speed is <strong>√((−R sin t)² + (R cos t)²) = ${p.R}</strong>, giving total distance <strong>${dist.toFixed(2)}</strong>!</p>`,
                quiz: {
                  promptHTML: `On AP Calc BC FRQ #2, how do you find the <strong>total distance traveled</strong> by a particle with velocity ⟨x'(t), y'(t)⟩ from t = a to t = b?`,
                  options: [
                    { label: "∫ₐᵇ (x'(t) + y'(t)) dt", correct: false },
                    { label: "∫ₐᵇ √([x'(t)]² + [y'(t)]²) dt (integrate SPEED!)", correct: true },
                    { label: "√((x(b)−x(a))² + (y(b)−y(a))²)", correct: false },
                    { label: "∫ₐᵇ √(x² + y²) dt", correct: false },
                  ],
                  correctMsg: "Spot on! Total Distance = ∫ Speed dt = ∫ √([x'(t)]² + [y'(t)]²) dt!",
                  wrongMsg: "Speed is the magnitude of the velocity vector √((x')² + (y')²) — integrate speed for total distance!",
                },
                solHTML: `<p class="mono-block">x'(t) = −${p.R} sin t · y'(t) = ${p.R} cos t → Speed = √(${p.R}²(sin²t + cos²t)) = <strong>${p.R}</strong><br />Distance = ∫<sub>0</sub><sup>${p.tMax}</sup> ${p.R} dt = <strong>${dist.toFixed(2)}</strong></p>`,
                telemetry: (prog) => [{ label: "Speed |v|", val: `${p.R.toFixed(2)}` }, { label: "Elapsed t", val: `${(prog * p.tMax).toFixed(2)}` }, { label: "Distance", val: `${(dist * prog).toFixed(2)}` }],
                preds: [{ label: "Total Distance", val: `${dist.toFixed(2)}` }, { label: "Speed |v|", val: `${p.R.toFixed(2)}` }],
                eq: `L = ∫₀^${p.tMax} √(x'² + y'²) dt = ${dist.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-p.R - 1.5, p.R + 1.5, -p.R - 1, p.R + 1);
                  const pts = [];
                  const tEnd = Math.max(0.1, prog * p.tMax);
                  for (let i = 0; i <= 90; i++) { const t = (i / 90) * tEnd; pts.push([p.R * Math.cos(t), p.R * Math.sin(t)]); }
                  pl.poly(pts, null, "#7c3aed", 3.5);
                  pl.dot(p.R * Math.cos(tEnd), p.R * Math.sin(tEnd), "#dc2626", 7);
                  g.pill(`Arc Length Traced = ${(dist * prog).toFixed(2)} (Total = ${dist.toFixed(2)})`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ R: pickD([2, 3, 4], [2, 3, 4, 5], [1.5, 2.5, 4.5, 5.5], p.R), tMax: pickD([3.14, 6.28], [1.5, 3.14, 4.5, 6.28], [2, 3.5, 5, 6], p.tMax) }),
          },
        ],
      },
      {
        id: "u9-vec",
        tabLabel: "🏹 Vector-Valued Motion",
        label: "Vector-Valued Functions",
        problems: [
          {
            code: "C9-V-01",
            name: "Velocity & Accel Vectors r'(t), r''(t)",
            bcOnly: true,
            build(custom) {
              const p = custom || { t0: 2 };
              // r(t) = <t^2, t^3 - 3t> -> v = <2t, 3t^2 - 3>, a = <2, 6t>
              const vx = 2 * p.t0, vy = 3 * p.t0 * p.t0 - 3;
              const ax = 2, ay = 6 * p.t0;
              const spd = Math.hypot(vx, vy);
              return {
                title: "[BC] Vector-Valued Motion — Differentiate Component-by-Component!",
                params: p,
                sliders: [{ key: "t0", label: "Time t₀", unit: "s", min: 0, max: 3, step: 0.5 }],
                promptHTML: `<p>A particle&rsquo;s position vector is <strong>r(t) = ⟨t², t³ − 3t⟩</strong>. Differentiate each component separately to find <strong>v(${p.t0})</strong>, speed <strong>|v(${p.t0})|</strong>, and <strong>a(${p.t0})</strong>!</p>`,
                quiz: {
                  promptHTML: `If <strong>v(t) = ⟨3t², −4t⟩</strong>, what is the particle&rsquo;s <strong>speed</strong> at t = 1?`,
                  options: [
                    { label: "⟨3, −4⟩", correct: false },
                    { label: "5 (= √(3² + (−4)²) — speed is a SCALAR!)", correct: true },
                    { label: "−1", correct: false },
                    { label: "25", correct: false },
                  ],
                  correctMsg: "Spot on! Velocity is a vector ⟨3, −4⟩; speed is its positive scalar magnitude √(3² + (−4)²) = 5!",
                  wrongMsg: "Speed is the magnitude of the velocity vector: √(v_x² + v_y²) = √(9 + 16) = 5!",
                },
                solHTML: `<p class="mono-block">v(t) = ⟨2t, 3t² − 3⟩ → v(${p.t0}) = <strong>⟨${vx.toFixed(1)}, ${vy.toFixed(1)}⟩</strong> (Speed = <strong>${spd.toFixed(2)}</strong>)<br />a(t) = ⟨2, 6t⟩ → a(${p.t0}) = <strong>⟨${ax}, ${ay.toFixed(1)}⟩</strong></p>`,
                telemetry: () => [{ label: "v(t₀)", val: `⟨${vx.toFixed(1)}, ${vy.toFixed(1)}⟩` }, { label: "Speed |v|", val: `${spd.toFixed(2)}` }, { label: "a(t₀)", val: `⟨${ax}, ${ay.toFixed(1)}⟩` }],
                preds: [{ label: "Speed |v|", val: `${spd.toFixed(2)}` }, { label: "Accel a(t₀)", val: `⟨${ax}, ${ay.toFixed(1)}⟩` }],
                eq: `v = ⟨2t, 3t²−3⟩ · a = ⟨2, 6t⟩ · |v| = ${spd.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-1, 10, -4, 20);
                  const pts = [];
                  for (let i = 0; i <= 80; i++) { const t = (i / 80) * 3; pts.push([t * t, t ** 3 - 3 * t]); }
                  pl.poly(pts, null, "#2563eb", 3);
                  const tc = prog * p.t0;
                  const px = tc * tc, py = tc ** 3 - 3 * tc;
                  pl.dot(px, py, "#dc2626", 7);
                  g.arrow(pl.toX(px), pl.toY(py), pl.toX(px) + 2 * tc * 12, pl.toY(py) - (3 * tc * tc - 3) * 5, "#059669", "v(t)");
                  g.pill(`Position r(t) = ⟨t², t³−3t⟩ · Green arrow = velocity vector v(t)`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ t0: pickD([1, 2], [0.5, 1, 2, 2.5], [0.5, 1.5, 2.5, 3], p.t0) }),
          },
          {
            code: "C9-V-02",
            name: "AP BC FRQ #2: Position from v(t) + Start Pt",
            bcOnly: true,
            build(custom) {
              const p = custom || { x0: 2, y0: -1, T: 2 };
              // v(t) = <2t, 3t^2> -> x(T) = x0 + T^2, y(T) = y0 + T^3
              const xT = p.x0 + p.T * p.T;
              const yT = p.y0 + p.T ** 3;
              return {
                title: "[BC] FRQ #2 Classic — Recover Position ⟨x(T), y(T)⟩ Using FTC on Both Components!",
                params: p,
                sliders: [
                  { key: "x0", label: "Start x(0)", unit: "", min: -4, max: 6, step: 1 },
                  { key: "y0", label: "Start y(0)", unit: "", min: -4, max: 6, step: 1 },
                  { key: "T", label: "Target Time T", unit: "", min: 1, max: 3, step: 0.5 },
                ],
                promptHTML: `<p><strong>Guaranteed BC FRQ #2 Part:</strong> A particle starts at <strong>(${p.x0}, ${p.y0})</strong> at t = 0 with velocity <strong>v(t) = ⟨2t, 3t²⟩</strong>. Find its position at <strong>t = ${p.T}</strong>!</p>`,
                quiz: {
                  promptHTML: `If a particle starts at <strong>(4, −2)</strong> at t = 1 and has velocity <strong>⟨x'(t), y'(t)⟩</strong>, how do you find <strong>x(3)</strong>?`,
                  options: [
                    { label: "∫₁³ x'(t) dt", correct: false },
                    { label: "4 + ∫₁³ x'(t) dt (Initial Coordinate + Definite Integral!)", correct: true },
                    { label: "x'(3) − x'(1)", correct: false },
                    { label: "4 + x'(3)", correct: false },
                  ],
                  correctMsg: "100% BC FRQ #2 rubric! Apply FTC separately to x and y, ALWAYS adding the initial coordinates (x₀, y₀)!",
                  wrongMsg: "x(3) = x(1) + ∫₁³ x'(t) dt = 4 + ∫₁³ x'(t) dt!",
                },
                solHTML: `<p class="mono-block">x(${p.T}) = ${p.x0} + ∫<sub>0</sub><sup>${p.T}</sup> 2t dt = ${p.x0} + ${(p.T * p.T).toFixed(2)} = <strong>${xT.toFixed(2)}</strong><br />y(${p.T}) = ${p.y0} + ∫<sub>0</sub><sup>${p.T}</sup> 3t² dt = ${p.y0} + ${(p.T ** 3).toFixed(2)} = <strong>${yT.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Start (x₀, y₀)", val: `(${p.x0}, ${p.y0})` }, { label: `x(${p.T})`, val: `${xT.toFixed(2)}` }, { label: `y(${p.T})`, val: `${yT.toFixed(2)}` }],
                preds: [{ label: `End Position`, val: `(${xT.toFixed(1)}, ${yT.toFixed(1)})` }, { label: "Method", val: "FTC per component" }],
                eq: `r(${p.T}) = ⟨${p.x0} + ∫2t dt, ${p.y0} + ∫3t² dt⟩ = (${xT.toFixed(1)}, ${yT.toFixed(1)})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(Math.min(-5, p.x0 - 1), Math.max(12, xT + 2), Math.min(-5, p.y0 - 1), Math.max(12, yT + 2));
                  const pts = [];
                  for (let i = 0; i <= 60; i++) { const t = (i / 60) * p.T * Math.max(0.05, prog); pts.push([p.x0 + t * t, p.y0 + t ** 3]); }
                  pl.poly(pts, null, "#2563eb", 3);
                  pl.dot(p.x0, p.y0, "#059669", 7); pl.dot(xT, yT, "#ea580c", 7);
                  g.pill(`Green Start (${p.x0}, ${p.y0}) → Orange End (${xT.toFixed(1)}, ${yT.toFixed(1)})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([0, 2], [-2, 1, 3, 5], [-4, -1, 4, 6], p.x0), y0: pickD([0, 1], [-3, -1, 2, 4], [-4, -2, 3, 5], p.y0), T: pickD([2], [1.5, 2, 2.5], [1.5, 2.5, 3], p.T) }),
          },
          {
            code: "C9-V-03",
            name: "Lissajous Curve & Direction of Travel",
            bcOnly: true,
            build(custom) {
              const p = custom || { wx: 2, wy: 3 };
              return {
                title: "[BC] 2D Oscillatory Path — ⟨3 cos(ωₓt), 2 sin(ωᵧt)⟩",
                params: p,
                sliders: [
                  { key: "wx", label: "x-Freq (ωₓ)", unit: "", min: 1, max: 4, step: 1 },
                  { key: "wy", label: "y-Freq (ωᵧ)", unit: "", min: 1, max: 5, step: 1 },
                ],
                promptHTML: `<p>Watch a particle trace the Lissajous curve <strong>r(t) = ⟨3 cos(${p.wx}t), 2 sin(${p.wy}t)⟩</strong>! Check signs of <strong>x'(t)</strong> (left/right) and <strong>y'(t)</strong> (up/down)!</p>`,
                quiz: {
                  promptHTML: `If at t = t₀ a particle has <strong>x'(t₀) < 0</strong> and <strong>y'(t₀) > 0</strong>, which direction is it moving in the xy-plane?`,
                  options: [
                    { label: "Right and Up", correct: false },
                    { label: "LEFT and UP!", correct: true },
                    { label: "Left and Down", correct: false },
                    { label: "Right and Down", correct: false },
                  ],
                  correctMsg: "Yes! x' < 0 means moving left; y' > 0 means moving up!",
                  wrongMsg: "Sign of x' controls horizontal (left/right), sign of y' controls vertical (down/up)!",
                },
                solHTML: `<p class="mono-block">v(t) = ⟨−${3 * p.wx} sin(${p.wx}t), ${2 * p.wy} cos(${p.wy}t)⟩<br />Moves left when x' &lt; 0, right when x' &gt; 0; up when y' &gt; 0, down when y' &lt; 0!</p>`,
                telemetry: (prog) => {
                  const t = prog * 2 * Math.PI;
                  const vx = -3 * p.wx * Math.sin(p.wx * t), vy = 2 * p.wy * Math.cos(p.wy * t);
                  return [{ label: "x'(t)", val: `${vx.toFixed(1)}` }, { label: "y'(t)", val: `${vy.toFixed(1)}` }, { label: "Heading", val: `${vx >= 0 ? "Right" : "Left"} & ${vy >= 0 ? "Up" : "Down"}` }];
                },
                preds: [{ label: "Freq Ratio", val: `${p.wx} : ${p.wy}` }, { label: "Max Speed", val: `${Math.hypot(3 * p.wx, 2 * p.wy).toFixed(1)}` }],
                eq: `r(t) = ⟨3 cos(${p.wx}t), 2 sin(${p.wy}t)⟩`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-4, 4, -3, 3);
                  const pts = [];
                  for (let i = 0; i <= 200; i++) { const t = (i / 200) * Math.PI * 2; pts.push([3 * Math.cos(p.wx * t), 2 * Math.sin(p.wy * t)]); }
                  pl.poly(pts, null, "#7c3aed", 2.6);
                  const t = prog * Math.PI * 2;
                  pl.dot(3 * Math.cos(p.wx * t), 2 * Math.sin(p.wy * t), "#dc2626", 7);
                  g.pill(`Lissajous (${p.wx}:${p.wy}) — Track x' and y' signs!`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ wx: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.wx), wy: pickD([1, 2], [2, 3, 4], [3, 4, 5], p.wy) }),
          },
        ],
      },
      {
        id: "u9-polar",
        tabLabel: "🌸 Polar Curves & Areas",
        label: "Polar Coordinates & Area Integrals",
        problems: [
          {
            code: "C9-R-01",
            name: "Polar Rose Petals (r = a cos(nθ))",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 3, n: 3 };
              const petals = p.n % 2 === 1 ? p.n : 2 * p.n;
              const onePetalArea = 0.5 * numInt((th) => Math.pow(p.a * Math.cos(p.n * th), 2), -Math.PI / (2 * p.n), Math.PI / (2 * p.n));
              return {
                title: "[BC] Polar Rose Curves — Odd n = n Petals, Even n = 2n Petals!",
                params: p,
                sliders: [
                  { key: "a", label: "Petal Length (a)", unit: "", min: 1, max: 5, step: 0.5 },
                  { key: "n", label: "Frequency (n)", unit: "", min: 2, max: 5, step: 1 },
                ],
                promptHTML: `<p>Inspect <strong>r = ${p.a} cos(${p.n}θ)</strong>! Notice an <strong>odd n</strong> traces <strong>n petals</strong> (in [0, π]), while an <strong>even n</strong> traces <strong>2n petals</strong> (in [0, 2π])!</p>`,
                quiz: {
                  promptHTML: `How many petals does the polar rose <strong>r = 4 sin(4θ)</strong> have?`,
                  options: [
                    { label: "4 petals", correct: false },
                    { label: "8 petals (even n doubles the petals!)", correct: true },
                    { label: "2 petals", correct: false },
                    { label: "16 petals", correct: false },
                  ],
                  correctMsg: "Spot on! Even n → 2n petals (8); Odd n → n petals!",
                  wrongMsg: "Rule for r = a cos(nθ) or a sin(nθ): if n is EVEN, 2n petals; if n is ODD, n petals!",
                },
                solHTML: `<p class="mono-block">n = ${p.n} (${p.n % 2 === 0 ? "Even → 2n" : "Odd → n"}) ⇒ <strong>${petals} petals</strong><br />One petal area = ½ ∫<sub>−π/${2 * p.n}</sub><sup>π/${2 * p.n}</sup> [${p.a} cos(${p.n}θ)]² dθ = <strong>${onePetalArea.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Petals", val: `${petals}` }, { label: "1 Petal Area", val: `${onePetalArea.toFixed(3)}` }, { label: "All Petals", val: `${(onePetalArea * petals).toFixed(2)}` }],
                preds: [{ label: "Petal Count", val: `${petals}` }, { label: "1 Petal Area", val: `${onePetalArea.toFixed(3)}` }],
                eq: `r = ${p.a} cos(${p.n}θ) · ${petals} petals`,
                draw(g, prog) {
                  g.clear();
                  const lim = p.a + 1;
                  const pl = g.makePlane(-lim * 1.6, lim * 1.6, -lim, lim);
                  const maxTh = (p.n % 2 === 1 ? Math.PI : 2 * Math.PI) * Math.max(0.05, prog);
                  const pts = [];
                  for (let i = 0; i <= 240; i++) { const th = (i / 240) * maxTh; const r = p.a * Math.cos(p.n * th); pts.push([r * Math.cos(th), r * Math.sin(th)]); }
                  pl.poly(pts, null, "#7c3aed", 2.8);
                  g.pill(`Polar Rose r = ${p.a} cos(${p.n}θ) → ${petals} petals!`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([2, 3, 4], [2, 3, 4, 5], [1.5, 2.5, 3.5, 4.5], p.a), n: pickD([2, 3], [2, 3, 4], [3, 4, 5], p.n) }),
          },
          {
            code: "C9-R-02",
            name: "Polar Slope dy/dx & dr/dθ (Origin Dist!)",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 2, thDeg: 60 };
              // r = a(1 + cos θ) -> dr/dθ = -a sin θ
              const th = (p.thDeg * Math.PI) / 180;
              const r = p.a * (1 + Math.cos(th));
              const dr = -p.a * Math.sin(th);
              const dxdth = dr * Math.cos(th) - r * Math.sin(th);
              const dydth = dr * Math.sin(th) + r * Math.cos(th);
              const slope = dydth / dxdth;
              return {
                title: "[BC] Polar Slope dy/dx & Moving Toward/Away from the Origin (dr/dθ)!",
                params: p,
                sliders: [
                  { key: "a", label: "Cardioid Size (a)", unit: "", min: 1, max: 4, step: 0.5 },
                  { key: "thDeg", label: "Angle θ", unit: "°", min: 20, max: 150, step: 10 },
                ],
                promptHTML: `<p><strong>Classic AP BC FRQ:</strong> On the cardioid <strong>r = ${p.a}(1 + cos θ)</strong> at <strong>θ = ${p.thDeg}°</strong>, remember <strong>x = r cos θ</strong> and <strong>y = r sin θ</strong>, so <strong>dy/dx = (dy/dθ) / (dx/dθ)</strong>!</p>`,
                quiz: {
                  promptHTML: `On an AP BC FRQ asking whether the curve is moving <strong>TOWARD or AWAY from the origin</strong> at θ₀ (when r > 0), what sign do you check?`,
                  options: [
                    { label: "Sign of dy/dx", correct: false },
                    { label: "Sign of dr/dθ (if r > 0 & dr/dθ < 0, distance |r| is shrinking → TOWARD origin!)", correct: true },
                    { label: "Sign of dx/dθ", correct: false },
                    { label: "Sign of θ₀", correct: false },
                  ],
                  correctMsg: `BC FRQ staple! Here r = ${r.toFixed(2)} > 0 and dr/dθ = ${dr.toFixed(2)} < 0, so the curve is moving TOWARD the origin!`,
                  wrongMsg: "Distance to the origin is |r|! When r > 0, dr/dθ < 0 means moving TOWARD the origin; dr/dθ > 0 means AWAY!",
                },
                solHTML: `<p class="mono-block">r = ${r.toFixed(2)}, dr/dθ = −${p.a} sin(${p.thDeg}°) = <strong>${dr.toFixed(2)}</strong> (&lt; 0 ⇒ moving toward origin!)<br />dy/dx = (dr·sinθ + r·cosθ)/(dr·cosθ − r·sinθ) = <strong>${slope.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "r(θ)", val: `${r.toFixed(2)}` }, { label: "dr/dθ", val: `${dr.toFixed(2)}` }, { label: "Slope dy/dx", val: `${slope.toFixed(2)}` }],
                preds: [{ label: "dy/dx", val: `${slope.toFixed(2)}` }, { label: "To Origin?", val: dr < 0 ? "Moving Toward!" : "Moving Away!" }],
                eq: `x = r cosθ, y = r sinθ ⇒ dy/dx = ${slope.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const lim = p.a * 2.2 + 0.5;
                  const pl = g.makePlane(-lim, lim * 1.4, -lim, lim);
                  const pts = [];
                  for (let i = 0; i <= 180; i++) { const t = (i / 180) * Math.PI * 2; const rv = p.a * (1 + Math.cos(t)); pts.push([rv * Math.cos(t), rv * Math.sin(t)]); }
                  pl.poly(pts, null, "#2563eb", 2.8);
                  const px = r * Math.cos(th), py = r * Math.sin(th);
                  pl.lineThrough(px, py, slope, "#ea580c", 2.4);
                  pl.dot(px, py, "#dc2626", 7);
                  g.pill(`Cardioid at θ=${p.thDeg}°: dr/dθ = ${dr.toFixed(2)} (toward origin!), dy/dx = ${slope.toFixed(2)}`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([2, 3], [1.5, 2, 3, 4], [1.5, 2.5, 3.5, 4], p.a), thDeg: pickD([60, 90], [30, 60, 90, 120], [40, 70, 110, 140], p.thDeg) }),
          },
          {
            code: "C9-R-03",
            name: "Polar Area (A = ½ ∫ r² dθ)",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 2 };
              // Cardioid r = a(1 + cos θ), full area = (3/2)π a^2
              const area = 1.5 * Math.PI * p.a * p.a;
              return {
                title: "[BC] Polar Area Integral — A = ½ ∫ [r(θ)]² dθ (Circular Sectors!)",
                params: p,
                sliders: [{ key: "a", label: "Cardioid Size (a)", unit: "", min: 1, max: 4, step: 0.5 }],
                promptHTML: `<p>Find the total area enclosed by the cardioid <strong>r = ${p.a}(1 + cos θ)</strong> on <strong>[0, 2π]</strong> by summing tiny pizza slices of area <strong>½ r² dθ</strong>!</p>`,
                quiz: {
                  promptHTML: `What factor sits in front of the Polar Area integral <strong>∫<sub>α</sub><sup>β</sup> [r(θ)]² dθ</strong>?`,
                  options: [
                    { label: "π", correct: false },
                    { label: "1/2 (from sector area ½r²Δθ!)", correct: true },
                    { label: "2π", correct: false },
                    { label: "1", correct: false },
                  ],
                  correctMsg: "Spot on! Never forget the 1/2 in A = ½ ∫ r² dθ (it comes from circular sector area ½r²θ)!",
                  wrongMsg: "A circular wedge of radius r and angle dθ has area ½ r² dθ → ALWAYS include 1/2!",
                },
                solHTML: `<p class="mono-block">A = ½ ∫<sub>0</sub><sup>2π</sup> [${p.a}(1 + cos θ)]² dθ = (3/2)π(${p.a})² = <strong>${(1.5 * p.a * p.a).toFixed(2)}π ≈ ${area.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Formula", val: "½ ∫₀^{2π} r² dθ" }, { label: "Exact (π)", val: `${(1.5 * p.a * p.a).toFixed(2)}π` }, { label: "Decimal", val: `${area.toFixed(2)}` }],
                preds: [{ label: "Cardioid Area", val: `${(1.5 * p.a * p.a).toFixed(2)}π` }, { label: "Decimal", val: `${area.toFixed(2)}` }],
                eq: `A = ½ ∫₀^{2π} [${p.a}(1+cosθ)]² dθ = ${(1.5 * p.a * p.a).toFixed(2)}π`,
                draw(g, prog) {
                  g.clear();
                  const lim = p.a * 2.2 + 0.5;
                  const pl = g.makePlane(-lim, lim * 1.4, -lim, lim);
                  const maxT = Math.max(0.15, prog * Math.PI * 2);
                  const pts = [[0, 0]];
                  for (let i = 0; i <= 160; i++) { const t = (i / 160) * maxT; const r = p.a * (1 + Math.cos(t)); pts.push([r * Math.cos(t), r * Math.sin(t)]); }
                  pl.poly(pts, "rgba(124,58,237,0.25)", "#7c3aed", 2.8);
                  g.pill(`Sweeping Polar Sectors ½r²dθ → Total Area = ${(1.5 * p.a * p.a).toFixed(2)}π`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2], [1, 2, 3, 4], [1.5, 2.5, 3.5], p.a) }),
          },
          {
            code: "C9-R-04",
            name: "AP BC FRQ: Area Between Two Polar Curves",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 3 };
              // Inside cardioid r = a(1 + cos θ) and outside circle r = a -> intersect at cos θ = 0 -> θ = ±π/2
              const area = 0.5 * numInt((t) => Math.pow(p.a * (1 + Math.cos(t)), 2) - p.a * p.a, -Math.PI / 2, Math.PI / 2);
              return {
                title: "[BC] FRQ #2 Classic — Area Inside Cardioid & Outside Circle: ½ ∫ (R² − r²) dθ",
                params: p,
                sliders: [{ key: "a", label: "Scale (a)", unit: "", min: 1, max: 5, step: 1 }],
                promptHTML: `<p><strong>Classic AP BC FRQ:</strong> Find the shaded area <strong>INSIDE r = ${p.a}(1 + cos θ)</strong> and <strong>OUTSIDE r = ${p.a}</strong>! Solve <strong>${p.a}(1 + cos θ) = ${p.a}</strong> to get intersections <strong>θ = −π/2</strong> and <strong>π/2</strong>!</p>`,
                quiz: {
                  promptHTML: `For the area <strong>inside outer curve R(θ)</strong> and <strong>outside inner curve r(θ)</strong> on [α, β], what is the integral?`,
                  options: [
                    { label: "½ ∫ (R − r)² dθ", correct: false },
                    { label: "½ ∫ (R² − r²) dθ (square each first, just like Washers!)", correct: true },
                    { label: "π ∫ (R² − r²) dθ", correct: false },
                    { label: "∫ (R − r) dθ", correct: false },
                  ],
                  correctMsg: `Spot on! ½ ∫[−π/2 → π/2] (R² − r²) dθ = ${area.toFixed(3)}!`,
                  wrongMsg: "Just like Washers: square R and r separately, then multiply by 1/2: ½ ∫ (R² − r²) dθ!",
                },
                solHTML: `<p class="mono-block">Intersections: 1 + cos θ = 1 → cos θ = 0 → θ = ±π/2<br />A = ½ ∫<sub>−π/2</sub><sup>π/2</sup> [ (${p.a}(1+cosθ))² − ${p.a}² ] dθ = <strong>${area.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "Bounds θ", val: "[−π/2, π/2]" }, { label: "Outer R", val: `${p.a}(1+cosθ)` }, { label: "Shaded Area", val: `${area.toFixed(3)}` }],
                preds: [{ label: "Exact Area", val: `${area.toFixed(3)}` }, { label: "Formula", val: "½∫(R²−r²)dθ" }],
                eq: `A = ½ ∫_{−π/2}^{π/2} (R² − r²) dθ = ${area.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const lim = p.a * 2.2 + 0.5;
                  const pl = g.makePlane(-lim, lim * 1.4, -lim, lim);
                  const outer = [], inner = [];
                  for (let i = 0; i <= 80; i++) {
                    const t = -Math.PI / 2 + (i / 80) * Math.PI;
                    const R = p.a * (1 + Math.cos(t));
                    outer.push([R * Math.cos(t), R * Math.sin(t)]);
                    inner.unshift([p.a * Math.cos(t), p.a * Math.sin(t)]);
                  }
                  pl.poly([...outer, ...inner], "rgba(124,58,237,0.28)", null);
                  const circ = [], card = [];
                  for (let i = 0; i <= 140; i++) {
                    const t = (i / 140) * Math.PI * 2;
                    circ.push([p.a * Math.cos(t), p.a * Math.sin(t)]);
                    const R = p.a * (1 + Math.cos(t));
                    card.push([R * Math.cos(t), R * Math.sin(t)]);
                  }
                  pl.poly(circ, null, "#ea580c", 2.5);
                  pl.poly(card, null, "#2563eb", 2.8);
                  g.pill(`Purple Crescent: Inside Blue Cardioid, Outside Orange Circle = ${area.toFixed(2)}`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ a: pickD([2, 3], [1, 2, 3, 4], [2, 3, 4, 5], p.a) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 10: INFINITE SEQUENCES & SERIES [BC ONLY] (11 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u10",
    num: 10,
    shortTitle: "Series & Taylor",
    title: "Infinite Sequences, Convergence Tests & Taylor Series",
    bcOnly: true,
    sections: [
      {
        id: "u10-conv",
        tabLabel: "♾️ Convergence Tests",
        label: "Convergence & Divergence Tests",
        problems: [
          {
            code: "C10-C-01",
            name: "Geometric Series (a / (1 − r))",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 4, r: 0.5 };
              const conv = Math.abs(p.r) < 1;
              const sum = conv ? p.a / (1 - p.r) : Infinity;
              return {
                title: "[BC] Geometric Series — Σ a·rⁿ = a / (1 − r) iff |r| < 1!",
                params: p,
                sliders: [
                  { key: "a", label: "First Term (a)", unit: "", min: 1, max: 8, step: 1 },
                  { key: "r", label: "Common Ratio (r)", unit: "", min: -1.1, max: 1.1, step: 0.1 },
                ],
                promptHTML: `<p>Test <strong>Σ<sub>n=0</sub><sup>∞</sup> ${p.a}(${p.r})<sup>n</sup></strong>! Slide <strong>r</strong> past ±1 to watch partial sums blow up vs. lock cleanly onto <strong>a / (1 − r)</strong>!</p>`,
                quiz: {
                  promptHTML: `What is the exact sum of the geometric series <strong>Σ<sub>n=1</sub><sup>∞</sup> 6 · (1/3)ⁿ</strong> (watch the starting index n = 1!)?`,
                  options: [
                    { label: "9 (= 6 / (1 − 1/3))", correct: false },
                    { label: "3 (First term at n=1 is 6(1/3) = 2 → 2 / (2/3) = 3!)", correct: true },
                    { label: "2", correct: false },
                    { label: "Diverges", correct: false },
                  ],
                  correctMsg: "Classic BC trap crushed! ALWAYS plug the starting index (n=1) in to get the TRUE first term a₁ = 2!",
                  wrongMsg: "Watch n = 1! First term is 6·(1/3)¹ = 2, NOT 6 → Sum = 2 / (1 − 1/3) = 3!",
                },
                solHTML: `<p class="mono-block">Ratio |r| = |${p.r}| ${conv ? "&lt; 1 ⇒ <strong>CONVERGES</strong>" : "&ge; 1 ⇒ <strong>DIVERGES!</strong>"}<br />${conv ? `Exact Sum = ${p.a} / (1 − (${p.r})) = <strong>${sum.toFixed(3)}</strong>` : "Partial sums never settle to a finite limit!"}</p>`,
                telemetry: () => [{ label: "|r|", val: `${Math.abs(p.r).toFixed(2)}` }, { label: "Status", val: conv ? "CONVERGES" : "DIVERGES" }, { label: "Exact Sum", val: conv ? `${sum.toFixed(3)}` : "Diverges" }],
                preds: [{ label: "Exact Sum", val: conv ? `${sum.toFixed(3)}` : "Diverges" }, { label: "Rule", val: "|r| < 1" }],
                eq: conv ? `Σ ${p.a}(${p.r})ⁿ = ${p.a}/(1−${p.r}) = ${sum.toFixed(3)}` : `|r| = ${Math.abs(p.r).toFixed(1)} ≥ 1 ⇒ Diverges!`,
                draw(g, prog) {
                  g.clear();
                  const N = Math.max(2, Math.round(2 + prog * 12));
                  let s = 0;
                  const pts = [];
                  for (let n = 0; n < N; n++) { s += p.a * Math.pow(p.r, n); pts.push([n, s]); }
                  const yTop = conv ? Math.max(sum * 1.35, p.a * 1.5) : Math.max(15, Math.abs(s) * 1.2);
                  const pl = g.makePlane(-0.5, 14.5, conv ? Math.min(-2, sum - 2) : -yTop, yTop);
                  if (conv) pl.hline(sum, "#059669");
                  pts.forEach(([n, sv]) => pl.dot(n, sv, conv ? "#2563eb" : "#dc2626", 6));
                  pl.poly(pts, null, conv ? "#2563eb" : "#dc2626", 2);
                  g.pill(conv ? `Partial sums S_N lock onto ${sum.toFixed(2)}!` : `|r| ≥ 1: Partial sums fail to converge!`, 450, 22, conv ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([2, 4, 6], [2, 3, 5, 6], [3, 5, 7, 8], p.a), r: pickD([0.5, -0.5], [-0.5, 0.25, 0.5, 0.8, 1.0], [-0.8, -0.4, 0.6, 0.9, 1.1], p.r) }),
          },
          {
            code: "C10-C-02",
            name: "p-Series & nth-Term Divergence Test",
            bcOnly: true,
            build(custom) {
              const p = custom || { pow: 2.0 };
              const conv = p.pow > 1;
              let s15 = 0;
              for (let n = 1; n <= 15; n++) s15 += 1 / Math.pow(n, p.pow);
              return {
                title: "[BC] p-Series (Σ 1/nᵖ Converges iff p > 1) & Harmonic Trap (p = 1)!",
                params: p,
                sliders: [{ key: "pow", label: "Exponent (p)", unit: "", min: 0.5, max: 3.0, step: 0.25 }],
                promptHTML: `<p>Inspect <strong>Σ<sub>n=1</sub><sup>∞</sup> (1 / n<sup>${p.pow}</sup>)</strong>. Even though <strong>lim<sub>n→∞</sub> (1/n) = 0</strong>, the Harmonic Series (<strong>p = 1</strong>) STILL <strong>DIVERGES</strong>!</p>`,
                quiz: {
                  promptHTML: `If <strong>lim<sub>n→∞</sub> aₙ = 0</strong>, what does the <strong>nth-Term Test</strong> prove?`,
                  options: [
                    { label: "The series converges", correct: false },
                    { label: "NOTHING — lim aₙ = 0 is INCONCLUSIVE (the nth-Term Test can ONLY prove DIVERGENCE when lim aₙ ≠ 0!)", correct: true },
                    { label: "The series diverges", correct: false },
                    { label: "The sum is 0", correct: false },
                  ],
                  correctMsg: "CRITICAL BC rule! Remember the Harmonic Series Σ 1/n: terms go to 0, yet it STILL diverges! nth-Term Test ONLY proves divergence when lim aₙ ≠ 0!",
                  wrongMsg: "Never say 'converges by nth-term test' — that doesn't exist! lim aₙ = 0 is inconclusive; lim aₙ ≠ 0 proves DIVERGENCE!",
                },
                solHTML: `<p class="mono-block">p-Series with p = ${p.pow}: ${conv ? "p &gt; 1 ⇒ <strong>CONVERGES</strong>" : "p ≤ 1 ⇒ <strong>DIVERGES</strong> (p=1 is the famous Harmonic Series!)"}<br />Partial sum S₁₅ = ${s15.toFixed(3)}</p>`,
                telemetry: () => [{ label: "p-Value", val: `${p.pow}` }, { label: "S₁₅", val: `${s15.toFixed(3)}` }, { label: "Verdict", val: conv ? "CONVERGES" : "DIVERGES" }],
                preds: [{ label: "p-Series Test", val: conv ? "CONVERGES (p>1)" : "DIVERGES (p≤1)" }, { label: "Partial S₁₅", val: `${s15.toFixed(3)}` }],
                eq: `Σ 1/n^${p.pow} ${conv ? "CONVERGES (p > 1)" : "DIVERGES (p ≤ 1)"}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 16, 0, Math.max(3, s15 + 1));
                  let s = 0;
                  const pts = [];
                  for (let n = 1; n <= 15; n++) { s += 1 / Math.pow(n, p.pow); pts.push([n, s]); pl.rect(n - 0.35, 0, n + 0.35, 1 / Math.pow(n, p.pow), conv ? "rgba(5,150,105,0.35)" : "rgba(220,38,38,0.35)", null); }
                  pl.poly(pts, null, conv ? "#059669" : "#dc2626", 3);
                  g.pill(conv ? `p = ${p.pow} > 1: Partial sum curve flattens (Converges!)` : `p = ${p.pow} ≤ 1: Partial sum climbs forever (Diverges!)`, 450, 22, conv ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ pow: pickD([1, 2], [0.5, 1, 1.5, 2, 3], [0.75, 1, 1.25, 2.25, 2.75], p.pow) }),
          },
          {
            code: "C10-C-03",
            name: "Limit Comparison & Integral Tests",
            bcOnly: true,
            build(custom) {
              const p = custom || { degTop: 1, degBot: 3 };
              const effP = p.degBot - p.degTop;
              const conv = effP > 1;
              return {
                title: "[BC] Limit Comparison Test — Strip Away Lower-Order Noise!",
                params: p,
                sliders: [
                  { key: "degTop", label: "Top Power (nᵃ)", unit: "", min: 0, max: 3, step: 1 },
                  { key: "degBot", label: "Bot Power (nᵇ)", unit: "", min: 1, max: 5, step: 1 },
                ],
                promptHTML: `<p>Test <strong>Σ (3n<sup>${p.degTop}</sup> + 2) / (n<sup>${p.degBot}</sup> + 5n + 1)</strong> by comparing with the clean p-series <strong>Σ 1 / n<sup>${effP}</sup></strong>!</p>`,
                quiz: {
                  promptHTML: `When using the <strong>Limit Comparison Test</strong> between positive series Σaₙ and Σbₙ, what proves both behave the SAME way?`,
                  options: [
                    { label: "lim (aₙ / bₙ) = 0", correct: false },
                    { label: "lim (aₙ / bₙ) = L where 0 < L < ∞ (positive and finite!)", correct: true },
                    { label: "lim (aₙ / bₙ) = ∞", correct: false },
                    { label: "aₙ = bₙ for all n", correct: false },
                  ],
                  correctMsg: "Spot on! A positive finite ratio L (like L = 3 here) proves both series converge or both diverge together!",
                  wrongMsg: "Limit Comparison Test: if lim_{n→∞} (aₙ/bₙ) = L is FINITE AND POSITIVE (0 < L < ∞), both series share the exact same fate!",
                },
                solHTML: `<p class="mono-block">Compare with bₙ = 1 / n<sup>${effP}</sup> → lim<sub>n→∞</sub> (aₙ/bₙ) = 3 (finite &amp; positive!)<br />Effective p = ${p.degBot} − ${p.degTop} = <strong>${effP}</strong> ⇒ <strong>${conv ? "CONVERGES (p > 1)" : "DIVERGES (p ≤ 1)"}</strong></p>`,
                telemetry: () => [{ label: "Effective p", val: `${effP}` }, { label: "LCT Ratio L", val: "3.00 (>0)" }, { label: "Verdict", val: conv ? "CONVERGES" : "DIVERGES" }],
                preds: [{ label: "Compare To", val: `Σ 1/n^${effP}` }, { label: "Result", val: conv ? "CONVERGES" : "DIVERGES" }],
                eq: `LCT with 1/n^${effP}: lim = 3 > 0 ⇒ ${conv ? "CONVERGES" : "DIVERGES"}`,
                draw(g) {
                  g.clear();
                  const aFn = (n) => (3 * Math.pow(n, p.degTop) + 2) / (Math.pow(n, p.degBot) + 5 * n + 1);
                  const bFn = (n) => 3 / Math.pow(n, effP);
                  const pl = g.makePlane(1, 12, 0, Math.max(1.5, Math.min(8, bFn(1) * 1.3)));
                  pl.plot(aFn, "#2563eb", 3);
                  pl.plot(bFn, "#ea580c", 2.2, [6, 4]);
                  g.pill(`Blue aₙ hugs Orange 3/n^${effP} → Same fate: ${conv ? "CONVERGES!" : "DIVERGES!"}`, 450, 22, conv ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ degTop: pickD([0, 1], [0, 1, 2], [1, 2, 3], p.degTop), degBot: pickD([2, 3], [2, 3, 4], [2, 3, 4, 5], p.degBot) }),
          },
          {
            code: "C10-C-04",
            name: "Alternating Series & Conditional vs. Absolute",
            bcOnly: true,
            build(custom) {
              const p = custom || { pow: 1.0 };
              const absConv = p.pow > 1;
              const altConv = p.pow > 0;
              return {
                title: "[BC] Alternating Series Test (AST) — Absolute vs. Conditional Convergence",
                params: p,
                sliders: [{ key: "pow", label: "Exponent (p)", unit: "", min: 0.25, max: 2.5, step: 0.25 }],
                promptHTML: `<p>Classify <strong>Σ<sub>n=1</sub><sup>∞</sup> (−1)<sup>n+1</sup> / n<sup>${p.pow}</sup></strong>! When <strong>0 &lt; p &le; 1</strong> (like the Alternating Harmonic Series p = 1), it converges <strong>CONDITIONALLY</strong>!</p>`,
                quiz: {
                  promptHTML: `What TWO conditions prove an alternating series <strong>Σ (−1)ⁿ bₙ</strong> converges by the Alternating Series Test?`,
                  options: [
                    { label: "Only lim bₙ = 0", correct: false },
                    { label: "bₙ is positive, DECREASING (b_{n+1} ≤ bₙ), AND lim_{n→∞} bₙ = 0!", correct: true },
                    { label: "Σ bₙ converges", correct: false },
                    { label: "b₁ < 1", correct: false },
                  ],
                  correctMsg: "Perfect BC justification! State BOTH: terms decrease in magnitude AND lim bₙ = 0!",
                  wrongMsg: "AST needs two checks on bₙ > 0: (1) decreasing (b_{n+1} ≤ bₙ) and (2) lim bₙ = 0!",
                },
                solHTML: `<p class="mono-block">AST: 1/n<sup>${p.pow}</sup> decreases to 0 ⇒ Converges!<br />Absolute test Σ|aₙ| = Σ 1/n<sup>${p.pow}</sup>: ${absConv ? "p &gt; 1 ⇒ <strong>ABSOLUTELY CONVERGENT</strong>" : "p ≤ 1 ⇒ <strong>CONDITIONALLY CONVERGENT!</strong>"}</p>`,
                telemetry: () => [{ label: "Exponent p", val: `${p.pow}` }, { label: "AST?", val: altConv ? "Converges!" : "Diverges" }, { label: "Type", val: absConv ? "Absolute" : "Conditional!" }],
                preds: [{ label: "Classification", val: absConv ? "Absolute Conv" : "Conditional Conv" }, { label: "At p = 1", val: "ln(2) ≈ 0.693" }],
                eq: `Σ (−1)^(n+1)/n^${p.pow}: ${absConv ? "Absolutely" : "Conditionally"} Convergent`,
                draw(g) {
                  g.clear();
                  let s = 0;
                  const pts = [];
                  for (let n = 1; n <= 16; n++) { s += (n % 2 === 1 ? 1 : -1) / Math.pow(n, p.pow); pts.push([n, s]); }
                  const pl = g.makePlane(0, 17, 0, 1.3);
                  pl.poly(pts, null, "#7c3aed", 2.6);
                  pts.forEach(([n, sv]) => pl.dot(n, sv, n % 2 === 1 ? "#2563eb" : "#ea580c", 5));
                  g.pill(`Zig-zagging partial sums squeeze in! (${absConv ? "Absolute" : "Conditional"} Convergence)`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ pow: pickD([1, 2], [0.5, 1, 1.5, 2], [0.25, 0.75, 1, 1.25, 2.25], p.pow) }),
          },
        ],
      },
      {
        id: "u10-pow",
        tabLabel: "🎯 Ratio Test & Power Series",
        label: "Ratio Test & Interval of Convergence",
        problems: [
          {
            code: "C10-P-01",
            name: "Ratio Test (lim |a_{n+1}/a_n| < 1)",
            bcOnly: true,
            build(custom) {
              const p = custom || { r: 2, d: 3 };
              // Σ (r^n * n) / d^n -> L = r/d
              const L = p.r / p.d;
              const conv = L < 1;
              return {
                title: "[BC] The Ratio Test — #1 Tool for Factorials & Exponentials!",
                params: p,
                sliders: [
                  { key: "r", label: "Top Base (rⁿ)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "d", label: "Bot Base (dⁿ)", unit: "", min: 1, max: 6, step: 1 },
                ],
                promptHTML: `<p>Apply the <strong>Ratio Test</strong> to <strong>Σ (n · ${p.r}<sup>n</sup>) / ${p.d}<sup>n</sup></strong>! Compute <strong>L = lim<sub>n→∞</sub> |a<sub>n+1</sub> / a<sub>n</sub>| = ${p.r}/${p.d}</strong>!</p>`,
                quiz: {
                  promptHTML: `When the Ratio Test gives <strong>L = 1</strong>, what is the conclusion?`,
                  options: [
                    { label: "Converges", correct: false },
                    { label: "Diverges", correct: false },
                    { label: "INCONCLUSIVE (use p-series, AST, or Comparison instead!)", correct: true },
                    { label: "Sum equals 1", correct: false },
                  ],
                  correctMsg: "Spot on! L < 1 ⇒ Converges Absolutely · L > 1 ⇒ Diverges · L = 1 ⇒ Inconclusive (that's why we test power-series endpoints separately)!",
                  wrongMsg: "Ratio Test verdicts: L < 1 converges, L > 1 diverges, L = 1 is INCONCLUSIVE!",
                },
                solHTML: `<p class="mono-block">lim<sub>n→∞</sub> |a<sub>n+1</sub>/a<sub>n</sub>| = lim [(n+1)/n] · (${p.r}/${p.d}) = <strong>${L.toFixed(3)}</strong><br />Verdict: <strong>${L < 1 ? "L < 1 ⇒ Converges Absolutely!" : L > 1 ? "L > 1 ⇒ Diverges!" : "L = 1 (Inconclusive — here diverges by nth-term!)"}</strong></p>`,
                telemetry: () => [{ label: "Ratio L", val: `${L.toFixed(3)}` }, { label: "Compare to 1", val: L < 1 ? "L < 1" : L > 1 ? "L > 1" : "L = 1" }, { label: "Verdict", val: conv ? "CONVERGES!" : "DIVERGES!" }],
                preds: [{ label: "Limit L", val: `${L.toFixed(3)}` }, { label: "Result", val: conv ? "Converges Abs" : "Diverges" }],
                eq: `L = lim |a_{n+1}/a_n| = ${p.r}/${p.d} = ${L.toFixed(3)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(1, 15, 0, Math.max(2, L + 0.8));
                  pl.hline(1, "#dc2626");
                  pl.plot((n) => ((n + 1) / n) * L, "#2563eb", 3);
                  g.pill(`Ratio |a_{n+1}/a_n| → L = ${L.toFixed(2)} (${conv ? "Below Red Line 1 ⇒ Converges!" : "≥ 1 ⇒ Diverges!"})`, 450, 22, conv ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ r: pickD([1, 2, 4], [1, 2, 3, 5], [2, 3, 4, 5, 6], p.r), d: pickD([2, 3], [2, 3, 4, 5], [2, 3, 4, 5, 6], p.d) }),
          },
          {
            code: "C10-P-02",
            name: "AP BC FRQ #6: Radius & Interval of Convergence",
            bcOnly: true,
            build(custom) {
              const p = custom || { c: 3, R: 2 };
              const lo = p.c - p.R, hi = p.c + p.R;
              return {
                title: "[BC] FRQ #6 Classic — Interval of Convergence: Σ (x − c)ⁿ / (n · Rⁿ)",
                params: p,
                sliders: [
                  { key: "c", label: "Center (c)", unit: "", min: -2, max: 5, step: 1 },
                  { key: "R", label: "Radius (R)", unit: "", min: 1, max: 4, step: 1 },
                ],
                promptHTML: `<p><strong>Guaranteed AP BC FRQ #6 Part:</strong> Find the Radius &amp; <strong>Interval of Convergence</strong> for <strong>Σ<sub>n=1</sub><sup>∞</sup> (x − ${p.c})<sup>n</sup> / (n · ${p.R}<sup>n</sup>)</strong> — DON&rsquo;T forget to test BOTH endpoints!</p>`,
                quiz: {
                  promptHTML: `For <strong>Σ (x − ${p.c})ⁿ / (n · ${p.R}ⁿ)</strong>, what happens at the left endpoint (x = ${lo}) vs. right endpoint (x = ${hi})?`,
                  options: [
                    { label: `Both endpoints converge: [${lo}, ${hi}]`, correct: false },
                    { label: `Left x = ${lo} converges (Alt Harmonic), Right x = ${hi} diverges (Harmonic) → [${lo}, ${hi})!`, correct: true },
                    { label: `Both endpoints diverge: (${lo}, ${hi})`, correct: false },
                    { label: `Right converges, Left diverges: (${lo}, ${hi}]`, correct: false },
                  ],
                  correctMsg: `5-Score BC precision! At x=${lo} we get Σ(−1)ⁿ/n (converges by AST); at x=${hi} we get Σ1/n (diverges Harmonic) → [${lo}, ${hi})!`,
                  wrongMsg: `Plug in x=${lo}: (−${p.R})ⁿ/(n·${p.R}ⁿ) = (−1)ⁿ/n (AST converges!). Plug in x=${hi}: +1/n (Harmonic diverges!) → [${lo}, ${hi})!`,
                },
                solHTML: `<p class="mono-block">Ratio Test: |x − ${p.c}| / ${p.R} &lt; 1 ⇒ Radius <strong>R = ${p.R}</strong>, open interval (${lo}, ${hi})<br />x = ${lo}: Σ (−1)ⁿ/n (Converges by AST!) · x = ${hi}: Σ 1/n (Diverges Harmonic!)<br />Interval of Convergence: <strong>[${lo}, ${hi})</strong></p>`,
                telemetry: () => [{ label: "Center c", val: `${p.c}` }, { label: "Radius R", val: `${p.R}` }, { label: "Interval", val: `[${lo}, ${hi})` }],
                preds: [{ label: "Radius R", val: `${p.R}` }, { label: "Interval", val: `[${lo}, ${hi})` }],
                eq: `|x − ${p.c}| < ${p.R} + Endpoints ⇒ [${lo}, ${hi})`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(lo - 2, hi + 2, -2, 2);
                  pl.poly([[lo, 0], [hi, 0]], null, "#059669", 7);
                  pl.dot(p.c, 0, "#2563eb", 7);
                  pl.dot(lo, 0, "#059669", 8, false);
                  pl.dot(hi, 0, "#dc2626", 8, true);
                  g.pill(`Center c=${p.c}, Radius R=${p.R} → Interval [${lo} (solid), ${hi} (open))`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ c: pickD([0, 2, 3], [-1, 1, 3, 4], [-2, 1, 4, 5], p.c), R: pickD([1, 2], [1, 2, 3], [2, 3, 4], p.R) }),
          },
          {
            code: "C10-P-03",
            name: "Build Power Series from 1/(1 − x)",
            bcOnly: true,
            build(custom) {
              const p = custom || { a: 2, k: 2 };
              // f(x) = a / (1 + k*x^2) = a * Σ (-k)^n x^(2n), R = 1/sqrt(k)
              const R = 1 / Math.sqrt(p.k);
              return {
                title: "[BC] Geometric Power Series Tricks — Substitute into a / (1 − r)!",
                params: p,
                sliders: [
                  { key: "a", label: "Numerator (a)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "k", label: "Ratio Coeff (k)", unit: "", min: 1, max: 4, step: 1 },
                ],
                promptHTML: `<p>Write <strong>f(x) = ${p.a} / (1 + ${p.k}x²)</strong> as a Maclaurin series by plugging <strong>r = −${p.k}x²</strong> into <strong>a / (1 − r) = Σ a·rⁿ</strong>!</p>`,
                quiz: {
                  promptHTML: `What is the Radius of Convergence of <strong>1 / (1 + 4x²) = Σ (−4x²)ⁿ</strong>?`,
                  options: [
                    { label: "R = 4", correct: false },
                    { label: "R = 1/2 (from |−4x²| < 1 ⇒ x² < 1/4 ⇒ |x| < 1/2!)", correct: true },
                    { label: "R = 1/4", correct: false },
                    { label: "R = ∞", correct: false },
                  ],
                  correctMsg: "Spot on! Solve |r| < 1 → 4x² < 1 → |x| < 1/2!",
                  wrongMsg: "Geometric series converges iff |r| < 1: |−4x²| < 1 → x² < 1/4 → |x| < 1/2!",
                },
                solHTML: `<p class="mono-block">${p.a} / (1 − (−${p.k}x²)) = ${p.a} − ${p.a * p.k}x² + ${p.a * p.k * p.k}x⁴ − … = Σ ${p.a}(−${p.k})ⁿ x<sup>2n</sup><br />Converges for |−${p.k}x²| &lt; 1 → <strong>R = 1/√${p.k} ≈ ${R.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "First 3 Terms", val: `${p.a} − ${p.a * p.k}x² + ${p.a * p.k * p.k}x⁴` }, { label: "Radius R", val: `${R.toFixed(3)}` }, { label: "Ratio r", val: `−${p.k}x²` }],
                preds: [{ label: "Radius R", val: `${R.toFixed(3)}` }, { label: "General Term", val: `${p.a}(−${p.k})ⁿx^(2n)` }],
                eq: `${p.a}/(1+${p.k}x²) = Σ ${p.a}(−${p.k})ⁿ x^(2n) · |x| < ${R.toFixed(2)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-1.2, 1.2, -1, p.a + 1.5);
                  pl.vline(-R, "#dc2626"); pl.vline(R, "#dc2626");
                  pl.plot((x) => p.a / (1 + p.k * x * x), "#2563eb", 3);
                  pl.plot((x) => p.a * (1 - p.k * x * x + Math.pow(p.k * x * x, 2) - Math.pow(p.k * x * x, 3)), "#ea580c", 2.4, [6, 4]);
                  g.pill(`Orange 6th-deg series matches Blue curve inside |x| < ${R.toFixed(2)}!`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2, 3], [1, 2, 4, 5], [2, 3, 5, 6], p.a), k: pickD([1, 4], [1, 2, 4], [2, 3, 4], p.k) }),
          },
        ],
      },
      {
        id: "u10-taylor",
        tabLabel: "✨ Taylor Series & Error Bounds",
        label: "Taylor Polynomials & Error Bounds",
        problems: [
          {
            code: "C10-T-01",
            name: "Taylor Polynomials Hugging sin(x)",
            bcOnly: true,
            build(custom) {
              const p = custom || { terms: 3, xEval: 1.5 };
              const poly = (x) => {
                let s = 0;
                for (let k = 0; k < p.terms; k++) {
                  const deg = 2 * k + 1;
                  s += (k % 2 === 0 ? 1 : -1) * Math.pow(x, deg) / fact(deg);
                }
                return s;
              };
              const approx = poly(p.xEval);
              const exact = Math.sin(p.xEval);
              const deg = 2 * p.terms - 1;
              return {
                title: "[BC] Maclaurin Polynomial for sin(x) — Watch Higher Degrees Wrap Around sin(x)!",
                params: p,
                sliders: [
                  { key: "terms", label: "Nonzero Terms", unit: "", min: 1, max: 6, step: 1 },
                  { key: "xEval", label: "Check x", unit: "rad", min: 0.2, max: 3.5, step: 0.1 },
                ],
                promptHTML: `<p><strong>Must-Memorize Maclaurin Series:</strong> <strong>sin(x) = x − x³/3! + x⁵/5! − x⁷/7! + …</strong> (odd powers!). Slide the term count up and watch P<sub>${deg}</sub>(x) wrap tighter around sin(x)!</p>`,
                quiz: {
                  promptHTML: `What is the general term of the Maclaurin series for <strong>cos(x)</strong>?`,
                  options: [
                    { label: "(−1)ⁿ x^(2n+1) / (2n+1)!", correct: false },
                    { label: "(−1)ⁿ x^(2n) / (2n)! (even powers: 1 − x²/2! + x⁴/4! − …)", correct: true },
                    { label: "xⁿ / n!", correct: false },
                    { label: "(−1)ⁿ xⁿ / n", correct: false },
                  ],
                  correctMsg: "Essential BC memory bank: cos(x) is EVEN → (−1)ⁿx^(2n)/(2n)!; sin(x) is ODD → (−1)ⁿx^(2n+1)/(2n+1)!; eˣ is ALL → xⁿ/n!!",
                  wrongMsg: "cos(x) is an EVEN function, so it has ONLY even powers: 1 − x²/2! + x⁴/4! − … = (−1)ⁿ x^(2n)/(2n)!!",
                },
                solHTML: `<p class="mono-block">Degree-${deg} polynomial P<sub>${deg}</sub>(${p.xEval}) = <strong>${approx.toFixed(5)}</strong><br />Exact sin(${p.xEval}) = <strong>${exact.toFixed(5)}</strong> · Actual Error = <strong>${Math.abs(exact - approx).toFixed(5)}</strong></p>`,
                telemetry: () => [{ label: `P_${deg}(x)`, val: `${approx.toFixed(5)}` }, { label: "Exact sin(x)", val: `${exact.toFixed(5)}` }, { label: "|Error|", val: `${Math.abs(exact - approx).toFixed(5)}` }],
                preds: [{ label: `Degree ${deg}`, val: `${approx.toFixed(4)}` }, { label: "Exact sin", val: `${exact.toFixed(4)}` }],
                eq: `sin(x) = Σ (−1)ⁿ x^(2n+1) / (2n+1)! (R = ∞)`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-5, 5, -2.5, 2.5);
                  pl.plot((x) => Math.sin(x), "#2563eb", 3);
                  pl.plot(poly, "#ea580c", 2.6, [6, 4]);
                  pl.dot(p.xEval, approx, "#ea580c", 6);
                  pl.dot(p.xEval, exact, "#2563eb", 6);
                  g.pill(`Blue: sin(x) · Orange dashed: Degree-${deg} Taylor P_${deg}(x) (Error = ${Math.abs(exact - approx).toFixed(4)})`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ terms: pickD([2, 3], [2, 3, 4], [3, 4, 5, 6], p.terms), xEval: pickD([0.5, 1.0], [1.0, 1.5, 2.0], [1.8, 2.4, 2.8, 3.2], p.xEval) }),
          },
          {
            code: "C10-T-02",
            name: "Taylor Formula & eˣ / ln(1+x) Series",
            bcOnly: true,
            build(custom) {
              const p = custom || { deg: 3, xEval: 1.0 };
              const poly = (x) => {
                let s = 0;
                for (let n = 0; n <= p.deg; n++) s += Math.pow(x, n) / fact(n);
                return s;
              };
              const approx = poly(p.xEval);
              const exact = Math.exp(p.xEval);
              return {
                title: "[BC] Taylor Coefficient Formula — cₙ = f⁽ⁿ⁾(c) / n! (Maclaurin for eˣ)",
                params: p,
                sliders: [
                  { key: "deg", label: "Degree (n)", unit: "", min: 1, max: 6, step: 1 },
                  { key: "xEval", label: "Evaluate x", unit: "", min: -1.5, max: 2.0, step: 0.25 },
                ],
                promptHTML: `<p>Every Taylor polynomial is built from <strong>P(x) = Σ [ f<sup>(n)</sup>(c) / n! ] (x − c)<sup>n</sup></strong>. Watch degree-${p.deg} Maclaurin <strong>1 + x + x²/2! + …</strong> approximate <strong>e<sup>${p.xEval}</sup></strong>!</p>`,
                quiz: {
                  promptHTML: `If the coefficient of <strong>(x − 2)³</strong> in the Taylor series for f about x = 2 is <strong>5</strong>, what is <strong>f'''(2)</strong>?`,
                  options: [
                    { label: "5", correct: false },
                    { label: "30 (= 5 × 3! because coeff is f'''(2)/3!!)", correct: true },
                    { label: "5 / 6", correct: false },
                    { label: "15", correct: false },
                  ],
                  correctMsg: "Classic AP BC MCQ! Coefficient c₃ = f'''(2)/3! = 5 ⇒ f'''(2) = 5 × 6 = 30!",
                  wrongMsg: "Set f'''(2) / 3! = 5 → multiply by 3! = 6 to get f'''(2) = 30!",
                },
                solHTML: `<p class="mono-block">e<sup>x</sup> = 1 + x + x²/2! + x³/3! + … (all derivatives at 0 equal 1!)<br />P<sub>${p.deg}</sub>(${p.xEval}) = <strong>${approx.toFixed(4)}</strong> vs. Exact e<sup>${p.xEval}</sup> = <strong>${exact.toFixed(4)}</strong></p>`,
                telemetry: () => [{ label: `P_${p.deg}(x)`, val: `${approx.toFixed(4)}` }, { label: "Exact e^x", val: `${exact.toFixed(4)}` }, { label: "Error", val: `${Math.abs(exact - approx).toFixed(4)}` }],
                preds: [{ label: `P_${p.deg}(${p.xEval})`, val: `${approx.toFixed(4)}` }, { label: "Exact e^x", val: `${exact.toFixed(4)}` }],
                eq: `c_n = f^(n)(c) / n! · eˣ = Σ xⁿ/n!`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-2, 2.5, -0.5, 10);
                  pl.plot((x) => Math.exp(x), "#2563eb", 3);
                  pl.plot(poly, "#059669", 2.6, [6, 4]);
                  pl.dot(p.xEval, approx, "#059669", 6);
                  pl.dot(p.xEval, exact, "#2563eb", 6);
                  g.pill(`Blue: eˣ · Green dashed: Degree-${p.deg} Maclaurin P_${p.deg}(x)`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ deg: pickD([2, 3], [2, 3, 4], [3, 4, 5, 6], p.deg), xEval: pickD([0.5, 1.0], [-1, 0.5, 1, 1.5], [-1.25, 0.75, 1.25, 1.75], p.xEval) }),
          },
          {
            code: "C10-T-03",
            name: "AP BC FRQ #6: Alternating Series Error Bound",
            bcOnly: true,
            build(custom) {
              const p = custom || { N: 4, x: 0.5 };
              // ln(1 + x) = Σ_{n=1}^∞ (-1)^(n+1) x^n / n for |x| <= 1
              let approx = 0;
              for (let n = 1; n <= p.N; n++) approx += (n % 2 === 1 ? 1 : -1) * Math.pow(p.x, n) / n;
              const exact = Math.log(1 + p.x);
              const bound = Math.pow(p.x, p.N + 1) / (p.N + 1);
              return {
                title: "[BC] FRQ #6 Guaranteed — Alternating Series Error Bound |Error| ≤ |First Omitted Term|!",
                params: p,
                sliders: [
                  { key: "N", label: "Terms Used (N)", unit: "", min: 2, max: 7, step: 1 },
                  { key: "x", label: "Input x ∈ (0,1]", unit: "", min: 0.2, max: 1.0, step: 0.1 },
                ],
                promptHTML: `<p><strong>Guaranteed BC FRQ #6:</strong> Approximate <strong>ln(1 + ${p.x})</strong> using the first <strong>${p.N} terms</strong> of <strong>x − x²/2 + x³/3 − …</strong>. The error is strictly less than the magnitude of the <strong>first omitted term</strong>: <strong>|a<sub>${p.N + 1}</sub>| = ${bound.toFixed(5)}</strong>!</p>`,
                quiz: {
                  promptHTML: `For a convergent alternating series whose terms decrease in magnitude to 0, what guarantees the error bound <strong>|S − Sₙ| ≤ |aₙ₊₁|</strong>?`,
                  options: [
                    { label: "Lagrange's formula", correct: false },
                    { label: "Alternating Series Error Bound (error ≤ magnitude of the FIRST OMITTED term!)", correct: true },
                    { label: "Ratio Test", correct: false },
                    { label: "Mean Value Theorem", correct: false },
                  ],
                  correctMsg: `Spot on! Actual error (${Math.abs(exact - approx).toFixed(5)}) is guaranteed ≤ |first omitted term| (${bound.toFixed(5)})!`,
                  wrongMsg: "For alternating series with decreasing |aₙ| → 0, the Alternating Series Error Bound says |Error| ≤ |first unused term|!",
                },
                solHTML: `<p class="mono-block">Approx S<sub>${p.N}</sub> = ${approx.toFixed(5)} · Exact ln(1+${p.x}) = ${exact.toFixed(5)}<br />Actual |Error| = <strong>${Math.abs(exact - approx).toFixed(5)}</strong> &le; First Omitted Term |a<sub>${p.N + 1}</sub>| = <strong>${bound.toFixed(5)}</strong> ✓</p>`,
                telemetry: () => [{ label: "Actual |Error|", val: `${Math.abs(exact - approx).toFixed(5)}` }, { label: "Bound |a_{N+1}|", val: `${bound.toFixed(5)}` }, { label: "Check", val: "Actual ≤ Bound ✓" }],
                preds: [{ label: "Error Bound", val: `≤ ${bound.toFixed(5)}` }, { label: "Actual Error", val: `${Math.abs(exact - approx).toFixed(5)}` }],
                eq: `|S − S_${p.N}| ≤ |a_${p.N + 1}| = ${bound.toFixed(5)}`,
                draw(g) {
                  g.clear();
                  let s = 0;
                  const pts = [];
                  for (let n = 1; n <= p.N + 2; n++) { s += (n % 2 === 1 ? 1 : -1) * Math.pow(p.x, n) / n; pts.push([n, s]); }
                  const pl = g.makePlane(0.5, p.N + 2.5, Math.max(0, exact - 0.35), exact + 0.35);
                  pl.hline(exact, "#059669");
                  pl.hline(approx + bound, "#dc2626", [4, 4]);
                  pl.hline(approx - bound, "#dc2626", [4, 4]);
                  pl.poly(pts, null, "#2563eb", 2.6);
                  pts.forEach(([n, sv]) => pl.dot(n, sv, "#2563eb", 5));
                  g.pill(`Green Exact Value sits strictly inside Red ±|a_${p.N + 1}| Error Band!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ N: pickD([2, 3], [3, 4, 5], [4, 5, 6, 7], p.N), x: pickD([0.5, 1.0], [0.4, 0.5, 0.8], [0.3, 0.6, 0.7, 0.9], p.x) }),
          },
          {
            code: "C10-T-04",
            name: "AP BC FRQ #6: Lagrange Error Bound!",
            bcOnly: true,
            build(custom) {
              const p = custom || { deg: 3, x: 0.5, M: 3 };
              // |R_n(x)| <= M * |x|^(n+1) / (n+1)!
              const lagrange = (p.M * Math.pow(Math.abs(p.x), p.deg + 1)) / fact(p.deg + 1);
              return {
                title: "[BC] FRQ #6 Boss Level — Lagrange Error Bound: |Rₙ(x)| ≤ M |x − c|ⁿ⁺¹ / (n+1)!",
                params: p,
                sliders: [
                  { key: "deg", label: "Poly Degree (n)", unit: "", min: 2, max: 5, step: 1 },
                  { key: "x", label: "Distance |x − c|", unit: "", min: 0.1, max: 1.0, step: 0.1 },
                  { key: "M", label: "Max |f^(n+1)| (M)", unit: "", min: 1, max: 12, step: 1 },
                ],
                promptHTML: `<p><strong>Most Feared BC FRQ #6 Part (Made Easy!):</strong> A degree-<strong>${p.deg}</strong> Taylor polynomial centered at c approximates f(x) at distance <strong>|x − c| = ${p.x}</strong>, where <strong>|f<sup>(${p.deg + 1})</sup>(z)| &le; ${p.M}</strong> on the interval.</p>
                  <p class="prompt-question"><strong>Plug into the next term&rsquo;s skeleton:</strong> <strong>|R<sub>${p.deg}</sub>(x)| &le; (${p.M})(${p.x})<sup>${p.deg + 1}</sup> / ${p.deg + 1}! = ${lagrange.toFixed(6)}</strong>!</p>`,
                quiz: {
                  promptHTML: `In the Lagrange Error Bound <strong>|Rₙ(x)| ≤ M |x − c|ⁿ⁺¹ / (n+1)!</strong>, what is <strong>M</strong>?`,
                  options: [
                    { label: "Max of |f(z)| on the interval", correct: false },
                    { label: "Max of the (n + 1)-th derivative |f^(n+1)(z)| between c and x!", correct: true },
                    { label: "The nth term of the series", correct: false },
                    { label: "The radius of convergence", correct: false },
                  ],
                  correctMsg: `5-Score BC mastery! Think of Lagrange as the '(n+1)-th Taylor term with f^(n+1)(c) replaced by its worst-case max M on the interval'!`,
                  wrongMsg: "M is the maximum magnitude of the NEXT derivative |f^(n+1)(z)| on the closed interval between c and x!",
                },
                solHTML: `<p class="mono-block">|R<sub>${p.deg}</sub>(x)| ≤ M · |x − c|<sup>${p.deg + 1}</sup> / (${p.deg + 1})!<br />= (${p.M})(${p.x})<sup>${p.deg + 1}</sup> / ${fact(p.deg + 1)} = <strong>${lagrange.toFixed(6)}</strong></p>`,
                telemetry: () => [{ label: "(n + 1)!", val: `${fact(p.deg + 1)}` }, { label: "M·|x−c|^(n+1)", val: `${(p.M * Math.pow(p.x, p.deg + 1)).toFixed(4)}` }, { label: "Lagrange Bound", val: `≤ ${lagrange.toFixed(6)}` }],
                preds: [{ label: "Lagrange Bound", val: `${lagrange.toFixed(6)}` }, { label: "Next Deriv Ord", val: `${p.deg + 1}-th` }],
                eq: `|R_${p.deg}(x)| ≤ ${p.M}(${p.x})^${p.deg + 1} / ${p.deg + 1}! = ${lagrange.toFixed(6)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 1.05, 0, Math.max(0.05, (p.M * Math.pow(1, p.deg + 1)) / fact(p.deg + 1) * 1.15));
                  pl.plot((x) => (p.M * Math.pow(x, p.deg + 1)) / fact(p.deg + 1), "#dc2626", 3);
                  pl.dot(p.x, lagrange, "#2563eb", 7);
                  g.pill(`Lagrange Bound shrinks steeply as |x−c|→0: at ${p.x}, |R_${p.deg}| ≤ ${lagrange.toFixed(5)}`, 450, 22, "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ deg: pickD([2, 3], [2, 3, 4], [3, 4, 5], p.deg), x: pickD([0.5, 1.0], [0.2, 0.5, 0.8], [0.3, 0.4, 0.6, 0.9], p.x), M: pickD([1, 2, 4], [2, 3, 6, 8], [3, 5, 9, 12], p.M) }),
          },
          {
            code: "C10-T-05",
            name: "Term-by-Term Series Integration (ln(1+x), arctan) [BC]",
            bcOnly: true,
            build(custom) {
              const p = custom || { x: 0.6, terms: 4 };
              // ln(1+x) = ∫ 1/(1+t) dt = x - x^2/2 + x^3/3 - x^4/4 + ...
              const approx = (x) => {
                let s = 0;
                for (let n = 1; n <= p.terms; n++) s += ((n % 2 === 1 ? 1 : -1) * Math.pow(x, n)) / n;
                return s;
              };
              const exact = Math.log(1 + p.x);
              const val = approx(p.x);
              const nextBound = Math.pow(Math.abs(p.x), p.terms + 1) / (p.terms + 1);
              return {
                title: "[BC] AP FRQ #6 Classic — Integrate 1/(1+x) Term-by-Term to Build ln(1+x)!",
                params: p,
                sliders: [
                  { key: "x", label: "Evaluate at x", unit: "", min: -0.7, max: 0.9, step: 0.1 },
                  { key: "terms", label: "Number of Terms", unit: "", min: 2, max: 6, step: 1 },
                ],
                promptHTML: `<p><strong>Guaranteed BC FRQ #6 Move:</strong> Start from geometric series <strong>1/(1 + t) = 1 − t + t² − t³ + …</strong> and integrate term-by-term from 0 to x to derive <strong>ln(1 + x) = x − x²/2 + x³/3 − …</strong>! Check accuracy at <strong>x = ${p.x}</strong>.</p>`,
                quiz: {
                  promptHTML: `When you integrate <strong>1/(1 + t) = Σ (−1)ⁿ tⁿ</strong> (which converges on (−1, 1)) to obtain <strong>ln(1 + x) = Σ (−1)ⁿ⁻¹ xⁿ / n</strong>, what happens to the Radius of Convergence R?`,
                  options: [
                    { label: "R stays EXACTLY the same (R = 1), though endpoints must be re-tested!", correct: true },
                    { label: "R doubles to 2", correct: false },
                    { label: "R shrinks to 1/2", correct: false },
                    { label: "The new series converges for all real x", correct: false },
                  ],
                  correctMsg: `100% BC Rubric! Differentiating or integrating a power series NEVER changes R (still R = 1), and for ln(1+x) the right endpoint x = 1 now converges by AST → (−1, 1]!`,
                  wrongMsg: "Term-by-term differentiation or integration preserves the exact same radius R, and you only re-check the endpoints!",
                },
                solHTML: `<p class="mono-block">1. ∫₀ˣ (1 − t + t² − t³ + …) dt = x − x²/2 + x³/3 − x⁴/4 + …<br />2. ${p.terms}-term sum at x = ${p.x}: <strong>${val.toFixed(4)}</strong> vs. exact ln(${(1 + p.x).toFixed(1)}) = <strong>${exact.toFixed(4)}</strong><br />3. Alternating error bound ≤ |x|<sup>${p.terms + 1}</sup>/${p.terms + 1} = ${nextBound.toFixed(4)}</p>`,
                telemetry: () => [
                  { label: `${p.terms}-Term Sum`, val: val.toFixed(4) },
                  { label: "Exact ln(1+x)", val: exact.toFixed(4) },
                  { label: "Actual |Err|", val: Math.abs(exact - val).toFixed(4) },
                ],
                preds: [{ label: "Series Approx", val: val.toFixed(4) }, { label: "Interval of Conv", val: "(−1, 1]" }],
                eq: `ln(1+x) = x − x²/2 + x³/3 − x⁴/4 + … (R = 1)`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-0.95, 1.3, -2, 1.2);
                  pl.plot((x) => (x > -0.99 ? Math.log(1 + x) : NaN), "#2563eb", 3, [], -0.92, 1.3);
                  pl.plot(approx, "#ea580c", 2.5, [6, 4]);
                  pl.dot(p.x, exact, "#2563eb", 6);
                  pl.dot(p.x, val, "#ea580c", 6);
                  g.pill(`Blue: ln(1+x) · Orange dashed: ${p.terms}-term integrated series · Matches inside (−1, 1]!`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ x: pickD([0.5, -0.5], [0.4, 0.6, 0.8, -0.4], [0.7, 0.9, -0.6, -0.7], p.x), terms: pickD([2, 3], [3, 4, 5], [4, 5, 6], p.terms) }),
          },
        ],
      },
    ],
  });
})();
