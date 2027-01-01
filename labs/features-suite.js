// STEMinAction — Features Suite:
// 1) Dark Mode Toggle (persisted)
// 2) Interactive AP Physics 1 & AP Calculus Formula Sheet Drawer (with lab deep-links)
// 3) Mastery Tracker, Daily Streak & Missed Questions Review Deck
// 4) Timed AP Diagnostic & Score Predictor (1–5) + 1-Click Sync to AI Study Planner
// 5) TikTok Studio Mode (9:16 Vertical Recorder View for every simulation)
(() => {
  const THEME_KEY = "steminaction_theme_v1";
  const MASTERY_KEY = "steminaction_mastery_v1";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function prevDayStr(str) {
    const [y, m, d] = str.split("-").map(Number);
    const dt = new Date(y, m - 1, d - 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }

  // =========================================================================
  // 1. DARK MODE ENGINE
  // =========================================================================
  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (document.documentElement) {
      document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    }
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
      btn.setAttribute("aria-label", btn.title);
    }
  }

  function initDarkMode() {
    let saved = "";
    try { saved = window.localStorage && window.localStorage.getItem(THEME_KEY); } catch {}
    if (!saved && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      saved = "dark";
    }
    applyTheme(saved === "dark" ? "dark" : "light");

    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        const next = cur === "dark" ? "light" : "dark";
        applyTheme(next);
        try { if (window.localStorage) window.localStorage.setItem(THEME_KEY, next); } catch {}
      });
    }
  }

  // =========================================================================
  // 2. INTERACTIVE AP FORMULA SHEET DATA
  // =========================================================================
  const FORMULA_DATA = {
    physics: [
      { unit: "Unit 1 · Kinematics", name: "Velocity–Time", eq: "vₓ = vₓ₀ + aₓt", symbols: "vₓ = final velocity, vₓ₀ = initial velocity, aₓ = constant acceleration, t = time", trap: "Only valid when acceleration aₓ is CONSTANT. For projectiles, aₓ = 0 and aᵧ = −g.", lab: "phys:unit-1-kinematics" },
      { unit: "Unit 1 · Kinematics", name: "Position–Time", eq: "x = x₀ + vₓ₀t + ½aₓt²", symbols: "x = position, x₀ = initial position, vₓ₀ = initial velocity, aₓ = acceleration", trap: "Remember horizontal & vertical projectile motions are independent — they only share time t!", lab: "phys:unit-1-kinematics" },
      { unit: "Unit 1 · Kinematics", name: "Time-Independent", eq: "vₓ² = vₓ₀² + 2aₓ(x − x₀)", symbols: "Δx = x − x₀ = displacement", trap: "Sign of aₓ(x − x₀) matters! If slowing down, aₓ and Δx have opposite signs.", lab: "phys:unit-1-kinematics" },
      { unit: "Unit 2 · Dynamics", name: "Newton's 2nd Law", eq: "a_sys = ΣF_ext / m_sys", symbols: "ΣF_ext = net external force on chosen system, m_sys = total system mass", trap: "Internal tensions cancel for a multi-block system! Draw a separate FBD for one block to find tension T.", lab: "phys:unit-2-dynamics" },
      { unit: "Unit 2 · Dynamics", name: "Friction Forces", eq: "f_s ≤ μ_s F_N   |   f_k = μ_k F_N", symbols: "μ_s = static coeff., μ_k = kinetic coeff., F_N = normal force", trap: "Static friction is NOT always μ_s F_N — it matches the applied force up to its max μ_s F_N.", lab: "phys:unit-2-dynamics" },
      { unit: "Unit 2 · Dynamics", name: "Centripetal Accel & Gravity", eq: "a_c = v² / r   |   F_g = G m₁m₂ / r²", symbols: "r = orbital/path radius, G = 6.67 × 10⁻¹¹ N·m²/kg²", trap: "Centripetal force is NOT a separate force on an FBD — it is the net radial force (T, F_N, f, or F_g).", lab: "phys:unit-2-dynamics" },
      { unit: "Unit 3 · Energy", name: "Kinetic, Potential & Spring Energy", eq: "K = ½mv²   |   ΔU_g = mgΔy   |   U_s = ½kx²", symbols: "m = mass, v = speed, k = spring constant, x = stretch/compression", trap: "U_g only exists if Earth is inside your system; otherwise gravity does external work W_g.", lab: "phys:unit-3-energy" },
      { unit: "Unit 3 · Energy", name: "Work-Energy & Power", eq: "W = F∥d = Fd cos θ = ΔE   |   P = ΔE / Δt = Fv cos θ", symbols: "θ = angle between F and displacement d, P = power (Watts)", trap: "Forces perpendicular to motion (like F_N on a ramp or centripetal force) do ZERO work.", lab: "phys:unit-3-energy" },
      { unit: "Unit 4 · Momentum", name: "Impulse-Momentum Theorem", eq: "J = F_avg Δt = Δp = m(v_f − v_i)", symbols: "J = impulse (area under F–t graph), p = mv = linear momentum", trap: "Momentum is a VECTOR! Rebounding reverses velocity sign: Δv = (−v) − (+v) = −2v.", lab: "phys:unit-4-momentum" },
      { unit: "Unit 4 · Momentum", name: "Conservation of Momentum", eq: "Σp_i = Σp_f   (when ΣF_ext = 0)", symbols: "Total momentum of an isolated system before & after collision", trap: "Inelastic collisions conserve momentum p, NOT kinetic energy K! Use p first, then energy if swinging up.", lab: "phys:unit-4-momentum" },
      { unit: "Unit 5 · Torque & Rotation", name: "Torque & Rotational 2nd Law", eq: "τ = rF sin θ = r⊥F   |   α = Στ / I", symbols: "r = lever arm distance, I = rotational inertia (kg·m²), α = angular accel", trap: "For a massive pulley turning clockwise, tensions on the two sides are NOT equal (T_heavy > T_light).", lab: "phys:unit-5-torque" },
      { unit: "Unit 5 · Torque & Rotation", name: "Rotational Kinematics & Rolling", eq: "ω = ω₀ + αt   |   v = rω   |   a_t = rα", symbols: "θ = angular displacement (rad), ω = angular velocity (rad/s)", trap: "Always use RADIANS (not degrees or revolutions) when connecting v = rω!", lab: "phys:unit-5-torque" },
      { unit: "Unit 6 · Rot. Energy & L", name: "Rotational KE & Angular Momentum", eq: "K_rot = ½Iω²   |   L = Iω = r m v sin θ", symbols: "I = Σmr² (disk ½MR², hoop MR², solid sphere ⅖MR²)", trap: "Lower shape factor c (solid sphere < disk < hoop) rolls FASTER down a ramp because less energy goes to spin!", lab: "phys:unit-6-rotenergy" },
      { unit: "Unit 7 · Oscillations", name: "SHM Periods (Spring & Pendulum)", eq: "T_s = 2π√(m / k)   |   T_p = 2π√(L / g)", symbols: "T = period (s), f = 1/T, L = pendulum length", trap: "Amplitude A does NOT affect period T! Pendulum period does NOT depend on mass m.", lab: "phys:unit-7-oscillations" },
      { unit: "Unit 8 · Fluids", name: "Pressure & Archimedes Buoyancy", eq: "P = P₀ + ρgh   |   F_B = ρ_fluid V_sub g", symbols: "ρ = density (m/V), h = depth below surface, V_sub = submerged volume", trap: "Buoyant force uses the FLUID's density ρ_fluid and only the SUBMERGED volume V_sub!", lab: "phys:unit-8-fluids" },
      { unit: "Unit 8 · Fluids", name: "Continuity & Bernoulli", eq: "A₁v₁ = A₂v₂   |   P₁ + ρgy₁ + ½ρv₁² = P₂ + ρgy₂ + ½ρv₂²", symbols: "A = pipe cross-section area, v = fluid speed", trap: "Narrower pipe ⇒ FASTER speed ⇒ LOWER pressure (Venturi effect).", lab: "phys:unit-8-fluids" },
    ],
    calculus: [
      { unit: "Unit 1 · Limits", name: "Continuity & IVT", eq: "lim_{x→c⁻} f(x) = lim_{x→c⁺} f(x) = f(c)", symbols: "All 3 parts required for continuity at x = c", trap: "To invoke IVT on [a, b], you MUST explicitly state that f is continuous on the closed interval [a, b]!", lab: "calc:C1-L-01" },
      { unit: "Unit 2 · Derivatives", name: "Product & Quotient Rules", eq: "(fg)' = f'g + fg'   |   (f/g)' = (f'g − fg') / g²", symbols: "Tangent line at x = a: y − f(a) = f'(a)(x − a)", trap: "For Quotient Rule, always keep the denominator squared g² and put f'g FIRST.", lab: "calc:C2-D-01" },
      { unit: "Unit 3 · Chain & Implicit", name: "Chain Rule & Inverse Derivative", eq: "d/dx [f(g(x))] = f'(g(x))·g'(x)   |   (f⁻¹)'(b) = 1 / f'(a)", symbols: "Where f(a) = b (swap x and y!)", trap: "In implicit differentiation, EVERY time you differentiate y with respect to x, multiply by dy/dx!", lab: "calc:C3-C-01" },
      { unit: "Unit 4 · Contextual Apps", name: "L'Hôpital's Rule & Linearization", eq: "lim f/g = lim f'/g' (for 0/0 or ∞/∞)   |   L(x) = f(a) + f'(a)(x − a)", symbols: "Concave UP (f'' > 0) ⇒ tangent UNDERESTIMATES", trap: "NEVER write '= 0/0' on the AP exam — show lim f(x) = 0 and lim g(x) = 0 separately!", lab: "calc:C4-M-01" },
      { unit: "Unit 5 · Analytical Apps", name: "Mean Value Theorem (MVT)", eq: "f'(c) = [f(b) − f(a)] / (b − a)   for some c ∈ (a, b)", symbols: "Requires f continuous on [a, b] AND differentiable on (a, b)", trap: "Candidates Test for absolute extrema: test ALL critical points (f' = 0 or DNE) AND both endpoints!", lab: "calc:C5-T-01" },
      { unit: "Unit 6 · Integration & FTC", name: "Fundamental Theorem of Calculus", eq: "∫ₐᵇ f'(x) dx = f(b) − f(a)   |   d/dx [∫ₐ^{u(x)} f(t) dt] = f(u(x))·u'(x)", symbols: "FTC Part 1 (net change) & FTC Part 2 (derivative of accumulation)", trap: "Don't forget to multiply by u'(x) when the upper limit is a function like x² or 3x!", lab: "calc:C6-R-01" },
      { unit: "Unit 7 · DiffEq", name: "Separation of Variables & Euler [BC]", eq: "g(y) dy = f(x) dx   |   y_{n+1} = y_n + (dy/dx)_n · Δx", symbols: "Logistic growth: dP/dt = kP(1 − P/L), fastest growth at P = L/2", trap: "Separate y to the left and x to the right in Step 1, and add +C right when you integrate!", lab: "calc:C7-S-01" },
      { unit: "Unit 8 · Area & Volumes", name: "Washer & Cross-Section Volumes", eq: "V = π ∫ (R(x)² − r(x)²) dx   |   V = ∫ A(x) dx", symbols: "R = outer radius to axis, r = inner radius to axis, s = top − bottom", trap: "Square FIRST, then subtract: R² − r² (NEVER (R − r)²!). Semicircle area = (π/8)s².", lab: "calc:C8-A-01" },
      { unit: "Unit 9 [BC] · Parametric & Polar", name: "Parametric Slope, Speed & Polar Area", eq: "dy/dx = (dy/dt)/(dx/dt)   |   Speed = √((x')²+(y')²)   |   A = ½ ∫ r² dθ", symbols: "Distance = ∫ Speed dt; Polar x = r cos θ, y = r sin θ", trap: "For d²y/dx², divide d/dt(dy/dx) by dx/dt! For polar moving toward origin (r > 0), check dr/dθ < 0.", lab: "calc:C9-P-01" },
      { unit: "Unit 10 [BC] · Infinite Series", name: "Taylor Series & Lagrange Error", eq: "f(x) = Σ [f⁽ⁿ⁾(c)/n!] (x − c)ⁿ   |   |R_n(x)| ≤ M |x − c|ⁿ⁺¹ / (n+1)!", symbols: "M = max |f⁽ⁿ⁺¹⁾(z)| between c and x; AST Error ≤ |first omitted term|", trap: "Always test BOTH endpoints of the Interval of Convergence separately!", lab: "calc:C10-C-01" },
    ],
  };

  function initFormulaDrawer() {
    // Inject drawer + floating quick button once
    const wrap = document.createElement("div");
    wrap.id = "formulaDrawerRoot";
    wrap.innerHTML = `
      <button type="button" class="fm-fab" id="fmFabBtn" title="Open AP Formula Sheet" aria-label="Open AP Formula Sheet">
        <span>📐</span><span>Formulas</span>
      </button>
      <div class="fm-backdrop" id="fmBackdrop" hidden></div>
      <aside class="fm-drawer" id="fmDrawer" aria-label="Interactive AP Formula Sheet" hidden>
        <div class="fm-head">
          <div>
            <p class="fm-kicker">Interactive Reference</p>
            <h3>📐 AP Formula Sheet</h3>
          </div>
          <div style="display:flex;align-items:center;gap:0.4rem;">
            <button type="button" class="btn btn-secondary btn-sm" id="fmPrintSheetBtn" title="Print 1-page cheat sheet">🖨 Print</button>
            <button type="button" class="fm-close" id="fmCloseBtn" aria-label="Close Formula Sheet">✕</button>
          </div>
        </div>
        <div class="fm-controls">
          <div class="fm-tabs" role="tablist">
            <button type="button" class="fm-tab active" data-fm-course="physics" role="tab" aria-selected="true">⚛️ AP Physics 1</button>
            <button type="button" class="fm-tab" data-fm-course="calculus" role="tab" aria-selected="false">∫ AP Calculus AB/BC</button>
          </div>
          <input type="search" id="fmSearch" class="fm-search" placeholder="Search formulas (e.g., torque, Bernoulli, Taylor, MVT)..." />
        </div>
        <div class="fm-body" id="fmBody"></div>
      </aside>`;
    document.body.appendChild(wrap);

    let activeCourse = "physics";
    let query = "";

    const drawer = document.getElementById("fmDrawer");
    const backdrop = document.getElementById("fmBackdrop");
    const body = document.getElementById("fmBody");
    const search = document.getElementById("fmSearch");

    function renderFormulas() {
      const list = FORMULA_DATA[activeCourse] || [];
      const q = query.trim().toLowerCase();
      const filtered = q
        ? list.filter((f) => `${f.unit} ${f.name} ${f.eq} ${f.symbols} ${f.trap}`.toLowerCase().includes(q))
        : list;

      if (!filtered.length) {
        body.innerHTML = `<div class="fm-empty">No matching formulas found for "${esc(query)}".</div>`;
        return;
      }

      body.innerHTML = filtered.map((f) => `
        <article class="fm-card">
          <div class="fm-card-top">
            <span class="fm-unit-tag ${activeCourse}">${esc(f.unit)}</span>
            <button type="button" class="fm-lab-link" data-fm-lab="${esc(f.lab)}">Open Lab →</button>
          </div>
          <div class="fm-name">${esc(f.name)}</div>
          <div class="fm-eq">${esc(f.eq)}</div>
          <div class="fm-symbols"><strong>Variables:</strong> ${esc(f.symbols)}</div>
          <div class="fm-trap"><strong>⚡ AP Tip:</strong> ${esc(f.trap)}</div>
        </article>`).join("");

      body.querySelectorAll("[data-fm-lab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeDrawer();
          if (window.STEM_ROUTER && window.STEM_ROUTER.openLabLink) {
            window.STEM_ROUTER.openLabLink(btn.dataset.fmLab);
          }
        });
      });
    }

    function openDrawer(defaultCourse) {
      if (defaultCourse && FORMULA_DATA[defaultCourse]) {
        activeCourse = defaultCourse;
      } else {
        const calcView = document.getElementById("view-calculus");
        if (calcView && !calcView.hidden) activeCourse = "calculus";
        else activeCourse = "physics";
      }
      wrap.querySelectorAll("[data-fm-course]").forEach((t) => {
        const act = t.dataset.fmCourse === activeCourse;
        t.classList.toggle("active", act);
        t.setAttribute("aria-selected", String(act));
      });
      drawer.hidden = false;
      backdrop.hidden = false;
      renderFormulas();
    }

    function closeDrawer() {
      drawer.hidden = true;
      backdrop.hidden = true;
    }

    document.getElementById("fmFabBtn").addEventListener("click", () => openDrawer());
    document.getElementById("fmCloseBtn").addEventListener("click", closeDrawer);
    const fmPrintBtn = document.getElementById("fmPrintSheetBtn");
    if (fmPrintBtn) {
      fmPrintBtn.addEventListener("click", () => {
        closeDrawer();
        if (window.STEM_CHEATSHEETS) window.STEM_CHEATSHEETS.open(activeCourse);
      });
    }
    backdrop.addEventListener("click", closeDrawer);
    const navFmBtn = document.getElementById("navFormulaBtn");
    if (navFmBtn) navFmBtn.addEventListener("click", () => openDrawer());

    wrap.querySelectorAll("[data-fm-course]").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCourse = tab.dataset.fmCourse;
        wrap.querySelectorAll("[data-fm-course]").forEach((t) => {
          const act = t.dataset.fmCourse === activeCourse;
          t.classList.toggle("active", act);
          t.setAttribute("aria-selected", String(act));
        });
        renderFormulas();
      });
    });

    search.addEventListener("input", () => {
      query = search.value;
      renderFormulas();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.hidden) closeDrawer();
    });

    window.STEM_FORMULAS = { open: openDrawer, close: closeDrawer, data: FORMULA_DATA };
  }

  // =========================================================================
  // 3. MASTERY TRACKER, DAILY STREAK & MISSED QUESTIONS REVIEW
  // =========================================================================
  const UNIT_CATALOG = [
    { key: "unit-1-kinematics", course: "physics", label: "P1 U1: Kinematics", lab: "phys:unit-1-kinematics" },
    { key: "unit-2-dynamics", course: "physics", label: "P1 U2: Dynamics", lab: "phys:unit-2-dynamics" },
    { key: "unit-3-energy", course: "physics", label: "P1 U3: Energy", lab: "phys:unit-3-energy" },
    { key: "unit-4-momentum", course: "physics", label: "P1 U4: Momentum", lab: "phys:unit-4-momentum" },
    { key: "unit-5-torque", course: "physics", label: "P1 U5: Torque", lab: "phys:unit-5-torque" },
    { key: "unit-6-rotenergy", course: "physics", label: "P1 U6: Rot. Energy", lab: "phys:unit-6-rotenergy" },
    { key: "unit-7-oscillations", course: "physics", label: "P1 U7: Oscillations", lab: "phys:unit-7-oscillations" },
    { key: "unit-8-fluids", course: "physics", label: "P1 U8: Fluids", lab: "phys:unit-8-fluids" },
    { key: "calc-u1", course: "calculus", label: "Calc U1: Limits", lab: "calc:C1-L-01" },
    { key: "calc-u2", course: "calculus", label: "Calc U2: Derivatives", lab: "calc:C2-D-01" },
    { key: "calc-u3", course: "calculus", label: "Calc U3: Chain/Implicit", lab: "calc:C3-C-01" },
    { key: "calc-u4", course: "calculus", label: "Calc U4: Related Rates", lab: "calc:C4-M-01" },
    { key: "calc-u5", course: "calculus", label: "Calc U5: MVT & Extrema", lab: "calc:C5-T-01" },
    { key: "calc-u6", course: "calculus", label: "Calc U6: Integration", lab: "calc:C6-R-01" },
    { key: "calc-u7", course: "calculus", label: "Calc U7: DiffEq", lab: "calc:C7-S-01" },
    { key: "calc-u8", course: "calculus", label: "Calc U8: Area/Volume", lab: "calc:C8-A-01" },
    { key: "calc-u9", course: "calculus", label: "Calc U9 [BC]: Polar", lab: "calc:C9-P-01" },
    { key: "calc-u10", course: "calculus", label: "Calc U10 [BC]: Series", lab: "calc:C10-C-01" },
  ];

  function loadMastery() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(MASTERY_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          return {
            streak: p.streak || 0,
            bestStreak: p.bestStreak || 0,
            lastStudyDate: p.lastStudyDate || "",
            totalAnswered: p.totalAnswered || 0,
            totalCorrect: p.totalCorrect || 0,
            unitStats: p.unitStats || {},
            missed: Array.isArray(p.missed) ? p.missed : [],
            lastDiag: p.lastDiag || null,
          };
        }
      }
    } catch {}
    return { streak: 0, bestStreak: 0, lastStudyDate: "", totalAnswered: 0, totalCorrect: 0, unitStats: {}, missed: [], lastDiag: null };
  }

  function saveMastery(m) {
    try { if (window.localStorage) window.localStorage.setItem(MASTERY_KEY, JSON.stringify(m)); } catch {}
  }

  const mastery = loadMastery();
  let showUnitGrid = false;

  function recordActivity(detail) {
    const t = todayStr();
    if (mastery.lastStudyDate !== t) {
      if (mastery.lastStudyDate === prevDayStr(t)) {
        mastery.streak += 1;
      } else {
        mastery.streak = 1;
      }
      mastery.lastStudyDate = t;
      if (mastery.streak > mastery.bestStreak) mastery.bestStreak = mastery.streak;
    }

    mastery.totalAnswered += 1;
    if (detail.correct) mastery.totalCorrect += 1;

    if (detail.unitKey) {
      if (!mastery.unitStats[detail.unitKey]) {
        mastery.unitStats[detail.unitKey] = { answered: 0, correct: 0 };
      }
      mastery.unitStats[detail.unitKey].answered += 1;
      if (detail.correct) mastery.unitStats[detail.unitKey].correct += 1;
    }

    const qId = detail.code || (detail.prompt || "").slice(0, 60);
    if (!detail.correct && detail.prompt && Array.isArray(detail.options) && detail.options.length) {
      const exists = mastery.missed.some((x) => x.id === qId);
      if (!exists) {
        mastery.missed.unshift({
          id: qId,
          unitKey: detail.unitKey || "",
          unitTitle: detail.unitTitle || detail.topic || "AP Review",
          course: detail.course || "physics",
          topic: detail.topic || "",
          prompt: detail.prompt,
          options: detail.options,
          explanation: detail.explanation || "",
        });
        if (mastery.missed.length > 120) mastery.missed.length = 120;
      }
    } else if (detail.correct && qId) {
      mastery.missed = mastery.missed.filter((x) => x.id !== qId);
    }

    saveMastery(mastery);
    renderMasteryHub();
  }

  function renderMasteryHub() {
    const mount = document.getElementById("masteryHubMount");
    if (!mount) return;

    const acc = mastery.totalAnswered ? Math.round((mastery.totalCorrect / mastery.totalAnswered) * 100) : 0;
    const missedCnt = mastery.missed.length;
    const lastDiagHTML = mastery.lastDiag
      ? `<span class="mh-diag-badge">Last Diagnostic: <strong>AP ${mastery.lastDiag.apScore}/5</strong> (${mastery.lastDiag.pct}% · ${esc(mastery.lastDiag.examName)})</span>`
      : "";

    mount.innerHTML = `
      <div class="mh-card">
        <div class="mh-top">
          <div class="mh-stats">
            <div class="mh-stat">
              <span class="mh-stat-val">🔥 ${mastery.streak}</span>
              <span class="mh-stat-lbl">Day Streak${mastery.bestStreak > mastery.streak ? ` (Best ${mastery.bestStreak})` : ""}</span>
            </div>
            <div class="mh-stat">
              <span class="mh-stat-val">${mastery.totalAnswered}</span>
              <span class="mh-stat-lbl">Questions Solved</span>
            </div>
            <div class="mh-stat">
              <span class="mh-stat-val">${mastery.totalAnswered ? acc + "%" : "—"}</span>
              <span class="mh-stat-lbl">Overall Accuracy</span>
            </div>
            <div class="mh-stat">
              <span class="mh-stat-val">${missedCnt}</span>
              <span class="mh-stat-lbl">Missed to Review</span>
            </div>
          </div>
          <div class="mh-actions">
            <button type="button" class="btn btn-primary btn-sm" id="mhOpenDiagBtn">⏱ Timed AP Diagnostic (1–5)</button>
            <button type="button" class="btn btn-orange btn-sm" id="mhOpenBlitzBtn">⚡ 60s AP Blitz</button>
            <button type="button" class="btn btn-secondary btn-sm" id="mhOpenSheetsBtn">🖨 Cheat Sheets</button>
            <button type="button" class="btn btn-secondary btn-sm" id="mhReviewMissedBtn" ${missedCnt ? "" : "disabled"}>🔁 Mistakes (${missedCnt})</button>
            <button type="button" class="btn btn-ghost btn-sm" id="mhToggleUnitsBtn">${showUnitGrid ? "Hide Units ▲" : "Units (18) ▼"}</button>
          </div>
        </div>
        ${lastDiagHTML ? `<div class="mh-subbar">${lastDiagHTML}</div>` : ""}
        ${showUnitGrid ? `
          <div class="mh-unit-grid">
            ${UNIT_CATALOG.map((u) => {
              const st = mastery.unitStats[u.key] || { answered: 0, correct: 0 };
              const uAcc = st.answered ? Math.round((st.correct / st.answered) * 100) : 0;
              const barColor = !st.answered ? "#cbd5e1" : uAcc >= 75 ? "#059669" : uAcc >= 50 ? "#d97706" : "#dc2626";
              return `
                <button type="button" class="mh-unit-pill" data-mh-lab="${esc(u.lab)}">
                  <div class="mh-unit-row">
                    <span class="mh-unit-name">${esc(u.label)}</span>
                    <span class="mh-unit-pct">${st.answered ? `${uAcc}% (${st.correct}/${st.answered})` : "Not started"}</span>
                  </div>
                  <div class="mh-unit-track"><div class="mh-unit-fill" style="width:${st.answered ? Math.max(8, uAcc) : 0}%;background:${barColor};"></div></div>
                </button>`;
            }).join("")}
          </div>` : ""}
      </div>`;

    const diagBtn = document.getElementById("mhOpenDiagBtn");
    if (diagBtn) diagBtn.addEventListener("click", () => window.STEM_DIAGNOSTIC && window.STEM_DIAGNOSTIC.open());
    const blitzBtn = document.getElementById("mhOpenBlitzBtn");
    if (blitzBtn) blitzBtn.addEventListener("click", () => window.STEM_BLITZ && window.STEM_BLITZ.open());
    const sheetsBtn = document.getElementById("mhOpenSheetsBtn");
    if (sheetsBtn) sheetsBtn.addEventListener("click", () => window.STEM_CHEATSHEETS && window.STEM_CHEATSHEETS.open());
    const missedBtn = document.getElementById("mhReviewMissedBtn");
    if (missedBtn) missedBtn.addEventListener("click", () => openMissedReviewModal());
    const toggleBtn = document.getElementById("mhToggleUnitsBtn");
    if (toggleBtn) toggleBtn.addEventListener("click", () => { showUnitGrid = !showUnitGrid; renderMasteryHub(); });
    mount.querySelectorAll("[data-mh-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.STEM_ROUTER && window.STEM_ROUTER.openLabLink) window.STEM_ROUTER.openLabLink(btn.dataset.mhLab);
      });
    });
  }

  // Interactive Missed Questions Review Modal
  function openMissedReviewModal() {
    if (!mastery.missed.length) return;
    let idx = 0;
    let answered = false;

    let modal = document.getElementById("missedReviewModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "missedReviewModal";
      modal.className = "st-modal-backdrop";
      document.body.appendChild(modal);
    }
    modal.hidden = false;

    function drawCard() {
      if (!mastery.missed.length) {
        modal.innerHTML = `
          <div class="st-modal">
            <div class="st-modal-head">
              <h3>🎉 Mistake Deck Cleared!</h3>
              <button type="button" class="fm-close" id="mrClose">✕</button>
            </div>
            <p class="st-modal-sub">You answered every missed question correctly. Awesome mastery!</p>
            <button type="button" class="btn btn-primary" id="mrDone">Back to Home</button>
          </div>`;
        modal.querySelector("#mrClose").addEventListener("click", () => { modal.hidden = true; });
        modal.querySelector("#mrDone").addEventListener("click", () => { modal.hidden = true; });
        return;
      }

      if (idx >= mastery.missed.length) idx = 0;
      const item = mastery.missed[idx];
      answered = false;
      const opts = window.stemShuffle ? window.stemShuffle(item.options) : item.options;
      const letters = ["A", "B", "C", "D"];

      modal.innerHTML = `
        <div class="st-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-orange">Mistake Review · ${idx + 1} / ${mastery.missed.length}</span>
              <h3>${esc(item.topic || item.unitTitle)}</h3>
            </div>
            <button type="button" class="fm-close" id="mrClose" aria-label="Close">✕</button>
          </div>
          <p class="st-q-prompt">${item.prompt}</p>
          <div class="st-q-opts" id="mrOpts">
            ${opts.map((o, i) => `
              <button type="button" class="pb-opt-btn" data-mr-opt="${i}" data-correct="${o.correct ? "1" : "0"}">
                <span class="pb-opt-letter">${letters[i]}</span>
                <span class="pb-opt-text">${o.label}</span>
              </button>`).join("")}
          </div>
          <div class="pb-feedback" id="mrFb" hidden></div>
          <div class="st-modal-foot">
            <button type="button" class="btn btn-secondary btn-sm" id="mrSkip">Next Question →</button>
          </div>
        </div>`;

      modal.querySelector("#mrClose").addEventListener("click", () => { modal.hidden = true; });
      modal.querySelector("#mrSkip").addEventListener("click", () => { idx = (idx + 1) % mastery.missed.length; drawCard(); });
      modal.querySelectorAll("[data-mr-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const ok = btn.dataset.correct === "1";
          modal.querySelectorAll("[data-mr-opt]").forEach((b) => {
            b.disabled = true;
            if (b.dataset.correct === "1") b.classList.add("correct");
          });
          if (!ok) btn.classList.add("wrong");
          const fb = modal.querySelector("#mrFb");
          fb.hidden = false;
          fb.className = `pb-feedback ${ok ? "ok" : "err"}`;
          fb.innerHTML = ok
            ? `<strong>✓ Mastered!</strong> Removed from your Mistake Deck. ${item.explanation}`
            : `<strong>✗ Keep practicing — kept in your Mistake Deck.</strong> ${item.explanation}`;
          recordActivity({ ...item, correct: ok });
          if (ok) {
            modal.querySelector("#mrSkip").textContent = mastery.missed.length ? "Next Mistake →" : "Finish 🎉";
          }
        });
      });
    }

    drawCard();
  }

  // =========================================================================
  // 4. TIMED AP DIAGNOSTIC & SCORE PREDICTOR (1–5) + AI PLANNER SYNC
  // =========================================================================
  function predictAPScore(pct) {
    if (pct >= 72) return { score: 5, label: "5 — Extremely Well Qualified", color: "#059669" };
    if (pct >= 58) return { score: 4, label: "4 — Well Qualified", color: "#2563eb" };
    if (pct >= 44) return { score: 3, label: "3 — Qualified", color: "#d97706" };
    if (pct >= 30) return { score: 2, label: "2 — Possibly Qualified", color: "#ea580c" };
    return { score: 1, label: "1 — Needs Targeted Review", color: "#dc2626" };
  }

  function buildDiagnosticDeck(examKey) {
    const banks = (window.STEM_PRACTICE_BANK && window.STEM_PRACTICE_BANK.banks) || {};
    const configs = {
      "physics": {
        name: "AP Physics 1 Mini-Exam",
        course: "physics",
        durationSec: 20 * 60,
        units: ["unit-1-kinematics", "unit-2-dynamics", "unit-3-energy", "unit-4-momentum", "unit-5-torque", "unit-6-rotenergy", "unit-7-oscillations", "unit-8-fluids"],
        perUnit: 2,
      },
      "calc-ab": {
        name: "AP Calculus AB Mini-Exam",
        course: "calculus",
        durationSec: 20 * 60,
        units: ["calc-u1", "calc-u2", "calc-u3", "calc-u4", "calc-u5", "calc-u6", "calc-u7", "calc-u8"],
        perUnit: 2,
      },
      "calc-bc": {
        name: "AP Calculus BC Mini-Exam",
        course: "calculus",
        durationSec: 25 * 60,
        units: ["calc-u1", "calc-u2", "calc-u3", "calc-u4", "calc-u5", "calc-u6", "calc-u7", "calc-u8", "calc-u9", "calc-u10"],
        perUnit: 2,
      },
    };
    const cfg = configs[examKey] || configs.physics;
    const questions = [];
    cfg.units.forEach((uKey, uIdx) => {
      const bank = banks[uKey];
      if (!bank || !bank.problems || !bank.problems.length) return;
      const pool = window.stemShuffle ? window.stemShuffle(bank.problems) : bank.problems.slice();
      pool.slice(0, cfg.perUnit).forEach((p) => {
        const opts = window.stemShuffle ? window.stemShuffle(p.options) : p.options.slice();
        questions.push({
          unitKey: uKey,
          unitNum: uIdx + 1,
          unitTitle: bank.title,
          course: cfg.course,
          code: p.code,
          topic: p.topic,
          prompt: p.prompt,
          options: opts,
          explanation: p.explanation,
          pickedIdx: null,
        });
      });
    });
    return {
      ...cfg,
      questions: window.stemShuffle ? window.stemShuffle(questions) : questions,
    };
  }

  function initDiagnosticModal() {
    let modal = null;
    let timerId = null;
    let session = null;
    let curIdx = 0;
    let secsLeft = 0;

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function ensureModal() {
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "apDiagnosticModal";
        modal.className = "st-modal-backdrop";
        document.body.appendChild(modal);
      }
      modal.hidden = false;
    }

    function closeModal() {
      stopTimer();
      if (modal) modal.hidden = true;
    }

    function formatClock(s) {
      const m = Math.floor(Math.max(0, s) / 60);
      const r = Math.max(0, s) % 60;
      return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
    }

    function renderChooser() {
      stopTimer();
      ensureModal();
      modal.innerHTML = `
        <div class="st-modal diag-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-blue">Timed AP Diagnostic &amp; Score Predictor</span>
              <h3>Predict your AP Score (1–5) &amp; find weak units</h3>
            </div>
            <button type="button" class="fm-close" id="dgClose" aria-label="Close">✕</button>
          </div>
          <p class="st-modal-sub">Take a timed mixed mini-exam drawn across every unit. Get an estimated AP 1–5 score, per-unit accuracy bars, and a 1-click AI Study Plan targeting your weak units.</p>
          <div class="dg-chooser-grid">
            <button type="button" class="dg-choice physics" data-dg-start="physics">
              <span class="dg-choice-icon">⚛️</span>
              <strong>AP Physics 1</strong>
              <span>16 Questions · All 8 Units · 20 min</span>
            </button>
            <button type="button" class="dg-choice calc" data-dg-start="calc-ab">
              <span class="dg-choice-icon">∫</span>
              <strong>AP Calculus AB</strong>
              <span>16 Questions · Units 1–8 · 20 min</span>
            </button>
            <button type="button" class="dg-choice calc" data-dg-start="calc-bc">
              <span class="dg-choice-icon">Σ</span>
              <strong>AP Calculus BC</strong>
              <span>20 Questions · All 10 Units · 25 min</span>
            </button>
          </div>
        </div>`;

      modal.querySelector("#dgClose").addEventListener("click", closeModal);
      modal.querySelectorAll("[data-dg-start]").forEach((btn) => {
        btn.addEventListener("click", () => startExam(btn.dataset.dgStart));
      });
    }

    function startExam(examKey) {
      session = buildDiagnosticDeck(examKey);
      if (!session.questions.length) return;
      curIdx = 0;
      secsLeft = session.durationSec;
      stopTimer();
      timerId = setInterval(() => {
        secsLeft--;
        const clk = modal && modal.querySelector("#dgClock");
        if (clk) {
          clk.textContent = `⏱ ${formatClock(secsLeft)}`;
          if (secsLeft <= 120) clk.classList.add("urgent");
        }
        if (secsLeft <= 0) {
          finishExam();
        }
      }, 1000);
      renderQuestion();
    }

    function renderQuestion() {
      const q = session.questions[curIdx];
      const answeredCount = session.questions.filter((x) => x.pickedIdx !== null).length;
      const letters = ["A", "B", "C", "D"];

      modal.innerHTML = `
        <div class="st-modal diag-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-blue">${esc(session.name)} · Q${curIdx + 1} / ${session.questions.length}</span>
              <h3>${esc(q.topic)}</h3>
            </div>
            <div class="dg-head-right">
              <span class="dg-clock ${secsLeft <= 120 ? "urgent" : ""}" id="dgClock">⏱ ${formatClock(secsLeft)}</span>
              <button type="button" class="fm-close" id="dgClose" aria-label="Close">✕</button>
            </div>
          </div>

          <div class="dg-dots" aria-label="Question navigator">
            ${session.questions.map((x, i) => `
              <button type="button" class="dg-dot ${i === curIdx ? "current" : ""} ${x.pickedIdx !== null ? "answered" : ""}" data-dg-jump="${i}">${i + 1}</button>`).join("")}
          </div>

          <p class="st-q-prompt">${q.prompt}</p>

          <div class="st-q-opts">
            ${q.options.map((o, i) => `
              <button type="button" class="pb-opt-btn ${q.pickedIdx === i ? "dg-picked" : ""}" data-dg-opt="${i}">
                <span class="pb-opt-letter">${letters[i]}</span>
                <span class="pb-opt-text">${o.label}</span>
              </button>`).join("")}
          </div>

          <div class="st-modal-foot">
            <button type="button" class="btn btn-secondary btn-sm" id="dgPrev" ${curIdx === 0 ? "disabled" : ""}>← Prev</button>
            <span class="dg-progress-txt">${answeredCount} / ${session.questions.length} answered</span>
            <div class="dg-foot-right">
              ${curIdx < session.questions.length - 1
                ? `<button type="button" class="btn btn-primary btn-sm" id="dgNext">Next →</button>`
                : ""}
              <button type="button" class="btn btn-orange btn-sm" id="dgSubmit">Finish &amp; Score</button>
            </div>
          </div>
        </div>`;

      modal.querySelector("#dgClose").addEventListener("click", closeModal);
      modal.querySelectorAll("[data-dg-jump]").forEach((b) => {
        b.addEventListener("click", () => { curIdx = parseInt(b.dataset.dgJump, 10); renderQuestion(); });
      });
      modal.querySelectorAll("[data-dg-opt]").forEach((b) => {
        b.addEventListener("click", () => {
          q.pickedIdx = parseInt(b.dataset.dgOpt, 10);
          renderQuestion();
        });
      });
      const prevBtn = modal.querySelector("#dgPrev");
      if (prevBtn) prevBtn.addEventListener("click", () => { if (curIdx > 0) { curIdx--; renderQuestion(); } });
      const nextBtn = modal.querySelector("#dgNext");
      if (nextBtn) nextBtn.addEventListener("click", () => { if (curIdx < session.questions.length - 1) { curIdx++; renderQuestion(); } });
      modal.querySelector("#dgSubmit").addEventListener("click", finishExam);
    }

    function finishExam() {
      stopTimer();
      let correctCount = 0;
      const byUnit = new Map();

      session.questions.forEach((q) => {
        const isCorrect = q.pickedIdx !== null && Boolean(q.options[q.pickedIdx] && q.options[q.pickedIdx].correct);
        if (isCorrect) correctCount++;
        if (!byUnit.has(q.unitKey)) {
          byUnit.set(q.unitKey, { unitKey: q.unitKey, unitNum: q.unitNum, unitTitle: q.unitTitle, total: 0, correct: 0 });
        }
        const entry = byUnit.get(q.unitKey);
        entry.total++;
        if (isCorrect) entry.correct++;

        recordActivity({
          unitKey: q.unitKey,
          unitTitle: q.unitTitle,
          course: q.course,
          code: q.code,
          topic: q.topic,
          prompt: q.prompt,
          options: q.options,
          explanation: q.explanation,
          correct: isCorrect,
        });
      });

      const total = session.questions.length;
      const pct = total ? Math.round((correctCount / total) * 100) : 0;
      const pred = predictAPScore(pct);

      mastery.lastDiag = { apScore: pred.score, pct, examName: session.name, date: todayStr() };
      saveMastery(mastery);
      renderMasteryHub();

      const unitRows = Array.from(byUnit.values()).sort((a, b) => a.unitNum - b.unitNum);
      const weakUnits = unitRows.filter((u) => (u.correct / u.total) < 0.7);
      const courseLabel = session.course === "physics" ? "AP Physics 1" : (session.name.includes("BC") ? "AP Calculus BC" : "AP Calculus AB");
      const weakGoal = weakUnits.length
        ? `Master ${courseLabel} Units ${weakUnits.map((u) => u.unitNum).join(", ")} with practice drills`
        : `Review ${courseLabel} mixed AP practice test prep`;

      modal.innerHTML = `
        <div class="st-modal diag-modal">
          <div class="st-modal-head">
            <div>
              <span class="badge badge-blue">${esc(session.name)} · Score Report</span>
              <h3>Diagnostic Complete!</h3>
            </div>
            <button type="button" class="fm-close" id="dgClose" aria-label="Close">✕</button>
          </div>

          <div class="dg-score-hero">
            <div class="dg-ap-badge" style="background:${pred.color};">
              <span class="dg-ap-num">${pred.score}</span>
              <span class="dg-ap-lbl">EST. AP SCORE</span>
            </div>
            <div class="dg-score-info">
              <div class="dg-score-title">${esc(pred.label)}</div>
              <div class="dg-score-sub">You scored <strong>${correctCount} / ${total} (${pct}%)</strong>. ${weakUnits.length ? `Focus areas detected: <strong>${weakUnits.map((u) => "Unit " + u.unitNum).join(", ")}</strong>.` : "Strong performance across every unit!"}</div>
              <div class="dg-score-actions">
                <button type="button" class="btn btn-primary btn-sm" id="dgSendToPlanner">✨ Build AI Study Plan for Weak Units</button>
                <button type="button" class="btn btn-secondary btn-sm" id="dgRetake">↻ Take Another</button>
              </div>
            </div>
          </div>

          <div class="dg-unit-bars">
            ${unitRows.map((u) => {
              const uPct = Math.round((u.correct / u.total) * 100);
              const col = uPct >= 75 ? "#059669" : uPct >= 50 ? "#d97706" : "#dc2626";
              return `
                <div class="dg-ubar-row">
                  <span class="dg-ubar-name">${esc(u.unitTitle)}</span>
                  <div class="dg-ubar-track"><div class="dg-ubar-fill" style="width:${Math.max(6, uPct)}%;background:${col};"></div></div>
                  <span class="dg-ubar-val" style="color:${col};">${u.correct}/${u.total} (${uPct}%)</span>
                </div>`;
            }).join("")}
          </div>

          <details class="dg-review-details">
            <summary>Review All ${total} Questions &amp; Explanations</summary>
            <div class="dg-review-list">
              ${session.questions.map((q, i) => {
                const ok = q.pickedIdx !== null && Boolean(q.options[q.pickedIdx] && q.options[q.pickedIdx].correct);
                const rightOpt = q.options.find((o) => o.correct);
                return `
                  <div class="dg-rev-item ${ok ? "ok" : "err"}">
                    <div class="dg-rev-head"><strong>Q${i + 1} (${esc(q.topic)}):</strong> ${ok ? "✓ Correct" : "✗ Missed"}</div>
                    <div class="dg-rev-prompt">${q.prompt}</div>
                    <div class="dg-rev-ans"><strong>Answer:</strong> ${rightOpt ? rightOpt.label : ""} — ${q.explanation}</div>
                  </div>`;
              }).join("")}
            </div>
          </details>
        </div>`;

      modal.querySelector("#dgClose").addEventListener("click", closeModal);
      modal.querySelector("#dgRetake").addEventListener("click", renderChooser);
      modal.querySelector("#dgSendToPlanner").addEventListener("click", () => {
        closeModal();
        if (window.STEM_STUDY_PLANNER && window.STEM_STUDY_PLANNER.launchGoal) {
          window.STEM_STUDY_PLANNER.launchGoal(weakGoal, weakUnits.length >= 4 ? 14 : 10);
        }
      });
    }

    window.STEM_DIAGNOSTIC = {
      open: renderChooser,
      buildDiagnosticDeck,
      predictAPScore,
    };
  }

  // =========================================================================
  // 5. TIKTOK STUDIO MODE (9:16 VERTICAL RECORDER OVERLAY)
  // =========================================================================
  function initTikTokStudio() {
    let overlay = null;
    let rafId = null;
    let activeCtx = null;
    let activeLabRoot = null;
    let darkCard = true;

    function stopMirror() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function openStudio(simCard) {
      const srcCanvas = simCard.querySelector("canvas");
      if (!srcCanvas) return;
      activeLabRoot = simCard.closest(".sim-section, .topic-panel, .unit-panel, #view-calculus") || simCard.parentElement;

      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "tiktokStudioOverlay";
        overlay.className = "tt-backdrop";
        document.body.appendChild(overlay);
      }
      overlay.hidden = false;

      const getMeta = () => {
        const titleEl = activeLabRoot && activeLabRoot.querySelector("h2, .sim-title, #problemTitle, #caTitle");
        const eqEl = activeLabRoot && activeLabRoot.querySelector(".equation-box");
        const telEls = activeLabRoot ? Array.from(activeLabRoot.querySelectorAll(".telemetry-grid > div, .telemetry-card")) : [];
        const stats = telEls.slice(0, 3).map((el) => el.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
        return {
          title: titleEl ? titleEl.textContent.trim() : "STEMinAction Live Simulation",
          eq: eqEl ? eqEl.textContent.replace(/\s+/g, " ").trim() : "",
          stats,
        };
      };

      const meta = getMeta();
      overlay.innerHTML = `
        <div class="tt-layout">
          <div class="tt-phone ${darkCard ? "tt-dark" : "tt-light"}" id="ttPhoneFrame">
            <div class="tt-phone-top">
              <span class="tt-pill">STEMinAction</span>
              <h3 class="tt-hook" id="ttHookTitle">${esc(meta.title)}</h3>
            </div>
            <div class="tt-canvas-wrap">
              <canvas id="ttMirrorCanvas" width="360" height="240"></canvas>
            </div>
            <div class="tt-live-stats" id="ttLiveStats"></div>
            <div class="tt-eq-box" id="ttEqBox">${esc(meta.eq)}</div>
            <div class="tt-watermark">
              <span>@STEMinAction</span>
              <span>steminaction.github.io</span>
            </div>
          </div>

          <div class="tt-dock">
            <h4>📱 TikTok 9:16 Studio</h4>
            <p class="tt-dock-hint">Screen-record just the vertical 9:16 frame on the left — these controls stay outside your video!</p>
            <div class="tt-dock-btns">
              <button type="button" class="btn btn-primary btn-sm" id="ttPlay">▶ Play / Pause</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ttReset">↺ Reset</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ttNew">🎲 New Numbers</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ttFlipTheme">🎨 Toggle Card Style</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ttClose">✕ Exit Studio</button>
            </div>
          </div>
        </div>`;

      const mirrorCanvas = overlay.querySelector("#ttMirrorCanvas");
      const mCtx = mirrorCanvas.getContext("2d");
      activeCtx = mCtx;

      const triggerOriginal = (selector) => {
        const btn = (activeLabRoot && activeLabRoot.querySelector(selector)) || simCard.querySelector(selector);
        if (btn) btn.click();
      };

      overlay.querySelector("#ttPlay").addEventListener("click", () => triggerOriginal("#playPauseBtn, [id$='PlayBtn']"));
      overlay.querySelector("#ttReset").addEventListener("click", () => triggerOriginal("#resetBtn, [id$='ResetBtn']"));
      overlay.querySelector("#ttNew").addEventListener("click", () => triggerOriginal("#newProblemBtn, [id$='NewBtn']"));
      overlay.querySelector("#ttFlipTheme").addEventListener("click", () => {
        darkCard = !darkCard;
        const frame = overlay.querySelector("#ttPhoneFrame");
        if (frame) {
          frame.classList.toggle("tt-dark", darkCard);
          frame.classList.toggle("tt-light", !darkCard);
        }
      });
      overlay.querySelector("#ttClose").addEventListener("click", () => {
        stopMirror();
        overlay.hidden = true;
      });

      let frameTick = 0;
      function loop() {
        if (!overlay || overlay.hidden) return;
        const cw = mirrorCanvas.width;
        const ch = mirrorCanvas.height;
        mCtx.clearRect(0, 0, cw, ch);
        mCtx.fillStyle = "#f8fafc";
        mCtx.fillRect(0, 0, cw, ch);
        if (srcCanvas.width && srcCanvas.height) {
          const scale = Math.min(cw / srcCanvas.width, ch / srcCanvas.height);
          const dw = srcCanvas.width * scale;
          const dh = srcCanvas.height * scale;
          mCtx.drawImage(srcCanvas, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
        }
        frameTick++;
        if (frameTick % 8 === 0) {
          const cur = getMeta();
          const tEl = overlay.querySelector("#ttHookTitle");
          const eEl = overlay.querySelector("#ttEqBox");
          const sEl = overlay.querySelector("#ttLiveStats");
          if (tEl && tEl.textContent !== cur.title) tEl.textContent = cur.title;
          if (eEl && eEl.textContent !== cur.eq) eEl.textContent = cur.eq;
          if (sEl) {
            sEl.innerHTML = cur.stats.map((st) => `<div class="tt-stat-chip">${esc(st)}</div>`).join("");
          }
        }
        rafId = requestAnimationFrame(loop);
      }
      stopMirror();
      loop();
    }

    // Inject "📱 9:16 TikTok" button into every simulation playback bar
    document.querySelectorAll(".playback-buttons").forEach((bar) => {
      if (bar.querySelector(".tt-launch-btn")) return;
      const simCard = bar.closest(".sim-card, .canvas-card, .sim-stage") || bar.parentElement.parentElement;
      if (!simCard || !simCard.querySelector("canvas")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-secondary btn-sm tt-launch-btn";
      btn.textContent = "📱 9:16";
      btn.title = "Open 9:16 TikTok Studio Recorder View";
      btn.addEventListener("click", () => openStudio(simCard));
      bar.appendChild(btn);
    });
  }

  // =========================================================================
  // INIT ALL FEATURES
  // =========================================================================
  function initAll() {
    initDarkMode();
    initFormulaDrawer();
    initDiagnosticModal();
    renderMasteryHub();
    initTikTokStudio();

    window.addEventListener("stem:practice-answer", (e) => {
      if (e && e.detail) recordActivity(e.detail);
    });

    // Also track Quick Check answers inside interactive sims for streak + solved count
    document.addEventListener("click", (e) => {
      const optBtn = e.target && e.target.closest ? e.target.closest(".quiz-option") : null;
      if (!optBtn || optBtn.dataset.mhTracked === "1") return;
      optBtn.dataset.mhTracked = "1";
      setTimeout(() => {
        const isCorrect = optBtn.classList.contains("correct");
        const isWrong = optBtn.classList.contains("wrong");
        if (isCorrect || isWrong) {
          recordActivity({ correct: isCorrect });
        }
      }, 40);
    });

    window.STEM_MASTERY = {
      getState: () => mastery,
      recordActivity,
      openMissedReview: openMissedReviewModal,
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
