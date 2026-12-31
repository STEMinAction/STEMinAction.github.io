// STEMinAction — AP Calculus AB & BC Units 4–5 (20 Interactive Problems)
// Unit 4: Contextual Applications (10) · Unit 5: Analytical Applications (10)
(() => {
  const C = window.CALC_LAB;
  if (!C) return;
  const { pickD } = C;

  // =========================================================================
  // UNIT 4: CONTEXTUAL APPLICATIONS OF DIFFERENTIATION (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u4",
    num: 4,
    shortTitle: "Related Rates",
    title: "Contextual Applications (Motion, Related Rates, L'Hôpital)",
    bcOnly: false,
    sections: [
      {
        id: "u4-motion",
        tabLabel: "🏃 Motion & Context Rates",
        label: "Particle Motion & Rate Context",
        problems: [
          {
            code: "C4-M-01",
            name: "Particle Velocity, Accel & Turnarounds",
            build(custom) {
              const p = custom || { t1: 1, t2: 4 };
              // v(t) = (t - t1)(t - t2) = t^2 - (t1+t2)t + t1*t2
              const x = (t) => (t ** 3) / 3 - 0.5 * (p.t1 + p.t2) * t * t + p.t1 * p.t2 * t;
              const v = (t) => (t - p.t1) * (t - p.t2);
              const a = (t) => 2 * t - (p.t1 + p.t2);
              return {
                title: "Straight-Line Particle Motion — Turning Points Where v(t) Changes Sign",
                params: p,
                sliders: [
                  { key: "t1", label: "First Turn (t₁)", unit: "s", min: 0.5, max: 2.5, step: 0.5 },
                  { key: "t2", label: "Second Turn (t₂)", unit: "s", min: 3.0, max: 5.5, step: 0.5 },
                ],
                promptHTML: `<p>A particle moves along the x-axis with velocity <strong>v(t) = (t − ${p.t1})(t − ${p.t2})</strong>. Watch it move right (v &gt; 0), reverse at <strong>t = ${p.t1} s</strong>, move left (v &lt; 0), and reverse again at <strong>t = ${p.t2} s</strong>!</p>`,
                quiz: {
                  promptHTML: `When does a particle moving along a line <strong>change direction</strong>?`,
                  options: [
                    { label: "Whenever a(t) = 0", correct: false },
                    { label: "Whenever v(t) changes sign!", correct: true },
                    { label: "Whenever x(t) = 0", correct: false },
                    { label: "Whenever v(t) touches 0 without crossing", correct: false },
                  ],
                  correctMsg: `Spot on! Changing direction requires v(t) to CHANGE SIGN (at t = ${p.t1} s and t = ${p.t2} s)!`,
                  wrongMsg: "A particle changes direction ONLY when velocity v(t) changes sign from + to − or − to +!",
                },
                solHTML: `<p class="mono-block">v(t) = 0 at t = ${p.t1} s and t = ${p.t2} s (both simple roots → sign flips!)<br />Moves left on (${p.t1}, ${p.t2}) · Acceleration a(t) = 2t − ${(p.t1 + p.t2).toFixed(1)}</p>`,
                telemetry: (prog) => {
                  const t = prog * 6;
                  return [{ label: "Time t", val: `${t.toFixed(2)} s` }, { label: "Velocity v(t)", val: `${v(t).toFixed(2)}` }, { label: "Accel a(t)", val: `${a(t).toFixed(2)}` }];
                },
                preds: [{ label: "Turn Times", val: `t = ${p.t1}, ${p.t2} s` }, { label: "Moves Left", val: `(${p.t1}, ${p.t2})` }],
                eq: `v(t) = x'(t) = (t − ${p.t1})(t − ${p.t2})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, 6, -5, 8);
                  pl.plot(v, "#2563eb", 3);
                  pl.plot(a, "#ea580c", 2, [5, 4]);
                  const t = prog * 6;
                  pl.dot(t, v(t), "#2563eb", 7);
                  pl.dot(p.t1, 0, "#dc2626", 6);
                  pl.dot(p.t2, 0, "#dc2626", 6);
                  g.pill(`Blue: v(t) · Orange dashed: a(t) · Direction flips at t=${p.t1}, ${p.t2}`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ t1: pickD([1, 2], [1, 1.5, 2], [0.5, 1.5, 2.5], p.t1), t2: pickD([4, 5], [3.5, 4, 5], [3.5, 4.5, 5.5], p.t2) }),
          },
          {
            code: "C4-M-02",
            name: "Speeding Up vs. Slowing Down (AP Style)",
            build(custom) {
              const p = custom || { v0: -4, a0: -2 };
              const sameSign = p.v0 * p.a0 > 0;
              return {
                title: "AP Exam Favorite — Speeding Up vs. Slowing Down (Signs of v & a)",
                params: p,
                sliders: [
                  { key: "v0", label: "Velocity v(t₀)", unit: "m/s", min: -8, max: 8, step: 1 },
                  { key: "a0", label: "Accel a(t₀)", unit: "m/s²", min: -6, max: 6, step: 1 },
                ],
                promptHTML: `<p><strong>Every AP Exam Tests This:</strong> At time t₀, a particle has <strong>v(t₀) = ${p.v0} m/s</strong> and <strong>a(t₀) = ${p.a0} m/s²</strong>. Is its <strong>speed |v|</strong> increasing or decreasing?</p>`,
                quiz: {
                  promptHTML: `If <strong>v(3) = −5 m/s</strong> and <strong>a(3) = −2 m/s²</strong>, what is the particle doing at t = 3?`,
                  options: [
                    { label: "Slowing down because a < 0", correct: false },
                    { label: "SPEEDING UP (v and a have the SAME sign!)", correct: true },
                    { label: "Moving right", correct: false },
                    { label: "At rest", correct: false },
                  ],
                  correctMsg: "100% AP Rubric! Speed increases whenever v(t) and a(t) have the SAME sign (both + or both −)!",
                  wrongMsg: "Don't fall for the 'negative a means slowing down' trap! Both v < 0 and a < 0 push LEFT → SPEEDING UP!",
                },
                solHTML: `<p class="mono-block">v(t₀) = ${p.v0}, a(t₀) = ${p.a0} → Product v·a = ${p.v0 * p.a0}<br />Status: <strong>${p.v0 === 0 || p.a0 === 0 ? "Instantaneous zero v or a" : sameSign ? "SPEEDING UP (same sign!)" : "SLOWING DOWN (opposite signs!)"}</strong></p>`,
                telemetry: () => [{ label: "Velocity v", val: `${p.v0} m/s` }, { label: "Accel a", val: `${p.a0} m/s²` }, { label: "Speed Trend", val: sameSign ? "SPEEDING UP!" : "SLOWING DOWN" }],
                preds: [{ label: "Signs of v & a", val: sameSign ? "Same Sign" : "Opposite Signs" }, { label: "Speed |v|", val: sameSign ? "Increasing" : "Decreasing" }],
                eq: `Speeding Up ⇔ v(t)·a(t) > 0 · Slowing Down ⇔ v(t)·a(t) < 0`,
                draw(g, prog) {
                  g.clear();
                  const y = 215;
                  g.ctx.strokeStyle = "#94a3b8"; g.ctx.lineWidth = 4;
                  g.ctx.beginPath(); g.ctx.moveTo(80, y); g.ctx.lineTo(820, y); g.ctx.stroke();
                  const dt = prog * 1.4;
                  const x = Math.max(120, Math.min(780, 450 + (p.v0 * dt + 0.5 * p.a0 * dt * dt) * 18));
                  const vNow = p.v0 + p.a0 * dt;
                  g.ctx.fillStyle = sameSign ? "#059669" : "#dc2626";
                  g.ctx.beginPath(); g.ctx.arc(x, y, 18, 0, Math.PI * 2); g.ctx.fill();
                  g.arrow(x, y - 34, x + vNow * 14, y - 34, "#2563eb", `v = ${vNow.toFixed(1)}`);
                  g.arrow(x, y + 36, x + p.a0 * 16, y + 36, "#ea580c", `a = ${p.a0}`);
                  g.pill(sameSign ? "SAME SIGN → SPEEDING UP!" : "OPPOSITE SIGNS → SLOWING DOWN!", 450, 42, sameSign ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ v0: pickD([-4, 4], [-6, -3, 3, 6], [-7, -5, 5, 7], p.v0), a0: pickD([-2, 2], [-4, -2, 2, 4], [-5, -3, 3, 5], p.a0) }),
          },
          {
            code: "C4-M-03",
            name: "Rate-In vs. Rate-Out Context (AP Style)",
            build(custom) {
              const p = custom || { rIn: 8, rOut: 5, t0: 4 };
              const netRate = p.rIn - p.rOut;
              return {
                title: "AP Exam Pattern — Interpreting W'(t) = Rate_In − Rate_Out with Units!",
                params: p,
                sliders: [
                  { key: "rIn", label: "Inflow Rate E(t)", unit: "gal/hr", min: 2, max: 15, step: 1 },
                  { key: "rOut", label: "Outflow Rate L(t)", unit: "gal/hr", min: 2, max: 15, step: 1 },
                  { key: "t0", label: "Time t₀", unit: "hr", min: 1, max: 8, step: 1 },
                ],
                promptHTML: `<p><strong>Classic AP Style:</strong> Water enters a tank at <strong>E(${p.t0}) = ${p.rIn} gal/hr</strong> and drains at <strong>L(${p.t0}) = ${p.rOut} gal/hr</strong>. Is the water level rising or falling at t = ${p.t0} hr?</p>`,
                quiz: {
                  promptHTML: `On the AP exam, what 3 things MUST every derivative interpretation sentence include for full credit?`,
                  options: [
                    { label: "Only the number", correct: false },
                    { label: "Context (increasing/decreasing) + Units (gal/hr) + Exact Time (at t = t₀)!", correct: true },
                    { label: "Only the formula", correct: false },
                    { label: "Integral bounds", correct: false },
                  ],
                  correctMsg: "AP Grader gold! Always state: (1) What is increasing/decreasing, (2) value WITH units, (3) 'at time t = ...'!",
                  wrongMsg: "AP Rubric checklist: Context + Sign (increasing/decreasing) + Rate Units + Specific Time t = t₀!",
                },
                solHTML: `<p class="mono-block">W'(${p.t0}) = E(${p.t0}) − L(${p.t0}) = ${p.rIn} − ${p.rOut} = <strong>${netRate >= 0 ? "+" : ""}${netRate} gal/hr</strong><br />At t = ${p.t0} hr, water in the tank is <strong>${netRate > 0 ? "increasing" : netRate < 0 ? "decreasing" : "neither increasing nor decreasing"}</strong> at ${Math.abs(netRate)} gal/hr.</p>`,
                telemetry: () => [{ label: "Rate In E(t₀)", val: `${p.rIn} gal/hr` }, { label: "Rate Out L(t₀)", val: `${p.rOut} gal/hr` }, { label: "Net W'(t₀)", val: `${netRate >= 0 ? "+" : ""}${netRate} gal/hr` }],
                preds: [{ label: "Net Rate", val: `${netRate >= 0 ? "+" : ""}${netRate} gal/hr` }, { label: "Tank Level", val: netRate > 0 ? "Rising" : netRate < 0 ? "Falling" : "Steady" }],
                eq: `dW/dt = Rate_In − Rate_Out = ${netRate} gal/hr`,
                draw(g, prog) {
                  g.clear();
                  g.ctx.strokeStyle = "#334155"; g.ctx.lineWidth = 4; g.ctx.strokeRect(270, 90, 360, 240);
                  const h = Math.max(25, Math.min(220, 115 + netRate * prog * 14));
                  g.ctx.fillStyle = "#38bdf8"; g.ctx.fillRect(272, 330 - h, 356, h);
                  g.arrow(180, 120, 265, 120, "#059669", `In: ${p.rIn} gal/hr`);
                  g.arrow(635, 295, 720, 295, "#dc2626", `Out: ${p.rOut} gal/hr`);
                  g.pill(`Net W'(t) = ${netRate >= 0 ? "+" : ""}${netRate} gal/hr (${netRate >= 0 ? "Rising" : "Falling"})`, 450, 44, netRate >= 0 ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ rIn: pickD([6, 10], [4, 7, 9, 12], [5, 8, 13, 15], p.rIn), rOut: pickD([4, 8], [3, 6, 10, 13], [4, 9, 11, 14], p.rOut), t0: pickD([2, 4], [2, 3, 5, 6], [3, 5, 7, 8], p.t0) }),
          },
        ],
      },
      {
        id: "u4-related",
        tabLabel: "🪜 Related Rates",
        label: "Related Rates",
        problems: [
          {
            code: "C4-R-01",
            name: "Sliding Ladder Against Wall",
            build(custom) {
              const p = custom || { L: 10, x: 6, dxdt: 2 };
              const safeX = Math.min(p.L - 1, p.x);
              const y = Math.sqrt(p.L * p.L - safeX * safeX);
              const dydt = -(safeX * p.dxdt) / y;
              return {
                title: "Classic Related Rates — Sliding Ladder (x² + y² = L²)",
                params: { ...p, x: safeX },
                sliders: [
                  { key: "L", label: "Ladder Length (L)", unit: "ft", min: 5, max: 15, step: 1 },
                  { key: "x", label: "Base Distance (x)", unit: "ft", min: 2, max: 12, step: 1 },
                  { key: "dxdt", label: "Base Speed dx/dt", unit: "ft/s", min: 0.5, max: 5, step: 0.5 },
                ],
                promptHTML: `<p>A <strong>${p.L} ft</strong> ladder leans against a wall. Its base slides away at <strong>dx/dt = +${p.dxdt} ft/s</strong>. When <strong>x = ${safeX} ft</strong> (so <strong>y = ${y.toFixed(2)} ft</strong>), how fast is the top sliding down (<strong>dy/dt</strong>)?</p>`,
                quiz: {
                  promptHTML: `Why is the ladder&rsquo;s <strong>dy/dt</strong> negative, and why does it speed up as the top nears the ground?`,
                  options: [
                    { label: "L gets shorter", correct: false },
                    { label: "dy/dt = −(x/y)(dx/dt) — as y shrinks toward 0, |dy/dt| grows huge!", correct: true },
                    { label: "dx/dt becomes negative", correct: false },
                    { label: "dy/dt stays constant", correct: false },
                  ],
                  correctMsg: `Spot on! 2x(dx/dt) + 2y(dy/dt) = 0 → dy/dt = −(x/y)(dx/dt) = ${dydt.toFixed(2)} ft/s!`,
                  wrongMsg: "Differentiate x² + y² = L² (constant L → dL/dt = 0): dy/dt = −(x/y)(dx/dt)!",
                },
                solHTML: `<p class="mono-block">2x(dx/dt) + 2y(dy/dt) = 0 → dy/dt = −(x/y)(dx/dt)<br />y = √(${p.L}² − ${safeX}²) = ${y.toFixed(2)} ft → dy/dt = −(${safeX}/${y.toFixed(2)})(${p.dxdt}) = <strong>${dydt.toFixed(2)} ft/s</strong></p>`,
                telemetry: () => [{ label: "Height y", val: `${y.toFixed(2)} ft` }, { label: "Base dx/dt", val: `+${p.dxdt} ft/s` }, { label: "Top dy/dt", val: `${dydt.toFixed(2)} ft/s` }],
                preds: [{ label: "Top dy/dt", val: `${dydt.toFixed(2)} ft/s` }, { label: "Height y", val: `${y.toFixed(2)} ft` }],
                eq: `2x(dx/dt) + 2y(dy/dt) = 0 ⇒ dy/dt = ${dydt.toFixed(2)} ft/s`,
                draw(g, prog) {
                  g.clear();
                  const ox = 200, oy = 340, sc = 240 / p.L;
                  g.ctx.fillStyle = "#334155"; g.ctx.fillRect(ox - 24, 65, 24, 275);
                  g.ctx.fillStyle = "#cbd5e1"; g.ctx.fillRect(ox - 24, oy, 560, 14);
                  const xCur = Math.min(p.L - 0.5, safeX + prog * (p.L - safeX - 0.6));
                  const yCur = Math.sqrt(Math.max(0.1, p.L * p.L - xCur * xCur));
                  g.ctx.strokeStyle = "#b45309"; g.ctx.lineWidth = 7;
                  g.ctx.beginPath(); g.ctx.moveTo(ox, oy - yCur * sc); g.ctx.lineTo(ox + xCur * sc, oy); g.ctx.stroke();
                  g.arrow(ox + xCur * sc, oy - 12, ox + xCur * sc + 55, oy - 12, "#2563eb", `dx/dt = +${p.dxdt}`);
                  g.arrow(ox + 20, oy - yCur * sc, ox + 20, oy - yCur * sc + 55, "#dc2626", `dy/dt = ${(-(xCur * p.dxdt) / yCur).toFixed(1)}`);
                  g.pill(`Ladder L = ${p.L} ft · x = ${xCur.toFixed(1)}, y = ${yCur.toFixed(1)}`, 520, 48, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ L: pickD([5, 10], [10, 13, 15], [8, 12, 14, 15], p.L), x: pickD([3, 6], [5, 6, 8, 9], [4, 7, 10, 11], p.x), dxdt: pickD([1, 2], [1.5, 2, 3], [1.5, 2.5, 3.5, 4.5], p.dxdt) }),
          },
          {
            code: "C4-R-02",
            name: "Inflating Sphere (dV/dt = 4πr² dr/dt)",
            build(custom) {
              const p = custom || { dvdt: 100, r: 5 };
              const drdt = p.dvdt / (4 * Math.PI * p.r * p.r);
              const dAdt = 8 * Math.PI * p.r * drdt;
              return {
                title: "Expanding Spherical Balloon — V = (4/3)πr³ → dV/dt = 4πr²(dr/dt)",
                params: p,
                sliders: [
                  { key: "dvdt", label: "Air Flow dV/dt", unit: "cm³/s", min: 20, max: 300, step: 10 },
                  { key: "r", label: "Instant Radius (r)", unit: "cm", min: 2, max: 12, step: 1 },
                ],
                promptHTML: `<p>Air is pumped into a spherical balloon at a steady <strong>dV/dt = ${p.dvdt} cm³/s</strong>. Find <strong>dr/dt</strong> (and surface area rate <strong>dA/dt</strong>) when <strong>r = ${p.r} cm</strong>!</p>`,
                quiz: {
                  promptHTML: `If air enters a balloon at a <strong>constant rate dV/dt</strong>, how does <strong>dr/dt</strong> behave as the balloon gets bigger?`,
                  options: [
                    { label: "Increases", correct: false },
                    { label: "Stays constant", correct: false },
                    { label: "Decreases (since dr/dt ∝ 1/r²!)", correct: true },
                    { label: "Becomes negative", correct: false },
                  ],
                  correctMsg: `Yes! A larger surface area 4πr² spreads the same air thinner, so dr/dt = (dV/dt)/(4πr²) = ${drdt.toFixed(3)} cm/s slows down!`,
                  wrongMsg: "Look at dr/dt = (dV/dt) / (4πr²): larger r puts a bigger number in the denominator, so dr/dt shrinks!",
                },
                solHTML: `<p class="mono-block">dV/dt = 4πr²(dr/dt) → dr/dt = ${p.dvdt} / (4π·${p.r}²) = <strong>${drdt.toFixed(3)} cm/s</strong><br />dA/dt = 8πr(dr/dt) = 2(dV/dt)/r = <strong>${dAdt.toFixed(1)} cm²/s</strong></p>`,
                telemetry: () => [{ label: "Surface 4πr²", val: `${(4 * Math.PI * p.r * p.r).toFixed(1)} cm²` }, { label: "dr/dt", val: `${drdt.toFixed(3)} cm/s` }, { label: "dA/dt", val: `${dAdt.toFixed(1)} cm²/s` }],
                preds: [{ label: "dr/dt", val: `${drdt.toFixed(3)} cm/s` }, { label: "dA/dt", val: `${dAdt.toFixed(1)} cm²/s` }],
                eq: `dV/dt = 4πr²(dr/dt) ⇒ dr/dt = ${drdt.toFixed(3)} cm/s`,
                draw(g, prog) {
                  g.clear();
                  const rPx = 36 + prog * 110;
                  g.ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
                  g.ctx.strokeStyle = "#2563eb"; g.ctx.lineWidth = 3.5;
                  g.ctx.beginPath(); g.ctx.arc(450, 210, rPx, 0, Math.PI * 2); g.ctx.fill(); g.ctx.stroke();
                  g.arrow(450, 210, 450 + rPx, 210, "#ea580c", `r = ${p.r} cm`);
                  g.pill(`Constant dV/dt = ${p.dvdt} cm³/s → dr/dt = ${drdt.toFixed(3)} cm/s`, 450, 38, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ dvdt: pickD([50, 100, 200], [60, 100, 160, 240], [75, 135, 215, 280], p.dvdt), r: pickD([2, 5, 10], [3, 5, 8, 10], [4, 6, 9, 11], p.r) }),
          },
          {
            code: "C4-R-03",
            name: "Conical Tank Draining (AP Style Classic)",
            build(custom) {
              const p = custom || { R: 4, H: 12, h: 6, dvdt: -12 };
              const k = p.R / p.H;
              const rNow = k * p.h;
              const dhdt = p.dvdt / (Math.PI * rNow * rNow);
              return {
                title: "AP Style Classic — Conical Water Tank (Similar Triangles r/h = R/H!)",
                params: p,
                sliders: [
                  { key: "R", label: "Top Radius (R)", unit: "m", min: 2, max: 8, step: 1 },
                  { key: "H", label: "Cone Height (H)", unit: "m", min: 6, max: 18, step: 1 },
                  { key: "h", label: "Water Depth (h)", unit: "m", min: 2, max: 12, step: 1 },
                  { key: "dvdt", label: "Flow dV/dt", unit: "m³/min", min: -30, max: -2, step: 2 },
                ],
                promptHTML: `<p><strong>Classic AP Style:</strong> Water drains at <strong>${p.dvdt} m³/min</strong> from an inverted cone (radius <strong>${p.R} m</strong>, height <strong>${p.H} m</strong>). Find <strong>dh/dt</strong> when depth <strong>h = ${p.h} m</strong>!</p>
                  <p class="prompt-question"><strong>Crucial first step:</strong> Eliminate <em>r</em> BEFORE differentiating using similar triangles: <strong>r = (${p.R}/${p.H})h</strong>!</p>`,
                quiz: {
                  promptHTML: `Before differentiating <strong>V = (1/3)πr²h</strong> for a draining cone, what MUST you do to avoid an unknown dr/dt?`,
                  options: [
                    { label: "Assume r is constant", correct: false },
                    { label: "Substitute r = (R/H)h using similar triangles first!", correct: true },
                    { label: "Set dh/dt = 0", correct: false },
                    { label: "Use the cylinder formula", correct: false },
                  ],
                  correctMsg: `Spot on! Substituting r = (R/H)h turns V into a 1-variable function V = (π/3)(R/H)²h³ → dV/dt = πr²(dh/dt)!`,
                  wrongMsg: "Both r and h shrink as water drains! Use similar triangles r/h = R/H to write V purely in terms of h!",
                },
                solHTML: `<p class="mono-block">r = (${p.R}/${p.H})h = ${k.toFixed(3)}h → V = (π/3)(${k.toFixed(3)})²h³<br />dV/dt = π(${k.toFixed(3)}h)²(dh/dt) = πr²(dh/dt)<br />At h = ${p.h} m (r = ${rNow.toFixed(2)} m): dh/dt = <strong>${dhdt.toFixed(3)} m/min</strong></p>`,
                telemetry: () => [{ label: "Water Radius r", val: `${rNow.toFixed(2)} m` }, { label: "dV/dt", val: `${p.dvdt} m³/min` }, { label: "dh/dt", val: `${dhdt.toFixed(3)} m/min` }],
                preds: [{ label: "dh/dt", val: `${dhdt.toFixed(3)} m/min` }, { label: "Ratio r/h", val: `${k.toFixed(3)}` }],
                eq: `V = (π/3)(R/H)²h³ ⇒ dh/dt = ${dhdt.toFixed(3)} m/min`,
                draw(g, prog) {
                  g.clear();
                  const cx = 450, topY = 75, botY = 345, topW = 140;
                  const frac = Math.max(0.15, (p.h / p.H) * (1 - prog * 0.55));
                  const wy = botY - frac * (botY - topY);
                  const ww = frac * topW;
                  g.ctx.fillStyle = "#38bdf8";
                  g.ctx.beginPath(); g.ctx.moveTo(cx, botY); g.ctx.lineTo(cx - ww, wy); g.ctx.lineTo(cx + ww, wy); g.ctx.closePath(); g.ctx.fill();
                  g.ctx.strokeStyle = "#334155"; g.ctx.lineWidth = 4;
                  g.ctx.beginPath(); g.ctx.moveTo(cx - topW, topY); g.ctx.lineTo(cx, botY); g.ctx.lineTo(cx + topW, topY); g.ctx.stroke();
                  g.pill(`Similar Triangles: r/h = ${p.R}/${p.H} → dh/dt = ${dhdt.toFixed(3)} m/min`, 450, 36, "#0369a1");
                },
              };
            },
            randomize: (p) => ({ R: pickD([3, 4], [3, 4, 6], [2, 5, 7], p.R), H: pickD([9, 12], [9, 12, 15], [8, 11, 14, 18], p.H), h: pickD([3, 6], [4, 6, 8], [3, 5, 7, 10], p.h), dvdt: pickD([-10, -20], [-8, -12, -18, -24], [-6, -14, -22, -28], p.dvdt) }),
          },
          {
            code: "C4-R-04",
            name: "Lamppost Shadow Rate (Similar Triangles)",
            build(custom) {
              const p = custom || { H: 15, h: 6, v: 5 };
              const dsdt = (p.h / (p.H - p.h)) * p.v;
              const dTip = p.v + dsdt;
              return {
                title: "Lamppost Shadow Problem — Shadow Length Rate vs. Tip Speed!",
                params: p,
                sliders: [
                  { key: "H", label: "Lamp Height (H)", unit: "ft", min: 10, max: 24, step: 1 },
                  { key: "h", label: "Person Height (h)", unit: "ft", min: 4, max: 7, step: 0.5 },
                  { key: "v", label: "Walk Speed dx/dt", unit: "ft/s", min: 1, max: 8, step: 0.5 },
                ],
                promptHTML: `<p>A <strong>${p.h} ft</strong> tall person walks away from a <strong>${p.H} ft</strong> tall lamppost at <strong>dx/dt = ${p.v} ft/s</strong>.</p>
                  <p class="prompt-question"><strong>Find:</strong> (a) how fast the shadow length grows (<strong>ds/dt</strong>), and (b) how fast the shadow tip moves (<strong>d(x+s)/dt</strong>) — notice x cancels out completely!</p>`,
                quiz: {
                  promptHTML: `Does the speed of the person&rsquo;s shadow tip depend on how far (x) they currently are from the lamppost?`,
                  options: [
                    { label: "Yes, it speeds up with x", correct: false },
                    { label: "Yes, it slows down with x", correct: false },
                    { label: "NO — similar triangles give a constant linear ratio!", correct: true },
                    { label: "It is always zero", correct: false },
                  ],
                  correctMsg: `Yes! H/(x+s) = h/s simplifies to s = [h/(H−h)]x → constant ds/dt = ${dsdt.toFixed(2)} ft/s everywhere!`,
                  wrongMsg: "Cross-multiply H/(x+s) = h/s → (H−h)s = hx, which is purely linear so ds/dt is constant!",
                },
                solHTML: `<p class="mono-block">Similar triangles: ${p.H}/(x+s) = ${p.h}/s → s = (${p.h}/${(p.H - p.h).toFixed(1)})x<br />Shadow growth: ds/dt = <strong>${dsdt.toFixed(2)} ft/s</strong> · Tip speed: dx/dt + ds/dt = <strong>${dTip.toFixed(2)} ft/s</strong></p>`,
                telemetry: () => [{ label: "Walk dx/dt", val: `${p.v} ft/s` }, { label: "Shadow ds/dt", val: `${dsdt.toFixed(2)} ft/s` }, { label: "Tip Speed", val: `${dTip.toFixed(2)} ft/s` }],
                preds: [{ label: "Shadow ds/dt", val: `${dsdt.toFixed(2)} ft/s` }, { label: "Tip Speed", val: `${dTip.toFixed(2)} ft/s` }],
                eq: `ds/dt = [h/(H−h)]·(dx/dt) = ${dsdt.toFixed(2)} ft/s`,
                draw(g, prog) {
                  g.clear();
                  const ground = 335, lampX = 140, lampH = 240, manH = lampH * (p.h / p.H);
                  g.ctx.fillStyle = "#cbd5e1"; g.ctx.fillRect(60, ground, 780, 12);
                  g.ctx.strokeStyle = "#334155"; g.ctx.lineWidth = 6;
                  g.ctx.beginPath(); g.ctx.moveTo(lampX, ground); g.ctx.lineTo(lampX, ground - lampH); g.ctx.stroke();
                  g.ctx.fillStyle = "#facc15"; g.ctx.beginPath(); g.ctx.arc(lampX, ground - lampH, 12, 0, Math.PI * 2); g.ctx.fill();
                  const xPx = 120 + prog * 280;
                  const sPx = xPx * (p.h / (p.H - p.h));
                  const manX = lampX + xPx, tipX = Math.min(835, manX + sPx);
                  g.ctx.strokeStyle = "rgba(250, 204, 21, 0.7)"; g.ctx.lineWidth = 2; g.ctx.setLineDash([6, 4]);
                  g.ctx.beginPath(); g.ctx.moveTo(lampX, ground - lampH); g.ctx.lineTo(tipX, ground); g.ctx.stroke(); g.ctx.setLineDash([]);
                  g.ctx.strokeStyle = "#2563eb"; g.ctx.lineWidth = 5;
                  g.ctx.beginPath(); g.ctx.moveTo(manX, ground); g.ctx.lineTo(manX, ground - manH); g.ctx.stroke();
                  g.ctx.strokeStyle = "#0f172a"; g.ctx.lineWidth = 6;
                  g.ctx.beginPath(); g.ctx.moveTo(manX, ground + 2); g.ctx.lineTo(tipX, ground + 2); g.ctx.stroke();
                  g.pill(`Shadow grows at ${dsdt.toFixed(2)} ft/s · Tip moves at ${dTip.toFixed(2)} ft/s`, 480, 44, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ H: pickD([12, 18], [12, 15, 18, 20], [13, 16, 19, 22], p.H), h: pickD([6], [5, 5.5, 6], [4.5, 5.5, 6.5], p.h), v: pickD([4, 6], [3, 4, 5, 6], [2.5, 4.5, 6.5, 7.5], p.v) }),
          },
        ],
      },
      {
        id: "u4-approx",
        tabLabel: "📏 Linearization & L'Hôpital",
        label: "Linearization & L'Hôpital's Rule",
        problems: [
          {
            code: "C4-A-01",
            name: "Tangent Approximation & Over/Under",
            build(custom) {
              const p = custom || { x0: 4, dx: 0.5 };
              const f = (x) => Math.sqrt(x);
              const df = (x) => 1 / (2 * Math.sqrt(x));
              const approx = f(p.x0) + df(p.x0) * p.dx;
              const exact = f(p.x0 + p.dx);
              return {
                title: "Linear Approximation L(x) + Concavity Over/Under Justification (AP Style)",
                params: p,
                sliders: [
                  { key: "x0", label: "Center x₀", unit: "", min: 1, max: 9, step: 1 },
                  { key: "dx", label: "Offset Δx", unit: "", min: -0.8, max: 1.5, step: 0.1 },
                ],
                promptHTML: `<p>Use the tangent line to <strong>f(x) = √x</strong> at <strong>x₀ = ${p.x0}</strong> to approximate <strong>√${(p.x0 + p.dx).toFixed(1)}</strong>.</p>
                  <p class="prompt-question"><strong>AP Rubric Check:</strong> Because <strong>f''(x) = −¼x<sup>−3/2</sup> &lt; 0</strong> (concave down), the tangent line sits <strong>ABOVE</strong> the curve → <strong>OVERESTIMATE</strong>!</p>`,
                quiz: {
                  promptHTML: `If <strong>f''(x) > 0</strong> (concave up) on an interval, is a tangent line approximation an <strong>overestimate</strong> or an <strong>underestimate</strong>?`,
                  options: [
                    { label: "Overestimate", correct: false },
                    { label: "Underestimate (tangent sits BELOW a concave-up curve!)", correct: true },
                    { label: "Exact", correct: false },
                    { label: "Depends on f'(x)", correct: false },
                  ],
                  correctMsg: "100% AP gold! Concave UP → tangent BELOW → Underestimate; Concave DOWN → tangent ABOVE → Overestimate!",
                  wrongMsg: "Draw a smiley cup (concave up): any tangent line lies UNDER the cup → Underestimate!",
                },
                solHTML: `<p class="mono-block">L(x) = √${p.x0} + (1 / 2√${p.x0})(x − ${p.x0})<br />Approx: <strong>${approx.toFixed(4)}</strong> vs. Exact: <strong>${exact.toFixed(4)}</strong> (Overestimate because f'' &lt; 0!)</p>`,
                telemetry: () => [{ label: "Tangent L(x)", val: `${approx.toFixed(4)}` }, { label: "Exact √x", val: `${exact.toFixed(4)}` }, { label: "Error (Over)", val: `+${(approx - exact).toFixed(4)}` }],
                preds: [{ label: "Approx L(x)", val: `${approx.toFixed(4)}` }, { label: "Estimate Type", val: "Overestimate (f''<0)" }],
                eq: `L(x) = f(x₀) + f'(x₀)(x − x₀) = ${approx.toFixed(4)}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, Math.max(8, p.x0 + 3), 0, Math.sqrt(Math.max(8, p.x0 + 3)) + 0.8);
                  pl.plot(f, "#2563eb", 3);
                  pl.lineThrough(p.x0, f(p.x0), df(p.x0), "#ea580c", 2.4);
                  pl.dot(p.x0, f(p.x0), "#059669", 6);
                  pl.dot(p.x0 + p.dx, approx, "#ea580c", 6);
                  pl.dot(p.x0 + p.dx, exact, "#2563eb", 6);
                  g.pill(`Concave Down (f'' < 0) ⇒ Orange Tangent sits ABOVE curve (Overestimate!)`, 450, 22, "#c2410c");
                },
              };
            },
            randomize: (p) => ({ x0: pickD([4, 9], [1, 4, 9], [2, 5, 7, 9], p.x0), dx: pickD([0.2, 0.5], [-0.4, 0.2, 0.5, 0.8], [-0.6, 0.3, 0.9, 1.3], p.dx) }),
          },
          {
            code: "C4-A-02",
            name: "L'Hôpital's Rule (0/0 Indeterminate)",
            build(custom) {
              const p = custom || { k: 3, m: 2 };
              const lim = p.k / p.m;
              return {
                title: "L'Hôpital's Rule (0/0) — lim_{x→0} (e^{kx} − 1) / (mx)",
                params: p,
                sliders: [
                  { key: "k", label: "Exponent (k)", unit: "", min: 1, max: 8, step: 0.5 },
                  { key: "m", label: "Denom (m)", unit: "", min: 1, max: 6, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>lim<sub>x→0</sub> [ (e<sup>${p.k}x</sup> − 1) / (${p.m}x) ]</strong>. Both top and bottom go to <strong>0</strong> (never write "= 0/0" on the AP exam — show separate top &amp; bottom limits!).</p>`,
                quiz: {
                  promptHTML: `On the AP exam, what notation mistake costs an immediate point when applying L&rsquo;Hôpital&rsquo;s Rule?`,
                  options: [
                    { label: "Taking the derivative of top and bottom separately", correct: false },
                    { label: "Writing '= 0/0' instead of showing lim(top) = 0 and lim(bottom) = 0 separately!", correct: true },
                    { label: "Using the Chain Rule", correct: false },
                    { label: "Plugging in x = 0 after differentiating", correct: false },
                  ],
                  correctMsg: "CRITICAL AP Rubric rule! Never write '= 0/0' (linkage error). Write 'lim top = 0 and lim bottom = 0, so by L'Hôpital's Rule...'!",
                  wrongMsg: "College Board strictly deducts for writing '= 0/0'! Always show lim(numerator)=0 and lim(denominator)=0 separately!",
                },
                solHTML: `<p class="mono-block">lim<sub>x→0</sub>(e<sup>${p.k}x</sup> − 1) = 0 and lim<sub>x→0</sub>(${p.m}x) = 0 → By L'Hôpital:<br />lim<sub>x→0</sub> [ ${p.k}e<sup>${p.k}x</sup> / ${p.m} ] = ${p.k} / ${p.m} = <strong>${lim.toFixed(3)}</strong></p>`,
                telemetry: () => [{ label: "lim Top", val: "0" }, { label: "lim Bottom", val: "0" }, { label: "L'Hôpital k/m", val: `${lim.toFixed(3)}` }],
                preds: [{ label: "Exact Limit", val: `${lim.toFixed(3)}` }, { label: "Form", val: "0/0 (separate lims)" }],
                eq: `lim_{x→0} (e^(${p.k}x)−1)/(${p.m}x) = ${p.k}/${p.m} = ${lim.toFixed(3)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-1.5, 1.5, 0, Math.max(4, lim * 2));
                  const fn = (x) => (Math.abs(x) < 1e-4 ? lim : (Math.exp(p.k * x) - 1) / (p.m * x));
                  pl.plot(fn, "#2563eb", 3);
                  pl.dot(0, lim, "#dc2626", 7, true);
                  const x = 1.2 * (1 - prog * 0.96);
                  pl.dot(x, fn(x), "#059669", 6);
                  g.pill(`L'Hôpital gives exact limit ${lim.toFixed(3)} at x = 0`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ k: pickD([2, 4, 6], [2, 3, 5, 7], [1.5, 3.5, 5.5, 7.5], p.k), m: pickD([1, 2], [2, 3, 4], [1.5, 2.5, 4.5, 5.5], p.m) }),
          },
          {
            code: "C4-A-03",
            name: "Repeated L'Hôpital (∞/∞ Growth Race)",
            build(custom) {
              const p = custom || { a: 4, b: 1 };
              return {
                title: "L'Hôpital's Rule (∞/∞) — Exponentials Beat ALL Polynomials!",
                params: p,
                sliders: [
                  { key: "a", label: "Poly Coeff (a)", unit: "", min: 1, max: 10, step: 1 },
                  { key: "b", label: "Exp Rate (b)", unit: "", min: 0.5, max: 3, step: 0.5 },
                ],
                promptHTML: `<p>Evaluate <strong>lim<sub>x→∞</sub> [ ${p.a}x² / e<sup>${p.b}x</sup> ]</strong>. Apply L&rsquo;Hôpital&rsquo;s Rule <strong>twice</strong> until x² differentiates down to a constant while e<sup>${p.b}x</sup> keeps growing forever!</p>`,
                quiz: {
                  promptHTML: `Rank these functions from <strong>SLOWEST to FASTEST</strong> growth as x → ∞:`,
                  options: [
                    { label: "eˣ < x³ < ln(x)", correct: false },
                    { label: "ln(x) < x³ < eˣ", correct: true },
                    { label: "x³ < ln(x) < eˣ", correct: false },
                    { label: "All grow at the same rate", correct: false },
                  ],
                  correctMsg: "Essential AP BC & AB shortcut: ln(x) ≪ xᵖ ≪ eˣ ≪ x! (logs lose to powers, powers lose to exponentials!)",
                  wrongMsg: "Growth hierarchy as x → ∞: ln(x) is slowest, then polynomials xᵖ, then exponentials eˣ!",
                },
                solHTML: `<p class="mono-block">1st L'Hôpital: ${2 * p.a}x / (${p.b}e<sup>${p.b}x</sup>) (still ∞/∞)<br />2nd L'Hôpital: ${2 * p.a} / (${(p.b * p.b).toFixed(2)}e<sup>${p.b}x</sup>) → <strong>0</strong>!</p>`,
                telemetry: (prog) => {
                  const x = 1 + prog * 12;
                  return [{ label: "x", val: `${x.toFixed(1)}` }, { label: "ax² / e^(bx)", val: `${((p.a * x * x) / Math.exp(p.b * x)).toFixed(4)}` }, { label: "Limit (x→∞)", val: "0" }];
                },
                preds: [{ label: "Exact Limit", val: "0" }, { label: "Winner", val: "e^(bx) dominates!" }],
                eq: `lim_{x→∞} (${p.a}x² / e^(${p.b}x)) = 0`,
                draw(g, prog) {
                  g.clear();
                  const fn = (x) => (p.a * x * x) / Math.exp(p.b * x);
                  const peak = fn(2 / p.b);
                  const pl = g.makePlane(0, 14, 0, Math.max(2, peak * 1.3));
                  pl.plot(fn, "#2563eb", 3);
                  const x = 0.5 + prog * 13;
                  pl.dot(x, fn(x), "#ea580c", 6);
                  g.pill(`Exponential e^(${p.b}x) crushes ${p.a}x² → decays to 0!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ a: pickD([1, 2, 4], [2, 4, 6, 8], [3, 5, 7, 10], p.a), b: pickD([1, 2], [0.5, 1, 1.5, 2], [0.5, 1.5, 2.5, 3], p.b) }),
          },
        ],
      },
    ],
  });

  // =========================================================================
  // UNIT 5: ANALYTICAL APPLICATIONS OF DIFFERENTIATION (10 Problems)
  // =========================================================================
  C.registerUnit({
    id: "calc-u5",
    num: 5,
    shortTitle: "Extrema & Opt",
    title: "Analytical Applications (MVT, Extrema, Concavity, Optimization)",
    bcOnly: false,
    sections: [
      {
        id: "u5-theorems",
        tabLabel: "⚖️ MVT, Rolle & EVT",
        label: "MVT, Rolle's & Extreme Value Theorems",
        problems: [
          {
            code: "C5-T-01",
            name: "Mean Value Theorem (MVT Parallel Tangent)",
            build(custom) {
              const p = custom || { a: 1, b: 5 };
              const f = (x) => 0.5 * x * x - x + 2;
              const df = (x) => x - 1;
              const secSlope = (f(p.b) - f(p.a)) / (p.b - p.a);
              const cVal = 0.5 * (p.a + p.b);
              return {
                title: "Mean Value Theorem (MVT) — Instantaneous Slope = Average Slope!",
                params: p,
                sliders: [
                  { key: "a", label: "Left Bound (a)", unit: "", min: 0, max: 2.5, step: 0.5 },
                  { key: "b", label: "Right Bound (b)", unit: "", min: 3.0, max: 6.0, step: 0.5 },
                ],
                promptHTML: `<p>On <strong>[${p.a}, ${p.b}]</strong>, <strong>f(x) = 0.5x² − x + 2</strong> is continuous on [${p.a}, ${p.b}] and differentiable on (${p.a}, ${p.b}). Find <strong>c</strong> where <strong>f'(c) = [f(b) − f(a)] / (b − a)</strong>!</p>`,
                quiz: {
                  promptHTML: `What TWO conditions MUST you state on the AP exam before applying the <strong>Mean Value Theorem (MVT)</strong>?`,
                  options: [
                    { label: "Continuous on [a,b] AND differentiable on (a,b)!", correct: true },
                    { label: "Only continuous on [a,b]", correct: false },
                    { label: "f(a) = f(b)", correct: false },
                    { label: "f''(x) > 0", correct: false },
                  ],
                  correctMsg: `Yes! Continuous on closed [a, b] and differentiable on open (a, b) guarantees a tangent parallel to the secant at c = ${cVal.toFixed(2)}!`,
                  wrongMsg: "MVT requires BOTH: continuous on [a, b] AND differentiable on (a, b)!",
                },
                solHTML: `<p class="mono-block">Secant Slope = [f(${p.b}) − f(${p.a})] / (${p.b} − ${p.a}) = <strong>${secSlope.toFixed(2)}</strong><br />Set f'(c) = c − 1 = ${secSlope.toFixed(2)} → <strong>c = ${cVal.toFixed(2)}</strong> ∈ (${p.a}, ${p.b})!</p>`,
                telemetry: () => [{ label: "Secant Slope", val: `${secSlope.toFixed(2)}` }, { label: "Guaranteed c", val: `${cVal.toFixed(2)}` }, { label: "Tangent f'(c)", val: `${df(cVal).toFixed(2)}` }],
                preds: [{ label: "MVT Point c", val: `${cVal.toFixed(2)}` }, { label: "Parallel Slope", val: `${secSlope.toFixed(2)}` }],
                eq: `f'(c) = [f(b)−f(a)]/(b−a) = ${secSlope.toFixed(2)} at c = ${cVal.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-0.5, 6.5, 0, Math.max(12, f(p.b) + 2));
                  pl.plot(f, "#2563eb", 3);
                  pl.lineThrough(p.a, f(p.a), secSlope, "#64748b", 2, [6, 5]);
                  pl.dot(p.a, f(p.a), "#64748b", 6); pl.dot(p.b, f(p.b), "#64748b", 6);
                  const x = p.a + prog * (cVal - p.a);
                  pl.lineThrough(x, f(x), df(x), "#059669", 2.6);
                  pl.dot(x, f(x), "#dc2626", 6);
                  g.pill(`Green tangent slides parallel to gray secant at c = ${cVal.toFixed(2)}!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ a: pickD([0, 1], [0, 1, 2], [0.5, 1.5, 2.5], p.a), b: pickD([4, 6], [3, 4, 5, 6], [3.5, 4.5, 5.5], p.b) }),
          },
          {
            code: "C5-T-02",
            name: "Rolle's Theorem (Horizontal Tangent)",
            build(custom) {
              const p = custom || { r1: 1, r2: 5 };
              const cVal = 0.5 * (p.r1 + p.r2);
              const f = (x) => -(x - p.r1) * (x - p.r2) + 2;
              return {
                title: "Rolle's Theorem — Equal Endpoints Force f'(c) = 0!",
                params: p,
                sliders: [
                  { key: "r1", label: "Left Point (a)", unit: "", min: 0, max: 2.5, step: 0.5 },
                  { key: "r2", label: "Right Point (b)", unit: "", min: 3.5, max: 6.0, step: 0.5 },
                ],
                promptHTML: `<p>Since <strong>f(${p.r1}) = f(${p.r2}) = 2</strong> and f is differentiable on (${p.r1}, ${p.r2}), Rolle&rsquo;s Theorem guarantees at least one horizontal tangent <strong>f'(c) = 0</strong> (here at <strong>c = ${cVal.toFixed(2)}</strong>)!</p>`,
                quiz: {
                  promptHTML: `Rolle&rsquo;s Theorem is a special case of the Mean Value Theorem where:`,
                  options: [
                    { label: "f(a) = f(b), forcing secant slope = 0 → f'(c) = 0!", correct: true },
                    { label: "f'(a) = 1", correct: false },
                    { label: "a = 0 always", correct: false },
                    { label: "f is discontinuous", correct: false },
                  ],
                  correctMsg: "Exactly! Equal heights f(a) = f(b) make the average rate of change 0, so f'(c) = 0 somewhere in between!",
                  wrongMsg: "Plug f(a) = f(b) into MVT: [f(b)−f(a)]/(b−a) = 0 → f'(c) = 0!",
                },
                solHTML: `<p class="mono-block">f(${p.r1}) = f(${p.r2}) = 2 → secant slope = 0<br />f'(x) = −2x + ${(p.r1 + p.r2).toFixed(1)} = 0 → <strong>c = ${cVal.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "f(a) = f(b)", val: "2.00" }, { label: "Horizontal c", val: `${cVal.toFixed(2)}` }, { label: "Peak f(c)", val: `${f(cVal).toFixed(2)}` }],
                preds: [{ label: "Point c (f'=0)", val: `${cVal.toFixed(2)}` }, { label: "Slope at c", val: "0.00" }],
                eq: `f(${p.r1}) = f(${p.r2}) ⇒ ∃ c = ${cVal.toFixed(2)} with f'(c) = 0`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-0.5, 6.5, 0, Math.max(6, f(cVal) + 2));
                  pl.plot(f, "#2563eb", 3);
                  pl.hline(2, "#94a3b8");
                  pl.hline(f(cVal), "#059669");
                  pl.dot(p.r1, 2, "#64748b", 6); pl.dot(p.r2, 2, "#64748b", 6);
                  pl.dot(cVal, f(cVal), "#dc2626", 7);
                  g.pill(`Equal endpoints force horizontal tangent f'(${cVal.toFixed(2)}) = 0!`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ r1: pickD([0, 1], [0, 1, 2], [0.5, 1.5, 2.5], p.r1), r2: pickD([4, 6], [4, 5, 6], [3.5, 4.5, 5.5], p.r2) }),
          },
          {
            code: "C5-T-03",
            name: "Candidates Test (Absolute Extrema on [a,b])",
            build(custom) {
              const p = custom || { b: 4 };
              // f(x) = x^3 - 3x^2 + 4 on [-1, b] -> crit at x=0 (y=4), x=2 (y=0)
              const f = (x) => x ** 3 - 3 * x * x + 4;
              const cands = [-1, 0, 2, p.b].filter((x) => x >= -1 && x <= p.b);
              const vals = cands.map((x) => ({ x, y: f(x) }));
              const absMax = vals.reduce((a, b) => (b.y > a.y ? b : a));
              const absMin = vals.reduce((a, b) => (b.y < a.y ? b : a));
              return {
                title: "AP Exam Essential — Candidates Test for Absolute Max & Min on [−1, b]",
                params: p,
                sliders: [{ key: "b", label: "Right Endpoint (b)", unit: "", min: 1.5, max: 4.5, step: 0.5 }],
                promptHTML: `<p>Find the <strong>absolute maximum</strong> and <strong>absolute minimum</strong> of <strong>f(x) = x³ − 3x² + 4</strong> on the closed interval <strong>[−1, ${p.b}]</strong>!</p>
                  <p class="prompt-question"><strong>Watch:</strong> Changing endpoint <strong>b</strong> can flip the absolute max from the interior peak (x=0) to the endpoint (x=b)!</p>`,
                quiz: {
                  promptHTML: `On an AP problem asking for the <strong>absolute maximum</strong> on a closed interval [a, b], what points MUST you test in your Candidates Table?`,
                  options: [
                    { label: "Only where f'(x) = 0", correct: false },
                    { label: "BOTH endpoints (a and b) AND all critical numbers inside (a, b)!", correct: true },
                    { label: "Only inflection points", correct: false },
                    { label: "Only endpoints", correct: false },
                  ],
                  correctMsg: "Guaranteed AP exam points! Candidates Test = Endpoints + Critical points (where f'=0 or DNE)!",
                  wrongMsg: "Never forget endpoints! Absolute extrema on [a, b] can occur at endpoints OR interior critical points!",
                },
                solHTML: `<p class="mono-block">f'(x) = 3x(x − 2) = 0 → critical pts x = 0, 2<br />Table: ${vals.map((v) => `f(${v.x})=${v.y.toFixed(1)}`).join(" · ")}<br />Abs Max: <strong>${absMax.y.toFixed(1)}</strong> at x=${absMax.x} · Abs Min: <strong>${absMin.y.toFixed(1)}</strong> at x=${absMin.x}</p>`,
                telemetry: () => [{ label: "Abs Max", val: `${absMax.y.toFixed(1)} @ x=${absMax.x}` }, { label: "Abs Min", val: `${absMin.y.toFixed(1)} @ x=${absMin.x}` }, { label: "Interval", val: `[−1, ${p.b}]` }],
                preds: [{ label: "Abs Max", val: `${absMax.y.toFixed(1)} (x=${absMax.x})` }, { label: "Abs Min", val: `${absMin.y.toFixed(1)} (x=${absMin.x})` }],
                eq: `Candidates = {−1, 0, 2, ${p.b}} → Max = ${absMax.y.toFixed(1)}, Min = ${absMin.y.toFixed(1)}`,
                draw(g) {
                  g.clear();
                  const yTop = Math.max(8, absMax.y + 3);
                  const pl = g.makePlane(-1.5, 5, -2, yTop);
                  pl.plot(f, "#2563eb", 3, [], -1, p.b);
                  vals.forEach((v) => pl.dot(v.x, v.y, "#64748b", 6));
                  pl.dot(absMax.x, absMax.y, "#059669", 8);
                  pl.dot(absMin.x, absMin.y, "#dc2626", 8);
                  g.pill(`Green = Abs Max (${absMax.y.toFixed(1)}) · Red = Abs Min (${absMin.y.toFixed(1)})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ b: pickD([2, 3, 4], [2, 2.5, 3, 3.5, 4], [1.5, 2.5, 3.5, 4.5], p.b) }),
          },
        ],
      },
      {
        id: "u5-shape",
        tabLabel: "📉 Curve Sketching (f, f', f'')",
        label: "Extrema, Concavity & Derivative Graphs",
        problems: [
          {
            code: "C5-S-01",
            name: "1st Derivative Test (Local Extrema)",
            build(custom) {
              const p = custom || { r1: -1, r2: 3 };
              const f = (x) => (x ** 3) / 3 - 0.5 * (p.r1 + p.r2) * x * x + p.r1 * p.r2 * x + 6;
              const df = (x) => (x - p.r1) * (x - p.r2);
              return {
                title: "First Derivative Test — f' Sign Flip (+→− Max, −→+ Min)",
                params: p,
                sliders: [
                  { key: "r1", label: "Local Max (r₁)", unit: "", min: -2, max: 1, step: 0.5 },
                  { key: "r2", label: "Local Min (r₂)", unit: "", min: 1.5, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>Given <strong>f'(x) = (x − ${p.r1})(x − ${p.r2})</strong>, identify the intervals where <strong>f</strong> is increasing/decreasing and justify the local max at <strong>x = ${p.r1}</strong> and local min at <strong>x = ${p.r2}</strong>!</p>`,
                quiz: {
                  promptHTML: `On the AP exam, what exact phrase earns the justification point for a <strong>relative minimum</strong> at x = c?`,
                  options: [
                    { label: "Because f'(c) = 0", correct: false },
                    { label: "Because f'(x) changes sign from NEGATIVE to POSITIVE at x = c!", correct: true },
                    { label: "Because f'(c) > 0", correct: false },
                    { label: "Because the graph goes up", correct: false },
                  ],
                  correctMsg: "Perfect AP rubric wording! Always specify the direction of sign change: f' goes from − to + → Local Min!",
                  wrongMsg: "f'(c) = 0 alone is NOT enough (consider x³)! Always state: 'f'(x) changes from negative to positive at x = c'!",
                },
                solHTML: `<p class="mono-block">Sign chart of f'(x): (+) on (−∞, ${p.r1}) · (−) on (${p.r1}, ${p.r2}) · (+) on (${p.r2}, ∞)<br />Relative Max at <strong>x = ${p.r1}</strong> (+→−) · Relative Min at <strong>x = ${p.r2}</strong> (−→+)</p>`,
                telemetry: () => [{ label: "Local Max", val: `x = ${p.r1} (+→−)` }, { label: "Local Min", val: `x = ${p.r2} (−→+)` }, { label: "Decreasing", val: `(${p.r1}, ${p.r2})` }],
                preds: [{ label: "Local Max", val: `x = ${p.r1}` }, { label: "Local Min", val: `x = ${p.r2}` }],
                eq: `f' changes +→− at ${p.r1} (Max) and −→+ at ${p.r2} (Min)`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-3, 5, -6, 15);
                  pl.plot(f, "#2563eb", 3);
                  pl.plot(df, "#ea580c", 2, [5, 4]);
                  pl.dot(p.r1, f(p.r1), "#059669", 7);
                  pl.dot(p.r2, f(p.r2), "#dc2626", 7);
                  g.pill(`Blue: f(x) · Orange dashed: f'(x) · Extrema where f' crosses 0!`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ r1: pickD([-1, 0], [-2, -1, 0, 1], [-1.5, -0.5, 0.5], p.r1), r2: pickD([2, 3], [2, 3, 4], [1.5, 2.5, 3.5], p.r2) }),
          },
          {
            code: "C5-S-02",
            name: "Concavity & Inflection Points (f'' Sign)",
            build(custom) {
              const p = custom || { inf: 2 };
              // f(x) = (x - inf)^3 - 3(x - inf) + 4
              const f = (x) => Math.pow(x - p.inf, 3) - 3 * (x - p.inf) + 4;
              const d2 = (x) => 6 * (x - p.inf);
              return {
                title: "Concavity & Point of Inflection — Where f''(x) Changes Sign!",
                params: p,
                sliders: [{ key: "inf", label: "Inflection x = c", unit: "", min: 0, max: 4, step: 0.5 }],
                promptHTML: `<p>For <strong>f(x) = (x − ${p.inf})³ − 3(x − ${p.inf}) + 4</strong>, second derivative <strong>f''(x) = 6(x − ${p.inf})</strong> changes from negative (concave down) to positive (concave up) right at <strong>x = ${p.inf}</strong>!</p>`,
                quiz: {
                  promptHTML: `Does <strong>f''(c) = 0</strong> ALWAYS mean x = c is a point of inflection?`,
                  options: [
                    { label: "Yes, always", correct: false },
                    { label: "NO! f''(x) must actually CHANGE SIGN (e.g. f(x)=x⁴ has f''(0)=0 but NO inflection!)", correct: true },
                    { label: "Only if f(c) = 0", correct: false },
                    { label: "Only if f'(c) = 0", correct: false },
                  ],
                  correctMsg: "Classic AP trap dodged! Just like f' for extrema, f'' MUST change sign for a true Point of Inflection!",
                  wrongMsg: "Test f(x) = x⁴: f''(0) = 0, yet f''(x) = 12x² ≥ 0 never changes sign → NO inflection point!",
                },
                solHTML: `<p class="mono-block">f''(x) = 6(x − ${p.inf})<br />Concave Down (f'' &lt; 0): (−∞, ${p.inf}) · Concave Up (f'' &gt; 0): (${p.inf}, ∞)<br />Point of Inflection: <strong>(${p.inf}, 4)</strong></p>`,
                telemetry: () => [{ label: "Concave Down", val: `x < ${p.inf}` }, { label: "Inflection Pt", val: `(${p.inf}, 4)` }, { label: "Concave Up", val: `x > ${p.inf}` }],
                preds: [{ label: "Inflection x", val: `x = ${p.inf}` }, { label: "f''(c) Sign", val: "− to +" }],
                eq: `f''(x) = 6(x − ${p.inf}) changes sign at x = ${p.inf}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(p.inf - 2.6, p.inf + 2.6, -4, 12);
                  pl.plot(f, "#ea580c", 3.2, [], p.inf - 2.6, p.inf);
                  pl.plot(f, "#059669", 3.2, [], p.inf, p.inf + 2.6);
                  pl.dot(p.inf, 4, "#7c3aed", 8);
                  g.pill(`Orange: Concave Down (f''<0) · Purple: Inflection (${p.inf},4) · Green: Concave Up (f''>0)`, 450, 22, "#6d28d9");
                },
              };
            },
            randomize: (p) => ({ inf: pickD([1, 2, 3], [0, 1, 2, 3, 4], [0.5, 1.5, 2.5, 3.5], p.inf) }),
          },
          {
            code: "C5-S-03",
            name: "2nd Derivative Test for Extrema",
            build(custom) {
              const p = custom || { a: 2, h: 2 };
              const f = (x) => p.a * (x - p.h) * (x - p.h) + 1;
              const d2 = 2 * p.a;
              return {
                title: "Second Derivative Test — f'(c) = 0 & f''(c) > 0 ⇒ Local Min!",
                params: p,
                sliders: [
                  { key: "a", label: "Curvature (a)", unit: "", min: -3, max: 3, step: 0.5 },
                  { key: "h", label: "Vertex x = c", unit: "", min: 0, max: 4, step: 0.5 },
                ],
                promptHTML: `<p>At critical point <strong>x = ${p.h}</strong> (where <strong>f'(${p.h}) = 0</strong>), evaluate <strong>f''(${p.h}) = ${d2.toFixed(1)}</strong> to classify whether it&rsquo;s a local min, local max, or inconclusive!</p>`,
                quiz: {
                  promptHTML: `If <strong>f'(4) = 0</strong> and <strong>f''(4) = −7</strong>, what does the Second Derivative Test conclude at x = 4?`,
                  options: [
                    { label: "Relative minimum", correct: false },
                    { label: "Relative MAXIMUM (concave down frown!)", correct: true },
                    { label: "Inflection point", correct: false },
                    { label: "Test fails", correct: false },
                  ],
                  correctMsg: "Yes! Flat tangent (f'=0) on a concave-down frown (f''<0) MUST be a Relative Maximum!",
                  wrongMsg: "Picture it: f'' < 0 is a frown (∩); a horizontal tangent at the top of a frown is a Local Maximum!",
                },
                solHTML: `<p class="mono-block">f'(${p.h}) = 0 and f''(${p.h}) = ${d2.toFixed(1)}<br />Conclusion: <strong>${d2 > 0 ? "Local Minimum (f'' > 0)" : d2 < 0 ? "Local Maximum (f'' < 0)" : "Inconclusive (f'' = 0)"}</strong></p>`,
                telemetry: () => [{ label: "f'(c)", val: "0" }, { label: "f''(c)", val: `${d2.toFixed(1)}` }, { label: "Verdict", val: d2 > 0 ? "Local Min" : d2 < 0 ? "Local Max" : "Inconclusive" }],
                preds: [{ label: "f''(c)", val: `${d2.toFixed(1)}` }, { label: "Classification", val: d2 > 0 ? "Local Min" : d2 < 0 ? "Local Max" : "Inconclusive" }],
                eq: `f'(c) = 0 & f''(c) ${d2 > 0 ? "> 0 ⇒ Min" : d2 < 0 ? "< 0 ⇒ Max" : "= 0 ⇒ Use 1st Deriv Test"}`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(-1, 5, -8, 10);
                  pl.plot(f, d2 >= 0 ? "#059669" : "#dc2626", 3);
                  pl.hline(1, "#94a3b8");
                  pl.dot(p.h, 1, "#2563eb", 7);
                  g.pill(d2 > 0 ? "f'' > 0 (Smiley Cup) ⇒ Local MIN!" : d2 < 0 ? "f'' < 0 (Frown) ⇒ Local MAX!" : "f'' = 0 ⇒ Inconclusive!", 450, 22, d2 > 0 ? "#047857" : "#b91c1c");
                },
              };
            },
            randomize: (p) => ({ a: pickD([-2, 2], [-3, -1, 1, 3], [-2.5, -1.5, 1.5, 2.5], p.a), h: pickD([1, 2, 3], [0, 1, 2, 3, 4], [0.5, 1.5, 2.5, 3.5], p.h) }),
          },
          {
            code: "C5-S-04",
            name: "AP Style Classic: Read f from Graph of f'",
            build(custom) {
              const p = custom || { zeroX: 2, peakX: 4 };
              // Graph shown IS f'(x) = -0.5(x - peakX)^2 + 0.5(zeroX - peakX)^2 -> zero at zeroX, peak at peakX
              const fp = (x) => -0.5 * (x - p.peakX) ** 2 + 0.5 * (p.zeroX - p.peakX) ** 2;
              return {
                title: "Guaranteed AP Style — Analyzing f(x) When Given the Graph of f'(x)!",
                params: p,
                sliders: [
                  { key: "zeroX", label: "Zero of f' (x₁)", unit: "", min: 0.5, max: 3.0, step: 0.5 },
                  { key: "peakX", label: "Peak of f' (x₂)", unit: "", min: 3.5, max: 5.5, step: 0.5 },
                ],
                promptHTML: `<p><strong>Most Tested AP Calculus Skill:</strong> The blue curve plotted IS <strong>f'(x)</strong> (NOT f!). Read directly off f' where original <strong>f</strong> has a local min AND where <strong>f</strong> has a point of inflection!</p>`,
                quiz: {
                  promptHTML: `When looking at the graph of <strong>f'(x)</strong>, where does the original function <strong>f(x)</strong> have a <strong>Point of Inflection</strong>?`,
                  options: [
                    { label: "Where f'(x) crosses the x-axis", correct: false },
                    { label: "Where f'(x) has a local max or min (changes from inc to dec)!", correct: true },
                    { label: "Where f'(x) > 0", correct: false },
                    { label: "At x = 0 always", correct: false },
                  ],
                  correctMsg: `AP 5-Score mastery! A peak/valley on f' means f'' = (f')' changes sign → Inflection Point of f at x = ${p.peakX}!`,
                  wrongMsg: "Inflection points of f happen where f'' changes sign — i.e., where the graph of f' switches between increasing and decreasing!",
                },
                solHTML: `<p class="mono-block">f' crosses − to + at x = ${p.zeroX} → <strong>f has a Local Min at x = ${p.zeroX}</strong><br />f' switches increasing to decreasing at x = ${p.peakX} → <strong>f has an Inflection Point at x = ${p.peakX}</strong>!</p>`,
                telemetry: () => [{ label: "f Local Min", val: `x = ${p.zeroX} (f': −→+)` }, { label: "f Inflection", val: `x = ${p.peakX} (f' peak)` }, { label: "f Concave Up", val: `x < ${p.peakX}` }],
                preds: [{ label: "f Local Min", val: `x = ${p.zeroX}` }, { label: "f Inflection", val: `x = ${p.peakX}` }],
                eq: `f' zero (−→+) ⇒ f Min · f' peak ⇒ f Inflection!`,
                draw(g) {
                  g.clear();
                  const pl = g.makePlane(0, 7, -4, 7);
                  pl.plot(fp, "#2563eb", 3.2);
                  pl.dot(p.zeroX, 0, "#dc2626", 7);
                  pl.dot(p.peakX, fp(p.peakX), "#7c3aed", 7);
                  g.pill(`Graph of f'(x) · Red = f Local Min (${p.zeroX}) · Purple = f Inflection (${p.peakX})`, 450, 22, "#1d4ed8");
                },
              };
            },
            randomize: (p) => ({ zeroX: pickD([1, 2], [1, 1.5, 2, 2.5], [0.5, 1.5, 2.5, 3], p.zeroX), peakX: pickD([4, 5], [3.5, 4, 5], [3.5, 4.5, 5.5], p.peakX) }),
          },
          {
            code: "C5-S-05",
            name: "Connecting f, f' & f'' Signs (AP Table Style)",
            build(custom) {
              const p = custom || { r1: 1, r2: 3 };
              // f'(x) = (x - r1)(x - r2) -> f''(x) = 2x - (r1 + r2)
              const infX = 0.5 * (p.r1 + p.r2);
              const f = (x) => (x ** 3) / 3 - infX * x * x + p.r1 * p.r2 * x;
              const fp = (x) => (x - p.r1) * (x - p.r2);
              const fpp = (x) => 2 * x - (p.r1 + p.r2);
              return {
                title: "AP Table & Graph Synthesis — Reading f, f', and f'' Together",
                params: p,
                sliders: [
                  { key: "r1", label: "Local Max (r₁)", unit: "", min: 0, max: 2, step: 0.5 },
                  { key: "r2", label: "Local Min (r₂)", unit: "", min: 2.5, max: 4.5, step: 0.5 },
                ],
                promptHTML: `<p>Given <strong>f'(x) = (x − ${p.r1})(x − ${p.r2})</strong>, determine on which interval <strong>f</strong> is BOTH <strong>decreasing AND concave up</strong>!</p>`,
                quiz: {
                  promptHTML: `On which open interval is the original function <strong>f(x)</strong> BOTH <strong>decreasing (f' &lt; 0)</strong> and <strong>concave up (f'' &gt; 0)</strong>?`,
                  options: [
                    { label: `(${infX.toFixed(1)}, ${p.r2}) — where f' is negative AND increasing`, correct: true },
                    { label: `(${p.r1}, ${infX.toFixed(1)}) — where f' is negative and decreasing`, correct: false },
                    { label: `(${p.r2}, ∞) — where f' is positive and increasing`, correct: false },
                    { label: `(−∞, ${p.r1}) — where f' is positive and decreasing`, correct: false },
                  ],
                  correctMsg: `Yes! f decreasing means f' < 0 (between ${p.r1} and ${p.r2}); f concave up means f'' > 0 (x > ${infX.toFixed(1)}). Their overlap is (${infX.toFixed(1)}, ${p.r2})!`,
                  wrongMsg: "Check BOTH signs simultaneously: f decreases where f' < 0, and f is concave up where f'' > 0 (i.e., where f' is INCREASING)!",
                },
                solHTML: `<p class="mono-block">1. f'(x) &lt; 0 on (${p.r1}, ${p.r2}) → f is decreasing<br />2. f''(x) = 2x − ${(p.r1 + p.r2).toFixed(1)} &gt; 0 for x &gt; ${infX.toFixed(1)} → f is concave up<br />3. Overlap (Decreasing + Concave Up): <strong>(${infX.toFixed(1)}, ${p.r2})</strong></p>`,
                telemetry: (prog) => {
                  const x = -0.5 + prog * 5.5;
                  return [{ label: "x", val: x.toFixed(2) }, { label: "f'(x)", val: `${fp(x) >= 0 ? "+" : "−"} (${fp(x).toFixed(1)})` }, { label: "f''(x)", val: `${fpp(x) >= 0 ? "+ (CU)" : "− (CD)"}` }];
                },
                preds: [{ label: "Inflection x", val: infX.toFixed(1) }, { label: "Decr + Conc Up", val: `(${infX.toFixed(1)}, ${p.r2})` }],
                eq: `f' < 0 and f'' > 0 on (${infX.toFixed(1)}, ${p.r2})`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-0.5, 5, -4, 6);
                  pl.shade(fp, infX, p.r2, "rgba(22,163,74,0.22)");
                  pl.plot(f, "#2563eb", 3);
                  pl.plot(fp, "#ea580c", 2.2, [6, 4]);
                  pl.dot(infX, f(infX), "#16a34a", 7);
                  const x = -0.5 + prog * 5.5;
                  pl.dot(x, f(x), "#2563eb", 6);
                  g.pill(`Blue: f(x) · Orange dashed: f'(x) · Green shade: Decr & Concave Up (${infX.toFixed(1)}, ${p.r2})`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ r1: pickD([0, 1], [0.5, 1, 1.5], [0, 1, 1.5, 2], p.r1), r2: pickD([3, 4], [2.5, 3, 4], [3, 3.5, 4.5], p.r2) }),
          },
        ],
      },
      {
        id: "u5-opt",
        tabLabel: "📦 Optimization",
        label: "Optimization Problems",
        problems: [
          {
            code: "C5-O-01",
            name: "River-Side Fence Max Area",
            build(custom) {
              const p = custom || { P: 120 };
              const xOpt = p.P / 4;
              const yOpt = p.P / 2;
              const aMax = xOpt * yOpt;
              return {
                title: "Optimization — Maximum Area Fence Against a River (2x + y = P)",
                params: p,
                sliders: [{ key: "P", label: "Total Fencing (P)", unit: "m", min: 40, max: 240, step: 20 }],
                promptHTML: `<p>You have <strong>${p.P} m</strong> of fencing to enclose a rectangular pasture beside a straight river (no fence needed along the river: <strong>2x + y = ${p.P}</strong>).</p>
                  <p class="prompt-question"><strong>Optimize:</strong> Find dimensions <strong>x</strong> and <strong>y</strong> that maximize area <strong>A(x) = x(${p.P} − 2x)</strong>!</p>`,
                quiz: {
                  promptHTML: `For a 3-sided fence against a straight river, what ratio of <strong>length y (along river)</strong> to <strong>width x</strong> always maximizes area?`,
                  options: [
                    { label: "Square (y = x)", correct: false },
                    { label: "2-to-1 rectangle (y = 2x!)", correct: true },
                    { label: "3-to-1 rectangle", correct: false },
                    { label: "Depends on P", correct: false },
                  ],
                  correctMsg: `Spot on! A'(x) = P − 4x = 0 → x = P/4 and y = P/2 = 2x (Max Area = ${aMax.toFixed(0)} m²)!`,
                  wrongMsg: "Differentiate A(x) = Px − 2x²: A'(x) = P − 4x = 0 → x = P/4, y = P − 2x = P/2 = 2x!",
                },
                solHTML: `<p class="mono-block">Constraint: y = ${p.P} − 2x → A(x) = ${p.P}x − 2x²<br />A'(x) = ${p.P} − 4x = 0 → <strong>x = ${xOpt.toFixed(1)} m, y = ${yOpt.toFixed(1)} m</strong><br />Max Area = <strong>${aMax.toFixed(0)} m²</strong> (A'' = −4 &lt; 0 confirms Max!)</p>`,
                telemetry: () => [{ label: "Optimal x", val: `${xOpt.toFixed(1)} m` }, { label: "Optimal y", val: `${yOpt.toFixed(1)} m` }, { label: "Max Area", val: `${aMax.toFixed(0)} m²` }],
                preds: [{ label: "Best (x × y)", val: `${xOpt.toFixed(0)} × ${yOpt.toFixed(0)} m` }, { label: "Max Area", val: `${aMax.toFixed(0)} m²` }],
                eq: `A'(x) = ${p.P} − 4x = 0 ⇒ Max Area = ${aMax.toFixed(0)} m²`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(0, p.P / 2, 0, aMax * 1.2);
                  const A = (x) => x * (p.P - 2 * x);
                  pl.plot(A, "#2563eb", 3);
                  const xNow = 2 + prog * (xOpt - 2);
                  pl.dot(xNow, A(xNow), "#ea580c", 7);
                  pl.dot(xOpt, aMax, "#059669", 7, true);
                  g.pill(`Area A(x) peaks at x = ${xOpt.toFixed(1)} m → Max Area = ${aMax.toFixed(0)} m²`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ P: pickD([40, 80, 120], [80, 120, 160, 200], [60, 100, 140, 220], p.P) }),
          },
          {
            code: "C5-O-02",
            name: "Cut-Corner Open Box Max Volume",
            build(custom) {
              const p = custom || { S: 12 };
              const xOpt = p.S / 6;
              const vMax = xOpt * Math.pow(p.S - 2 * xOpt, 2);
              return {
                title: "Optimization — Open-Top Box Cut From Square Cardboard (S × S)",
                params: p,
                sliders: [{ key: "S", label: "Cardboard Side (S)", unit: "in", min: 6, max: 24, step: 2 }],
                promptHTML: `<p>Cut identical <strong>x × x</strong> squares from all 4 corners of a <strong>${p.S} × ${p.S} in</strong> cardboard sheet and fold up the sides to maximize volume <strong>V(x) = x(${p.S} − 2x)²</strong>!</p>`,
                quiz: {
                  promptHTML: `For ANY square sheet of side S, what corner cut <strong>x</strong> maximizes the box volume?`,
                  options: [
                    { label: "x = S / 2 (zero volume!)", correct: false },
                    { label: "x = S / 4", correct: false },
                    { label: "x = S / 6!", correct: true },
                    { label: "x = S / 8", correct: false },
                  ],
                  correctMsg: `Spot on! V'(x) = (S − 2x)(S − 6x) = 0 → valid root is x = S/6 = ${xOpt.toFixed(2)} in (Max V = ${vMax.toFixed(1)} in³)!`,
                  wrongMsg: "Expand V(x) = S²x − 4Sx² + 4x³ → V'(x) = (S−2x)(S−6x) = 0 → x = S/6!",
                },
                solHTML: `<p class="mono-block">V(x) = x(${p.S} − 2x)² on (0, ${p.S / 2})<br />V'(x) = (${p.S} − 2x)(${p.S} − 6x) = 0 → <strong>x = ${xOpt.toFixed(2)} in</strong><br />Max Volume = <strong>${vMax.toFixed(1)} in³</strong></p>`,
                telemetry: () => [{ label: "Optimal Cut x", val: `${xOpt.toFixed(2)} in` }, { label: "Base Side", val: `${(p.S - 2 * xOpt).toFixed(1)} in` }, { label: "Max Volume", val: `${vMax.toFixed(1)} in³` }],
                preds: [{ label: "Best Cut x", val: `${xOpt.toFixed(2)} in` }, { label: "Max Volume", val: `${vMax.toFixed(1)} in³` }],
                eq: `V'(x) = 0 ⇒ x = S/6 = ${xOpt.toFixed(2)} in · V_max = ${vMax.toFixed(1)} in³`,
                draw(g, prog) {
                  g.clear();
                  const V = (x) => x * Math.pow(p.S - 2 * x, 2);
                  const pl = g.makePlane(0, p.S / 2, 0, vMax * 1.2);
                  pl.plot(V, "#2563eb", 3);
                  const x = 0.2 + prog * (xOpt - 0.2);
                  pl.dot(x, V(x), "#ea580c", 7);
                  pl.dot(xOpt, vMax, "#059669", 7, true);
                  g.pill(`Volume peaks at x = S/6 = ${xOpt.toFixed(2)} in (Max V = ${vMax.toFixed(1)} in³)`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ S: pickD([6, 12, 18], [6, 12, 18, 24], [8, 10, 14, 20, 22], p.S) }),
          },
          {
            code: "C5-O-03",
            name: "Closest Point on Curve (Min Distance)",
            build(custom) {
              const p = custom || { yPt: 4 };
              // Closest point on y = x^2 to (0, yPt) -> minimize D^2 = x^2 + (x^2 - yPt)^2 -> d(D^2)/dx = 2x + 4x(x^2 - yPt) = 2x(2x^2 - 2yPt + 1) = 0
              const xOpt = p.yPt > 0.5 ? Math.sqrt(p.yPt - 0.5) : 0;
              const yOpt = xOpt * xOpt;
              const dMin = Math.hypot(xOpt, yOpt - p.yPt);
              return {
                title: "Optimization — Closest Point on y = x² to (0, k) (Minimize D²!)",
                params: p,
                sliders: [{ key: "yPt", label: "Target (0, k)", unit: "", min: 1, max: 6, step: 0.5 }],
                promptHTML: `<p>Find the point <strong>(x, x²)</strong> on the parabola <strong>y = x²</strong> that is <strong>closest</strong> to <strong>(0, ${p.yPt})</strong>!</p>
                  <p class="prompt-question"><strong>Smart AP Shortcut:</strong> Minimize squared distance <strong>S(x) = x² + (x² − ${p.yPt})²</strong> so you never have to differentiate a square root!</p>`,
                quiz: {
                  promptHTML: `Why can you minimize <strong>D²(x)</strong> instead of <strong>D(x) = √(D²)</strong> to find the exact same optimal x?`,
                  options: [
                    { label: "D² and D are equal", correct: false },
                    { label: "Because √u is strictly increasing, D² and D share the exact same minimum location!", correct: true },
                    { label: "Only works for parabolas", correct: false },
                    { label: "You can't — you must use √", correct: false },
                  ],
                  correctMsg: `Yes! Minimizing D² avoids messy chain-rule square roots and yields x = ±√(k − ½) = ±${xOpt.toFixed(2)}!`,
                  wrongMsg: "Since D ≥ 0, minimizing D² gives the exact same critical x without differentiating a square root!",
                },
                solHTML: `<p class="mono-block">S(x) = x² + (x² − ${p.yPt})² → S'(x) = 2x(2x² − ${2 * p.yPt - 1}) = 0<br />x = ±√(${(p.yPt - 0.5).toFixed(1)}) = <strong>±${xOpt.toFixed(2)}</strong> → Min Distance = <strong>${dMin.toFixed(2)}</strong></p>`,
                telemetry: () => [{ label: "Best x", val: `±${xOpt.toFixed(2)}` }, { label: "Best y = x²", val: `${yOpt.toFixed(2)}` }, { label: "Min Distance", val: `${dMin.toFixed(2)}` }],
                preds: [{ label: "Closest Point", val: `(±${xOpt.toFixed(2)}, ${yOpt.toFixed(2)})` }, { label: "Min Dist D", val: `${dMin.toFixed(2)}` }],
                eq: `x_opt = ±√(k − 0.5) = ±${xOpt.toFixed(2)} · D_min = ${dMin.toFixed(2)}`,
                draw(g, prog) {
                  g.clear();
                  const pl = g.makePlane(-3.5, 3.5, -0.5, Math.max(7, p.yPt + 2));
                  pl.plot((x) => x * x, "#2563eb", 3);
                  pl.dot(0, p.yPt, "#dc2626", 7);
                  const x = prog * xOpt;
                  pl.poly([[0, p.yPt], [x, x * x]], null, "#059669", 2.5);
                  pl.dot(x, x * x, "#059669", 6);
                  g.pill(`Shortest line to (0, ${p.yPt}) hits (±${xOpt.toFixed(2)}, ${yOpt.toFixed(2)}) · D = ${dMin.toFixed(2)}`, 450, 22, "#047857");
                },
              };
            },
            randomize: (p) => ({ yPt: pickD([1.5, 2.5, 4.5], [1.5, 2.5, 4, 5], [1, 2, 3, 4.5, 6], p.yPt) }),
          },
        ],
      },
    ],
  });
})();
