// STEMinAction — Power Tools Suite:
// 1) Instant Global Topic Search (Cmd/Ctrl+K) across all 18 units, sims, & formulas
// 2) 60-Second AP Blitz Speed-Drill Game (Physics, Calc, or Mixed + Combo + High Scores)
// 3) One-Click Printable 1-Page AP Unit & Full-Course Cheat Sheets
(() => {
  const BLITZ_BEST_KEY = "steminaction_blitz_best_v1";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffle(arr) {
    return window.stemShuffle ? window.stemShuffle(arr) : arr.slice().sort(() => Math.random() - 0.5);
  }

  // =========================================================================
  // 1. INSTANT GLOBAL TOPIC SEARCH (⌘K / Ctrl+K)
  // =========================================================================
  const SEARCH_CATALOG = [
    // AP Physics 1 Units & Key Simulations
    { type: "Physics Unit 1", title: "Kinematics — Projectiles & Free Kick", keywords: "projectile soccer launch angle range max height trajectory ramp jump cyclist p1-kin", link: "phys:unit-1-kinematics", code: "P1-KIN-01", topic: "p1-kin-01" },
    { type: "Physics Unit 1", title: "Stunt Cyclist Ramp Jump (AP Style)", keywords: "cyclist bike ramp jump water gap kinematics ap style p1-kin-06", link: "phys:unit-1-kinematics", code: "P1-KIN-06", topic: "p1-kin-01" },
    { type: "Physics Unit 1", title: "1D Motion — Catch-Up Chase & Free Fall", keywords: "1d car chase patrol braking free fall cliff ramp linearization d vs t2 1d-01 1d-05", link: "phys:unit-1-kinematics", code: "1D-01", topic: "lab-1d" },
    { type: "Physics Unit 1", title: "Motion Graphs (x–t, v–t, a–t)", keywords: "motion graph slope area velocity time position acceleration gr-01", link: "phys:unit-1-kinematics", code: "GR-01", topic: "lab-graphs" },
    { type: "Physics Unit 1", title: "Vectors & River Crossing", keywords: "vector addition components boat river crossing resultant vec-01", link: "phys:unit-1-kinematics", code: "VEC-01", topic: "lab-vectors" },
    { type: "Physics Unit 1", title: "Units, Conversions & Sig Figs", keywords: "unit conversion dimensional analysis significant figures metric", link: "phys:unit-1-kinematics", code: "UNIT-01", topic: "lab-units" },
    { type: "Physics Unit 2", title: "Dynamics — Forces, FBDs & Tension", keywords: "newton laws fbd free body diagram elevator tension spring scale dyn-v", link: "phys:unit-2-dynamics" },
    { type: "Physics Unit 2", title: "Inclined Ramps & Friction (Static/Kinetic)", keywords: "incline ramp angle friction mu normal force block sliding dyn-r dyn-f", link: "phys:unit-2-dynamics" },
    { type: "Physics Unit 2", title: "Atwood Machine & Pulley Systems", keywords: "atwood pulley hanging block tension acceleration two blocks dyn-p", link: "phys:unit-2-dynamics" },
    { type: "Physics Unit 2", title: "Circular Motion, Vertical Loop & Orbits", keywords: "centripetal circular loop banked curve gravitation satellite orbit kepler dyn-c dyn-g", link: "phys:unit-2-dynamics" },
    { type: "Physics Unit 3", title: "Work, Energy & Power — Coasters & Springs", keywords: "work kinetic potential energy conservation roller coaster loop spring hooke thermal friction power", link: "phys:unit-3-energy" },
    { type: "Physics Unit 4", title: "Linear Momentum, Impulse & Collisions", keywords: "momentum impulse f-t graph area elastic inelastic explosion ballistic pendulum", link: "phys:unit-4-momentum" },
    { type: "Physics Unit 5", title: "Torque, Equilibrium & Massive Pulley (τ = Iα)", keywords: "torque rotational kinematics lever arm equilibrium inertia massive pulley angular acceleration", link: "phys:unit-5-torque" },
    { type: "Physics Unit 6", title: "Rolling Without Slipping & Angular Momentum (L)", keywords: "rolling ramp solid sphere disk hoop rotational kinetic energy angular momentum turntable clay dart rod", link: "phys:unit-6-rotenergy" },
    { type: "Physics Unit 7", title: "Simple Harmonic Motion (SHM) — Spring & Pendulum", keywords: "shm oscillation spring period pendulum linearization t2 vs l mass drop equilibrium amplitude", link: "phys:unit-7-oscillations" },
    { type: "Physics Unit 8", title: "Fluids — Pressure, Buoyancy & Bernoulli", keywords: "fluid density pressure pascal hydraulic manometer archimedes buoyancy anchor paradox venturi torricelli bernoulli wing lift fluid density lab", link: "phys:unit-8-fluids" },

    // AP Calculus AB & BC Units & Key Simulations
    { type: "Calculus Unit 1", title: "Limits, Discontinuities & IVT", keywords: "limit squeeze theorem removable jump infinite asymptote continuity ivt intermediate value c1", link: "calc:C1-L-01" },
    { type: "Calculus Unit 2", title: "Differentiation — Power, Product & Quotient Rules", keywords: "derivative tangent line secant slope power rule product rule quotient rule table c2", link: "calc:C2-D-01" },
    { type: "Calculus Unit 3", title: "Chain Rule, Implicit & Inverse Derivatives", keywords: "chain rule implicit differentiation xy inverse derivative arctan arcsin c3", link: "calc:C3-C-01" },
    { type: "Calculus Unit 4", title: "Related Rates, Particle Motion & L'Hôpital", keywords: "related rates ladder cone sphere speeding up rate in rate out linearization lhopital l'hopital c4", link: "calc:C4-M-01" },
    { type: "Calculus Unit 5", title: "MVT, Candidates Test, f' Graphs & Optimization", keywords: "mvt mean value theorem evt candidates test first second derivative concavity inflection optimization graph of f prime c5", link: "calc:C5-T-01" },
    { type: "Calculus Unit 6", title: "Integration, Riemann Sums, FTC & u-Sub", keywords: "integral riemann left right midpoint trapezoid ftc accumulation function u-substitution by parts partial fractions improper c6", link: "calc:C6-R-01" },
    { type: "Calculus Unit 7", title: "Differential Equations, Slope Fields & Euler [BC]", keywords: "differential equation diffeq slope field separation of variables exponential logistic growth euler method c7", link: "calc:C7-S-01" },
    { type: "Calculus Unit 8", title: "Area Between Curves, Cross-Sections & Washer Volumes", keywords: "area volume washer disk disc shifted axis cross section square semicircle average value total distance arc length c8", link: "calc:C8-A-01" },
    { type: "Calculus Unit 9 [BC]", title: "Parametric Curves, Vectors & Polar Area", keywords: "bc parametric dy/dx speed vector planar motion polar cardioid rose area between polar curves c9", link: "calc:C9-P-01" },
    { type: "Calculus Unit 10 [BC]", title: "Infinite Series, Taylor Polynomials & Lagrange Error", keywords: "bc series convergence ratio test geometric p-series alternating error bound interval of convergence taylor maclaurin lagrange error c10", link: "calc:C10-C-01" },

    // Tools & Quick Actions
    { type: "Tool", title: "📅 Smart Study Calendar & AI Study Plan Generator", keywords: "calendar schedule study plan ai coach planner deadline dates", action: "planner" },
    { type: "Tool", title: "⏱ Timed AP Diagnostic & Score Predictor (1–5)", keywords: "diagnostic test quiz exam score predictor 1-5 weak units", action: "diagnostic" },
    { type: "Tool", title: "⚡ 60-Second AP Blitz Speed Game", keywords: "blitz game speed drill flashcards timer high score", action: "blitz" },
    { type: "Tool", title: "📐 Interactive AP Formula Sheet", keywords: "formula sheet equations reference variables", action: "formulas" },
    { type: "Tool", title: "🖨 Printable 1-Page Unit Cheat Sheets", keywords: "print pdf cheat sheet summary study guide", action: "cheatsheets" },
  ];

  function buildFullSearchIndex() {
    const items = SEARCH_CATALOG.slice();
    // Dynamically append every individual AP Formula from STEM_FORMULAS
    if (window.STEM_FORMULAS && window.STEM_FORMULAS.data) {
      ["physics", "calculus"].forEach((course) => {
        (window.STEM_FORMULAS.data[course] || []).forEach((f) => {
          items.push({
            type: `Formula · ${course === "physics" ? "Physics" : "Calculus"}`,
            title: `${f.name}: ${f.eq}`,
            keywords: `${f.unit} ${f.name} ${f.eq} ${f.symbols} ${f.trap}`,
            link: f.lab,
          });
        });
      });
    }
    // Dynamically append every individual Calculus problem from CALC_LAB if loaded
    if (window.CALC_LAB && window.CALC_LAB.registry && window.CALC_LAB.registry.problemMap) {
      Object.entries(window.CALC_LAB.registry.problemMap).forEach(([code, entry]) => {
        if (entry && entry.meta && entry.meta.name) {
          items.push({
            type: `Calc Sim · ${code}`,
            title: entry.meta.name,
            keywords: `${code} ${entry.meta.name} ${entry.unitId || ""}`,
            link: `calc:${code}`,
          });
        }
      });
    }
    return items;
  }

  function searchItems(query, index) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return index.slice(0, 12);
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of index) {
      const hayTitle = item.title.toLowerCase();
      const hayAll = `${item.type} ${item.title} ${item.keywords || ""}`.toLowerCase();
      if (!terms.every((t) => hayAll.includes(t))) continue;
      let score = 0;
      if (hayTitle.includes(q)) score += 30;
      if (hayTitle.startsWith(q)) score += 20;
      terms.forEach((t) => {
        if (hayTitle.includes(t)) score += 10;
        else score += 3;
      });
      if (item.type.startsWith("Physics Unit") || item.type.startsWith("Calculus Unit")) score += 4;
      scored.push({ item, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 14).map((x) => x.item);
  }

  function executeSearchItem(item) {
    if (!item) return;
    if (item.action === "planner") {
      if (window.STEM_ROUTER) window.STEM_ROUTER.showCourse("home", false);
      setTimeout(() => {
        const sec = document.getElementById("study-planner");
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
      return;
    }
    if (item.action === "diagnostic" && window.STEM_DIAGNOSTIC) { window.STEM_DIAGNOSTIC.open(); return; }
    if (item.action === "blitz" && window.STEM_BLITZ) { window.STEM_BLITZ.open(); return; }
    if (item.action === "formulas" && window.STEM_FORMULAS) { window.STEM_FORMULAS.open(); return; }
    if (item.action === "cheatsheets" && window.STEM_CHEATSHEETS) { window.STEM_CHEATSHEETS.open(); return; }

    if (item.topic && window.STEM_ROUTER && window.STEM_ROUTER.showPhysicsTopic) {
      window.STEM_ROUTER.showPhysicsTopic(item.topic, false);
      if (item.code && item.topic === "p1-kin-01" && window.loadProjectileProblem) window.loadProjectileProblem(item.code, false);
      else if (item.code && item.topic === "lab-1d" && window.loadKin1dProblem) window.loadKin1dProblem(item.code);
      else if (item.code && item.topic === "lab-graphs" && window.loadGraphsProblem) window.loadGraphsProblem(item.code);
      else if (item.code && item.topic === "lab-vectors" && window.loadVectorsProblem) window.loadVectorsProblem(item.code);
      else if (item.code && item.topic === "lab-units" && window.loadUnitsProblem) window.loadUnitsProblem(item.code);
      return;
    }
    if (item.link && window.STEM_ROUTER && window.STEM_ROUTER.openLabLink) {
      window.STEM_ROUTER.openLabLink(item.link);
    }
  }

  function initGlobalSearch() {
    let modal = null;
    let index = [];
    let activeIdx = 0;
    let curResults = [];

    function openSearch() {
      index = buildFullSearchIndex();
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "globalSearchModal";
        modal.className = "st-modal-backdrop";
        modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
        document.body.appendChild(modal);
      }
      modal.hidden = false;
      activeIdx = 0;
      modal.innerHTML = `
        <div class="st-modal gs-modal" role="dialog" aria-label="Search STEMinAction">
          <div class="gs-input-bar">
            <span class="gs-icon">🔍</span>
            <input type="search" id="gsInput" class="gs-input" placeholder="Search any unit, sim, or formula (e.g. Atwood, Bernoulli, Taylor, related rates)..." autocomplete="off" />
            <kbd class="gs-kbd">ESC</kbd>
          </div>
          <div class="gs-results" id="gsResults"></div>
          <div class="gs-foot">
            <span>↑↓ Navigate</span><span>↵ Open</span><span>⌘K / Ctrl+K anytime</span>
          </div>
        </div>`;

      const input = modal.querySelector("#gsInput");
      const resBox = modal.querySelector("#gsResults");

      function renderResults() {
        curResults = searchItems(input.value, index);
        if (activeIdx >= curResults.length) activeIdx = 0;
        if (!curResults.length) {
          resBox.innerHTML = `<div class="gs-empty">No matches for "${esc(input.value)}". Try "projectile", "torque", "Bernoulli", "chain rule", or "Taylor".</div>`;
          return;
        }
        resBox.innerHTML = curResults.map((it, i) => `
          <button type="button" class="gs-row ${i === activeIdx ? "active" : ""}" data-gs-idx="${i}">
            <span class="gs-type">${esc(it.type)}</span>
            <span class="gs-title">${esc(it.title)}</span>
            <span class="gs-go">→</span>
          </button>`).join("");

        resBox.querySelectorAll("[data-gs-idx]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const chosen = curResults[parseInt(btn.dataset.gsIdx, 10)];
            closeSearch();
            executeSearchItem(chosen);
          });
        });
      }

      input.addEventListener("input", () => { activeIdx = 0; renderResults(); });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); activeIdx = (activeIdx + 1) % Math.max(1, curResults.length); renderResults(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); activeIdx = (activeIdx - 1 + Math.max(1, curResults.length)) % Math.max(1, curResults.length); renderResults(); }
        else if (e.key === "Enter" && curResults[activeIdx]) {
          e.preventDefault();
          const chosen = curResults[activeIdx];
          closeSearch();
          executeSearchItem(chosen);
        } else if (e.key === "Escape") {
          closeSearch();
        }
      });

      renderResults();
      setTimeout(() => { if (input && input.focus) input.focus(); }, 20);
    }

    function closeSearch() {
      if (modal) modal.hidden = true;
    }

    const navBtn = document.getElementById("navSearchBtn");
    if (navBtn) navBtn.addEventListener("click", openSearch);

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modal && !modal.hidden) closeSearch();
        else openSearch();
      } else if (e.key === "Escape" && modal && !modal.hidden) {
        closeSearch();
      }
    });

    window.STEM_SEARCH = { open: openSearch, close: closeSearch, searchItems, buildFullSearchIndex };
  }

  // =========================================================================
  // 2. 60-SECOND AP BLITZ GAME (FORMULAS, DERIVATIVES & INTEGRALS)
  // =========================================================================
  const BLITZ_BANK = {
    physics: [
      { q: "Area under a velocity vs. time (v–t) graph equals:", a: "Displacement (Δx)", d: ["Acceleration (a)", "Total force (F)", "Kinetic energy (K)"] },
      { q: "Slope of a velocity vs. time (v–t) graph equals:", a: "Acceleration (a)", d: ["Displacement (Δx)", "Momentum (p)", "Work (W)"] },
      { q: "At the peak of a projectile's arc (launched at θ > 0), what is vᵧ?", a: "0 m/s", d: ["v₀ sin θ", "−9.8 m/s", "v₀ cos θ"] },
      { q: "Time-independent kinematics formula:", a: "v² = v₀² + 2aΔx", d: ["v = v₀ + ½at²", "Δx = vt²", "a = v² / Δx"] },
      { q: "Centripetal acceleration of an object moving at speed v in radius r:", a: "a_c = v² / r", d: ["a_c = vr²", "a_c = v / r²", "a_c = ½mv²"] },
      { q: "Maximum static friction force on a surface with normal force F_N:", a: "f_s,max = μ_s F_N", d: ["f_s,max = μ_s m", "f_s,max = F_N / μ_s", "f_s,max = μ_s g"] },
      { q: "Newton's Law of Universal Gravitation:", a: "F_g = G m₁m₂ / r²", d: ["F_g = G m₁m₂ / r", "F_g = m₁m₂ g r²", "F_g = G(m₁+m₂)/r²"] },
      { q: "Double the speed v of a car — its Kinetic Energy K multiplies by:", a: "4×", d: ["2×", "8×", "√2×"] },
      { q: "Elastic potential energy stored in a spring compressed by x:", a: "U_s = ½kx²", d: ["U_s = kx", "U_s = ½k²x", "U_s = 2kx²"] },
      { q: "Work done by a force perpendicular to displacement (θ = 90°):", a: "0 J", d: ["F · d", "−F · d", "½Fd"] },
      { q: "Mechanical Power in terms of constant force F and velocity v:", a: "P = Fv cos θ", d: ["P = F / v", "P = ½Fv²", "P = FΔt"] },
      { q: "Area under a Force vs. Time (F–t) graph equals:", a: "Impulse J = Δp", d: ["Work W = ΔK", "Power P", "Torque τ"] },
      { q: "In a perfectly INELASTIC collision (objects stick), which is conserved?", a: "Momentum p ONLY", d: ["Kinetic Energy K ONLY", "Both p and K", "Neither p nor K"] },
      { q: "Formula for Torque produced by force F at lever arm r and angle θ:", a: "τ = rF sin θ", d: ["τ = rF cos θ", "τ = F / r", "τ = ½rF²"] },
      { q: "Rotational analog of Newton's 2nd Law (F = ma):", a: "Στ = Iα", d: ["Στ = Iω", "Στ = ½Iω²", "Στ = mα"] },
      { q: "Which rolls down a ramp FASTEST (released from rest, same M & R)?", a: "Solid Sphere (I = ⅖MR²)", d: ["Solid Disk (I = ½MR²)", "Hollow Hoop (I = MR²)", "All tie"] },
      { q: "Angular momentum L of a rigid spinning object:", a: "L = Iω", d: ["L = ½Iω²", "L = Iα", "L = τ/ω"] },
      { q: "Period of a mass-spring oscillator (mass m, spring constant k):", a: "T = 2π√(m / k)", d: ["T = 2π√(k / m)", "T = 2π(m / k)", "T = √(m / k)"] },
      { q: "Period of a simple pendulum of length L:", a: "T = 2π√(L / g)", d: ["T = 2π√(g / L)", "T = 2π√(mL / g)", "T = 2π(L / g)"] },
      { q: "Double the amplitude A of a spring oscillator — its period T:", a: "Stays the SAME (1×)", d: ["Doubles (2×)", "Halves (½×)", "Increases by √2×"] },
      { q: "Hydrostatic pressure at depth h below an open fluid surface:", a: "P = P₀ + ρgh", d: ["P = P₀ + ½ρgh²", "P = ρgh / A", "P = P₀ − ρgh"] },
      { q: "Archimedes' buoyant force on a submerged object:", a: "F_B = ρ_fluid V_sub g", d: ["F_B = ρ_obj V_obj g", "F_B = ρ_fluid g h", "F_B = ½ρ_fluid v²"] },
      { q: "Continuity equation for incompressible fluid flow in a pipe:", a: "A₁v₁ = A₂v₂", d: ["P₁v₁ = P₂v₂", "A₁/v₁ = A₂/v₂", "v₁² + v₂² = const"] },
      { q: "When water enters a NARROWER horizontal pipe, its speed & pressure:", a: "Speed ↑, Pressure ↓", d: ["Speed ↑, Pressure ↑", "Speed ↓, Pressure ↓", "Speed ↓, Pressure ↑"] },
      { q: "Torricelli exit speed from a tank hole at depth h below water surface:", a: "v = √(2gh)", d: ["v = 2gh", "v = √(gh)", "v = ρgh"] },
      { q: "If orbital radius r of a planet DOUBLES, gravitational force F_g becomes:", a: "¼ as strong", d: ["½ as strong", "2× as strong", "4× as strong"] },
    ],
    calculus: [
      { q: "d/dx [ sin(x) ] =", a: "cos(x)", d: ["−cos(x)", "−sin(x)", "sec²(x)"] },
      { q: "d/dx [ cos(x) ] =", a: "−sin(x)", d: ["sin(x)", "−cos(x)", "sec(x)tan(x)"] },
      { q: "d/dx [ tan(x) ] =", a: "sec²(x)", d: ["sec(x)tan(x)", "−csc²(x)", "cot(x)"] },
      { q: "d/dx [ sec(x) ] =", a: "sec(x)tan(x)", d: ["sec²(x)", "−csc(x)cot(x)", "tan²(x)"] },
      { q: "d/dx [ ln(x) ] =", a: "1 / x", d: ["eˣ", "x ln(x) − x", "1 / x²"] },
      { q: "d/dx [ e^(3x) ] =", a: "3e^(3x)", d: ["e^(3x)", "3xe^(3x−1)", "(1/3)e^(3x)"] },
      { q: "d/dx [ aˣ ] =", a: "aˣ ln(a)", d: ["x a^(x−1)", "aˣ / ln(a)", "aˣ"] },
      { q: "d/dx [ arctan(x) ] =", a: "1 / (1 + x²)", d: ["1 / √(1 − x²)", "−1 / (1 + x²)", "sec²(x)"] },
      { q: "d/dx [ arcsin(x) ] =", a: "1 / √(1 − x²)", d: ["1 / (1 + x²)", "−1 / √(1 − x²)", "cos(x)"] },
      { q: "∫ (1 / x) dx =", a: "ln|x| + C", d: ["−1 / x² + C", "x⁰ + C", "1 / ln|x| + C"] },
      { q: "∫ cos(x) dx =", a: "sin(x) + C", d: ["−sin(x) + C", "−cos(x) + C", "tan(x) + C"] },
      { q: "∫ sin(x) dx =", a: "−cos(x) + C", d: ["cos(x) + C", "−sin(x) + C", "sec²(x) + C"] },
      { q: "∫ sec²(x) dx =", a: "tan(x) + C", d: ["sec(x) + C", "2sec(x)tan(x) + C", "−cot(x) + C"] },
      { q: "∫ 1 / (1 + x²) dx =", a: "arctan(x) + C", d: ["ln|1 + x²| + C", "arcsin(x) + C", "−1/(1+x²)² + C"] },
      { q: "d/dx [ ∫₀^(x²) f(t) dt ] =", a: "2x · f(x²)", d: ["f(x²)", "f(x²) − f(0)", "2x · f'(x²)"] },
      { q: "A particle is SPEEDING UP at t₀ whenever:", a: "v(t₀) and a(t₀) have the SAME sign", d: ["a(t₀) > 0 always", "v(t₀) > 0 always", "v(t₀) and a(t₀) have opposite signs"] },
      { q: "If f''(x) > 0 (concave UP), a tangent line approximation is an:", a: "UNDERESTIMATE", d: ["OVERESTIMATE", "EXACT value", "Undefined"] },
      { q: "Mean Value Theorem (MVT) guarantees f'(c) equals:", a: "[f(b) − f(a)] / (b − a)", d: ["0", "∫ₐᵇ f(x) dx", "[f'(b) − f'(a)] / (b − a)"] },
      { q: "Average value of f(x) on [a, b]:", a: "1/(b − a) ∫ₐᵇ f(x) dx", d: ["[f(b) − f(a)] / (b − a)", "∫ₐᵇ f(x) dx", "½(f(a) + f(b))"] },
      { q: "Washer volume around the x-axis (outer R, inner r):", a: "π ∫ (R² − r²) dx", d: ["π ∫ (R − r)² dx", "2π ∫ (R − r) dx", "∫ (R² − r²) dx"] },
      { q: "Total distance traveled by particle with velocity v(t) on [a, b]:", a: "∫ₐᵇ |v(t)| dt", d: ["∫ₐᵇ v(t) dt", "|v(b) − v(a)|", "∫ₐᵇ a(t) dt"] },
      { q: "[BC] Integration by Parts formula ∫ u dv =", a: "uv − ∫ v du", d: ["uv + ∫ v du", "u'v − uv'", "∫ u dv − uv"] },
      { q: "[BC] Polar curve area formula from θ = α to θ = β:", a: "½ ∫ r² dθ", d: ["π ∫ r² dθ", "∫ r dθ", "½ ∫ (dr/dθ)² dθ"] },
      { q: "[BC] Maclaurin series for eˣ:", a: "1 + x + x²/2! + x³/3! + …", d: ["x − x³/3! + x⁵/5! − …", "1 − x²/2! + x⁴/4! − …", "1 + x + x² + x³ + …"] },
      { q: "[BC] Maclaurin series for sin(x):", a: "x − x³/3! + x⁵/5! − …", d: ["1 − x²/2! + x⁴/4! − …", "1 + x + x²/2! + …", "x − x²/2 + x³/3 − …"] },
      { q: "[BC] p-series Σ (1 / nᵖ) converges if and only if:", a: "p > 1", d: ["p ≥ 1", "0 < p < 1", "p > 0"] },
      { q: "[BC] Geometric series Σ a·rⁿ converges to a/(1 − r) when:", a: "|r| < 1", d: ["|r| ≤ 1", "r > 1", "r ≠ 1"] },
      { q: "[BC] Logistic dP/dt = kP(1 − P/L) grows FASTEST when P =", a: "L / 2", d: ["L", "0", "L / 4"] },
    ],
  };

  function loadBlitzBest() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(BLITZ_BEST_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch {}
    return {};
  }

  function saveBlitzBest(obj) {
    try { if (window.localStorage) window.localStorage.setItem(BLITZ_BEST_KEY, JSON.stringify(obj)); } catch {}
  }

  function getBlitzPool(mode) {
    if (mode === "physics") return BLITZ_BANK.physics.map((x) => ({ ...x, tag: "⚛️ Physics" }));
    if (mode === "calculus") return BLITZ_BANK.calculus.map((x) => ({ ...x, tag: "∫ Calculus" }));
    return [
      ...BLITZ_BANK.physics.map((x) => ({ ...x, tag: "⚛️ Physics" })),
      ...BLITZ_BANK.calculus.map((x) => ({ ...x, tag: "∫ Calculus" })),
    ];
  }

  function initBlitzGame() {
    let modal = null;
    let timerId = null;
    let state = null;
    let keyHandler = null;

    function cleanup() {
      if (timerId) { clearInterval(timerId); timerId = null; }
      if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; }
    }

    function ensureModal() {
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "apBlitzModal";
        modal.className = "st-modal-backdrop";
        document.body.appendChild(modal);
      }
      modal.hidden = false;
    }

    function closeBlitz() {
      cleanup();
      if (modal) modal.hidden = true;
    }

    function renderMenu() {
      cleanup();
      ensureModal();
      const best = loadBlitzBest();
      modal.innerHTML = `
        <div class="st-modal bz-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-orange">⚡ 60-Second AP Blitz</span>
              <h3>How fast do you know your AP formulas &amp; rules?</h3>
            </div>
            <button type="button" class="fm-close" id="bzClose" aria-label="Close">✕</button>
          </div>
          <p class="st-modal-sub">Answer as many rapid-fire questions as you can in <strong>60 seconds</strong>! Build streaks for up to a <strong>4× combo multiplier</strong> (use keys <code>1</code>–<code>4</code> on desktop for max speed).</p>
          <div class="dg-chooser-grid">
            <button type="button" class="dg-choice physics" data-bz-mode="physics">
              <span class="dg-choice-icon">⚛️</span>
              <strong>AP Physics 1 Blitz</strong>
              <span>26 Formulas &amp; Traps · Best: ${best.physics || 0} pts</span>
            </button>
            <button type="button" class="dg-choice calc" data-bz-mode="calculus">
              <span class="dg-choice-icon">∫</span>
              <strong>AP Calculus Blitz</strong>
              <span>28 Rules &amp; Series · Best: ${best.calculus || 0} pts</span>
            </button>
            <button type="button" class="dg-choice" data-bz-mode="mixed">
              <span class="dg-choice-icon">🔥</span>
              <strong>Mixed AP Blitz</strong>
              <span>All 54 Cards · Best: ${best.mixed || 0} pts</span>
            </button>
          </div>
        </div>`;

      modal.querySelector("#bzClose").addEventListener("click", closeBlitz);
      modal.querySelectorAll("[data-bz-mode]").forEach((btn) => {
        btn.addEventListener("click", () => startBlitz(btn.dataset.bzMode));
      });
    }

    function startBlitz(mode) {
      cleanup();
      const pool = shuffle(getBlitzPool(mode));
      state = {
        mode,
        pool,
        idx: 0,
        score: 0,
        correct: 0,
        answered: 0,
        streak: 0,
        bestStreak: 0,
        secsLeft: 60,
        locked: false,
        feedback: "",
        feedbackOk: true,
      };

      timerId = setInterval(() => {
        state.secsLeft--;
        const clk = modal && modal.querySelector("#bzClock");
        const bar = modal && modal.querySelector("#bzTimeBar");
        if (clk) {
          clk.textContent = `${state.secsLeft}s`;
          if (state.secsLeft <= 10) clk.classList.add("urgent");
        }
        if (bar) bar.style.width = `${Math.max(0, (state.secsLeft / 60) * 100)}%`;
        if (state.secsLeft <= 0) finishBlitz();
      }, 1000);

      keyHandler = (e) => {
        if (!modal || modal.hidden || state.locked) return;
        const k = parseInt(e.key, 10);
        if (k >= 1 && k <= 4) {
          const btn = modal.querySelector(`[data-bz-opt="${k - 1}"]`);
          if (btn) btn.click();
        }
      };
      document.addEventListener("keydown", keyHandler);

      renderQuestion();
    }

    function renderQuestion() {
      if (state.idx >= state.pool.length) {
        state.pool = shuffle(getBlitzPool(state.mode));
        state.idx = 0;
      }
      const card = state.pool[state.idx];
      const opts = shuffle([
        { label: card.a, correct: true },
        ...card.d.map((x) => ({ label: x, correct: false })),
      ]);
      const mult = Math.min(4, 1 + Math.floor(state.streak / 3));

      modal.innerHTML = `
        <div class="st-modal bz-modal">
          <div class="bz-hud">
            <div class="bz-hud-stat"><span>SCORE</span><strong id="bzScore">${state.score}</strong></div>
            <div class="bz-hud-stat"><span>COMBO</span><strong class="bz-combo">🔥 ${state.streak} (${mult}×)</strong></div>
            <div class="bz-hud-stat"><span>TIME</span><strong class="dg-clock ${state.secsLeft <= 10 ? "urgent" : ""}" id="bzClock">${state.secsLeft}s</strong></div>
            <button type="button" class="fm-close" id="bzClose" aria-label="Exit">✕</button>
          </div>
          <div class="bz-time-track"><div class="bz-time-fill" id="bzTimeBar" style="width:${(state.secsLeft / 60) * 100}%;"></div></div>

          <div class="bz-card">
            <span class="badge badge-blue">${esc(card.tag)}</span>
            <h3 class="bz-q">${esc(card.q)}</h3>
            <div class="st-q-opts">
              ${opts.map((o, i) => `
                <button type="button" class="pb-opt-btn bz-opt" data-bz-opt="${i}" data-ok="${o.correct ? "1" : "0"}">
                  <span class="pb-opt-letter">${i + 1}</span>
                  <span class="pb-opt-text">${esc(o.label)}</span>
                </button>`).join("")}
            </div>
            ${state.feedback ? `<div class="bz-flash ${state.feedbackOk ? "ok" : "err"}">${esc(state.feedback)}</div>` : ""}
          </div>
        </div>`;

      modal.querySelector("#bzClose").addEventListener("click", closeBlitz);
      modal.querySelectorAll("[data-bz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (state.locked) return;
          state.locked = true;
          state.answered++;
          const ok = btn.dataset.ok === "1";
          if (ok) {
            state.correct++;
            state.streak++;
            if (state.streak > state.bestStreak) state.bestStreak = state.streak;
            const gained = 100 * Math.min(4, 1 + Math.floor((state.streak - 1) / 3));
            state.score += gained;
            state.feedback = `✓ +${gained} pts!`;
            state.feedbackOk = true;
            btn.classList.add("correct");
          } else {
            state.streak = 0;
            state.feedback = `✗ Answer: ${card.a}`;
            state.feedbackOk = false;
            btn.classList.add("wrong");
            modal.querySelectorAll("[data-bz-opt]").forEach((b) => { if (b.dataset.ok === "1") b.classList.add("correct"); });
          }
          if (window.STEM_MASTERY && window.STEM_MASTERY.recordActivity) {
            window.STEM_MASTERY.recordActivity({ correct: ok });
          }
          setTimeout(() => {
            if (!state || state.secsLeft <= 0) return;
            state.idx++;
            state.locked = false;
            renderQuestion();
          }, ok ? 240 : 620);
        });
      });
    }

    function finishBlitz() {
      cleanup();
      const best = loadBlitzBest();
      const prevBest = best[state.mode] || 0;
      const isNewRecord = state.score > prevBest;
      if (isNewRecord) {
        best[state.mode] = state.score;
        saveBlitzBest(best);
      }
      const acc = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;

      modal.innerHTML = `
        <div class="st-modal bz-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-orange">⚡ Time's Up!</span>
              <h3>${isNewRecord ? "🏆 New Personal Best!" : "60-Second Blitz Complete!"}</h3>
            </div>
            <button type="button" class="fm-close" id="bzClose" aria-label="Close">✕</button>
          </div>
          <div class="bz-results-grid">
            <div class="bz-res-box"><span>FINAL SCORE</span><strong>${state.score}</strong></div>
            <div class="bz-res-box"><span>CORRECT</span><strong>${state.correct} / ${state.answered} (${acc}%)</strong></div>
            <div class="bz-res-box"><span>MAX STREAK</span><strong>🔥 ${state.bestStreak}</strong></div>
            <div class="bz-res-box"><span>BEST (${esc(state.mode.toUpperCase())})</span><strong>🏆 ${Math.max(prevBest, state.score)}</strong></div>
          </div>
          <div class="st-modal-foot">
            <button type="button" class="btn btn-primary" id="bzAgain">⚡ Play Again</button>
            <button type="button" class="btn btn-secondary" id="bzSwitch">Switch Mode</button>
          </div>
        </div>`;

      modal.querySelector("#bzClose").addEventListener("click", closeBlitz);
      modal.querySelector("#bzAgain").addEventListener("click", () => startBlitz(state.mode));
      modal.querySelector("#bzSwitch").addEventListener("click", renderMenu);
    }

    window.STEM_BLITZ = { open: renderMenu, close: closeBlitz, getBlitzPool, bank: BLITZ_BANK };
  }

  // =========================================================================
  // 3. ONE-CLICK PRINTABLE 1-PAGE UNIT & FULL-COURSE CHEAT SHEETS
  // =========================================================================
  const CHEAT_SHEETS = [
    {
      id: "phys-all", course: "physics", title: "AP Physics 1 — Complete 1-Page Master Formula & Trap Sheet (Units 1–8)",
      formulas: [
        ["Kinematics (U1)", "v = v₀ + at  |  Δx = v₀t + ½at²  |  v² = v₀² + 2aΔx", "Constant a only; projectiles: aₓ = 0, aᵧ = −g"],
        ["Dynamics (U2)", "a_sys = ΣF_ext / m_sys  |  f_s ≤ μ_s F_N  |  a_c = v²/r", "Never draw 'centripetal force' as a separate arrow on an FBD"],
        ["Energy (U3)", "K = ½mv²  |  ΔU_g = mgΔy  |  U_s = ½kx²  |  W = Fd cos θ = ΔE", "U_g requires Earth in your system; perpendicular forces do 0 work"],
        ["Momentum (U4)", "p = mv  |  J = F_avgΔt = Δp  |  Σp_i = Σp_f", "Vector signs matter! Inelastic conserves p only, NOT K"],
        ["Torque (U5)", "τ = rF sin θ  |  Στ = Iα  |  v = rω, a_t = rα", "Massive pulley: T_heavy > T_light so net torque accelerates wheel"],
        ["Rot. Energy (U6)", "K_rot = ½Iω²  |  L = Iω = rmv sin θ", "Lower shape factor c (sphere < disk < hoop) wins ramp races"],
        ["Oscillations (U7)", "T_s = 2π√(m/k)  |  T_p = 2π√(L/g)  |  E = ½kA²", "Amplitude NEVER changes period T; mass NEVER changes pendulum T"],
        ["Fluids (U8)", "P = P₀ + ρgh  |  F_B = ρ_f V_sub g  |  A₁v₁ = A₂v₂  |  P + ρgy + ½ρv² = C", "Narrower pipe ⇒ faster v ⇒ lower pressure P"],
      ],
      checklist: [
        "Always define your system and positive axis direction before writing ΣF or ΔE.",
        "Experimental linearization: rearrange equations into y = mx + b (e.g., T² = (4π²/g)L ⇒ slope = 4π²/g).",
        "Multi-stage problems (like ballistic pendulum): use Momentum for the collision, then Energy for the swing.",
      ],
    },
    {
      id: "calc-all", course: "calculus", title: "AP Calculus AB & BC — Complete 1-Page Master Cheat Sheet (Units 1–10)",
      formulas: [
        ["Limits & IVT (U1)", "Continuity: lim⁻ = lim⁺ = f(c)", "State 'f is continuous on [a, b]' before invoking IVT or EVT"],
        ["Derivative Rules (U2–3)", "(fg)' = f'g + fg'  |  (f/g)' = (f'g − fg')/g²  |  (f(g))' = f'(g)·g'", "Implicit: multiply by dy/dx every time you differentiate y"],
        ["Motion & L'Hôpital (U4)", "Speeding up: v & a SAME sign  |  L(x) = f(a) + f'(a)(x − a)", "Never write '= 0/0' — show top and bottom limits separately!"],
        ["MVT & Extrema (U5)", "f'(c) = [f(b) − f(a)] / (b − a)", "Candidates Test: check ALL critical points AND both endpoints"],
        ["Integration & FTC (U6)", "∫ₐᵇ f'(x)dx = f(b) − f(a)  |  d/dx ∫ₐ^u f(t)dt = f(u)·u'", "Increasing f ⇒ Left Riemann underestimates, Right overestimates"],
        ["DiffEq (U7)", "g(y)dy = f(x)dx  |  [BC] Euler: y_{n+1} = y_n + y'_n Δx", "Separate variables in Step 1 and add +C right after integrating"],
        ["Area & Volume (U8)", "V = π ∫ (R² − r²) dx  |  Avg = 1/(b−a) ∫ f  |  Dist = ∫ |v| dt", "Washer is R² − r², NEVER (R − r)²!"],
        ["Parametric/Polar (U9 BC)", "dy/dx = y'/x'  |  Speed = √((x')²+(y')²)  |  A = ½ ∫ r² dθ", "d²y/dx² = [d/dt(dy/dx)] / (dx/dt)"],
        ["Series & Taylor (U10 BC)", "Σ [f⁽ⁿ⁾(c)/n!](x−c)ⁿ  |  |R_n| ≤ M|x−c|ⁿ⁺¹/(n+1)!", "Always test BOTH endpoints of Interval of Convergence!"],
      ],
      checklist: [
        "Derivative interpretations require 4 pieces: exact time, direction (increasing/decreasing), magnitude, and rate units.",
        "Concave UP (f'' > 0) ⇒ tangent line & Euler's method UNDERESTIMATE; trapezoid sum OVERESTIMATES.",
        "Memorize Maclaurin series for eˣ, sin(x), cos(x), and 1/(1 − x) — build others by substitution or integration.",
      ],
    },
    // Individual Physics Units 1–8
    {
      id: "phys-u1", course: "physics", title: "AP Physics 1 · Unit 1: Kinematics Cheat Sheet",
      formulas: [
        ["Velocity–Time", "vₓ = vₓ₀ + aₓt", "Linear v–t graph: slope = a, y-intercept = v₀"],
        ["Position–Time", "x = x₀ + vₓ₀t + ½aₓt²", "d vs. t² linearization gives straight line with slope = ½a"],
        ["No-Time Equation", "vₓ² = vₓ₀² + 2aₓΔx", "Ideal when time t is unknown (braking, cliff impact speed)"],
        ["Projectile Horizontal", "x = (v₀ cos θ)t  |  aₓ = 0", "Horizontal velocity vₓ stays CONSTANT throughout flight"],
        ["Projectile Vertical", "y = y₀ + (v₀ sin θ)t − ½gt²  |  vᵧ = v₀ sin θ − gt", "At apex: vᵧ = 0, but aᵧ = −9.8 m/s² (NOT zero!)"],
      ],
      checklist: [
        "Slope of x–t = velocity; slope of v–t = acceleration; area under v–t = displacement Δx.",
        "Complementary launch angles (e.g., 30° & 60°) on level ground have identical range R = v₀²sin(2θ)/g.",
        "River crossing: time to cross depends ONLY on river width / perpendicular boat speed.",
      ],
    },
    {
      id: "phys-u2", course: "physics", title: "AP Physics 1 · Unit 2: Force & Dynamics Cheat Sheet",
      formulas: [
        ["Newton's 2nd Law", "ΣF = ma  |  a_sys = ΣF_ext / m_sys", "Treat connected blocks as one system to find a quickly"],
        ["Static & Kinetic Friction", "f_s ≤ μ_s F_N  |  f_k = μ_k F_N", "On an incline: F_N = mg cos θ, parallel gravity = mg sin θ"],
        ["Atwood Machine", "a = (m₂ − m₁)g / (m₁ + m₂)", "Tension T sits strictly between m₁g and m₂g"],
        ["Centripetal Motion", "ΣF_r = mv² / r = mω²r", "Vertical loop top min speed: v_min = √(gr) when F_N = 0"],
        ["Universal Gravitation", "F_g = Gm₁m₂/r²  |  v_orbit = √(GM/r)", "Orbital speed is independent of the satellite's mass m!"],
      ],
      checklist: [
        "Draw ONLY real physical forces on an FBD (mg, F_N, T, f, F_s) — NEVER draw ma or F_c.",
        "On a frictionless incline of angle θ, acceleration is a = g sin θ regardless of mass.",
        "Apparent weight on a scale equals the Normal Force F_N (larger accelerating UP, smaller accelerating DOWN).",
      ],
    },
    {
      id: "phys-u3", course: "physics", title: "AP Physics 1 · Unit 3: Work, Energy & Power Cheat Sheet",
      formulas: [
        ["Kinetic Energy", "K = ½mv²", "Scalar (always ≥ 0); doubling speed quadruples K"],
        ["Gravitational PE", "ΔU_g = mgΔy", "Only included if Earth is part of the chosen system"],
        ["Spring PE", "U_s = ½kx²  |  F_s = −kx", "Area under F_s vs. x triangle = ½kx²"],
        ["Work & Thermal Loss", "W = Fd cos θ = ΔE  |  ΔE_th = f_k · d", "Friction converts mechanical energy to thermal energy"],
        ["Power", "P = ΔE / Δt = Fv cos θ", "Units: Watts (1 W = 1 J/s)"],
      ],
      checklist: [
        "Block-only system: no U_g exists, so gravity does external work W_g = +mgh.",
        "Block+Earth system: gravity is internal, so initial U_g = mgh transforms into K = ½mv².",
        "Ramp speed at bottom depends ONLY on height drop h (v = √(2gh)), independent of ramp shape if frictionless.",
      ],
    },
    {
      id: "phys-u4", course: "physics", title: "AP Physics 1 · Unit 4: Linear Momentum Cheat Sheet",
      formulas: [
        ["Momentum & Impulse", "p = mv  |  J = F_avgΔt = Δp = ∫ F dt", "Area under F–t graph = impulse = change in momentum"],
        ["Conservation", "m₁v₁i + m₂v₂i = m₁v₁f + m₂v₂f", "Valid whenever net external impulse ΣF_extΔt = 0"],
        ["Inelastic (Stick)", "v_f = (m₁v₁ + m₂v₂) / (m₁ + m₂)", "Momentum conserved; KE decreases (lost to heat/sound)"],
        ["Ballistic Pendulum", "Stage 1: mv₀ = (m+M)V  |  Stage 2: ½(m+M)V² = (m+M)gh", "NEVER equate ½mv₀² directly to (m+M)gh!"],
        ["Center of Mass", "v_cm = Σm_i v_i / Σm_i", "Zero external force ⇒ v_cm stays completely constant"],
      ],
      checklist: [
        "Crumple zones & airbags keep Δp identical while increasing Δt to reduce F_avg = Δp / Δt.",
        "Bouncing off a wall produces up to 2× the impulse of sticking to the wall.",
        "In 1D elastic collisions of equal masses, the two objects swap velocities.",
      ],
    },
    {
      id: "phys-u5", course: "physics", title: "AP Physics 1 · Unit 5: Torque & Rotation Cheat Sheet",
      formulas: [
        ["Rotational Kinematics", "ω = ω₀ + αt  |  Δθ = ω₀t + ½αt²  |  ω² = ω₀² + 2αΔθ", "Exact mirror of 1D kinematics using radians"],
        ["Linear–Angular Link", "s = rθ  |  v = rω  |  a_t = rα", "Valid for rolling without slipping or string unwinding"],
        ["Torque", "τ = rF sin θ = r⊥F", "Zero torque if force line passes straight through the pivot"],
        ["Rotational 2nd Law", "Στ = Iα", "Larger I (mass farther from axis) ⇒ smaller α for same τ"],
        ["Static Equilibrium", "ΣFₓ = 0,  ΣFᵧ = 0,  Στ = 0 (about ANY pivot)", "Pick pivot at an unknown force to eliminate it cleanly!"],
      ],
      checklist: [
        "Massive pulley Atwood: T₂ − T₁ = (I/R²)a, so the two rope tensions are NOT equal!",
        "Rotational inertia I = Σmr² depends on BOTH mass and how far that mass sits from the axis.",
        "Parallel-Axis Theorem: I = I_cm + Md².",
      ],
    },
    {
      id: "phys-u6", course: "physics", title: "AP Physics 1 · Unit 6: Rotational Energy & L Cheat Sheet",
      formulas: [
        ["Total Rolling KE", "K_tot = ½mv² + ½Iω² = ½(1 + c)mv²", "Where I = cMR² (sphere c = ⅖, disk ½, hoop 1)"],
        ["Rolling Ramp Speed", "v = √( 2gh / (1 + c) )", "Independent of mass M and radius R — depends ONLY on shape c!"],
        ["Angular Momentum", "L = Iω (spinning)  |  L = r⊥mv (point mass)", "Conserved when net external torque Στ_ext = 0"],
        ["Angular Impulse", "ΔL = τ_avg Δt = area under τ–t graph", "Analog of J = F_avgΔt = Δp"],
        ["Clay Drop / Skater", "I₁ω₁ = I₂ω₂  ⇒  K_f / K_i = I₁ / I₂", "Increasing I slows ω AND decreases K_rot"],
      ],
      checklist: [
        "Dart hitting a pivoted rod: angular momentum L about the hinge IS conserved, linear p is NOT (hinge exerts force).",
        "Ice skater pulling arms in: I ↓, ω ↑, L stays constant, and K_rot INCREASES (internal muscle work).",
        "Elliptical orbits: gravity acts through the star (τ = 0), so L = rmv sin θ is constant (faster at perihelion).",
      ],
    },
    {
      id: "phys-u7", course: "physics", title: "AP Physics 1 · Unit 7: Oscillations (SHM) Cheat Sheet",
      formulas: [
        ["SHM Position & Maxes", "x(t) = A cos(ωt)  |  v_max = ωA  |  a_max = ω²A", "Restoring force is always opposite displacement: a = −ω²x"],
        ["Mass-Spring Period", "T = 2π√(m / k)  |  f = 1/T", "Same period whether horizontal or hanging vertically!"],
        ["Simple Pendulum", "T = 2π√(L / g)", "Small-angle approximation; independent of mass m and amplitude A"],
        ["SHM Total Energy", "E = ½kA² = ½mv² + ½kx²", "Max KE at equilibrium (x = 0); max PE at turning points (±A)"],
        ["Lab Linearization", "T² = (4π²/g)L  or  T² = (4π²/k)m", "Plot T² vs. L ⇒ slope = 4π²/g ⇒ g = 4π²/slope"],
      ],
      checklist: [
        "At x = 0 (equilibrium): v is MAX, a = 0, F_net = 0, K is MAX.",
        "At x = ±A (endpoints): v = 0, |a| is MAX, |F_net| is MAX, U_s is MAX.",
        "Clay dropped on block at x = 0: T increases (more mass), and A shrinks (inelastic drop loses KE).",
      ],
    },
    {
      id: "phys-u8", course: "physics", title: "AP Physics 1 · Unit 8: Fluids Cheat Sheet",
      formulas: [
        ["Density & Pressure", "ρ = m / V  |  P = F⊥ / A  |  P = P₀ + ρgh", "Depth pressure depends ONLY on vertical depth h, not tank shape"],
        ["Pascal's Principle", "F₁ / A₁ = F₂ / A₂  (hydraulic lift)", "Pressure change transmits undiminished through enclosed fluid"],
        ["Buoyancy (Archimedes)", "F_B = ρ_fluid V_sub g", "Floating object: F_B = mg ⇒ submerged fraction = ρ_obj / ρ_fluid"],
        ["Continuity", "A₁v₁ = A₂v₂  (volume flow rate Q = Av)", "Halving pipe radius r cuts area A to ¼ ⇒ speed v quadruples (4×)!"],
        ["Bernoulli & Torricelli", "P₁ + ρgy₁ + ½ρv₁² = P₂ + ρgy₂ + ½ρv₂²  |  v = √(2gh)", "Conservation of energy per unit volume for ideal fluids"],
      ],
      checklist: [
        "Apparent weight submerged: F_T = mg − F_B = mg − (ρ_fluid A g)d ⇒ slope of F_T vs. d gives ρ_fluid.",
        "Boat drops heavy anchor overboard: water level in pond FALLS (displaces less water when sunk than floating).",
        "Torricelli tank jet range R = 2√(h(H − h)) is maximized when the hole is halfway down (h = H/2).",
      ],
    },
    // Individual Calculus Units 1–10
    {
      id: "calc-u1", course: "calculus", title: "AP Calculus · Unit 1: Limits & Continuity Cheat Sheet",
      formulas: [
        ["Two-Sided Limit", "lim_{x→c} f(x) = L  ⇔  lim_{x→c⁻} = lim_{x→c⁺} = L", "Limit value does NOT require f(c) to exist or equal L"],
        ["Continuity at x = c", "1) f(c) exists  2) lim_{x→c} f(x) exists  3) lim = f(c)", "Must verify all three parts explicitly on AP justifications"],
        ["Key Trig Limits", "lim_{x→0} (sin x)/x = 1  |  lim_{x→0} (1 − cos x)/x = 0", "Also lim_{x→0} (sin kx)/(mx) = k/m"],
        ["Horizontal Asymptotes", "Check BOTH lim_{x→+∞} f(x) AND lim_{x→−∞} f(x)", "Watch √(x²) = |x| = −x as x → −∞!"],
        ["IVT", "Continuous on [a, b] & k between f(a), f(b) ⇒ ∃c: f(c) = k", "Guarantees AT LEAST one solution (not how many)"],
      ],
      checklist: [
        "0/0 algebraic limit ⇒ factor & cancel, conjugate radical, or combine fractions.",
        "Nonzero / 0 ⇒ vertical asymptote (check left and right signs for +∞ or −∞).",
        "Squeeze Theorem: show g(x) ≤ f(x) ≤ h(x) and lim g = lim h = L.",
      ],
    },
    {
      id: "calc-u2", course: "calculus", title: "AP Calculus · Unit 2: Differentiation Fundamentals Cheat Sheet",
      formulas: [
        ["Limit Definition", "f'(x) = lim_{h→0} [f(x+h) − f(x)] / h", "Recognize disguised derivatives like lim_{h→0} (sin(π+h)−0)/h = cos(π)"],
        ["Power / Exp / Log", "(xⁿ)' = nxⁿ⁻¹  |  (eˣ)' = eˣ  |  (ln x)' = 1/x  |  (aˣ)' = aˣ ln a", "Differentiability implies continuity (converse is FALSE!)"],
        ["Product & Quotient", "(fg)' = f'g + fg'  |  (f/g)' = (f'g − fg') / g²", "Table problems: plug x₀ into BOTH f, g, f', g' carefully"],
        ["Trig Derivatives", "(sin)'=cos, (cos)'=−sin, (tan)'=sec², (sec)'=sec·tan", "All 'co-' functions (cos, cot, csc) have NEGATIVE derivatives!"],
        ["Tangent Line", "y − f(a) = f'(a)(x − a)", "Normal line slope = −1 / f'(a)"],
      ],
      checklist: [
        "Corners, cusps, vertical tangents, and discontinuities are points where f'(x) DNE.",
        "Always check whether a question asks for average rate [f(b)−f(a)]/(b−a) vs instantaneous rate f'(c).",
      ],
    },
    {
      id: "calc-u3", course: "calculus", title: "AP Calculus · Unit 3: Chain, Implicit & Inverse Cheat Sheet",
      formulas: [
        ["Chain Rule", "d/dx [f(g(x))] = f'(g(x)) · g'(x)", "Peel from outside in — never forget the inner derivative!"],
        ["Implicit Diff.", "d/dx [yⁿ] = n yⁿ⁻¹ (dy/dx)", "Product terms like xy require Product Rule: x(dy/dx) + y"],
        ["Inverse Derivative", "(f⁻¹)'(b) = 1 / f'(a)  where f(a) = b", "WARNING: plug a (where f(a) = b) into f', NOT b!"],
        ["Inverse Trig", "(arcsin u)' = u'/√(1−u²)  |  (arctan u)' = u'/(1+u²)", "arccos and arccot are just the negatives"],
      ],
      checklist: [
        "For d²y/dx² implicitly: differentiate dy/dx with respect to x, then substitute your dy/dx expression back in!",
        "Horizontal tangent on implicit curve ⇒ numerator of dy/dx = 0; vertical tangent ⇒ denominator = 0.",
      ],
    },
    {
      id: "calc-u4", course: "calculus", title: "AP Calculus · Unit 4: Contextual Applications Cheat Sheet",
      formulas: [
        ["Particle Motion", "v(t) = x'(t)  |  a(t) = v'(t) = x''(t)", "Speeding up ⇔ v(t) and a(t) have the SAME sign"],
        ["Rate-In vs Rate-Out", "W'(t) = E(t) − L(t)", "Amount increases when E(t) > L(t); max where E(t) = L(t)"],
        ["Related Rates", "Differentiate geometry equation w.r.t. time t BEFORE plugging in!", "Cones: substitute r = (R/H)h via similar triangles first"],
        ["Linearization", "L(x) = f(a) + f'(a)(x − a)", "Concave UP (f'' > 0) ⇒ Underestimate; Concave DOWN ⇒ Overestimate"],
        ["L'Hôpital's Rule", "If lim f = 0 & lim g = 0 (or ±∞/±∞), lim f/g = lim f'/g'", "NEVER write '= 0/0' — write separate limits for numerator & denominator"],
      ],
      checklist: [
        "Every derivative interpretation needs: 1) Time, 2) Increasing/Decreasing, 3) Number, 4) Rate units.",
        "Only plug in constant values (like ladder length) before differentiating; plug changing values AFTER.",
      ],
    },
    {
      id: "calc-u5", course: "calculus", title: "AP Calculus · Unit 5: Analytical Applications Cheat Sheet",
      formulas: [
        ["Mean Value Theorem", "f'(c) = [f(b) − f(a)] / (b − a)", "Must state: f continuous on [a, b] AND differentiable on (a, b)"],
        ["1st Derivative Test", "f' changes + to − ⇒ local max;  − to + ⇒ local min", "Name f' explicitly in justifications (never say 'it changes sign')"],
        ["2nd Derivative Test", "f'(c) = 0 & f''(c) > 0 ⇒ local min;  f''(c) < 0 ⇒ local max", "Great when given a table without a full sign chart"],
        ["Inflection Point", "f'' changes sign (or f' changes inc ↔ dec)", "f''(c) = 0 alone is NOT enough — sign MUST change!"],
        ["Candidates Test", "Evaluate f at ALL critical pts AND endpoints a, b", "Required for absolute max/min on closed interval [a, b]"],
      ],
      checklist: [
        "When given the graph of f'(x): height = f'(x), slope = f''(x), signed area = Δf.",
        "Single critical point on an open interval with f' changing − to + everywhere proves ABSOLUTE minimum.",
      ],
    },
    {
      id: "calc-u6", course: "calculus", title: "AP Calculus · Unit 6: Integration & FTC Cheat Sheet",
      formulas: [
        ["Riemann / Trapezoid", "Trap = ½Δx(y₀ + y₁)  |  Uneven tables: compute each subinterval!", "Concave UP ⇒ Trapezoid OVERESTIMATES; Midpoint underestimates"],
        ["FTC Part 1 (Net Change)", "f(b) = f(a) + ∫ₐᵇ f'(x) dx", "ALWAYS add the initial value f(a)!"],
        ["FTC Part 2", "g(x) = ∫ₐ^{u(x)} f(t) dt  ⇒  g'(x) = f(u(x)) · u'(x)", "Write 'g'(x) = f(x)' first on every accumulation graph problem"],
        ["u-Substitution", "Change limits u(a) to u(b) for definite integrals!", "Avoids having to back-substitute x"],
        ["[BC] Advanced Tech.", "Parts: ∫ u dv = uv − ∫ v du  |  Improper: lim_{b→∞} ∫ₐᵇ", "LIATE priority for choosing u: Logs, Inverse trig, Algebraic, Trig, Exp"],
      ],
      checklist: [
        "Increasing function ⇒ Left Riemann UNDERESTIMATES, Right Riemann OVERESTIMATES (regardless of concavity!).",
        "Improper integrals: ALWAYS replace ∞ (or vertical asymptote) with a limit variable b first!",
      ],
    },
    {
      id: "calc-u7", course: "calculus", title: "AP Calculus · Unit 7: Differential Equations Cheat Sheet",
      formulas: [
        ["Separation of Variables", "1) Separate g(y)dy = f(x)dx  2) Integrate + C  3) Solve C  4) Isolate y", "Failing to separate in Step 1 costs ALL remaining points!"],
        ["Exponential Growth", "dy/dt = ky  ⇔  y(t) = y₀ e^(kt)", "Instant shortcut on AP questions"],
        ["[BC] Euler's Method", "y_{n+1} = y_n + (dy/dx)_n · Δx", "Concave UP ⇒ Euler UNDERESTIMATES; Concave DOWN ⇒ OVERESTIMATES"],
        ["[BC] Logistic Growth", "dP/dt = kP(1 − P/L)", "Carrying capacity = L; fastest growth rate at P = L / 2"],
      ],
      checklist: [
        "Check initial condition sign when taking ±√(...) after solving for y²!",
        "Find d²y/dx² from dy/dx = F(x, y) using implicit differentiation to prove concavity.",
      ],
    },
    {
      id: "calc-u8", course: "calculus", title: "AP Calculus · Unit 8: Area & Volumes Cheat Sheet",
      formulas: [
        ["Area Between Curves", "A = ∫ₐᵇ (Top − Bottom) dx  or  ∫_c^d (Right − Left) dy", "Find intersections by solving f(x) = g(x) first"],
        ["Cross-Sections", "Square: s²  |  Semicircle: (π/8)s²  |  Eq. Tri: (√3/4)s²", "Isosceles right triangle (leg s): ½s²; (hypotenuse s): ¼s²"],
        ["Washer Volume", "V = π ∫ₐᵇ (R(x)² − r(x)²) dx", "Around shifted line y = k: radius = |curve − k|"],
        ["Average Value", "f_avg = [1 / (b − a)] ∫ₐᵇ f(x) dx", "Units of f_avg match the units of f(x)"],
        ["[BC] Arc Length", "L = ∫ₐᵇ √(1 + [f'(x)]²) dx", "Often evaluated on calculator"],
      ],
      checklist: [
        "Always draw a representative slice to identify outer radius R (farther from axis) and inner radius r (closer).",
        "Displacement = ∫ v(t) dt; Total Distance = ∫ |v(t)| dt.",
      ],
    },
    {
      id: "calc-u9", course: "calculus", title: "AP Calculus BC · Unit 9: Parametric, Polar & Vectors Cheat Sheet",
      formulas: [
        ["Parametric Derivatives", "dy/dx = (dy/dt)/(dx/dt)  |  d²y/dx² = [d/dt(dy/dx)] / (dx/dt)", "Never forget to divide by dx/dt AGAIN for the 2nd derivative!"],
        ["Vector Motion", "v(t) = ⟨x'(t), y'(t)⟩  |  Speed = √((x')² + (y')²)", "Position: x(T) = x₀ + ∫₀ᵀ x'(t)dt, y(T) = y₀ + ∫₀ᵀ y'(t)dt"],
        ["Polar Conversions", "x = r cos θ,  y = r sin θ  |  dy/dx = (dy/dθ)/(dx/dθ)", "Use Product Rule on r(θ)cos θ and r(θ)sin θ!"],
        ["Polar Area", "A = ½ ∫_α^β r(θ)² dθ  |  Between: ½ ∫ (R² − r²) dθ", "Double-check intersection angles α, β"],
      ],
      checklist: [
        "Moving toward vs. away from origin (when r > 0): check sign of dr/dθ (negative = moving closer to origin).",
        "Total distance along parametric path = ∫ₐᵇ √((x')² + (y')²) dt.",
      ],
    },
    {
      id: "calc-u10", course: "calculus", title: "AP Calculus BC · Unit 10: Infinite Series & Taylor Cheat Sheet",
      formulas: [
        ["Core Maclaurin Series", "eˣ = Σ xⁿ/n!  |  sin x = Σ (−1)ⁿx²ⁿ⁺¹/(2n+1)!  |  cos x = Σ (−1)ⁿx²ⁿ/(2n)!", "Also 1/(1−x) = Σ xⁿ for |x| < 1"],
        ["Taylor Coefficient", "c_n = f⁽ⁿ⁾(c) / n!   ⇒   f⁽ⁿ⁾(c) = n! · c_n", "Most tested BC quick-hit formula!"],
        ["Ratio Test", "L = lim |a_{n+1} / a_n|  (< 1 converges, > 1 diverges)", "Use Ratio Test to find Radius of Convergence R, then test BOTH endpoints!"],
        ["AST Error Bound", "|S − S_n| ≤ |a_{n+1}| (first omitted term)", "Must verify: alternating, decreasing |a_n|, and lim a_n = 0"],
        ["Lagrange Error Bound", "|R_n(x)| ≤ M |x − c|ⁿ⁺¹ / (n + 1)!", "M = max |f⁽ⁿ⁺¹⁾(z)| between center c and x"],
      ],
      checklist: [
        "nth-Term Test: if lim a_n ≠ 0, series DIVERGES (if lim a_n = 0, test is INCONCLUSIVE!).",
        "Term-by-term differentiation/integration keeps the same Radius of Convergence R (re-check endpoints!).",
      ],
    },
  ];

  function buildPrintableHTML(sheet) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${esc(sheet.title)} — STEMinAction</title>
