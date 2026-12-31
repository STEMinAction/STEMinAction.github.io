// STEMinAction — Smart Study Calendar & AI Study Plan Generator
// Color-coded multi-subject calendar (Month / Week / Upcoming views), localStorage persistence,
// drag-and-drop rescheduling, STEMinAction lab deep-links, .ics export, and an intelligent
// local AI Study Coach that turns any goal + target end date into a spaced-repetition plan.
(() => {
  const STORAGE_KEY = "steminaction_study_planner_v1";

  // High-contrast subject color palette
  const DEFAULT_SUBJECTS = [
    { id: "physics", name: "AP Physics 1", emoji: "⚛️", color: "#2563eb", bg: "#eff6ff", border: "#93c5fd", text: "#1e40af" },
    { id: "calculus", name: "AP Calculus", emoji: "∫", color: "#ea580c", bg: "#fff7ed", border: "#fdba74", text: "#9a3412" },
    { id: "chemistry", name: "AP Chemistry", emoji: "🧪", color: "#059669", bg: "#ecfdf5", border: "#6ee7b7", text: "#065f46" },
    { id: "biology", name: "AP Biology", emoji: "🧬", color: "#0d9488", bg: "#f0fdfa", border: "#5eead4", text: "#115e59" },
    { id: "cs", name: "AP Comp Sci", emoji: "💻", color: "#7c3aed", bg: "#f5f3ff", border: "#c4b5fd", text: "#5b21b6" },
    { id: "math", name: "Math / Precalc", emoji: "📐", color: "#db2777", bg: "#fdf2f8", border: "#f9a8d4", text: "#9d174d" },
    { id: "humanities", name: "English / History", emoji: "📚", color: "#d97706", bg: "#fffbeb", border: "#fcd34d", text: "#92400e" },
    { id: "other", name: "Other / Exam Prep", emoji: "🎯", color: "#475569", bg: "#f1f5f9", border: "#cbd5e1", text: "#334155" },
  ];

  const CUSTOM_SWATCHES = [
    { name: "Cyan", color: "#0284c7", bg: "#f0f9ff", border: "#7dd3fc", text: "#075985" },
    { name: "Indigo", color: "#4f46e5", bg: "#eef2ff", border: "#a5b4fc", text: "#3730a3" },
    { name: "Crimson", color: "#dc2626", bg: "#fef2f2", border: "#fca5a5", text: "#991b1b" },
    { name: "Lime", color: "#65a30d", bg: "#f7fee7", border: "#bef264", text: "#3f6212" },
    { name: "Fuchsia", color: "#c026d3", bg: "#fdf4ff", border: "#f0abfc", text: "#86198f" },
    { name: "Coral", color: "#e11d48", bg: "#fff1f2", border: "#fda4af", text: "#9f1239" },
    { name: "Teal Dark", color: "#0f766e", bg: "#f0fdfa", border: "#5eead4", text: "#115e59" },
    { name: "Gold", color: "#ca8a04", bg: "#fefce8", border: "#fde047", text: "#854d0e" },
  ];

  // Deep-link catalog for STEMinAction interactive labs
  const LAB_LINKS = [
    { key: "", label: "None (general study)" },
    { key: "phys:unit-1-kinematics", label: "AP Physics · Unit 1: Kinematics" },
    { key: "phys:unit-2-dynamics", label: "AP Physics · Unit 2: Dynamics" },
    { key: "phys:unit-3-energy", label: "AP Physics · Unit 3: Energy & Power" },
    { key: "phys:unit-4-momentum", label: "AP Physics · Unit 4: Momentum" },
    { key: "phys:unit-5-torque", label: "AP Physics · Unit 5: Torque & Rotation" },
    { key: "phys:unit-6-rotenergy", label: "AP Physics · Unit 6: Rot. Energy & L" },
    { key: "phys:unit-7-oscillations", label: "AP Physics · Unit 7: Oscillations" },
    { key: "phys:unit-8-fluids", label: "AP Physics · Unit 8: Fluids" },
    { key: "calc:C1-L-01", label: "AP Calc · Unit 1: Limits & Continuity" },
    { key: "calc:C2-D-01", label: "AP Calc · Unit 2: Differentiation Basics" },
    { key: "calc:C3-C-01", label: "AP Calc · Unit 3: Chain & Implicit Diff." },
    { key: "calc:C4-M-01", label: "AP Calc · Unit 4: Related Rates & Motion" },
    { key: "calc:C5-T-01", label: "AP Calc · Unit 5: MVT, Extrema & Graphs" },
    { key: "calc:C6-R-01", label: "AP Calc · Unit 6: Integration & FTC" },
    { key: "calc:C7-S-01", label: "AP Calc · Unit 7: Differential Equations" },
    { key: "calc:C8-A-01", label: "AP Calc · Unit 8: Area & Volumes" },
    { key: "calc:C9-P-01", label: "AP Calc [BC] · Unit 9: Parametric & Polar" },
    { key: "calc:C10-C-01", label: "AP Calc [BC] · Unit 10: Infinite Series" },
  ];

  // Real College Board–aligned unit curricula powering the AI Study Coach
  const CURRICULUM = {
    physics: [
      {
        num: 1, title: "Unit 1: Kinematics",
        learn: "1D equations, motion graphs, vectors & projectile motion",
        drill: "Kinematics Practice Bank & projectile launch drills",
        labLink: "phys:unit-1-kinematics",
        keywords: ["kinematics", "projectile", "velocity", "acceleration", "free fall", "motion graph", "1d", "2d", "vector", "ramp jump", "chase"],
      },
      {
        num: 2, title: "Unit 2: Force & Dynamics",
        learn: "Free-body diagrams, Newton's laws, friction, ramps, pulleys & circular orbits",
        drill: "Dynamics Practice Bank & Atwood/incline FBD problems",
        labLink: "phys:unit-2-dynamics",
        keywords: ["dynamics", "force", "newton", "fbd", "friction", "incline", "ramp", "pulley", "atwood", "circular", "centripetal", "gravity", "gravitation", "orbit"],
      },
      {
        num: 3, title: "Unit 3: Work, Energy & Power",
        learn: "Work-energy theorem, conservation of mechanical energy, springs & power",
        drill: "Energy Practice Bank & roller-coaster / spring-ramp drills",
        labLink: "phys:unit-3-energy",
        keywords: ["energy", "work", "power", "spring", "hooke", "potential", "kinetic", "conservation", "coaster", "thermal"],
      },
      {
        num: 4, title: "Unit 4: Linear Momentum",
        learn: "Impulse-momentum theorem, F–t graphs, elastic/inelastic collisions & ballistic pendulum",
        drill: "Momentum Practice Bank & multi-stage collision synthesis",
        labLink: "phys:unit-4-momentum",
        keywords: ["momentum", "impulse", "collision", "elastic", "inelastic", "explosion", "ballistic", "center of mass"],
      },
      {
        num: 5, title: "Unit 5: Torque & Rotational Dynamics",
        learn: "Rotational kinematics, torque equilibrium, rotational inertia & τ = Iα",
        drill: "Torque Practice Bank & massive-pulley coupled problems",
        labLink: "phys:unit-5-torque",
        keywords: ["torque", "rotation", "rotational", "inertia", "lever", "equilibrium", "angular acceleration"],
      },
      {
        num: 6, title: "Unit 6: Rotational Energy & Angular Momentum",
        learn: "Rolling without slipping, rotational KE & conservation of angular momentum L",
        drill: "Rotational Energy Practice Bank & spinning-disk / orbit drills",
        labLink: "phys:unit-6-rotenergy",
        keywords: ["rolling", "angular momentum", "turntable", "rotational energy", "kepler", "clay"],
      },
      {
        num: 7, title: "Unit 7: Oscillations (SHM)",
        learn: "Mass-spring period, simple pendulum linearization & SHM energy/phase graphs",
        drill: "SHM Practice Bank & T² vs L lab linearization problems",
        labLink: "phys:unit-7-oscillations",
        keywords: ["shm", "oscillation", "harmonic", "pendulum", "period", "frequency", "amplitude"],
      },
      {
        num: 8, title: "Unit 8: Fluids",
        learn: "Hydrostatic pressure, Pascal's principle, Archimedes buoyancy, continuity & Bernoulli",
        drill: "Fluids Practice Bank & Torricelli / Venturi flow drills",
        labLink: "phys:unit-8-fluids",
        keywords: ["fluid", "pressure", "buoyancy", "archimedes", "bernoulli", "continuity", "torricelli", "hydraulic", "density", "venturi"],
      },
    ],
    calculus: [
      {
        num: 1, title: "Unit 1: Limits & Continuity", bcOnly: false,
        learn: "Graphical/algebraic limits, squeeze theorem, discontinuities & IVT",
        drill: "Limits Practice Bank & continuity/IVT justification drills",
        labLink: "calc:C1-L-01",
        keywords: ["limit", "continuity", "continuous", "asymptote", "ivt", "intermediate value", "squeeze"],
      },
      {
        num: 2, title: "Unit 2: Differentiation Fundamentals", bcOnly: false,
        learn: "Limit definition, power/product/quotient rules, trig/exp/log derivatives & tangent lines",
        drill: "Differentiation Practice Bank & table-based rule drills",
        labLink: "calc:C2-D-01",
        keywords: ["derivative", "differentiation", "power rule", "product rule", "quotient rule", "tangent line"],
      },
      {
        num: 3, title: "Unit 3: Composite, Implicit & Inverse", bcOnly: false,
        learn: "Chain rule, implicit differentiation, inverse functions & higher-order derivatives",
        drill: "Chain & Implicit Practice Bank drills",
        labLink: "calc:C3-C-01",
        keywords: ["chain rule", "implicit", "inverse", "higher order", "arcsin", "arctan"],
      },
      {
        num: 4, title: "Unit 4: Contextual Applications", bcOnly: false,
        learn: "Particle motion, rate-in vs rate-out, related rates, linearization & L'Hôpital's rule",
        drill: "Related Rates, L'Hôpital & motion interpretation drills",
        labLink: "calc:C4-M-01",
        keywords: ["related rate", "l'hopital", "lhopital", "hopital", "linearization", "rate in", "motion", "speeding up"],
      },
      {
        num: 5, title: "Unit 5: Analytical Applications", bcOnly: false,
        learn: "MVT, EVT, Candidates Test, first/second derivative tests, concavity & optimization",
        drill: "Reading f from f' graphs & optimization Practice Bank drills",
        labLink: "calc:C5-T-01",
        keywords: ["mvt", "mean value", "extrema", "candidates test", "concavity", "inflection", "optimization", "curve sketching"],
      },
      {
        num: 6, title: "Unit 6: Integration & FTC", bcOnly: false,
        learn: "Riemann/trapezoid sums, Fundamental Theorem of Calculus, u-substitution & techniques",
        drill: "Integration Practice Bank, accumulation g(x) & u-sub drills",
        labLink: "calc:C6-R-01",
        keywords: ["integral", "integration", "riemann", "trapezoid", "ftc", "fundamental theorem", "antiderivative", "u-sub", "by parts", "partial fraction", "improper"],
      },
      {
        num: 7, title: "Unit 7: Differential Equations", bcOnly: false,
        learn: "Slope fields, separation of variables, exponential/logistic growth & Euler's method",
        drill: "DiffEq Practice Bank & separation-of-variables IVP drills",
        labLink: "calc:C7-S-01",
        keywords: ["differential", "diffeq", "slope field", "separation", "euler", "logistic", "growth"],
      },
      {
        num: 8, title: "Unit 8: Applications of Integration", bcOnly: false,
        learn: "Average value, total distance, area between curves, cross-sections & washer volumes",
        drill: "Area & Volume Practice Bank (shifted axes & cross-sections)",
        labLink: "calc:C8-A-01",
        keywords: ["area between", "volume", "washer", "disc", "disk", "cross section", "average value", "arc length"],
      },
      {
        num: 9, title: "Unit 9 [BC]: Parametric, Polar & Vectors", bcOnly: true,
        learn: "Parametric dy/dx & d²y/dx², vector speed/distance, polar slope & polar area",
        drill: "BC Parametric & Polar Practice Bank drills",
        labLink: "calc:C9-P-01",
        keywords: ["parametric", "polar", "cardioid", "rose", "vector-valued", "planar motion"],
      },
      {
        num: 10, title: "Unit 10 [BC]: Infinite Sequences & Series", bcOnly: true,
        learn: "Convergence tests, interval of convergence, Taylor/Maclaurin polynomials & Lagrange error",
        drill: "BC Series Practice Bank, AST & Lagrange error bound drills",
        labLink: "calc:C10-C-01",
        keywords: ["series", "taylor", "maclaurin", "convergence", "divergence", "ratio test", "lagrange", "alternating", "power series", "radius"],
      },
    ],
    chemistry: [
      { num: 1, title: "Unit 1: Atomic Structure & Electron Config", learn: "Moles, mass spectrometry, photoelectron spectroscopy & periodic trends", drill: "PES & periodic trend practice problems", keywords: ["atomic", "pes", "electron", "periodic", "mole"] },
      { num: 2, title: "Unit 2: Molecular & Ionic Bonding", learn: "Lewis structures, formal charge, resonance, VSEPR geometry & hybridization", drill: "VSEPR, polarity & bond energy problems", keywords: ["bonding", "lewis", "vsepr", "hybridization", "ionic", "covalent"] },
      { num: 3, title: "Unit 3: Intermolecular Forces & Gases", learn: "IMFs, vapor pressure, ideal gas law (PV = nRT), solutions & Beer-Lambert law", drill: "Gas law & IMF comparison drills", keywords: ["imf", "intermolecular", "gas", "solution", "molarity", "beer"] },
      { num: 4, title: "Unit 4: Chemical Reactions & Stoichiometry", learn: "Net ionic equations, limiting reactant, percent yield, acid-base & redox titrations", drill: "Stoichiometry & titration calculation set", keywords: ["stoichiometry", "reaction", "redox", "limiting", "titration", "net ionic"] },
      { num: 5, title: "Unit 5: Chemical Kinetics", learn: "Rate laws, integrated 0th/1st/2nd-order graphs, half-life & reaction mechanisms", drill: "Rate law tables & mechanism practice", keywords: ["kinetics", "rate law", "half-life", "activation energy", "catalyst", "mechanism"] },
      { num: 6, title: "Unit 6: Thermodynamics", learn: "Calorimetry (q = mcΔT), Hess's law, enthalpy of formation & bond enthalpies", drill: "Calorimetry & Hess's law practice set", keywords: ["thermo", "enthalpy", "calorimetry", "hess", "heat"] },
      { num: 7, title: "Unit 7: Chemical Equilibrium", learn: "Kc/Kp expressions, ICE tables, reaction quotient Q vs K, Le Châtelier & Ksp", drill: "ICE table & Ksp solubility drills", keywords: ["equilibrium", "ice table", "le chatelier", "ksp", "solubility"] },
      { num: 8, title: "Unit 8: Acids, Bases & Buffers", learn: "pH/pOH, weak acid Ka/Kb, Henderson-Hasselbalch buffers & titration curves", drill: "Buffer design & titration curve problems", keywords: ["acid", "base", "buffer", "ph", "henderson", "ka", "kb"] },
      { num: 9, title: "Unit 9: Entropy, Free Energy & Electrochem", learn: "ΔG = ΔH − TΔS, galvanic vs electrolytic cells, Nernst equation & Faraday's law", drill: "Electrochemistry & ΔG° = −nFE° drills", keywords: ["entropy", "gibbs", "electrochem", "galvanic", "cell", "faraday"] },
    ],
    biology: [
      { num: 1, title: "Unit 1: Chemistry of Life", learn: "Water properties, macromolecules (carbs, lipids, proteins, nucleic acids)", drill: "Macromolecule structure-function drills", keywords: ["water", "macromolecule", "protein", "lipid", "carb", "nucleic"] },
      { num: 2, title: "Unit 2: Cell Structure & Transport", learn: "Organelles, plasma membrane fluidity, osmosis, water potential & active transport", drill: "Water potential & membrane transport practice", keywords: ["cell", "organelle", "membrane", "osmosis", "diffusion", "transport"] },
      { num: 3, title: "Unit 3: Cellular Energetics", learn: "Enzyme kinetics, photosynthesis light/Calvin reactions & cellular respiration", drill: "Enzyme inhibition & ATP yield drills", keywords: ["enzyme", "photosynthesis", "respiration", "atp", "calvin", "glycolysis", "krebs"] },
      { num: 4, title: "Unit 4: Cell Communication & Cycle", learn: "Signal transduction pathways, feedback loops, mitosis & cell cycle checkpoints", drill: "Signal pathway & checkpoint analysis", keywords: ["signal", "transduction", "mitosis", "cell cycle", "feedback", "hormone"] },
      { num: 5, title: "Unit 5: Heredity & Genetics", learn: "Meiosis, crossing over, Punnett squares, chi-square tests & non-Mendelian traits", drill: "Genetics probability & chi-square drills", keywords: ["heredity", "genetics", "meiosis", "punnett", "chi-square", "mendel"] },
      { num: 6, title: "Unit 6: Gene Expression & Regulation", learn: "DNA replication, transcription, translation, operons, epigenetics & biotechnology", drill: "Operon, mutation & PCR/gel analysis", keywords: ["dna", "rna", "transcription", "translation", "operon", "gene", "pcr", "crispr"] },
      { num: 7, title: "Unit 7: Natural Selection & Evolution", learn: "Hardy-Weinberg equilibrium, phylogenetics, speciation & evolutionary evidence", drill: "Hardy-Weinberg & cladogram practice", keywords: ["evolution", "selection", "hardy-weinberg", "phylogeny", "speciation", "cladogram"] },
      { num: 8, title: "Unit 8: Ecology", learn: "Energy pyramids, population growth models, trophic cascades & biodiversity", drill: "Population growth & ecosystem data drills", keywords: ["ecology", "ecosystem", "population", "trophic", "biodiversity", "food web"] },
    ],
    cs: [
      { num: 1, title: "Primitive Types & Objects", learn: "Variables, casting, String methods, wrapper classes & Math class", drill: "Tracing expressions & String manipulation drills", keywords: ["primitive", "string", "object", "variable", "java", "python"] },
      { num: 2, title: "Boolean Logic & Iteration", learn: "De Morgan's laws, nested loops, loop invariants & edge-case tracing", drill: "Boolean simplification & loop trace problems", keywords: ["boolean", "loop", "iteration", "if", "de morgan", "while", "for"] },
      { num: 3, title: "Classes, Methods & Scope", learn: "Constructors, encapsulation, static vs instance fields & parameter passing", drill: "Writing classes & method implementation drills", keywords: ["class", "method", "constructor", "oop", "static", "encapsulation"] },
      { num: 4, title: "Arrays, ArrayLists & 2D Grids", learn: "Traversals, insertion/deletion pitfalls, row-major vs column-major 2D loops", drill: "ArrayList removal & 2D array coding practice", keywords: ["array", "arraylist", "2d", "list", "grid", "matrix"] },
      { num: 5, title: "Inheritance & Polymorphism", learn: "Superclasses, method overriding, dynamic binding & Object methods", drill: "Polymorphism dispatch & hierarchy trace drills", keywords: ["inheritance", "polymorphism", "super", "override", "subclass"] },
      { num: 6, title: "Recursion, Searching & Sorting", learn: "Base cases, recursive call stacks, binary search, selection/insertion/merge sort", drill: "Recursion tracing & sorting complexity drills", keywords: ["recursion", "recursive", "sort", "binary search", "merge sort", "algorithm"] },
    ],
    math: [
      { num: 1, title: "Functions, Transformations & Inverses", learn: "Domain/range, composition, symmetry & inverse functions", drill: "Function transformation & inverse drills", keywords: ["function", "inverse", "domain", "precalc", "algebra"] },
      { num: 2, title: "Polynomial & Rational Functions", learn: "End behavior, zeros, multiplicity, asymptotes & holes", drill: "Rational graphing & polynomial factoring drills", keywords: ["polynomial", "rational", "asymptote", "factor", "quadratic"] },
      { num: 3, title: "Exponentials & Logarithms", learn: "Log laws, growth/decay models & solving exponential/log equations", drill: "Logarithmic equation & modeling drills", keywords: ["log", "logarithm", "exponential"] },
      { num: 4, title: "Trigonometry & Identities", learn: "Unit circle, trig graphs, inverse trig, identities & Law of Sines/Cosines", drill: "Unit circle speed drills & trig identity proofs", keywords: ["trig", "trigonometry", "unit circle", "sine", "cosine", "identity"] },
      { num: 5, title: "Vectors, Polar & Conics", learn: "Vector components, dot product, polar graphs & conic sections", drill: "Vector & polar coordinate practice set", keywords: ["conic", "ellipse", "hyperbola", "parabola", "matrix", "geometry", "sat", "act"] },
    ],
    humanities: [
      { num: 1, title: "Core Reading & Source Breakdown", learn: "Active reading, timeline mapping & annotating primary sources / key themes", drill: "Key terms & thematic outline synthesis", keywords: ["history", "apush", "euro", "world", "gov", "english", "ap lang", "ap lit", "reading", "book", "novel"] },
      { num: 2, title: "Thesis, Claims & Evidence Bank", learn: "Build arguable thesis statements & organize specific historical/textual evidence", drill: "Evidence matching & short-answer drills", keywords: ["essay", "thesis", "dbq", "leq", "saq", "rhetoric", "writing", "paper"] },
      { num: 3, title: "Timed Practice & Revision", learn: "Practice full timed responses, line-of-reasoning check & rubric self-scoring", drill: "Polish weak paragraphs & review high-yield themes", keywords: ["review", "rubric", "draft", "outline", "vocab"] },
    ],
  };

  // --- Safe Local Date Utilities (never shift by UTC offset!) ---
  function pad2(n) { return String(n).padStart(2, "0"); }

  function toDateStr(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function parseDateStr(str) {
    if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return new Date();
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function addDaysStr(str, delta) {
    const d = parseDateStr(str);
    d.setDate(d.getDate() + delta);
    return toDateStr(d);
  }

  function todayStr() {
    return toDateStr(new Date());
  }

  function diffDays(aStr, bStr) {
    const a = parseDateStr(aStr);
    const b = parseDateStr(bStr);
    return Math.round((b - a) / 86400000);
  }

  function formatFriendlyDate(str) {
    const d = parseDateStr(str);
    const t = todayStr();
    const diff = diffDays(t, str);
    const base = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    if (diff === 0) return `${base} · Today`;
    if (diff === 1) return `${base} · Tomorrow`;
    if (diff === -1) return `${base} · Yesterday`;
    return base;
  }

  function formatMonthYear(year, monthIdx) {
    return new Date(year, monthIdx, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function uid() {
    return "ev_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  // --- Persistence ---
  function loadStore() {
    try {
      const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.events)) {
          return {
            events: parsed.events,
            customSubjects: Array.isArray(parsed.customSubjects) ? parsed.customSubjects : [],
          };
        }
      }
    } catch {}
    return { events: [], customSubjects: [] };
  }

  function saveStore(store) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          events: store.events,
          customSubjects: store.customSubjects,
        }));
      }
    } catch {}
  }

  // --- Smart AI Study Plan Generator Engine ---
  function detectSubjects(text, overrideId) {
    if (overrideId && overrideId !== "auto") return [overrideId];
    const t = text.toLowerCase();
    const found = [];
    const checks = [
      { id: "physics", re: /\b(phys|physics|kinematic|projectile|dynamics|newton|force|friction|pulley|atwood|circular|gravitation|momentum|impulse|collision|torque|rotational|inertia|angular|oscillation|shm|pendulum|fluid|buoyancy|bernoulli|work[\s-]energy)\b/i },
      { id: "calculus", re: /\b(calc|calculus|ab|bc|limit|continuity|ivt|deriv|differentiation|chain rule|implicit|related rate|l'?hopital|mvt|concavity|optimization|integral|integration|riemann|ftc|u-sub|diffeq|differential eq|slope field|euler|washer|cross[\s-]section|parametric|polar|taylor|maclaurin|series|lagrange|convergence)\b/i },
      { id: "chemistry", re: /\b(chem|chemistry|stoichiometry|molarity|titration|acid|base|buffer|kinetics|enthalpy|entropy|gibbs|equilibrium|le chatelier|vsepr|lewis|electrochem|galvanic|imf|gas law)\b/i },
      { id: "biology", re: /\b(bio|biology|cell|mitosis|meiosis|dna|rna|genetics|punnett|evolution|hardy|ecology|photosynthesis|respiration|enzyme|operon|macromolecule)\b/i },
      { id: "cs", re: /\b(cs|comp sci|computer science|apcsa|apcsp|java|python|coding|program|array|arraylist|recursion|polymorphism|inheritance|algorithm|sorting|loop)\b/i },
      { id: "math", re: /\b(precalc|algebra|geometry|trig|trigonometry|sat math|act math|logarithm|polynomial|conic|matrix|matrices|statistics|stats)\b/i },
      { id: "humanities", re: /\b(history|apush|euro|world|gov|government|english|ap lang|ap lit|essay|dbq|leq|saq|reading|novel|literature|vocab|spanish|french|psych|psychology|econ|economics)\b/i },
    ];
    for (const c of checks) {
      if (c.re.test(t)) found.push(c.id);
    }
    return found.length ? found : ["other"];
  }

  function extractUnitNumbers(text, maxUnit) {
    const nums = new Set();
    const lower = text.toLowerCase();
    // Matches "units 1-4", "unit 1 to 5", "units 2 through 6", "u1-u4", "u6 to u10", "chapters 3-6"
    const rangeRe = /\b(?:units?|u|chapters?|ch\.?)\s*(\d{1,2})\s*(?:-|–|—|to|thru|through)\s*(?:u|unit\s*|ch\.?\s*)?(\d{1,2})\b/gi;
    let m;
    while ((m = rangeRe.exec(lower)) !== null) {
      const a = Math.max(1, Math.min(maxUnit, parseInt(m[1], 10)));
      const b = Math.max(1, Math.min(maxUnit, parseInt(m[2], 10)));
      const lo = Math.min(a, b), hi = Math.max(a, b);
      for (let k = lo; k <= hi; k++) nums.add(k);
    }
    // Matches "units 1, 3, and 5" or "unit 4" or "u7"
    const listRe = /\b(?:units?|u|chapters?|ch\.?)\s*(\d{1,2})(?:\s*(?:,|&|and)\s*(\d{1,2}))*/gi;
    while ((m = listRe.exec(lower)) !== null) {
      const chunk = m[0].match(/\d{1,2}/g) || [];
      chunk.forEach((d) => {
        const v = parseInt(d, 10);
        if (v >= 1 && v <= maxUnit) nums.add(v);
      });
    }
    return Array.from(nums).sort((a, b) => a - b);
  }

  function extractCustomSubtopics(goalText) {
    // Extract meaningful clauses/chapters for non-standard or custom goals
    const clean = goalText
      .replace(/\b(i want to|help me|please|make a plan to|study for|prepare for|get ready for|by the end date|before my)\b/gi, "")
      .trim();
    // Check for explicit chapter/module range like "chapters 4-7"
    const chRange = clean.match(/\b(?:chapters?|ch\.?|modules?|lessons?|sections?)\s*(\d{1,2})\s*(?:-|–|to|thru|through)\s*(\d{1,2})\b/i);
    if (chRange) {
      const label = /module/i.test(chRange[0]) ? "Module" : /lesson/i.test(chRange[0]) ? "Lesson" : /section/i.test(chRange[0]) ? "Section" : "Chapter";
      const lo = parseInt(chRange[1], 10);
      const hi = Math.min(lo + 11, parseInt(chRange[2], 10));
      const out = [];
      for (let n = lo; n <= hi; n++) {
        out.push({
          title: `${label} ${n}`,
          learn: `Active notes, key concepts & worked examples for ${label} ${n}`,
          drill: `Practice questions & recall check for ${label} ${n}`,
          labLink: "",
        });
      }
      return out;
    }
    // Split on commas / "and" / "+" / ";"
    const parts = clean
      .split(/,|;|\+|&|\band\b/i)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 68);
    if (parts.length >= 2) {
      return parts.slice(0, 8).map((p) => {
        const cap = p.charAt(0).toUpperCase() + p.slice(1);
        return {
          title: cap,
          learn: `Core study session & concept review: ${cap}`,
          drill: `Active recall & practice problems: ${cap}`,
          labLink: "",
        };
      });
    }
    const label = clean.length >= 3 ? clean.charAt(0).toUpperCase() + clean.slice(1) : "Study Goal";
    return [
      { title: `${label} — Foundations`, learn: "Map key definitions, core formulas & big-picture concepts", drill: "Worked examples & flashcard recall", labLink: "" },
      { title: `${label} — Core Mastery`, learn: "Deep-dive into medium/hard problems & common traps", drill: "Timed problem drill & error log", labLink: "" },
      { title: `${label} — Synthesis & Check`, learn: "Connect subtopics & review mistakes from earlier sessions", drill: "Mini mock quiz & self-check", labLink: "" },
    ];
  }

  function buildSubjectTopics(subjectId, goalText, multiSubject) {
    const cur = CURRICULUM[subjectId];
    if (!cur) return extractCustomSubtopics(goalText);

    const lower = goalText.toLowerCase();

    // 1. Check for specific topic keyword matches
    const kwMatched = cur.filter((u) => (u.keywords || []).some((kw) => lower.includes(kw)));

    // 2. Check for explicit unit numbers (only apply blindly if single subject or adjacent to this subject's name)
    let unitNums = [];
    if (!multiSubject) {
      unitNums = extractUnitNumbers(goalText, cur.length);
    } else {
      // Look for unit numbers near this subject's name (within ~45 chars after subject keyword)
      const subjTag = subjectId === "physics" ? "phys(?:ics)?" : subjectId === "calculus" ? "calc(?:ulus)?" : subjectId === "chemistry" ? "chem(?:istry)?" : subjectId === "biology" ? "bio(?:logy)?" : subjectId;
      const nearRe = new RegExp(`\\b${subjTag}\\b[^,.;]{0,45}`, "i");
      const nearMatch = goalText.match(nearRe);
      if (nearMatch) unitNums = extractUnitNumbers(nearMatch[0], cur.length);
    }

    let picked = [];
    if (unitNums.length) {
      picked = cur.filter((u) => unitNums.includes(u.num));
    }
    if (kwMatched.length) {
      // Merge keyword matches with any explicit unit numbers
      const seen = new Set(picked.map((u) => u.num));
      kwMatched.forEach((u) => { if (!seen.has(u.num)) picked.push(u); });
      picked.sort((a, b) => a.num - b.num);
    }

    // 3. Special AP Calc AB vs BC handling
    if (subjectId === "calculus" && !picked.length) {
      const mentionsBC = /\bbc\b/i.test(lower);
      const mentionsAB = /\bab\b/i.test(lower);
      if (mentionsAB && !mentionsBC) {
        picked = cur.filter((u) => !u.bcOnly);
      } else if (mentionsBC && !mentionsAB && /\b(only|extra|bc topics|bc-only)\b/i.test(lower)) {
        picked = cur.filter((u) => u.bcOnly);
      } else {
        picked = cur.slice();
      }
    }

    // 4. Fallback: full curriculum for that subject (or first 4 if "midterm" / "semester 1")
    if (!picked.length) {
      if (/\b(midterm|semester 1|first half|fall)\b/i.test(lower)) {
        picked = cur.slice(0, Math.ceil(cur.length / 2));
      } else if (/\b(semester 2|second half|spring)\b/i.test(lower)) {
        picked = cur.slice(Math.floor(cur.length / 2));
      } else {
        picked = cur.slice();
      }
    }

    return picked;
  }

  function getStudyDates(startStr, endStr, scheduleMode) {
    const totalSpan = diffDays(startStr, endStr);
    if (totalSpan <= 0) return [startStr];
    const dates = [];
    for (let i = 0; i <= totalSpan; i++) {
      const ds = addDaysStr(startStr, i);
      const dow = parseDateStr(ds).getDay(); // 0=Sun, 6=Sat
      const isFinalDay = i === totalSpan;
      if (scheduleMode === "weekdays" && (dow === 0 || dow === 6) && !isFinalDay) continue;
      if (scheduleMode === "mon-sat" && dow === 0 && !isFinalDay) continue;
      dates.push(ds);
    }
    return dates.length ? dates : [startStr];
  }

  function generateAIPlan(opts, allSubjects) {
    const goalText = (opts.goal || "").trim() || "AP Physics 1 Units 1-4 Exam Prep";
    const startStr = todayStr();
    const rawEnd = opts.endDate || addDaysStr(startStr, 14);
    const endStr = diffDays(startStr, rawEnd) < 0 ? startStr : rawEnd;

    let pace = opts.pace || "balanced"; // light | balanced | intensive
    let scheduleMode = opts.scheduleMode || "mon-sat"; // everyday | mon-sat | weekdays
    const tweak = opts.tweak || "";
    if (tweak === "lighter") pace = "light";
    if (tweak === "include-sunday") scheduleMode = "everyday";

    const durationMap = { light: 30, balanced: 45, intensive: 60 };
    const baseDur = durationMap[pace] || 45;
    const maxPerDay = pace === "intensive" ? 3 : pace === "balanced" ? 2 : 1;

    const subjectIds = detectSubjects(goalText, opts.subjectOverride);
    const multi = subjectIds.length > 1;

    // Build interleaved learning units across all detected subjects
    const topicQueues = subjectIds.map((sid) => ({
      sid,
      topics: buildSubjectTopics(sid, goalText, multi),
    }));

    const orderedTopics = [];
    const maxQ = Math.max(...topicQueues.map((q) => q.topics.length));
    for (let i = 0; i < maxQ; i++) {
      for (const q of topicQueues) {
        if (q.topics[i]) {
          orderedTopics.push({ subject: q.sid, ...q.topics[i] });
        }
      }
    }

    const studyDays = getStudyDates(startStr, endStr, scheduleMode);
    const totalDaysCalendar = Math.max(1, diffDays(startStr, endStr) + 1);
    const N = studyDays.length;

    // Build pedagogical session pipeline: Concept Learn -> Spaced Practice Drills -> Synthesis & Mock -> Final Light Review
    const learnTasks = orderedTopics.map((t) => ({
      kind: "learn",
      subject: t.subject,
      title: `${t.title} — Visual Concepts`,
      durationMin: baseDur,
      notes: t.learn,
      labLink: t.labLink || "",
    }));

    // Add practice drills (spaced repetition!)
    const wantsExtraPractice = tweak === "more-practice" || /\b(practice|drill|problem|test|exam|quiz|ap)\b/i.test(goalText);
    const drillTasks = orderedTopics.map((t) => ({
      kind: "drill",
      subject: t.subject,
      title: `${t.title} — Practice Drills`,
      durationMin: Math.max(25, baseDur - 5),
      notes: t.drill,
      labLink: t.labLink || "",
    }));

    // Mock exam / mixed synthesis tasks for the end stretch
    const capTasks = [];
    if (N >= 3) {
      subjectIds.forEach((sid) => {
        const subObj = allSubjects.find((s) => s.id === sid) || DEFAULT_SUBJECTS[0];
        capTasks.push({
          kind: "mock",
          subject: sid,
          title: `${subObj.name} — Timed Mixed Practice Test`,
          durationMin: Math.min(75, baseDur + 15),
          notes: "Simulate exam timing across all studied topics, then log any missed concepts.",
          labLink: (orderedTopics.find((t) => t.subject === sid) || {}).labLink || "",
        });
      });
    }

    const finalReviewTask = {
      kind: "final",
      subject: subjectIds[0],
      title: multi ? "Final Formula Sheet & Confidence Review" : `${(allSubjects.find((s) => s.id === subjectIds[0]) || DEFAULT_SUBJECTS[0]).name} — Light Formula & Error Review`,
      durationMin: 25,
      notes: "Light review of your formula sheet & tricky mistakes only — rest well before your target date!",
      labLink: (orderedTopics[0] || {}).labLink || "",
    };

    // Allocate tasks cleanly onto `studyDays` without overloading any single day
    const dayBuckets = studyDays.map(() => []);
    const reserveFinal = N >= 2 ? 1 : 0;
    const reserveMock = N >= 4 ? Math.min(2, capTasks.length) : 0;
    const learnEndIdx = Math.max(
      0,
      tweak === "frontload"
        ? Math.floor((N - reserveFinal) * 0.55)
        : Math.max(0, N - reserveFinal - reserveMock - 1)
    );

    function placeTask(dayIdx, task) {
      const idx = Math.max(0, Math.min(N - 1, dayIdx));
      // Find nearest day <= idx or >= idx with room under maxPerDay
      if (dayBuckets[idx].length < maxPerDay) {
        dayBuckets[idx].push(task);
        return idx;
      }
      for (let off = 1; off < N; off++) {
        if (idx + off < N - reserveFinal && dayBuckets[idx + off].length < maxPerDay) {
          dayBuckets[idx + off].push(task);
          return idx + off;
        }
        if (idx - off >= 0 && dayBuckets[idx - off].length < maxPerDay) {
          dayBuckets[idx - off].push(task);
          return idx - off;
        }
      }
      dayBuckets[idx].push(task);
      return idx;
    }

    // 1. Place all core concept sessions evenly across [0 .. learnEndIdx]
    const learnPlacedDays = [];
    learnTasks.forEach((task, i) => {
      const target = learnTasks.length === 1
        ? 0
        : Math.round((i / (learnTasks.length - 1)) * learnEndIdx);
      const placed = placeTask(target, task);
      learnPlacedDays.push(placed);
    });

    // 2. Place spaced-repetition practice drills 1–3 study days after each concept session (if capacity allows)
    const remainingSlots = dayBuckets.reduce((acc, b, idx) => {
      if (idx >= N - reserveFinal) return acc;
      return acc + Math.max(0, maxPerDay - b.length);
    }, 0);

    const maxDrills = Math.min(
      drillTasks.length,
      wantsExtraPractice ? Math.max(remainingSlots - capTasks.length, Math.min(drillTasks.length, N)) : Math.max(0, remainingSlots - capTasks.length)
    );

    if (maxDrills > 0) {
      const step = drillTasks.length / maxDrills;
      for (let j = 0; j < maxDrills; j++) {
        const srcIdx = Math.min(drillTasks.length - 1, Math.floor(j * step));
        const spacing = N >= 10 ? 3 : N >= 5 ? 2 : 1;
        const target = Math.min(N - 1 - reserveFinal, (learnPlacedDays[srcIdx] || 0) + spacing);
        placeTask(target, drillTasks[srcIdx]);
      }
    }

    // 3. Place timed mixed mock test(s) near the end (1–2 days before target date)
    capTasks.forEach((task, i) => {
      const target = Math.max(0, N - 1 - reserveFinal - (capTasks.length - 1 - i));
      placeTask(target, task);
    });

    // 4. Place final light confidence check on the target end date (if >= 2 days)
    if (N >= 2) {
      dayBuckets[N - 1].push(finalReviewTask);
    }

    // Flatten buckets into dated calendar sessions with smart default afternoon/evening time slots
    const defaultTimes = ["4:00 PM", "5:15 PM", "7:00 PM"];
    const sessions = [];
    dayBuckets.forEach((bucket, dIdx) => {
      const ds = studyDays[dIdx];
      bucket.forEach((task, slotIdx) => {
        sessions.push({
          id: uid(),
          date: ds,
          title: task.title,
          subject: task.subject,
          durationMin: task.durationMin,
          time: defaultTimes[slotIdx] || "",
          notes: task.notes,
          labLink: task.labLink || "",
          done: false,
          aiGenerated: true,
        });
      });
    });

    const subjectNames = subjectIds.map((sid) => (allSubjects.find((s) => s.id === sid) || DEFAULT_SUBJECTS[0]).name);
    const totalMins = sessions.reduce((s, e) => s + (e.durationMin || 0), 0);
    const hrs = (totalMins / 60).toFixed(1);

    const summary = `Built a ${totalDaysCalendar}-day ${pace} plan for ${subjectNames.join(" + ")} (${sessions.length} sessions · ~${hrs} total hrs across ${N} study ${N === 1 ? "day" : "days"}) ending ${formatFriendlyDate(endStr)}.`;
    const tips = [
      orderedTopics.length > 1 ? `Covers ${orderedTopics.length} targeted topics in progressive order` : `Focused sprint tailored directly to your goal`,
      N >= 4 ? `Uses spaced repetition — practice drills return 2–3 days after each topic` : `Compact sprint prioritizing highest-yield concepts & practice`,
      N >= 2 ? `Finishes with a light formula check on ${endStr} so you avoid last-night cramming` : `Same-day power sprint ready to start right now`,
    ];

    return {
      summary,
      tips,
      subjectsUsed: subjectIds,
      sessions,
      endDate: endStr,
      pace,
      scheduleMode,
    };
  }

  // --- .ics Calendar Export ---
  function exportICS(events, allSubjects) {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//STEMinAction//Study Planner//EN",
      "CALSCALE:GREGORIAN",
    ];
    events.forEach((ev) => {
      const sub = allSubjects.find((s) => s.id === ev.subject) || DEFAULT_SUBJECTS[0];
      const dt = ev.date.replace(/-/g, "");
      const nextDt = addDaysStr(ev.date, 1).replace(/-/g, "");
      const summary = `[${sub.name}] ${ev.title}`.replace(/[,;\\]/g, " ");
      const desc = `${ev.durationMin ? ev.durationMin + " min. " : ""}${ev.notes || ""}`.replace(/\r?\n/g, " ").replace(/[,;\\]/g, " ");
      lines.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}@steminaction.github.io`,
        `DTSTART;VALUE=DATE:${dt}`,
        `DTEND;VALUE=DATE:${nextDt}`,
        `SUMMARY:${summary}`,
        `DESCRIPTION:${desc}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "STEMinAction-Study-Schedule.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Expose pure AI generator for verification & external hooks
  window.STEM_STUDY_PLANNER = {
    DEFAULT_SUBJECTS,
    CURRICULUM,
    generateAIPlan: (opts) => generateAIPlan(opts, DEFAULT_SUBJECTS),
  };

  // --- Interactive UI Mount ---
  function init() {
    const mount = document.getElementById("studyPlannerMount");
    if (!mount) return;

    const store = loadStore();
    const today = todayStr();
    const nowDate = parseDateStr(today);

    const ui = {
      viewYear: nowDate.getFullYear(),
      viewMonth: nowDate.getMonth(), // 0..11
      selectedDate: today,
      calMode: "month", // "month" | "week" | "list"
      subjectFilter: "all",
      aiOpen: true,
      aiGoal: "",
      aiEndDate: addDaysStr(today, 14),
      aiPace: "balanced",
      aiScheduleMode: "mon-sat",
      aiSubjectOverride: "auto",
      aiReplacePrev: true,
      aiPreview: null,
      aiThinking: false,
      showForm: false,
      editingId: null,
      showCustomSubjectForm: false,
      customSwatchIdx: 0,
      toast: "",
    };

    function allSubjects() {
      return [...DEFAULT_SUBJECTS, ...store.customSubjects];
    }

    function getSub(id) {
      return allSubjects().find((s) => s.id === id) || DEFAULT_SUBJECTS[DEFAULT_SUBJECTS.length - 1];
    }

    function filteredEvents() {
      if (ui.subjectFilter === "all") return store.events;
      return store.events.filter((e) => e.subject === ui.subjectFilter);
    }

    function eventsOn(dateStr) {
      return filteredEvents()
        .filter((e) => e.date === dateStr)
        .sort((a, b) => Number(a.done) - Number(b.done) || (a.time || "").localeCompare(b.time || ""));
    }

    function showToast(msg) {
      ui.toast = msg;
      render();
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => {
        ui.toast = "";
        const el = mount.querySelector(".sp-toast");
        if (el) el.remove();
      }, 3200);
    }

    function commitSave() {
      saveStore(store);
      render();
    }

    // Build Month grid days (42 cells = 6 rows x 7 cols, or 35 if fits in 5 rows)
    function getMonthCells(year, month) {
      const first = new Date(year, month, 1);
      const startDow = first.getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const totalCells = startDow + daysInMonth > 35 ? 42 : 35;
      const cells = [];
      for (let i = 0; i < totalCells; i++) {
        const d = new Date(year, month, 1 - startDow + i);
        cells.push({
          dateStr: toDateStr(d),
          dayNum: d.getDate(),
          inMonth: d.getMonth() === month,
        });
      }
      return cells;
    }

    // Build 7-day Week cells around selectedDate
    function getWeekCells(anchorStr) {
      const d = parseDateStr(anchorStr);
      const dow = d.getDay();
      const cells = [];
      for (let i = 0; i < 7; i++) {
        const cur = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow + i);
        cells.push({
          dateStr: toDateStr(cur),
          dayNum: cur.getDate(),
          weekday: cur.toLocaleDateString("en-US", { weekday: "short" }),
          monthShort: cur.toLocaleDateString("en-US", { month: "short" }),
        });
      }
      return cells;
    }

    function renderEventChip(ev) {
      const sub = getSub(ev.subject);
      return `
        <div class="sp-chip ${ev.done ? "done" : ""}"
             draggable="true"
             data-drag-id="${esc(ev.id)}"
             data-select-day="${esc(ev.date)}"
             title="${esc(sub.name)}: ${esc(ev.title)}${ev.durationMin ? " (" + ev.durationMin + "m)" : ""}"
             style="background:${sub.bg};border-left:3px solid ${sub.color};color:${sub.text};">
          <span class="sp-chip-dot" style="background:${sub.color};"></span>
          <span class="sp-chip-text">${ev.done ? "✓ " : ""}${esc(ev.title)}</span>
        </div>`;
    }

    function renderCalendarBody() {
      const tStr = todayStr();

      if (ui.calMode === "month") {
        const cells = getMonthCells(ui.viewYear, ui.viewMonth);
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        return `
          <div class="sp-weekdays">
            ${weekdays.map((w) => `<div>${w}</div>`).join("")}
          </div>
          <div class="sp-month-grid">
            ${cells.map((c) => {
              const evs = eventsOn(c.dateStr);
              const isToday = c.dateStr === tStr;
              const isSel = c.dateStr === ui.selectedDate;
              const shown = evs.slice(0, 3);
              const extra = evs.length - shown.length;
              return `
                <div class="sp-day-cell ${c.inMonth ? "" : "muted"} ${isToday ? "today" : ""} ${isSel ? "selected" : ""}"
                     data-day-cell="${c.dateStr}">
                  <div class="sp-day-top">
                    <span class="sp-day-num">${c.dayNum}</span>
                    <button type="button" class="sp-day-add-mini" data-quick-add="${c.dateStr}" title="Add study block on ${c.dateStr}" aria-label="Add study block on ${c.dateStr}">+</button>
                  </div>
                  <div class="sp-day-chips">
                    ${shown.map(renderEventChip).join("")}
                    ${extra > 0 ? `<div class="sp-chip-more" data-select-day="${c.dateStr}">+${extra} more</div>` : ""}
                  </div>
                </div>`;
            }).join("")}
          </div>`;
      }

      if (ui.calMode === "week") {
        const cells = getWeekCells(ui.selectedDate);
        return `
          <div class="sp-week-grid">
            ${cells.map((c) => {
              const evs = eventsOn(c.dateStr);
              const isToday = c.dateStr === tStr;
              const isSel = c.dateStr === ui.selectedDate;
              return `
                <div class="sp-week-col ${isToday ? "today" : ""} ${isSel ? "selected" : ""}" data-day-cell="${c.dateStr}">
                  <div class="sp-week-head" data-select-day="${c.dateStr}">
                    <span class="sp-week-dow">${c.weekday}</span>
                    <span class="sp-week-num">${c.monthShort} ${c.dayNum}</span>
                  </div>
                  <div class="sp-week-body">
                    ${evs.length
                      ? evs.map((ev) => {
                          const sub = getSub(ev.subject);
                          return `
                            <div class="sp-week-card ${ev.done ? "done" : ""}"
                                 draggable="true"
                                 data-drag-id="${esc(ev.id)}"
                                 data-select-day="${c.dateStr}"
                                 style="background:${sub.bg};border-left:4px solid ${sub.color};color:${sub.text};">
                              <div class="sp-week-card-title">${ev.done ? "✓ " : ""}${esc(ev.title)}</div>
                              <div class="sp-week-card-meta">${esc(sub.name)} · ${ev.durationMin || 30}m</div>
                            </div>`;
                        }).join("")
                      : `<div class="sp-week-empty">Free</div>`}
                    <button type="button" class="sp-week-add-btn" data-quick-add="${c.dateStr}">+ Add</button>
                  </div>
                </div>`;
            }).join("")}
          </div>`;
      }

      // Upcoming List View
      const upcoming = filteredEvents()
        .filter((e) => diffDays(tStr, e.date) >= -1)
        .sort((a, b) => a.date.localeCompare(b.date) || Number(a.done) - Number(b.done));

      if (!upcoming.length) {
        return `
          <div class="sp-list-empty">
            <p><strong>No upcoming study sessions yet.</strong></p>
            <p>Tell the AI Study Coach your goal and target date above, or click <strong>+ Add Study Block</strong> to schedule manually.</p>
          </div>`;
      }

      const grouped = new Map();
      upcoming.forEach((ev) => {
        if (!grouped.has(ev.date)) grouped.set(ev.date, []);
        grouped.get(ev.date).push(ev);
      });

      return `
        <div class="sp-upcoming-list">
          ${Array.from(grouped.entries()).map(([ds, list]) => `
            <div class="sp-upcoming-group">
              <div class="sp-upcoming-date" data-select-day="${ds}">${esc(formatFriendlyDate(ds))}</div>
              <div class="sp-upcoming-items">
                ${list.map((ev) => {
                  const sub = getSub(ev.subject);
                  return `
                    <div class="sp-upcoming-row ${ev.done ? "done" : ""}" style="border-left:4px solid ${sub.color};">
                      <label class="sp-check-wrap">
                        <input type="checkbox" data-toggle-done="${esc(ev.id)}" ${ev.done ? "checked" : ""} />
                      </label>
                      <div class="sp-upcoming-main" data-select-day="${ds}">
                        <div class="sp-upcoming-title">${esc(ev.title)}</div>
                        <div class="sp-upcoming-meta">
                          <span class="sp-sub-pill" style="background:${sub.bg};color:${sub.text};border-color:${sub.border};">${esc(sub.emoji)} ${esc(sub.name)}</span>
                          ${ev.durationMin ? `<span>⏱ ${ev.durationMin} min</span>` : ""}
                          ${ev.time ? `<span>🕒 ${esc(ev.time)}</span>` : ""}
                          ${ev.aiGenerated ? `<span class="sp-ai-tag">✨ AI Plan</span>` : ""}
                        </div>
                      </div>
                      ${ev.labLink ? `<button type="button" class="btn btn-sm sp-lab-btn" data-open-lab="${esc(ev.labLink)}">Open Lab →</button>` : ""}
                    </div>`;
                }).join("")}
              </div>
            </div>`).join("")}
        </div>`;
    }

    function renderDayPanel() {
      const evs = eventsOn(ui.selectedDate);
      const editEv = ui.editingId ? store.events.find((e) => e.id === ui.editingId) : null;
      const formSubId = editEv ? editEv.subject : (ui.subjectFilter !== "all" ? ui.subjectFilter : "physics");
      const formSub = getSub(formSubId);

      const formHTML = ui.showForm ? `
        <form class="sp-task-form" id="spTaskForm">
          <div class="sp-form-head">
            <strong>${editEv ? "Edit Study Block" : "New Study Block"}</strong>
            <button type="button" class="sp-icon-btn" id="spCancelForm" aria-label="Close form">✕</button>
          </div>
          <label class="sp-field">
            <span>What are you studying?</span>
            <input type="text" id="spInputTitle" required maxlength="90" placeholder="e.g., Projectile Motion + 10 AP Practice Problems" value="${esc(editEv ? editEv.title : "")}" />
          </label>
          <div class="sp-form-row2">
            <label class="sp-field">
              <span>Subject (color)</span>
              <div class="sp-sub-select-wrap">
                <span class="sp-select-swatch" id="spFormSwatch" style="background:${formSub.color};"></span>
                <select id="spInputSubject">
                  ${allSubjects().map((s) => `<option value="${esc(s.id)}" ${s.id === formSubId ? "selected" : ""}>${esc(s.emoji)} ${esc(s.name)}</option>`).join("")}
                </select>
              </div>
            </label>
            <label class="sp-field">
              <span>Date</span>
              <input type="date" id="spInputDate" required value="${esc(editEv ? editEv.date : ui.selectedDate)}" />
            </label>
          </div>
          <div class="sp-form-row2">
            <label class="sp-field">
              <span>Duration</span>
              <select id="spInputDuration">
                ${[20, 30, 45, 60, 90, 120].map((m) => `<option value="${m}" ${(editEv ? editEv.durationMin : 45) === m ? "selected" : ""}>${m} min</option>`).join("")}
              </select>
            </label>
            <label class="sp-field">
              <span>Time (optional)</span>
              <input type="text" id="spInputTime" maxlength="20" placeholder="e.g., 4:30 PM" value="${esc(editEv ? (editEv.time || "") : "")}" />
            </label>
          </div>
          <label class="sp-field">
            <span>Link a STEMinAction Lab (optional)</span>
            <select id="spInputLab">
              ${LAB_LINKS.map((l) => `<option value="${esc(l.key)}" ${(editEv ? (editEv.labLink || "") : "") === l.key ? "selected" : ""}>${esc(l.label)}</option>`).join("")}
            </select>
          </label>
          <label class="sp-field">
            <span>Notes (optional)</span>
            <textarea id="spInputNotes" rows="2" maxlength="240" placeholder="Specific formulas, pages, or goals...">${esc(editEv ? (editEv.notes || "") : "")}</textarea>
          </label>
          <div class="sp-form-actions">
            <button type="submit" class="btn btn-primary btn-sm">${editEv ? "Save Changes" : "+ Add to Calendar"}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="spCancelFormBtn">Cancel</button>
          </div>
        </form>` : "";

      const listHTML = evs.length ? evs.map((ev) => {
        const sub = getSub(ev.subject);
        return `
          <article class="sp-agenda-card ${ev.done ? "done" : ""}" style="border-left:4px solid ${sub.color};">
            <div class="sp-agenda-top">
              <label class="sp-check-label">
                <input type="checkbox" data-toggle-done="${esc(ev.id)}" ${ev.done ? "checked" : ""} />
                <span class="sp-agenda-title">${esc(ev.title)}</span>
              </label>
            </div>
            <div class="sp-agenda-meta">
              <span class="sp-sub-pill" style="background:${sub.bg};color:${sub.text};border-color:${sub.border};">${esc(sub.emoji)} ${esc(sub.name)}</span>
              ${ev.durationMin ? `<span class="sp-meta-chip">⏱ ${ev.durationMin}m</span>` : ""}
              ${ev.time ? `<span class="sp-meta-chip">🕒 ${esc(ev.time)}</span>` : ""}
              ${ev.aiGenerated ? `<span class="sp-ai-tag">✨ AI</span>` : ""}
            </div>
            ${ev.notes ? `<p class="sp-agenda-notes">${esc(ev.notes)}</p>` : ""}
            <div class="sp-agenda-actions">
              ${ev.labLink ? `<button type="button" class="btn btn-sm sp-lab-btn" data-open-lab="${esc(ev.labLink)}">Open Lab →</button>` : ""}
              <button type="button" class="sp-mini-action" data-push-tomorrow="${esc(ev.id)}" title="Move to next day">+1d</button>
              <button type="button" class="sp-mini-action" data-edit-ev="${esc(ev.id)}" title="Edit">✏️</button>
              <button type="button" class="sp-mini-action danger" data-delete-ev="${esc(ev.id)}" title="Delete">🗑</button>
            </div>
          </article>`;
      }).join("") : `
        <div class="sp-agenda-empty">
          <div class="sp-empty-icon">📅</div>
          <p><strong>No tasks scheduled for this day.</strong></p>
          <p class="sp-empty-sub">Click <strong>+ Add Task</strong> to schedule a study block, drag any calendar event here, or ask the AI Coach above!</p>
        </div>`;

      return `
        <aside class="sp-day-panel" aria-label="Selected day schedule">
          <div class="sp-day-panel-head">
            <div>
              <p class="sp-panel-kicker">Selected Day</p>
              <h3>${esc(formatFriendlyDate(ui.selectedDate))}</h3>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="spOpenAddForm">+ Add Task</button>
          </div>
          ${formHTML}
          <div class="sp-agenda-list">${listHTML}</div>
        </aside>`;
    }

    function renderAIBuilder() {
      const quickPrompts = [
        { label: "⚛️ AP Physics Full Prep (U1–8)", text: "Master AP Physics 1 Units 1-8 with practice drills before exam", days: 21 },
        { label: "∫ AP Calc AB Review (U1–8)", text: "Review AP Calculus AB Units 1-8 and integration practice", days: 18 },
        { label: "🌀 AP Calc BC (U9–10)", text: "Master AP Calc BC Units 9-10 polar curves and Taylor series", days: 10 },
        { label: "⚡ Physics Kinematics + Dynamics", text: "AP Physics Unit 1 Kinematics and Unit 2 Dynamics test prep", days: 7 },
        { label: "🔥 Physics + Calc Midterm Combo", text: "Study AP Physics Units 1-4 and AP Calculus Units 1-5 for midterms", days: 14 },
        { label: "🧪 AP Chem + Bio Sprint", text: "Prepare for AP Chemistry kinetics & equilibrium and AP Biology cellular energetics", days: 10 },
      ];

      const previewHTML = ui.aiPreview ? `
        <div class="sp-ai-preview">
          <div class="sp-ai-coach-bubble">
            <div class="sp-ai-coach-title">✨ AI Study Coach Plan Ready</div>
            <p class="sp-ai-coach-summary">${esc(ui.aiPreview.summary)}</p>
            <ul class="sp-ai-tips">
              ${ui.aiPreview.tips.map((t) => `<li>${esc(t)}</li>`).join("")}
            </ul>
            <div class="sp-ai-tweaks">
              <span>Quick adjust:</span>
              <button type="button" class="sp-tweak-chip" data-ai-tweak="lighter">Make it lighter (30m)</button>
              <button type="button" class="sp-tweak-chip" data-ai-tweak="more-practice">Add more practice drills</button>
              <button type="button" class="sp-tweak-chip" data-ai-tweak="frontload">Front-load concepts earlier</button>
              <button type="button" class="sp-tweak-chip" data-ai-tweak="include-sunday">Include Sundays</button>
            </div>
          </div>
          <div class="sp-ai-preview-list">
            ${ui.aiPreview.sessions.map((s) => {
              const sub = getSub(s.subject);
              return `
                <div class="sp-preview-row" style="border-left:3.5px solid ${sub.color};">
                  <span class="sp-preview-date">${esc(formatFriendlyDate(s.date).replace(/ · .*/, ""))}</span>
                  <span class="sp-sub-pill sm" style="background:${sub.bg};color:${sub.text};border-color:${sub.border};">${esc(sub.emoji)} ${esc(sub.name)}</span>
                  <span class="sp-preview-title">${esc(s.title)}</span>
                  <span class="sp-preview-dur">${s.durationMin}m</span>
                </div>`;
            }).join("")}
          </div>
          <div class="sp-ai-preview-actions">
            <label class="sp-replace-check">
              <input type="checkbox" id="spAiReplacePrev" ${ui.aiReplacePrev ? "checked" : ""} />
              <span>Replace previous AI-generated sessions (keeps manual events)</span>
            </label>
            <div class="sp-preview-btns">
              <button type="button" class="btn btn-primary btn-sm" id="spApplyAiPlan">✓ Add All ${ui.aiPreview.sessions.length} Sessions to Calendar</button>
              <button type="button" class="btn btn-secondary btn-sm" id="spDismissAiPlan">Dismiss</button>
            </div>
          </div>
        </div>` : "";

      return `
        <div class="sp-ai-card ${ui.aiOpen ? "open" : ""}">
          <div class="sp-ai-head">
            <div class="sp-ai-head-left">
              <span class="sp-ai-badge">✨ AI Study Coach</span>
              <div>
                <h3>Tell the AI what you want to finish &amp; your end date</h3>
                <p>Auto-detects subjects, splits units into daily color-coded sessions, and weaves in spaced-repetition practice + a final review.</p>
              </div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="spToggleAi">${ui.aiOpen ? "Hide AI Panel" : "✨ Open AI Coach"}</button>
          </div>
          ${ui.aiOpen ? `
            <div class="sp-ai-body">
              <div class="sp-ai-prompt-wrap">
                <label class="sp-field">
                  <span>What do you want to study or accomplish?</span>
                  <input type="text" id="spAiGoal" value="${esc(ui.aiGoal)}" placeholder='e.g. "Master AP Physics Units 1-4 and AP Calc derivatives for my midterm"' />
                </label>
                <div class="sp-quick-chips" aria-label="Example AI study goals">
                  ${quickPrompts.map((q, idx) => `<button type="button" class="sp-quick-chip" data-ai-preset="${idx}">${esc(q.label)}</button>`).join("")}
                </div>
              </div>

              <div class="sp-ai-controls">
                <label class="sp-field">
                  <span>Target End Date</span>
                  <input type="date" id="spAiEndDate" min="${todayStr()}" value="${esc(ui.aiEndDate)}" />
                </label>
                <label class="sp-field">
                  <span>Daily Study Pace</span>
                  <select id="spAiPace">
                    <option value="light" ${ui.aiPace === "light" ? "selected" : ""}>Light (30 min / day)</option>
                    <option value="balanced" ${ui.aiPace === "balanced" ? "selected" : ""}>Balanced (45–60 min / day)</option>
                    <option value="intensive" ${ui.aiPace === "intensive" ? "selected" : ""}>Intensive (90+ min / day)</option>
                  </select>
                </label>
                <label class="sp-field">
                  <span>Study Days</span>
                  <select id="spAiDays">
                    <option value="mon-sat" ${ui.aiScheduleMode === "mon-sat" ? "selected" : ""}>Mon–Sat (Sundays off)</option>
                    <option value="everyday" ${ui.aiScheduleMode === "everyday" ? "selected" : ""}>Every day (incl. Sun)</option>
                    <option value="weekdays" ${ui.aiScheduleMode === "weekdays" ? "selected" : ""}>Weekdays only (Mon–Fri)</option>
                  </select>
                </label>
                <label class="sp-field">
                  <span>Subject Color</span>
                  <select id="spAiSubject">
                    <option value="auto" ${ui.aiSubjectOverride === "auto" ? "selected" : ""}>✨ Auto-detect from goal</option>
                    ${allSubjects().map((s) => `<option value="${esc(s.id)}" ${ui.aiSubjectOverride === s.id ? "selected" : ""}>${esc(s.emoji)} ${esc(s.name)}</option>`).join("")}
                  </select>
                </label>
              </div>

              <div class="sp-ai-submit-row">
                <button type="button" class="btn btn-primary" id="spBuildAiPlan" ${ui.aiThinking ? "disabled" : ""}>
                  ${ui.aiThinking ? "✨ Building your study plan..." : "✨ Generate My Study Plan"}
                </button>
                <span class="sp-ai-hint">100% free · Instant · Saved locally in your browser</span>
              </div>

              ${previewHTML}
            </div>` : ""}
        </div>`;
    }

    function render() {
      const subs = allSubjects();
      const totalEvs = store.events.length;
      const doneEvs = store.events.filter((e) => e.done).length;
      const pct = totalEvs ? Math.round((doneEvs / totalEvs) * 100) : 0;

      // Count per subject
      const counts = {};
      store.events.forEach((e) => { counts[e.subject] = (counts[e.subject] || 0) + 1; });

      // Title label for current calendar view
      let rangeTitle = formatMonthYear(ui.viewYear, ui.viewMonth);
      if (ui.calMode === "week") {
        const w = getWeekCells(ui.selectedDate);
        rangeTitle = `${w[0].monthShort} ${w[0].dayNum} – ${w[6].monthShort} ${w[6].dayNum}`;
      } else if (ui.calMode === "list") {
        rangeTitle = "Upcoming Study Schedule";
      }

      const customSubFormHTML = ui.showCustomSubjectForm ? `
        <form class="sp-custom-sub-bar" id="spCustomSubForm">
          <input type="text" id="spCustomSubName" required maxlength="28" placeholder="Subject name (e.g., AP Stats, Spanish)..." />
          <div class="sp-swatch-row">
            ${CUSTOM_SWATCHES.map((sw, i) => `
              <button type="button" class="sp-swatch-btn ${ui.customSwatchIdx === i ? "active" : ""}" data-swatch-idx="${i}" title="${sw.name}" style="background:${sw.color};"></button>`).join("")}
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Add Subject</button>
          <button type="button" class="btn btn-secondary btn-sm" id="spCloseCustomSub">Cancel</button>
        </form>` : "";

      mount.innerHTML = `
        <div class="sp-shell">
          <div class="sp-header">
            <div>
              <p class="eyebrow">📅 Study Calendar &amp; AI Planner</p>
              <h2>Plan your week. Stay ahead of exam day.</h2>
              <p class="sp-sub">Color-code every subject on your calendar, or tell the AI Study Coach what you want to finish and by when to build a custom plan.</p>
            </div>
            <div class="sp-header-stats">
              <div class="sp-progress-card">
                <div class="sp-progress-top">
                  <span>Study Progress</span>
                  <strong>${doneEvs} / ${totalEvs} done (${pct}%)</strong>
                </div>
                <div class="sp-progress-track"><div class="sp-progress-fill" style="width:${pct}%;"></div></div>
              </div>
              <div class="sp-header-actions">
                <button type="button" class="btn btn-secondary btn-sm" id="spExportIcs" ${totalEvs ? "" : "disabled"} title="Export schedule to Apple Calendar or Google Calendar">⬇ Export .ics</button>
                ${totalEvs ? `<button type="button" class="btn btn-ghost btn-sm" id="spClearAll" title="Clear all calendar events">Clear All</button>` : ""}
              </div>
            </div>
          </div>

          ${ui.toast ? `<div class="sp-toast" role="status">${esc(ui.toast)}</div>` : ""}

          ${renderAIBuilder()}

          <!-- Subject Color Legend & Filter Bar -->
          <div class="sp-legend-bar" role="group" aria-label="Filter calendar by subject color">
            <button type="button" class="sp-legend-pill ${ui.subjectFilter === "all" ? "active" : ""}" data-filter-sub="all">
              <span class="sp-legend-dot all"></span>
              <span>All Subjects</span>
              <span class="sp-legend-count">${totalEvs}</span>
            </button>
            ${subs.map((s) => {
              const active = ui.subjectFilter === s.id;
              const cnt = counts[s.id] || 0;
              return `
                <button type="button"
                        class="sp-legend-pill ${active ? "active" : ""}"
                        data-filter-sub="${esc(s.id)}"
                        style="${active ? `background:${s.color};color:#fff;border-color:${s.color};` : `background:${s.bg};color:${s.text};border-color:${s.border};`}">
                  <span class="sp-legend-dot" style="background:${active ? "#fff" : s.color};"></span>
                  <span>${esc(s.name)}</span>
                  ${cnt ? `<span class="sp-legend-count" style="${active ? "background:rgba(255,255,255,0.22);color:#fff;" : ""}">${cnt}</span>` : ""}
                </button>`;
            }).join("")}
            <button type="button" class="sp-legend-pill add-sub" id="spOpenCustomSub">+ Custom Subject</button>
          </div>
          ${customSubFormHTML}

          <!-- Main Split: Calendar Grid + Selected Day Agenda -->
          <div class="sp-workspace">
            <div class="sp-cal-card">
              <div class="sp-cal-toolbar">
                <div class="sp-cal-nav">
                  ${ui.calMode !== "list" ? `
                    <button type="button" class="sp-nav-arrow" id="spPrevPeriod" aria-label="Previous">◀</button>
                    <button type="button" class="btn btn-secondary btn-sm" id="spGoToday">Today</button>
                    <button type="button" class="sp-nav-arrow" id="spNextPeriod" aria-label="Next">▶</button>
                  ` : ""}
                  <h3 class="sp-cal-title">${esc(rangeTitle)}</h3>
                </div>
                <div class="sp-view-switch" role="tablist" aria-label="Calendar view">
                  <button type="button" class="sp-view-btn ${ui.calMode === "month" ? "active" : ""}" data-cal-mode="month" role="tab" aria-selected="${ui.calMode === "month"}">Month</button>
                  <button type="button" class="sp-view-btn ${ui.calMode === "week" ? "active" : ""}" data-cal-mode="week" role="tab" aria-selected="${ui.calMode === "week"}">Week</button>
                  <button type="button" class="sp-view-btn ${ui.calMode === "list" ? "active" : ""}" data-cal-mode="list" role="tab" aria-selected="${ui.calMode === "list"}">Upcoming</button>
                </div>
              </div>
              <div class="sp-cal-body">
                ${renderCalendarBody()}
              </div>
              <div class="sp-cal-foot">
                <span>💡 Tip: Click any day to view or add study blocks, or <strong>drag &amp; drop</strong> any colored chip onto another date to reschedule.</span>
              </div>
            </div>

            ${renderDayPanel()}
          </div>
        </div>`;

      bindEvents();
    }

    function runAIGeneration(tweak = "", readDom = true) {
      const goalInput = mount.querySelector("#spAiGoal");
      const endInput = mount.querySelector("#spAiEndDate");
      const paceInput = mount.querySelector("#spAiPace");
      const daysInput = mount.querySelector("#spAiDays");
      const subInput = mount.querySelector("#spAiSubject");
      if (readDom) {
        if (goalInput) ui.aiGoal = goalInput.value;
        if (endInput && endInput.value) ui.aiEndDate = endInput.value;
        if (paceInput) ui.aiPace = paceInput.value;
        if (daysInput) ui.aiScheduleMode = daysInput.value;
        if (subInput) ui.aiSubjectOverride = subInput.value;
      }

      if (!ui.aiGoal.trim()) {
        showToast("Type what you want to study first — or tap one of the quick presets!");
        if (goalInput) goalInput.focus();
        return;
      }

      ui.aiThinking = true;
      render();
      setTimeout(() => {
        ui.aiThinking = false;
        ui.aiPreview = generateAIPlan({
          goal: ui.aiGoal,
          endDate: ui.aiEndDate,
          pace: ui.aiPace,
          scheduleMode: ui.aiScheduleMode,
          subjectOverride: ui.aiSubjectOverride,
          tweak,
        }, allSubjects());
        if (tweak === "lighter") ui.aiPace = "light";
        if (tweak === "include-sunday") ui.aiScheduleMode = "everyday";
        render();
      }, 220);
    }

    function bindEvents() {
      // Calendar mode switcher
      mount.querySelectorAll("[data-cal-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ui.calMode = btn.dataset.calMode;
          render();
        });
      });

      // Prev / Next / Today navigation
      const prevBtn = mount.querySelector("#spPrevPeriod");
      const nextBtn = mount.querySelector("#spNextPeriod");
      const todayBtn = mount.querySelector("#spGoToday");
      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          if (ui.calMode === "week") {
            ui.selectedDate = addDaysStr(ui.selectedDate, -7);
            const d = parseDateStr(ui.selectedDate);
            ui.viewYear = d.getFullYear();
            ui.viewMonth = d.getMonth();
          } else {
            ui.viewMonth--;
            if (ui.viewMonth < 0) { ui.viewMonth = 11; ui.viewYear--; }
          }
          render();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          if (ui.calMode === "week") {
            ui.selectedDate = addDaysStr(ui.selectedDate, 7);
            const d = parseDateStr(ui.selectedDate);
            ui.viewYear = d.getFullYear();
            ui.viewMonth = d.getMonth();
          } else {
            ui.viewMonth++;
            if (ui.viewMonth > 11) { ui.viewMonth = 0; ui.viewYear++; }
          }
          render();
        });
      }
      if (todayBtn) {
        todayBtn.addEventListener("click", () => {
          const t = todayStr();
          const d = parseDateStr(t);
          ui.selectedDate = t;
          ui.viewYear = d.getFullYear();
          ui.viewMonth = d.getMonth();
          render();
        });
      }

      // Subject filter legend
      mount.querySelectorAll("[data-filter-sub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.filterSub;
          ui.subjectFilter = ui.subjectFilter === next && next !== "all" ? "all" : next;
          render();
        });
      });

      // Custom subject creator
      const openCustomBtn = mount.querySelector("#spOpenCustomSub");
      if (openCustomBtn) {
        openCustomBtn.addEventListener("click", () => {
          ui.showCustomSubjectForm = !ui.showCustomSubjectForm;
          render();
        });
      }
      const closeCustomBtn = mount.querySelector("#spCloseCustomSub");
      if (closeCustomBtn) {
        closeCustomBtn.addEventListener("click", () => {
          ui.showCustomSubjectForm = false;
          render();
        });
      }
      mount.querySelectorAll("[data-swatch-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ui.customSwatchIdx = parseInt(btn.dataset.swatchIdx, 10) || 0;
          render();
        });
      });
      const customForm = mount.querySelector("#spCustomSubForm");
      if (customForm) {
        customForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const nameInput = mount.querySelector("#spCustomSubName");
          const name = (nameInput ? nameInput.value : "").trim();
          if (!name) return;
          const sw = CUSTOM_SWATCHES[ui.customSwatchIdx] || CUSTOM_SWATCHES[0];
          const id = "custom_" + name.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_" + Date.now().toString(36).slice(-3);
          store.customSubjects.push({
            id, name, emoji: "📘", color: sw.color, bg: sw.bg, border: sw.border, text: sw.text,
          });
          ui.showCustomSubjectForm = false;
          commitSave();
          showToast(`Added "${name}" with custom color!`);
        });
      }

      // Day selection & quick-add buttons on calendar cells
      mount.querySelectorAll("[data-day-cell]").forEach((cell) => {
        const ds = cell.dataset.dayCell;
        cell.addEventListener("click", (e) => {
          if (e.target.closest("[data-quick-add]")) return;
          ui.selectedDate = ds;
          const d = parseDateStr(ds);
          ui.viewYear = d.getFullYear();
          ui.viewMonth = d.getMonth();
          render();
        });
        // Drag-and-drop rescheduling target
        cell.addEventListener("dragover", (e) => {
          e.preventDefault();
          cell.classList.add("drag-over");
        });
        cell.addEventListener("dragleave", () => {
          cell.classList.remove("drag-over");
        });
        cell.addEventListener("drop", (e) => {
          e.preventDefault();
          cell.classList.remove("drag-over");
          const evId = e.dataTransfer && e.dataTransfer.getData("text/plain");
          if (!evId) return;
          const ev = store.events.find((x) => x.id === evId);
          if (ev && ev.date !== ds) {
            ev.date = ds;
            ui.selectedDate = ds;
            commitSave();
            showToast(`Moved "${ev.title}" to ${formatFriendlyDate(ds)}`);
          }
        });
      });

      mount.querySelectorAll("[data-select-day]").forEach((el) => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          const ds = el.dataset.selectDay;
          ui.selectedDate = ds;
          const d = parseDateStr(ds);
          ui.viewYear = d.getFullYear();
          ui.viewMonth = d.getMonth();
          render();
        });
      });

      mount.querySelectorAll("[data-drag-id]").forEach((chip) => {
        chip.addEventListener("dragstart", (e) => {
          if (e.dataTransfer) {
            e.dataTransfer.setData("text/plain", chip.dataset.dragId);
            e.dataTransfer.effectAllowed = "move";
          }
        });
      });

      mount.querySelectorAll("[data-quick-add]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          ui.selectedDate = btn.dataset.quickAdd;
          ui.editingId = null;
          ui.showForm = true;
          render();
          const titleEl = mount.querySelector("#spInputTitle");
          if (titleEl) titleEl.focus();
        });
      });

      // Right panel: open/close add/edit form
      const openAddBtn = mount.querySelector("#spOpenAddForm");
      if (openAddBtn) {
        openAddBtn.addEventListener("click", () => {
          ui.editingId = null;
          ui.showForm = true;
          render();
          const titleEl = mount.querySelector("#spInputTitle");
          if (titleEl) titleEl.focus();
        });
      }
      ["#spCancelForm", "#spCancelFormBtn"].forEach((sel) => {
        const b = mount.querySelector(sel);
        if (b) b.addEventListener("click", () => { ui.showForm = false; ui.editingId = null; render(); });
      });

      const subSelect = mount.querySelector("#spInputSubject");
      const subSwatch = mount.querySelector("#spFormSwatch");
      if (subSelect && subSwatch) {
        subSelect.addEventListener("change", () => {
          subSwatch.style.background = getSub(subSelect.value).color;
        });
      }

      const taskForm = mount.querySelector("#spTaskForm");
      if (taskForm) {
        taskForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const title = (mount.querySelector("#spInputTitle").value || "").trim();
          const subject = mount.querySelector("#spInputSubject").value;
          const date = mount.querySelector("#spInputDate").value || ui.selectedDate;
          const durationMin = parseInt(mount.querySelector("#spInputDuration").value, 10) || 45;
          const time = (mount.querySelector("#spInputTime").value || "").trim();
          const labLink = mount.querySelector("#spInputLab").value || "";
          const notes = (mount.querySelector("#spInputNotes").value || "").trim();
          if (!title) return;

          if (ui.editingId) {
            const existing = store.events.find((x) => x.id === ui.editingId);
            if (existing) {
              Object.assign(existing, { title, subject, date, durationMin, time, labLink, notes });
            }
          } else {
            store.events.push({
              id: uid(), title, subject, date, durationMin, time, labLink, notes, done: false, aiGenerated: false,
            });
          }
          ui.selectedDate = date;
          const d = parseDateStr(date);
          ui.viewYear = d.getFullYear();
          ui.viewMonth = d.getMonth();
          ui.showForm = false;
          ui.editingId = null;
          commitSave();
        });
      }

      // Toggle done, edit, push +1d, delete, open lab
      mount.querySelectorAll("[data-toggle-done]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const ev = store.events.find((x) => x.id === cb.dataset.toggleDone);
          if (ev) {
            ev.done = cb.checked;
            commitSave();
          }
        });
      });

      mount.querySelectorAll("[data-edit-ev]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ui.editingId = btn.dataset.editEv;
          ui.showForm = true;
          render();
          const titleEl = mount.querySelector("#spInputTitle");
          if (titleEl) titleEl.focus();
        });
      });

      mount.querySelectorAll("[data-push-tomorrow]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ev = store.events.find((x) => x.id === btn.dataset.pushTomorrow);
          if (ev) {
            ev.date = addDaysStr(ev.date, 1);
            commitSave();
            showToast(`Moved "${ev.title}" to ${formatFriendlyDate(ev.date)}`);
          }
        });
      });

      mount.querySelectorAll("[data-delete-ev]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.deleteEv;
          store.events = store.events.filter((x) => x.id !== id);
          if (ui.editingId === id) { ui.editingId = null; ui.showForm = false; }
          commitSave();
        });
      });

      mount.querySelectorAll("[data-open-lab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (window.STEM_ROUTER && window.STEM_ROUTER.openLabLink) {
            window.STEM_ROUTER.openLabLink(btn.dataset.openLab);
          }
        });
      });

      // AI Builder bindings
      const toggleAiBtn = mount.querySelector("#spToggleAi");
      if (toggleAiBtn) {
        toggleAiBtn.addEventListener("click", () => {
          ui.aiOpen = !ui.aiOpen;
          render();
        });
      }

      const aiGoalInput = mount.querySelector("#spAiGoal");
      if (aiGoalInput) {
        aiGoalInput.addEventListener("input", () => { ui.aiGoal = aiGoalInput.value; });
        aiGoalInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") { e.preventDefault(); runAIGeneration(); }
        });
      }
      const aiEndInput = mount.querySelector("#spAiEndDate");
      if (aiEndInput) aiEndInput.addEventListener("change", () => { ui.aiEndDate = aiEndInput.value; });
      const aiPaceInput = mount.querySelector("#spAiPace");
      if (aiPaceInput) aiPaceInput.addEventListener("change", () => { ui.aiPace = aiPaceInput.value; });
      const aiDaysInput = mount.querySelector("#spAiDays");
      if (aiDaysInput) aiDaysInput.addEventListener("change", () => { ui.aiScheduleMode = aiDaysInput.value; });
      const aiSubInput = mount.querySelector("#spAiSubject");
      if (aiSubInput) aiSubInput.addEventListener("change", () => { ui.aiSubjectOverride = aiSubInput.value; });

      const quickPresets = [
        { text: "Master AP Physics 1 Units 1-8 with practice drills before exam", days: 21 },
        { text: "Review AP Calculus AB Units 1-8 and integration practice", days: 18 },
        { text: "Master AP Calc BC Units 9-10 polar curves and Taylor series", days: 10 },
        { text: "AP Physics Unit 1 Kinematics and Unit 2 Dynamics test prep", days: 7 },
        { text: "Study AP Physics Units 1-4 and AP Calculus Units 1-5 for midterms", days: 14 },
        { text: "Prepare for AP Chemistry kinetics & equilibrium and AP Biology cellular energetics", days: 10 },
      ];
      mount.querySelectorAll("[data-ai-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = quickPresets[parseInt(btn.dataset.aiPreset, 10)];
          if (!p) return;
          ui.aiGoal = p.text;
          ui.aiEndDate = addDaysStr(todayStr(), p.days);
          ui.aiSubjectOverride = "auto";
          runAIGeneration("", false);
        });
      });

      const buildAiBtn = mount.querySelector("#spBuildAiPlan");
      if (buildAiBtn) buildAiBtn.addEventListener("click", () => runAIGeneration());

      mount.querySelectorAll("[data-ai-tweak]").forEach((btn) => {
        btn.addEventListener("click", () => runAIGeneration(btn.dataset.aiTweak));
      });

      const replaceCb = mount.querySelector("#spAiReplacePrev");
      if (replaceCb) replaceCb.addEventListener("change", () => { ui.aiReplacePrev = replaceCb.checked; });

      const applyBtn = mount.querySelector("#spApplyAiPlan");
      if (applyBtn && ui.aiPreview) {
        applyBtn.addEventListener("click", () => {
          if (ui.aiReplacePrev) {
            store.events = store.events.filter((e) => !e.aiGenerated);
          }
          const added = ui.aiPreview.sessions.map((s) => ({ ...s, id: uid() }));
          store.events.push(...added);
          if (added.length) {
            ui.selectedDate = added[0].date;
            const d = parseDateStr(added[0].date);
            ui.viewYear = d.getFullYear();
            ui.viewMonth = d.getMonth();
          }
          ui.aiPreview = null;
          ui.subjectFilter = "all";
          commitSave();
          showToast(`Added ${added.length} color-coded study sessions to your calendar!`);
        });
      }

      const dismissBtn = mount.querySelector("#spDismissAiPlan");
      if (dismissBtn) {
        dismissBtn.addEventListener("click", () => { ui.aiPreview = null; render(); });
      }

      // Export .ics & Clear All
      const exportBtn = mount.querySelector("#spExportIcs");
      if (exportBtn) {
        exportBtn.addEventListener("click", () => {
          if (!store.events.length) return;
          exportICS(store.events, allSubjects());
          showToast("Downloaded STEMinAction-Study-Schedule.ics!");
        });
      }
      const clearBtn = mount.querySelector("#spClearAll");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          if (!store.events.length) return;
          if (!window.confirm || window.confirm("Clear all study sessions from your calendar?")) {
            store.events = [];
            commitSave();
            showToast("Cleared calendar.");
          }
        });
      }
    }

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