<style>
  @page { size: letter; margin: 0.5in; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; max-width: 820px; margin: 0 auto; line-height: 1.42; }
  .hdr { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2.5px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px; }
  .hdr h1 { font-size: 18px; margin: 0; }
  .hdr .brand { font-size: 12px; font-weight: 800; color: #2563eb; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 12.5px; }
  th { background: #f1f5f9; text-align: left; padding: 7px 9px; border: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
  td { padding: 7px 9px; border: 1px solid #cbd5e1; vertical-align: top; }
  .eq { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-weight: 700; color: #1e3a8a; }
  .box { border: 1.5px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; background: #f8fafc; }
  .box h2 { font-size: 13px; margin: 0 0 6px; text-transform: uppercase; letter-spacing: 0.04em; color: #0f172a; }
  .box ul { margin: 0; padding-left: 18px; font-size: 12.5px; }
  .box li { margin-bottom: 4px; }
  .foot { margin-top: 14px; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 6px; }
  .no-print { margin-bottom: 14px; text-align: right; }
  .no-print button { padding: 8px 16px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 13px; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="no-print"><button onclick="window.print()">🖨 Print / Save as PDF</button></div>
  <div class="hdr">
    <h1>${esc(sheet.title)}</h1>
    <span class="brand">STEMinAction · steminaction.github.io</span>
  </div>
  <table>
    <thead><tr><th style="width:22%;">Topic</th><th style="width:42%;">Key Formula / Rule</th><th style="width:36%;">AP Exam Trap &amp; Reminder</th></tr></thead>
    <tbody>
      ${sheet.formulas.map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td class="eq">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
    </tbody>
  </table>
  <div class="box">
    <h2>⚡ High-Yield AP Exam Checklist</h2>
    <ul>${sheet.checklist.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
  </div>
  <div class="foot">
    <span>Free Interactive Animations &amp; 1,800 AP Practice Problems</span>
    <span>https://steminaction.github.io</span>
  </div>
</body>
</html>`;
  }

  function printCheatSheet(sheetId) {
    const sheet = CHEAT_SHEETS.find((s) => s.id === sheetId) || CHEAT_SHEETS[0];
    const html = buildPrintableHTML(sheet);
    const w = window.open("", "_blank", "width=880,height=740");
    if (w && w.document) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => { try { w.focus(); w.print(); } catch {} }, 250);
    } else {
      // Fallback if popup blocked: trigger downloadable HTML ready to print/open
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `STEMinAction-${sheet.id}-CheatSheet.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  function initCheatSheets() {
    let modal = null;
    let activeCourse = "physics";

    function openPicker(defaultCourse) {
      if (defaultCourse) activeCourse = defaultCourse;
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "cheatSheetModal";
        modal.className = "st-modal-backdrop";
        modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
        document.body.appendChild(modal);
      }
      modal.hidden = false;
      renderPicker();
    }

    function renderPicker() {
      const list = CHEAT_SHEETS.filter((s) => s.course === activeCourse);
      modal.innerHTML = `
        <div class="st-modal cs-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-blue">🖨 Printable 1-Page Study Sheets</span>
              <h3>Print or Save Any Unit Cheat Sheet as PDF</h3>
            </div>
            <button type="button" class="fm-close" id="csClose" aria-label="Close">✕</button>
          </div>
          <p class="st-modal-sub">Ink-friendly, formatted cleanly for 1 page of US Letter paper — formulas, traps, and AP exam checklists ready for class or exam review.</p>
          <div class="fm-tabs">
            <button type="button" class="fm-tab ${activeCourse === "physics" ? "active" : ""}" data-cs-tab="physics">⚛️ AP Physics 1 (All + U1–8)</button>
            <button type="button" class="fm-tab ${activeCourse === "calculus" ? "active" : ""}" data-cs-tab="calculus">∫ AP Calculus (All + U1–10)</button>
          </div>
          <div class="cs-grid">
            ${list.map((s) => `
              <button type="button" class="cs-card ${s.id.endsWith("-all") ? "master" : ""}" data-cs-print="${esc(s.id)}">
                <div class="cs-card-title">${esc(s.title)}</div>
                <div class="cs-card-meta">${s.formulas.length} key formulas · ${s.checklist.length} exam tips · <strong>🖨 Print / PDF →</strong></div>
              </button>`).join("")}
          </div>
        </div>`;

      modal.querySelector("#csClose").addEventListener("click", () => { modal.hidden = true; });
      modal.querySelectorAll("[data-cs-tab]").forEach((btn) => {
        btn.addEventListener("click", () => { activeCourse = btn.dataset.csTab; renderPicker(); });
      });
      modal.querySelectorAll("[data-cs-print]").forEach((btn) => {
        btn.addEventListener("click", () => printCheatSheet(btn.dataset.csPrint));
      });
    }

    window.STEM_CHEATSHEETS = {
      open: openPicker,
      print: printCheatSheet,
      buildPrintableHTML,
      sheets: CHEAT_SHEETS,
    };
  }

  function initAll() {
    initGlobalSearch();
    initBlitzGame();
    initCheatSheets();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
