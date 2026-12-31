// STEMinAction — Interactive Step-by-Step Siri Voice Walkthrough Video Player
// Uses Apple Siri / native device voices with audited plain-English spoken transcripts,
// natural breathing pauses, tone shifts, animated 16:9 chalkboard visuals, and a Transcript viewer.
(() => {
  const VIDEO_W = 960;
  const VIDEO_H = 540;

  // Expressive prosody tone presets (pitch + rate offsets for natural, non-monotonic cadence)
  const TONES = {
    hook:    { pitch: 1.07, rate: 0.99 }, // bright, warm opener
    guide:   { pitch: 1.01, rate: 0.95 }, // natural conversational pacing
    think:   { pitch: 0.95, rate: 0.90 }, // calm pause-setter before key idea
    formula: { pitch: 0.94, rate: 0.87 }, // slower & clearer on equations
    math:    { pitch: 1.00, rate: 0.92 }, // clear step-by-step numbers
    reveal:  { pitch: 1.11, rate: 0.95 }, // upbeat lift on answers
    warm:    { pitch: 1.05, rate: 0.97 }, // friendly wrap-up
  };

  // Decode HTML entities cleanly (preserving math meaning)
  function decodeEntities(raw) {
    return String(raw || "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, " and ")
      .replace(/&minus;/g, "−")
      .replace(/&deg;/g, "°")
      .replace(/&sup2;/g, "²")
      .replace(/&sup3;/g, "³")
      .replace(/&le;/g, "≤")
      .replace(/&ge;/g, "≥")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&mu;/g, "μ")
      .replace(/&theta;/g, "θ")
      .replace(/&pi;/g, "π")
      .replace(/&omega;/g, "ω")
      .replace(/&alpha;/g, "α")
      .replace(/&beta;/g, "β")
      .replace(/&tau;/g, "τ")
      .replace(/&rho;/g, "ρ")
      .replace(/&Delta;/g, "Δ")
      .replace(/&Sigma;/g, "Σ")
      .replace(/&int;/g, "∫")
      .replace(/&radic;/g, "√")
      .replace(/&rarr;/g, "→")
      .replace(/&rArr;/g, "⇒")
      .replace(/&approx;/g, "≈")
      .replace(/&ne;/g, "≠")
      .replace(/&times;/g, "×")
      .replace(/&middot;/g, "·")
      .replace(/&plusmn;/g, "±")
      .replace(/&infin;/g, "∞")
      .replace(/&prime;/g, "'")
      .replace(/&rsquo;|&lsquo;|’|‘/g, "'")
      .replace(/&ldquo;|&rdquo;|“|”/g, '"');
  }

  // Convert HTML (with <sub>/<sup>) into clean chalkboard display text
  function toDisplayText(raw) {
    const supDigits = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "n": "ⁿ", "x": "ˣ", "-": "⁻", "−": "⁻" };
    return decodeEntities(raw)
      .replace(/<br\s*\/?>/gi, " · ")
      .replace(/<sup>([^<]{1,4})<\/sup>/gi, (_, inner) => {
        if (/^[0-9nx−-]+$/.test(inner)) {
          return inner.split("").map((c) => supDigits[c] || c).join("");
        }
        return `^(${inner})`;
      })
      .replace(/<sub>([^<]+)<\/sub>/gi, "_$1")
      .replace(/<\/?(strong|b|em|i|code|span|small)[^>]*>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Preserve <sub>/<sup> structure from HTML BEFORE stripping tags so speech never glues symbols!
  function preserveHtmlMath(raw) {
    let s = decodeEntities(raw)
      .replace(/<br\s*\/?>/gi, " ; ")
      // Preserve definite integrals, sums, and limits with HTML sub/sup bounds
      .replace(/∫\s*<sub>([^<]+)<\/sub>\s*<sup>([^<]+)<\/sup>/gi, " ∫_{$1}^{$2} ")
      .replace(/Σ\s*<sub>([^<]+)<\/sub>\s*<sup>([^<]+)<\/sup>/gi, " Σ_{$1}^{$2} ")
      .replace(/lim\s*<sub>([^<]+)<\/sub>/gi, " lim_{$1} ")
      // Preserve exponents and subscripts with trailing space so adjacent letters never glue (e.g., μ<sub>k</sub>mgd -> μ_{k} mgd)
      .replace(/<sup>([^<]+)<\/sup>/gi, "^{$1} ")
      .replace(/<sub>([^<]+)<\/sub>/gi, "_{$1} ")
      // Strip inline formatting tags cleanly without adding gaps inside words/numbers
      .replace(/<\/?(strong|b|em|i|code|span|small)[^>]*>/gi, "")
      .replace(/<[^>]+>/g, " ");
    return s;
  }

  function ordinalWord(n) {
    const str = String(n || "").replace(/ⁿ/g, "n").trim();
    if (str === "n") return "nth";
    if (str === "1") return "1st";
    if (str === "2") return "2nd";
    if (str === "3") return "3rd";
    if (/^\d+$/.test(str)) return `${str}th`;
    return `${str}-th`;
  }

  // Exhaustive math-to-plain-English translator (zero raw symbols, zero gibberish!)
  function mathToSpeech(raw) {
    let s = preserveHtmlMath(raw)
      .replace(/—|–/g, ", ")
      .replace(/…|\.{3,}/g, ", and so on, ")
      .replace(/\s&\s/g, " and ");

    // Separate independent equations joined by " · " ONLY when the left side finishes a numeric/unit value (not R = v₀ₓ · T = ...)
    s = s.replace(/([^;]*[=≈≤≥<>][^;·]*(?:\d|[)\]%]|\b(?:m|s|N|J|W|Hz|rad|deg|const|zero)\b)[^;·=]*?)\s+·\s+(?=[A-Za-z_₀-₉(]{2,}[^;·]*[=≈≤≥<>])/g, "$1, and ");

    const subMap = {
      "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
      "ₐ": "a", "ₑ": "e", "ₓ": "x", "ᵧ": "y", "ᵢ": "i", "ₚ": "p", "ₖ": "k", "ₛ": "s", "ₙ": "n", "ᵣ": "r", "ₘ": "m", "ₜ": "t",
    };
    const supMap = {
      "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
      "ⁿ": "n", "ˣ": "x", "ᵖ": "p", "ᵏ": "k", "ᵇ": "b", "ᵀ": "T",
    };

    // 1. Handle limits, definite integrals, and sums FIRST (before → becomes "which gives")
    s = s.replace(/lim_\{([^}]+)\}/g, (_, cond) => {
      const spokenCond = cond
        .replace(/([0-9a-zA-Z])⁺/g, "$1 from the right")
        .replace(/([0-9a-zA-Z])⁻/g, "$1 from the left")
        .replace(/→/g, " approaches ");
      return ` the limit as ${spokenCond} of `;
    });
    s = s.replace(/\blim\s+([a-zA-Z])\s*→\s*([^\s,.;)]+)/g, (_, v, target) => {
      const t = target
        .replace(/([0-9a-zA-Z])⁺/g, "$1 from the right")
        .replace(/([0-9a-zA-Z])⁻/g, "$1 from the left");
      return ` the limit as ${v} approaches ${t} of `;
    });

    // Definite integrals & sums
    s = s.replace(/∫_\{([^}]+)\}\^\{([^}]+)\}/g, " the integral from $1 to $2 of ");
    s = s.replace(/∫([₀-₉ₐ])([⁰¹²³⁴⁵⁶⁷⁸⁹ᵇᵀ])/g, (_, a, b) => ` the integral from ${subMap[a] || a} to ${supMap[b] || b} of `);
    s = s.replace(/∫_?([0-9a-zA-Z₀-₉−-]+)\^\{([^}]+)\}/g, " the integral from $1 to $2 of ");
    s = s.replace(/∫_?([0-9a-zA-Z₀-₉−-]+)\^([0-9a-zA-Zπ∞.+−-]+)/g, " the integral from $1 to $2 of ");
    s = s.replace(/Σ_\{([^}]+)\}\^\{([^}]+)\}/g, " the sum from $1 to $2 of ");

    // Normalize simple braced subscripts like F_{N}, μ_{k}, t_{peak}, f_{s,max} -> F_N, μ_k, t_peak, f_s,max
    s = s.replace(/([a-zA-ZμρτΔωα])_\{([a-zA-Z0-9,+−∞\-]+)\}/g, "$1_$2");

    // Higher-order derivative notation: f^{(n)}(a), f^{(3)}(0), f⁽ⁿ⁾(a)
    s = s.replace(/([fgFWh])(?:\^\{\(([^)]+)\)\}|\^\(([^)]+)\)|⁽([^⁾]+)⁾)\(([^)]+)\)/g, (_, fn, a, b, c, arg) => {
      const ord = ordinalWord(a || b || c);
      return ` the ${ord} derivative of ${fn} at ${arg} `;
    });
    s = s.replace(/([fgFWh])(?:\^\{\(([^)]+)\)\}|\^\(([^)]+)\)|⁽([^⁾]+)⁾)/g, (_, fn, a, b, c) => {
      const ord = ordinalWord(a || b || c);
      return ` the ${ord} derivative of ${fn} `;
    });

    // Vector angle brackets ⟨a, b⟩
    s = s.replace(/⟨([^⟩]+)⟩/g, " vector $1 ");

    // Absolute value bars |expr|
    s = s.replace(/\|([^|]{1,32})\|/g, " the absolute value of $1 ");

    // Part labels like "Find: (a) the ... (b) the ..." (ONLY real list items, NEVER f(a) or f(c) or (x - c)!)
    s = s.replace(/(^|[:;,]\s*|\band\s+)\(a\)\s+(?=[a-zA-Z]{2,})/g, "$1part A, ");
    s = s.replace(/(^|[:;,]\s*|\band\s+)\(b\)\s+(?=[a-zA-Z]{2,})/g, "$1part B, ");
    s = s.replace(/(^|[:;,]\s*|\band\s+)\(c\)\s+(?=[a-zA-Z]{2,})/g, "$1part C, ");
    s = s.replace(/(^|[:;,]\s*|\band\s+)a\)\s+(?=[a-zA-Z]{2,})/g, "$1part A, ");
    s = s.replace(/(^|[:;,]\s*|\band\s+)b\)\s+(?=[a-zA-Z]{2,})/g, "$1part B, ");
    s = s.replace(/(^|[:;,]\s*|\band\s+)c\)\s+(?=[a-zA-Z]{2,})/g, "$1part C, ");

    // Factorials: n!, k!, (n+1)!, (2n)!, /2!, /3!, /4! (before punctuation cleanup!)
    s = s.replace(/\(([0-9a-zA-Z+\-− ]{1,8})\)!/g, "($1) factorial ");
    s = s.replace(/(^|[^a-zA-Z])([nk])!(?=$|[\s,.;:+\-−/*)])/g, "$1$2 factorial ");
    s = s.replace(/(\/\s*\d+)!(?=$|[\s,.;:+\-−/*)])/g, "$1 factorial ");

    // Subscripted polynomial/function calls like P₃(1), P_3 (1), T_2(x), S_n(x) -> "P sub 3 of 1"
    s = s.replace(/(^|[^a-zA-Z])([PSTRfga])(?:_|\s*)([₀-₉0-9n])\s*\(([^()]{1,12})\)/g, (_, pre, fn, sub, arg) => {
      const subClean = subMap[sub] || sub;
      return `${pre}${fn} sub ${subClean} of ${arg} `;
    });

    // One-sided limit signs outside lim_{...}
    s = s.replace(/([0-9a-zA-Z])⁺/g, "$1 from the right ");
    s = s.replace(/([0-9a-zA-Z])⁻/g, "$1 from the left ");
    s = s.replace(/⁺/g, " plus ");
    s = s.replace(/⁻(?![0-9¹²³⁴⁵⁶⁷⁸⁹])/g, " minus ");

    // Product/quotient derivative notation: (fg)', (f/g)', f'g, fg', u'v, uv'
    s = s.replace(/\(\s*fg\s*\)'/g, " the derivative of f times g ");
    s = s.replace(/\(\s*f\s*\/\s*g\s*\)'/g, " the derivative of f over g ");
    s = s.replace(/\bf'g\b/g, " f prime times g ");
    s = s.replace(/\bfg'(?![a-zA-Z])/g, " f times g prime ");
    s = s.replace(/\bu'v\b/g, " u prime times v ");
    s = s.replace(/\buv'(?![a-zA-Z])/g, " u times v prime ");

    // Common English slash phrases BEFORE "/" becomes "over"
    s = s
      .replace(/\bin\/out\b/gi, " in or out ")
      .replace(/\bdown\/in\b/gi, " down and inward ")
      .replace(/\bon\/off\b/gi, " on or off ")
      .replace(/\bup\/down\b/gi, " up or down ")
      .replace(/\bleft\/right\b/gi, " left or right ")
      .replace(/\byes\/no\b/gi, " yes or no ")
      .replace(/\bmax\/min\b/gi, " max or min ")
      .replace(/\bAB\/BC\b/g, " A B and B C ")
      .replace(/\b(?!rise\/run|mass\/vol|dist\/time|work\/time|force\/area)([a-zA-Z]{2,})\/([a-zA-Z]{2,})\b/g, (m, a, b) => {
        if (/^(kg|km|cm|mm|mi|ft|gal|rad|in|mol|kN|m|s|N|J|W|L|g|h|hr|min|yr|dy|dx|dt|dr|dV|dA|dh|dP|dT|dW|ds|sin|cos|tan|sec|csc|cot|ln|log)$/i.test(a) ||
            /^(kg|km|cm|mm|mi|ft|gal|rad|in|mol|kN|m|s|N|J|W|L|g|h|hr|min|yr|dy|dx|dt|dr|dV|dA|dh|dP|dT|dW|ds|sin|cos|tan|sec|csc|cot|ln|log)$/i.test(b)) {
          return m;
        }
        return `${a} or ${b}`;
      });

    // Function calls like f(x), g(2), x(t), v(t), r(θ) -> "f of x" (RUN BEFORE parenthetical multiplication!)
    s = s.replace(/(^|[^a-zA-Z])([fghFGH])\(([^()]{1,18})\)/g, "$1$2 of $3 ");
    s = s.replace(/(^|[^a-zA-Z])([xyvasrPTVAWS])\((t|x|θ|u|0|[0-9.]+)\)/g, "$1$2 of $3 ");

    // Parenthetical numeric multiplication: 10(1), ½(10)(1), (3)(8), 0.4(50), (6/8.00)(2)
    for (let pass = 0; pass < 3; pass++) {
      s = s.replace(/(\d|\)|½|⅓|⅔|¼|¾)\s*\(([−\-]?\d+(?:\.\d+)?)\)/g, "$1 times $2");
    }
    // Algebraic factor before parenthesized sum/difference: 5T(2 − T) -> 5T times the quantity 2 − T,
    s = s.replace(/(\d+\s*[a-zA-Z])\(([^()]{1,22}[+−\-][^()]{1,22})\)/g, "$1 times the quantity $2,");

    // Clean "10√3" -> "10 root 3"
    s = s.replace(/(\d+)\s*√(\d+)/g, "$1 root $2 ");

    const replacements = [
      // Calculus derivatives (anchored so apostrophes in "Earth's" / "Newton's" / "let's" NEVER match!)
      [/d²y\/dx²/g, " the second derivative of y with respect to x "],
      [/d\^(\d+)\/dx\^\1/g, " the $1th derivative with respect to x of "],
      [/d\/dt/g, " the derivative with respect to t of "],
      [/d\/dx/g, " the derivative with respect to x of "],
      [/dy\/dx/g, " d y over d x "],
      [/dy\/dt/g, " d y over d t "],
      [/dx\/dt/g, " d x over d t "],
      [/dr\/dθ/g, " d r over d theta "],
      [/dV\/dt/g, " d V over d t "],
      [/dA\/dt/g, " d A over d t "],
      [/dh\/dt/g, " d h over d t "],
      [/dP\/dt/g, " d P over d t "],
      [/dT\/dt/g, " d T over d t "],
      [/dW\/dt/g, " d W over d t "],
      [/ds\/dt/g, " d s over d t "],
      [/\(([a-zA-Z])⁻¹\)'\(([^)]+)\)/g, " the derivative of $1 inverse at $2 "],
      [/([fgF])⁻¹\(([^)]+)\)/g, " $1 inverse of $2 "],
      [/([fgF])⁻¹/g, " $1 inverse "],
      [/(^|[^a-zA-Z])([fgFWhAVS])'''\(([^)]+)\)/g, "$1$2 triple prime of $3 "],
      [/(^|[^a-zA-Z])([fgFWhAVS])''\(([^)]+)\)/g, "$1$2 double prime of $3 "],
      [/(^|[^a-zA-Z])([fgFWhAVS])'\(([^)]+)\)/g, "$1$2 prime of $3 "],
      [/(^|[^a-zA-Z])([fgFWhAVS])'''(?![a-zA-Z])/g, "$1$2 triple prime "],
      [/(^|[^a-zA-Z])([fgFWhAVS])''(?![a-zA-Z])/g, "$1$2 double prime "],
      [/(^|[^a-zA-Z])([fgFWhAVSxyuv])'(?![a-zA-Z])/g, "$1$2 prime "],

      // Compound units (MUST run BEFORE slashes & single-letter variables; NO trailing \b after } or ²/³!)
      [/\bkg\s*·\s*m(?:²|\^2|\^\{2\})\s*\/\s*s\b/g, " kilogram meters squared per second "],
      [/\bkg\s*·\s*m\s*\/\s*s\b/g, " kilogram meters per second "],
      [/\bkg\s*·\s*m(?:²|\^2|\^\{2\})/g, " kilogram meters squared "],
      [/\bkg\s*\/\s*m(?:³|\^3|\^\{3\})/g, " kilograms per cubic meter "],
      [/\bkg\s*\/\s*min\b/g, " kilograms per minute "],
      [/\bm\s*\/\s*s(?:²|\^2|\^\{2\})/g, " meters per second squared "],
      [/\bm\s*\/\s*s\b/g, " meters per second "],
      [/\brad\s*\/\s*s(?:²|\^2|\^\{2\})/g, " radians per second squared "],
      [/\brad\s*\/\s*s\b/g, " radians per second "],
      [/\bs(?:²|\^2|\^\{2\})\s*\/\s*m\b/g, " seconds squared per meter "],
      [/\bN\s*·\s*m\b/g, " newton meters "],
      [/\bkN\s*·\s*s\b/g, " kilonewton seconds "],
      [/\bN\s*·\s*s\b/g, " newton seconds "],
      [/\bN\s*\/\s*m\b/g, " newtons per meter "],
      [/\bJ\s*\/\s*s\b/g, " joules per second "],
      [/\bkPa\b/g, " kilopascals "],
      [/\bkN\b/g, " kilonewtons "],
      [/\bkJ\b/g, " kilojoules "],
      [/\bMJ\b/g, " megajoules "],
      [/\bmJ\b/g, " millijoules "],
      [/\bkm\s*\/\s*s\b/g, " kilometers per second "],
      [/\bkm\s*\/\s*h\b/g, " kilometers per hour "],
      [/\bmi\s*\/\s*h\b/g, " miles per hour "],
      [/\bft\s*\/\s*s\b/g, " feet per second "],
      [/\bgal\s*\/\s*hr\b/g, " gallons per hour "],
      [/\bcm(?:³|\^3|\^\{3\})\s*\/\s*s\b/g, " cubic centimeters per second "],
      [/\bcm(?:²|\^2|\^\{2\})\s*\/\s*s\b/g, " square centimeters per second "],
      [/\bm(?:³|\^3|\^\{3\})\s*\/\s*min\b/g, " cubic meters per minute "],
      [/\bin(?:³|\^3|\^\{3\})/g, " cubic inches "],
      [/\bm(?:²|\^2|\^\{2\})/g, " square meters "],
      [/\bm(?:³|\^3|\^\{3\})/g, " cubic meters "],
      [/°C\b/g, " degrees Celsius "],
      [/\bHz\b/g, " hertz "],
      [/(\d)\s*W\b/g, "$1 watts "],
      [/\/min\b/g, " per minute "],
      [/\/yr\b/g, " per year "],
      [/\/hr\b/g, " per hour "],
      [/\/s\b/g, " per second "],

      // Common physics & calc symbols with subscripts/underscores
      [/v₀ₓ|v_0x/g, " v naught x "],
      [/v₀ᵧ|v_0y/g, " v naught y "],
      [/v₀|v_0/g, " v naught "],
      [/x₀|x_0/g, " x naught "],
      [/y₀|y_0/g, " y naught "],
      [/t₀|t_0/g, " t naught "],
      [/h₀|h_0/g, " h naught "],
      [/ω₀|ω_0/g, " omega naught "],
      [/P₀|P_0/g, " P naught "],
      [/I₀|I_0|\bI0\b/g, " I naught "],
      [/a₀|a_0|\ba0\b/g, " a naught "],
      [/vₓ|v_x/g, " v x "],
      [/vᵧ|v_y/g, " v y "],
      [/v₁ᵢ|v_1i/g, " v 1 initial "],
      [/v₂ᵢ|v_2i/g, " v 2 initial "],
      [/v₁f|v_1f/g, " v 1 final "],
      [/v₂f|v_2f/g, " v 2 final "],
      [/v_f|v_final|\bvf\b/g, " v final "],
      [/v_i|v_init/g, " v initial "],
      [/v_p\b/g, " v at perigee "],
      [/v_a\b/g, " v at apogee "],
      [/r_p\b|\brp\b/g, " r at perigee "],
      [/r_a\b/g, " r at apogee "],
      [/v_combo|v_c\b/g, " combined velocity "],
      [/v_bot|\bvbot\b/g, " speed at the bottom "],
      [/v_top|\bvtop\b/g, " speed at the top "],
      [/v_exit/g, " exit speed "],
      [/v_cm|\bvcm\b/g, " center of mass velocity "],
      [/v_max|\bvmax\b/g, " maximum speed "],
      [/v_min/g, " minimum speed "],
      [/v_rim/g, " rim speed "],
      [/v_obj/g, " object speed "],
      [/v_patrol/g, " patrol car speed "],
      [/v_speeder/g, " speeder velocity "],
      [/a_cm/g, " center of mass acceleration "],
      [/a_max|\bamax\b/g, " maximum acceleration "],
      [/a_tip/g, " tip acceleration "],
      [/a_c\b|\bac\b/g, " centripetal acceleration "],
      [/a_t\b/g, " tangential acceleration "],
      [/a_\{n\+1\}|a_n\+1|aₙ₊₁/g, " a sub n plus 1 "],
      [/a_n|aₙ/g, " a sub n "],
      [/b_n|bₙ/g, " b sub n "],
      [/c_n|cₙ/g, " c sub n "],
      [/S_N|S_n|Sₙ/g, " partial sum S sub n "],
      [/R_n|Rₙ/g, " remainder R sub n "],
      [/R_E\b|\bRE\b/g, " Earth radius "],
      [/F_N,bot/g, " normal force at the bottom "],
      [/F_N,top/g, " normal force at the top "],
      [/F_N|Fₙ|\bFN\b/g, " normal force "],
      [/F_T|\bFT\b/g, " tension force "],
      [/F_g∥|F_g|\bFg\b/g, " gravitational force "],
      [/F_b|\bFb\b/g, " buoyant force "],
      [/F_c|\bFc\b/g, " centripetal force "],
      [/F_x|\bFx\b/g, " F x "],
      [/F_y|\bFy\b/g, " F y "],
      [/F_app/g, " applied force "],
      [/F_net|\bFnet\b/g, " net force "],
      [/F_lift|\bFlift\b/g, " lift force "],
      [/F_avg/g, " average force "],
      [/F_max/g, " maximum force "],
      [/F_scale|\bFscale\b/g, " scale force "],
      [/F_pivot|F_p\b/g, " pivot force "],
      [/F_hx/g, " horizontal hinge force "],
      [/F_ext/g, " external force "],
      [/F_1→2|F₁→₂/g, " force of 1 on 2 "],
      [/F_2→1|F₂→₁/g, " force of 2 on 1 "],
      [/f_s,max|\bfs,max\b/g, " maximum static friction "],
      [/f_s\b|\bfs\b/g, " static friction "],
      [/f_k\b|\bfk\b/g, " kinetic friction "],
      [/μ_s|μₛ/g, " mu s "],
      [/μ_k|μₖ/g, " mu k "],
      [/U_g|\bUg\b/g, " gravitational potential energy "],
      [/U_s|\bUs\b/g, " spring potential energy "],
      [/U_i\b/g, " initial potential energy "],
      [/U_f\b/g, " final potential energy "],
      [/K_i\b|\bKi\b/g, " initial kinetic energy "],
      [/K_f\b|\bKf\b/g, " final kinetic energy "],
      [/KE_initial|\bKEinitial\b|KE_i\b/g, " initial kinetic energy "],
      [/KE_final|\bKEfinal\b|KE_f\b/g, " final kinetic energy "],
      [/W_nc|\bWnc\b/g, " non-conservative work "],
      [/GM_E|\bGM\s+E\b|\bGME\b/g, " G M of Earth "],
      [/E_th/g, " thermal energy "],
      [/E_tot/g, " total energy "],
      [/K_rot/g, " rotational kinetic energy "],
      [/K_trans/g, " translational kinetic energy "],
      [/ΔKE/g, " change in kinetic energy "],
      [/\bKE\b/g, " kinetic energy "],
      [/H_max|Hmax|h_max/g, " maximum height "],
      [/h_min/g, " minimum height "],
      [/y_eq/g, " equilibrium stretch "],
      [/θ_crit/g, " critical angle "],
      [/m_tot/g, " total mass "],
      [/m_obj/g, " object mass "],
      [/M_total/g, " total mass "],
      [/P_total|p_tot|p_net/g, " total momentum "],
      [/p_i\b/g, " initial momentum "],
      [/p_f\b/g, " final momentum "],
      [/p_x|\bpx\b/g, " p x "],
      [/p_y|\bpy\b/g, " p y "],
      [/P_gauge/g, " gauge pressure "],
      [/P_abs/g, " absolute pressure "],
      [/P_atm/g, " atmospheric pressure "],
      [/ρ_obj/g, " object density "],
      [/ρ_fluid|ρ_f\b/g, " fluid density "],
      [/ρ_w\b/g, " water density "],
      [/V_sub/g, " submerged volume "],
      [/V_tot|V_total/g, " total volume "],
      [/I_disk|I_d\b/g, " disk rotational inertia "],
      [/I_end/g, " end-pivoted rotational inertia "],
      [/I_new|I_f\b/g, " final rotational inertia "],
      [/ω_f/g, " final omega "],
      [/L_i\b/g, " initial angular momentum "],
      [/L_f\b/g, " final angular momentum "],
      [/τ_CCW/g, " counterclockwise torque "],
      [/τ_CW/g, " clockwise torque "],
      [/τ_hinge/g, " torque about the hinge "],
      [/τ_ext/g, " external torque "],
      [/r_⊥/g, " perpendicular lever arm "],
      [/F_⊥/g, " perpendicular force "],
      [/f_avg/g, " average value of f "],
      [/x_opt/g, " optimal x "],
      [/D_min/g, " minimum distance "],
      [/V_max/g, " maximum volume "],
      [/W_min|\bWmin\b/g, " minimum work "],
      [/W_ext|\bWext\b/g, " external work "],
      [/W_net/g, " net work "],
      [/g_eff/g, " effective gravity "],
      [/t_peak|\btpeak\b/g, " peak time "],
      [/T_env/g, " ambient temperature "],

      // Abbreviations & acronyms
      [/\[BC\]/g, " AP Calculus B C. "],
      [/\bAP\s+Calc\s+BC\b/g, " AP Calculus B C "],
      [/\bCalc\s+BC\b/g, " Calculus B C "],
      [/\bAP\s+Long\s+FRQ\b/g, " AP Long Free Response "],
      [/\bAP\s+QQT\s+FRQ\b/g, " AP Qualitative Quantitative Free Response "],
      [/\bAP\s+FRQ\b/g, " AP Free Response "],
      [/\bAP\s+MCQ\b/g, " AP Multiple Choice "],
      [/\bMCQ\b/g, " Multiple Choice Question "],
      [/\bDiffEq\b/g, " differential equation "],
      [/\bOrd\b/g, " order "],
      [/\bQQT\b/g, " Qualitative Quantitative Translation "],
      [/\bFRQ\b/g, " Free Response Question "],
      [/\bFR\b/g, " Free Response "],
      [/\bQ([1-6])\b/g, " Question $1 "],
      [/\bBC\b/g, " B C "],
      [/\bAB\b/g, " A B "],
      [/#(\d+)/g, " number $1 "],
      [/#/g, " number "],
      [/\bF–t\b|\bF-t\b/g, " force versus time "],
      [/\bF–x\b|\bF-x\b/g, " force versus position "],
      [/\bτ–t\b|\bτ-t\b/g, " torque versus time "],
      [/\bx–t\b|\bx-t\b/g, " position versus time "],
      [/\bv–t\b|\bv-t\b/g, " velocity versus time "],
      [/\bDNE\b/g, " does not exist "],
      [/\bIVT\b/g, " Intermediate Value Theorem "],
      [/\bMVT\b/g, " Mean Value Theorem "],
      [/\bEVT\b/g, " Extreme Value Theorem "],
      [/\bFTC\b/g, " Fundamental Theorem of Calculus "],
      [/\bAST\b/g, " Alternating Series Test "],
      [/\bLCT\b/g, " Limit Comparison Test "],
      [/\bSHM\b/g, " simple harmonic motion "],
      [/\bFBD\b/g, " free body diagram "],
      [/\bCM\b/g, " center of mass "],
      [/\bVA\b/g, " vertical asymptote "],
      [/\bHA\b/g, " horizontal asymptote "],
      [/\bLHS\b/g, " left hand side "],
      [/\bRHS\b/g, " right hand side "],
      [/\bCCW\b/g, " counterclockwise "],
      [/\bCW\b/g, " clockwise "],
      [/\biff\b/g, " if and only if "],
      [/\bvs\.?(?=\s|$|,)/gi, " versus "],
      [/\bApprox\.?\b/g, " Approximately "],
      [/\bConst\.?\b|\bconst\b/g, " constant "],
      [/\bTan\b/g, " Tangent "],
      [/\bCoef\.?\b|\bCoeff\.?\b/g, " Coefficient "],
      [/\bDenom\b/g, " Denominator "],
      [/\bDeriv\b/g, " Derivative "],
      [/\bEq\b/g, " Equilibrium "],
      [/\bPt\b/g, " Point "],
      [/\bPts\b|\bpts\b/g, " points "],
      [/\bSol\b/g, " Solution "],
      [/\bDist\b/g, " Distance "],
      [/\bAccel\b/g, " Acceleration "],
      [/\bVel\b/g, " Velocity "],
      [/\bFreq\b/g, " Frequency "],
      [/\bAmp\b/g, " Amplitude "],
      [/\bTemp\b/g, " Temperature "],
      [/\bCap\b/g, " Capacity "],
      [/\bRev\b|\brevs?\b/g, " revolutions "],
      [/\brad\b/g, " radians "],
      [/\bdeg\b/g, " degrees "],
      [/(\d+)-th\b/g, "$1th"],

      // Math functions (with clean "of" before parenthesized expressions)
      [/\barctan\(/g, " arc tangent of ("],
      [/\barcsin\(/g, " arc sine of ("],
      [/\barccos\(/g, " arc cosine of ("],
      [/\bsec²\(/g, " secant squared of ("],
      [/\bcsc²\(/g, " cosecant squared of ("],
      [/\bsin\(/g, " sine of ("],
      [/\bcos\(/g, " cosine of ("],
      [/\btan\(/g, " tangent of ("],
      [/\bln\(/g, " natural log of ("],
      [/\barctan\b/g, " arc tangent "],
      [/\barcsin\b/g, " arc sine "],
      [/\barccos\b/g, " arc cosine "],
      [/\bsec²/g, " secant squared "],
      [/\bcsc²/g, " cosecant squared "],
      [/\bsec\b/g, " secant "],
      [/\bsin\b/g, " sine "],
      [/\bcos\b/g, " cosine "],
      [/\btan\b/g, " tangent "],
      [/\bln\b/g, " natural log "],
      [/\blim\b/g, " the limit "],

      // Exponents & roots (including braced ^{...} from HTML <sup>!)
      [/eˣ/g, " e to the x "],
      [/e\^\{([^}]+)\}/g, " e to the $1 "],
      [/e\^\(([^)]+)\)/g, " e to the $1 "],
      [/e\^([−\-0-9a-zA-Z.]+)/g, " e to the $1 "],
      [/\^\{2\}/g, " squared "],
      [/\^\{3\}/g, " cubed "],
      [/\^\{[−\-]1\}/g, " to the negative 1 "],
      [/\^\{([^}]+)\}/g, " to the $1 "],
      [/\^2\b/g, " squared "],
      [/\^3\b/g, " cubed "],
      [/\^([−\-0-9a-zA-Z.]+)/g, " to the $1 "],
      [/\^\(([^)]+)\)/g, " to the $1 "],
      [/\^/g, " to the "],
      [/∫/g, " the integral of "],
      [/Σ/g, " the sum of "],
      [/√/g, " the square root of "],
      [/Δ/g, " delta "],
      [/π/g, " pi "],
      [/θ/g, " theta "],
      [/ω/g, " omega "],
      [/α/g, " alpha "],
      [/β/g, " beta "],
      [/τ/g, " tau "],
      [/ρ/g, " rho "],
      [/μ/g, " mu "],
      [/∞/g, " infinity "],
      [/±/g, " plus or minus "],
      [/°/g, " degrees "],
      [/⊥/g, " perpendicular "],
      [/∥/g, " parallel "],
      [/ⁿ⁻¹/g, " to the n minus 1 "],
      [/⁻¹/g, " to the negative 1 "],
      [/⁻²/g, " to the negative 2 "],
      [/⁻³/g, " to the negative 3 "],
      [/²/g, " squared "],
      [/³/g, " cubed "],
      [/⁴/g, " to the fourth "],
      [/⁵/g, " to the fifth "],
      [/⁶/g, " to the sixth "],
      [/⁷/g, " to the seventh "],
      [/ⁿ/g, " to the n "],
      [/ᵖ/g, " to the p "],
      [/ᵏ/g, " to the k "],
      [/½/g, " one half "],
      [/⅓/g, " one third "],
      [/⅔/g, " two thirds "],
      [/⅖/g, " two fifths "],
      [/¼/g, " one fourth "],
      [/¾/g, " three fourths "],
      [/⇒|→/g, ", which gives "],
      [/⇔/g, " if and only if "],
      [/≈/g, " is approximately "],
      [/≠/g, " is not equal to "],
      [/≤/g, " is less than or equal to "],
      [/≥/g, " is greater than or equal to "],
      [/</g, " is less than "],
      [/>/g, " is greater than "],
      [/∈/g, " in "],
      [/∃/g, " there exists "],
      [/×/g, " times "],
      [/·/g, " times "],
      [/\*/g, " times "],
      [/−/g, " minus "],
      [/\+/g, " plus "],
      [/=/g, " equals "],
      [/\//g, " over "],

      // Common physics/calc smashed variables so Siri never spells garbage!
      [/\b2gh\b/g, " 2 g h "],
      [/\b2gx\b/g, " 2 g x "],
      [/\b4gh\b/g, " 4 g h "],
      [/\b4gR\b/g, " 4 g R "],
      [/\b6mg\b/g, " 6 m g "],
      [/\b2xy\b/g, " 2 x y "],
      [/\bmgd\b/g, " m g d "],
      [/\bmgx\b/g, " m g x "],
      [/\bmgh\b/g, " m g h "],
      [/\bmg\b/g, " m g "],
      [/\bMg\b/g, " M g "],
      [/\bgh\b/g, " g h "],
      [/\bgR\b/g, " g R "],
      [/\bgr\b/g, " g r "],
      [/\bgd\b/g, " g d "],
      [/\bgL\b/g, " g L "],
      [/\bgT\b/g, " g T "],
      [/\bGME\b/g, " G M of Earth "],
      [/\bGM\b/g, " G M "],
      [/\bma\b/g, " m a "],
      [/\bmv\b/g, " m v "],
      [/\bmvL\b/g, " m v L "],
      [/\bmx\b/g, " m x "],
      [/\bmR\b/g, " m R "],
      [/\bmL\b/g, " m L "],
      [/\bkx\b/g, " k x "],
      [/\bky\b/g, " k y "],
      [/\bkt\b/g, " k t "],
      [/\bkA\b/g, " k A "],
      [/\bkL\b/g, " k L "],
      [/\bbx\b/g, " b x "],
      [/\bnx\b/g, " n x "],
      [/\baP\b/g, " a P "],
      [/\bbP\b/g, " b P "],
      [/\buv\b/g, " u times v "],
      [/\brf\b/g, " r f "],
      [/\bvt\b/g, " v t "],
      [/\brF\b/g, " r F "],
      [/\bVg\b/g, " V g "],
      [/\bIα\b/g, " I alpha "],
      [/\bIω\b/g, " I omega "],
      [/\bMR\b/g, " M R "],
      [/\bML\b/g, " M L "],
      [/\bTR\b/g, " T R "],
      [/\bdx\b/g, " d x "],
      [/\bdy\b/g, " d y "],
      [/\bdt\b/g, " d t "],
      [/\bdu\b/g, " d u "],
      [/\bdv\b/g, " d v "],
      [/\bdr\b/g, " d r "],
      [/\bdA\b/g, " d A "],
      [/\bdV\b/g, " d V "],
      [/\bdL\b/g, " d L "],
      [/\bds\b/g, " d s "],
      [/\bdθ\b/g, " d theta "],

      // Number glued to variable: 2x -> 2 x, 3t -> 3 t, 1e -> 1 e (preserve 1st, 2nd, 3rd, 4th, 1D, 2D, 3D!)
      [/(\d)(?!(?:st|nd|rd|th|D)\b)([a-zA-Z])\b/g, "$1 $2"],
      // Variable glued to single digit like v1, v2, m1, m2, x2, T1, F1, n1, n2
      [/\b([xyvFmnTIaPArh])(\d)\b/g, "$1 $2"],

      // Spoken negative sign when clearly a negative value (equals -35 -> equals negative 35)
      [/\b(equals|is|at|from|to|of|than|gives)\s*(?:-|minus\s+)(\d)/g, "$1 negative $2"],
      [/(^|,\s*)-\s*(\d)/g, "$1negative $2"],

      // Trailing units after numbers or powers of ten
      [/(\d|squared|cubed|fourth|fifth|sixth|seventh)\s+m\b/g, "$1 meters"],
      [/(\d)\s+s\b/g, "$1 seconds"],
      [/(\d)\s+kg\b/g, "$1 kilograms"],
      [/(\d)\s+N\b/g, "$1 newtons"],
      [/(\d)\s+J\b/g, "$1 joules"],
      [/(\d)\s+cm\b/g, "$1 centimeters"],
      [/(\d)\s+km\b/g, "$1 kilometers"],
      [/(\d)\s+ft\b/g, "$1 feet"],
      [/(\d)\s+in\b/g, "$1 inches"],
      [/(\d)\s+hr\b/g, "$1 hours"],
      [/(\d)\s+min\b/g, "$1 minutes"],

      // Singularize "1 meters" -> "1 meter" (avoiding 0.1 / 21)
      [/((?:^|[^\d.])1)\s+meters\b/g, "$1 meter"],
      [/((?:^|[^\d.])1)\s+seconds\b/g, "$1 second"],
      [/((?:^|[^\d.])1)\s+kilograms\b/g, "$1 kilogram"],
      [/((?:^|[^\d.])1)\s+newtons\b/g, "$1 newton"],
      [/((?:^|[^\d.])1)\s+joules\b/g, "$1 joule"],
    ];

    for (const [re, rep] of replacements) {
      s = s.replace(re, rep);
    }

    // Replace any remaining Unicode subscripts/superscripts cleanly
    s = s.replace(/[₀-₉ₐₑₓᵧᵢₚₖₛₙᵣₘₜ]/g, (ch) => ` ${subMap[ch] || ""} `);
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿˣᵖᵏᵇᵀ]/g, (ch) => ` ${supMap[ch] || ""} `);

    // Final safety cleanup: strip remaining symbols & normalize punctuation/spacing
    s = s
      .replace(/_/g, " ")
      .replace(/[{}\[\]()|⟨⟩✓★•⁽⁾↑↓←→]/g, " ")
      .replace(/\s+/g, " ")
      // Deduplicate doubled label-symbol phrases AFTER parentheses are stripped
      .replace(/\bMax Height maximum height\b/gi, "Maximum height")
      .replace(/\bmaximum speed maximum speed\b/gi, "maximum speed")
      .replace(/\bmaximum acceleration maximum acceleration\b/gi, "maximum acceleration")
      .replace(/\bBuoyant buoyant force\b/gi, "Buoyant force")
      .replace(/\bCenter of Mass center of mass\b/gi, "Center of mass")
      .replace(/\bKinetic Energy kinetic energy\b/gi, "Kinetic energy")
      .replace(/\bPotential Energy potential energy\b/gi, "Potential energy")
      .replace(/\bNormal Force normal force\b/gi, "Normal force")
      .replace(/\bTension Force tension force\b/gi, "Tension force")
      .replace(/\s+([,.:;!?])/g, "$1")
      .replace(/,\s*,+/g, ", ")
      .replace(/\.\.+/g, ".")
      .replace(/:\./g, ".")
      .replace(/!\./g, "!")
      .replace(/\?\./g, "?")
      .replace(/,\./g, ".")
      .replace(/\s+/g, " ")
      .trim();

    return s;
  }

  // Ensure a spoken beat ends cleanly without double punctuation (".." or "!." or ":.")
  function endBeat(text) {
    const clean = String(text || "").trim().replace(/[:,;]+$/, "").trim();
    if (!clean) return "";
    return /[.!?]$/.test(clean) ? clean : `${clean}.`;
  }

  // Split a visual math line into expressive spoken beats with natural breathing pauses
  // NOTE: Decode HTML entities FIRST so &lt; / &gt; never split on their semicolon!
  // And never split multiplication "·" inside an equation (e.g., R = v₀ₓ · T or g · t_peak)!
  function splitMathIntoBeats(rawLine) {
    const beats = [];
    const prepared = decodeEntities(rawLine);
    // Split on semicolons first, then ONLY split on " · " when both sides are independent clauses
    const semiParts = prepared.split(/\s*;\s*/).filter(Boolean);
    const clauses = [];
    semiParts.forEach((sp) => {
      const dotParts = sp.split(/\s+·\s+/);
      let cur = dotParts[0] || "";
      for (let i = 1; i < dotParts.length; i++) {
        const nxt = dotParts[i];
        const curHasVal = /\d|[)\]%]|\b(m|s|N|J|W|Hz|rad|deg|const|zero)\b/.test(cur);
        const curHasRel = /[=≈≤≥<>→⇒]/.test(cur);
        const nxtIsClause = (/^[A-Za-z_₀-₉]{2,}\s*[=≈≤≥<>]/.test(nxt.trim()) || /[=≈≤≥<>].*[=≈≤≥<>]/.test(nxt) || /^[A-Z][a-z]{2,}/.test(nxt.trim())) && !/^[A-Za-z]\s*=/.test(nxt.trim());
        if (curHasRel && curHasVal && nxtIsClause) {
          clauses.push(cur);
          cur = nxt;
        } else {
          cur = `${cur} · ${nxt}`;
        }
      }
      if (cur.trim()) clauses.push(cur);
    });

    clauses.forEach((clause, cIdx) => {
      // Do NOT split on → inside a limit expression like "lim_{x→0}" or "lim x→0"
      const masked = clause
        .replace(/lim(\s*<sub>[^<]*<\/sub>|\s*_\{[^}]*\}|\s+[a-zA-Z]\s*→\s*[^\s,.;)]+)/g, (m) => m.replace(/→/g, "__APPROACHES__"));
      const arrowParts = masked.split(/\s*(?:→|⇒)\s*/).map((p) => p.replace(/__APPROACHES__/g, "→")).filter(Boolean);

      if (arrowParts.length > 1) {
        arrowParts.forEach((part, aIdx) => {
          const isLast = aIdx === arrowParts.length - 1;
          const prefix = aIdx === 0 ? "" : isLast ? "And that gives us, " : "which simplifies to, ";
          const spoken = mathToSpeech(part);
          if (spoken) {
            beats.push({
              text: endBeat(`${prefix}${spoken}`),
              tone: isLast ? "reveal" : "math",
              pauseMs: isLast ? 380 : 270,
              caption: toDisplayText(part),
            });
          }
        });
      } else {
        const isFinalClause = cIdx === clauses.length - 1 && clauses.length > 1;
        const spoken = mathToSpeech(clause);
        if (spoken) {
          beats.push({
            text: endBeat(`${cIdx > 0 ? "Next, " : ""}${spoken}`),
            tone: isFinalClause ? "reveal" : "math",
            pauseMs: 300,
            caption: toDisplayText(clause),
          });
        }
      }
    });
    return beats;
  }

  function cleanText(el) {
    if (!el) return "";
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  // Parse a lab's solutionHTML into grouped [{ heading, lines }] steps (shared by live DOM & transcript generator)
  function parseSolutionHTML(solHTML) {
    const steps = [];
    const html = String(solHTML || "");
    const blockRe = /<(p|div)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
    let pendingHeading = "";
    let m;
    while ((m = blockRe.exec(html)) !== null) {
      const attrs = m[2] || "";
      const inner = (m[3] || "").trim();
      if (!inner) continue;
      const isMono = /class\s*=\s*["'][^"']*mono-block/i.test(attrs);
      if (!isMono) {
        const disp = toDisplayText(inner);
        if (disp) {
          if (pendingHeading) {
            steps.push({ heading: `Step ${steps.length + 1}`, lines: [pendingHeading] });
          }
          pendingHeading = inner;
        }
      } else {
        const lines = inner
          .split(/<br\s*\/?>/i)
          .map((x) => x.trim())
          .filter((x) => toDisplayText(x));
        if (pendingHeading) {
          steps.push({ heading: pendingHeading, lines });
          pendingHeading = "";
        } else {
          lines.forEach((ln) => steps.push({ heading: `Step ${steps.length + 1}`, lines: [ln] }));
        }
      }
    }
    if (pendingHeading) {
      steps.push({ heading: `Step ${steps.length + 1}`, lines: [pendingHeading] });
    }
    return steps;
  }

  // Parse predictionsGrid HTML into [{ label, val }] pairs (shared by transcript generator)
  function parsePredictionsHTML(predHTML) {
    const results = [];
    const html = String(predHTML || "");
    const itemRe = /<div\b[^>]*class\s*=\s*["'][^"']*(?:pred-box|pred-item)[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi;
    let m;
    while ((m = itemRe.exec(html)) !== null) {
      const inner = m[1];
      const lblM = inner.match(/<span\b[^>]*class\s*=\s*["'][^"']*pred-label[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
      const valM = inner.match(/<span\b[^>]*class\s*=\s*["'][^"']*(?:pred-value|pred-val)[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
      if (lblM && valM) {
        const label = lblM[1].trim();
        const val = valM[1].trim();
        if (toDisplayText(label) && toDisplayText(val)) results.push({ label, val });
      }
    }
    return results;
  }

  // Build clean storyboard + plain-English transcript from any live problem section
  function buildLessonFromSpec({ code, diff, title, courseBadge, promptPs, params, eqLines, results, steps, snapshotImg }) {
    const isCalc = /calc/i.test(courseBadge || "");
    const dispTitle = toDisplayText(title);
    const dispEqLines = eqLines.map((e) => toDisplayText(e)).filter(Boolean);
    const eqTextDisp = dispEqLines.join(" · ");
    const eqTextRaw = eqLines.join(" ; ");
    const promptDisp = promptPs.map((p) => toDisplayText(p)).filter(Boolean);
    const promptSummaryRaw = promptPs.join(" ");
    const promptSummaryDisp = promptDisp.join(" ");
    const dispParams = params.map((p) => ({ label: toDisplayText(p.label), val: toDisplayText(p.val), rawLabel: p.label, rawVal: p.val }));
    const dispResults = results.map((r) => ({ label: toDisplayText(r.label), val: toDisplayText(r.val), rawLabel: r.label, rawVal: r.val }));
    const scenes = [];

    // Scene 1: Setup & Given Numbers
    const introBeats = [
      { text: endBeat(`Hey! Let's walk through ${mathToSpeech(title)} together`), tone: "hook", pauseMs: 340, caption: dispTitle },
    ];
    if (dispParams.length) {
      introBeats.push({ text: "First, let's check the exact numbers we are given.", tone: "guide", pauseMs: 280, caption: "Checking our given numbers..." });
      dispParams.slice(0, 5).forEach((pr, idx) => {
        const connector = idx === Math.min(dispParams.length, 5) - 1 && dispParams.length > 1 ? "And " : "";
        introBeats.push({
          text: endBeat(`${connector}${mathToSpeech(pr.rawLabel)} is ${mathToSpeech(pr.rawVal)}`),
          tone: "math",
          pauseMs: 260,
          caption: `Given: ${pr.label} = ${pr.val}`,
        });
      });
      introBeats.push({ text: "Got those numbers? Great. Let's set up our game plan.", tone: "warm", pauseMs: 380, caption: dispParams.map((p) => `${p.label} = ${p.val}`).join(" · ") });
    } else if (promptSummaryRaw) {
      introBeats.push({ text: endBeat(mathToSpeech(promptSummaryRaw)), tone: "guide", pauseMs: 360, caption: promptSummaryDisp.slice(0, 140) });
    }

    scenes.push({
      tag: "SCENE 1 · GIVEN NUMBERS",
      heading: dispTitle,
      type: "intro",
      promptLines: promptDisp,
      params: dispParams,
      snapshotImg,
      beats: introBeats,
      narration: introBeats.map((b) => b.text).join(" "),
      caption: `Given: ${dispParams.length ? dispParams.map((p) => `${p.label} = ${p.val}`).join(" · ") : promptSummaryDisp.slice(0, 140)}`,
    });

    // Scene 2: Formula & Game Plan
    if (eqTextDisp) {
      const formBeats = [
        { text: "Now pause for a second, and pick the right relationship first.", tone: "think", pauseMs: 340, caption: "Choosing the key relationship..." },
        { text: endBeat(`Our key formula here is: ${mathToSpeech(eqTextRaw)}`), tone: "formula", pauseMs: 420, caption: `Key Formula: ${eqTextDisp}` },
        { text: "Once you see that formula, the rest falls right into place. Let's plug in our numbers.", tone: "hook", pauseMs: 320, caption: `Key Formula: ${eqTextDisp}` },
      ];
      scenes.push({
        tag: "SCENE 2 · KEY FORMULA",
        heading: "Strategy & Governing Equation",
        type: "formula",
        formulaLines: dispEqLines.length ? dispEqLines : [eqTextDisp],
        params: dispParams,
        beats: formBeats,
        narration: formBeats.map((b) => b.text).join(" "),
        caption: `Key Formula: ${eqTextDisp}`,
      });
    }

    // Scenes 3..N: Step-by-Step Math (non-repeating natural transitions!)
    const midOpeners = [
      "Nice! Now let's handle the next step.",
      "Looking good. Moving right along.",
      "Next up, let's keep going.",
      "Let's work through the next line.",
    ];
    const prevStepsAccum = [];
    steps.forEach((stItem, idx) => {
      const stepNum = idx + 1;
      const dispHeading = toDisplayText(stItem.heading);
      const dispLines = stItem.lines.map((l) => toDisplayText(l)).filter(Boolean);
      const isGenericHeading = /^step\s*\d+$/i.test(dispHeading.trim());
      const stepBeats = [];

      if (isGenericHeading) {
        let opener;
        if (idx === 0) opener = "Alright, let's jump into step one.";
        else if (idx === steps.length - 1 && steps.length >= 3) opener = "Almost at the finish line! One final calculation here.";
        else opener = midOpeners[(idx - 1) % midOpeners.length];
        stepBeats.push({
          text: opener,
          tone: idx === 0 ? "hook" : "guide",
          pauseMs: 280,
          caption: `Step ${stepNum}: ${dispLines[0] || ""}`,
        });
      } else {
        const cleanHeadRaw = String(stItem.heading || "").replace(/^\s*(?:<[^>]+>)*\s*\d+\.\s*/, "");
        stepBeats.push({
          text: endBeat(`Now for step ${stepNum}: ${mathToSpeech(cleanHeadRaw)}`),
          tone: "think",
          pauseMs: 320,
          caption: dispHeading,
        });
      }
      stItem.lines.forEach((ln) => {
        stepBeats.push(...splitMathIntoBeats(ln));
      });

      scenes.push({
        tag: `CALCULATION · STEP ${stepNum} OF ${steps.length}`,
        heading: dispHeading,
        type: "step",
        stepIndex: idx,
        prevSteps: prevStepsAccum.slice(-2),
        currentLines: dispLines,
        beats: stepBeats,
        narration: stepBeats.map((b) => b.text).join(" "),
        caption: `${isGenericHeading ? "" : dispHeading + " — "}${dispLines.join(" · ")}`,
      });
      prevStepsAccum.push({ heading: dispHeading, lines: dispLines });
    });

    // Final Scene: Boxed Answer & Practice Prompt
    const outroBeats = [
      { text: "And there we go! Let's box up our final answer.", tone: "reveal", pauseMs: 340, caption: "Boxed Final Answer" },
    ];
    if (dispResults.length) {
      dispResults.slice(0, 4).forEach((r, idx) => {
        outroBeats.push({
          text: endBeat(`${idx > 0 ? "And " : ""}${mathToSpeech(r.rawLabel)} comes out to ${mathToSpeech(r.rawVal)}`),
          tone: idx === Math.min(dispResults.length, 4) - 1 ? "reveal" : "math",
          pauseMs: 300,
          caption: `${r.label} = ${r.val}`,
        });
      });
    }
    outroBeats.push({
      text: "Want to test yourself? Tweak any slider or click New Numbers, then open this video again to walk through fresh numbers!",
      tone: "warm",
      pauseMs: 240,
      caption: dispResults.length
        ? `Final Answer: ${dispResults.map((r) => `${r.label} = ${r.val}`).join("  ·  ")}`
        : "Walkthrough complete! Change any number or click New Numbers to practice.",
    });

    scenes.push({
      tag: "FINAL ANSWER & RECAP",
      heading: "Final Result & Next Challenge",
      type: "outro",
      results: dispResults,
      snapshotImg,
      beats: outroBeats,
      narration: outroBeats.map((b) => b.text).join(" "),
      caption: dispResults.length
        ? `Final Answer: ${dispResults.map((r) => `${r.label} = ${r.val}`).join("  ·  ")}`
        : "Walkthrough complete! Change any number or click New Numbers to practice.",
    });

    let totalDur = 0;
    scenes.forEach((sc) => {
      const words = sc.narration.split(/\s+/).filter(Boolean).length;
      const pauseSec = sc.beats.reduce((acc, b) => acc + (b.pauseMs || 240) / 1000, 0);
      sc.estDuration = Math.max(4.0, Math.min(18.0, words / 2.3 + pauseSec + 0.8));
      sc.startTime = totalDur;
      totalDur += sc.estDuration;
    });

    return { code, diff, title: dispTitle, courseBadge, isCalc, scenes, totalDur };
  }

  // Extract structured lesson data right from the live DOM section so it ALWAYS matches exact current numbers!
  function extractLessonData(sectionEl) {
    const header = sectionEl.querySelector(".problem-header");
    const badges = Array.from(sectionEl.querySelectorAll(".badge-row .badge")).map((b) => cleanText(b));
    const code = cleanText(sectionEl.querySelector(".badge-mono")) || "STEM";
    const diff = cleanText(sectionEl.querySelector(".diff-indicator")) || "Medium";
    const titleEl = header ? header.querySelector("h2") : null;
    const title = (titleEl && titleEl.innerHTML) ? titleEl.innerHTML : "Interactive Walkthrough";
    const courseBadge = badges[0] || "STEMinAction";

    const promptPs = Array.from(sectionEl.querySelectorAll(".problem-prompt p"))
      .map((p) => p.innerHTML || "")
      .filter((h) => toDisplayText(h));

    const params = [];
    sectionEl.querySelectorAll(".slider-group, .control-group").forEach((grp) => {
      const labelEl = grp.querySelector("label");
      const label = labelEl ? (labelEl.innerHTML || "") : "";
      const numInput = grp.querySelector("input[type='number']");
      const sel = grp.querySelector("select");
      const unitEl = grp.querySelector(".value-unit, .input-pill span");
      const monoPill = grp.querySelector(".mono-pill");
      if (!toDisplayText(label)) return;
      if (numInput) {
        const u = unitEl ? (unitEl.innerHTML || cleanText(unitEl)) : "";
        params.push({ label, val: `${numInput.value}${toDisplayText(u) ? " " + u : ""}` });
      } else if (sel) {
        params.push({ label, val: monoPill ? monoPill.innerHTML : sel.options[sel.selectedIndex]?.text || sel.value });
      }
    });

    const eqLines = Array.from(sectionEl.querySelectorAll(".equation-box .eq-line, .equation-box .equation-line"))
      .map((e) => e.innerHTML || "")
      .filter((h) => toDisplayText(h));
    if (!eqLines.length) {
      const eqBox = sectionEl.querySelector(".equation-box");
      if (eqBox && toDisplayText(eqBox.innerHTML)) eqLines.push(eqBox.innerHTML);
    }

    const results = [];
    sectionEl.querySelectorAll(".predictions-grid .pred-box, .predictions-grid .pred-item").forEach((box) => {
      const lblEl = box.querySelector(".pred-label");
      const valEl = box.querySelector(".pred-value, .pred-val");
      const lbl = lblEl ? lblEl.innerHTML : "";
      const val = valEl ? valEl.innerHTML : "";
      if (toDisplayText(lbl) && toDisplayText(val)) results.push({ label: lbl, val });
    });

    const solBody = sectionEl.querySelector(".solution-body");
    const steps = solBody ? parseSolutionHTML(solBody.innerHTML || "") : [];

    if (!steps.length && eqLines.length) {
      steps.push({ heading: "Core Formula & Substitution", lines: [eqLines.join(" ; ")] });
    }

    let snapshotImg = null;
    const srcCanvas = sectionEl.querySelector("canvas");
    if (srcCanvas && srcCanvas.width > 0 && srcCanvas.height > 0) {
      try {
        const img = new Image();
        img.src = srcCanvas.toDataURL("image/png");
        snapshotImg = img;
      } catch {
        snapshotImg = null;
      }
    }

    return buildLessonFromSpec({ code, diff, title, courseBadge, promptPs, params, eqLines, results, steps, snapshotImg });
  }

  // Build reusable Modal DOM once (with built-in Siri Voice picker + live Plain-English Transcript drawer!)
  function createModal() {
    const backdrop = document.createElement("div");
    backdrop.id = "stemVideoModal";
    backdrop.className = "video-modal-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Step-by-Step Siri Voice Walkthrough Video");

    backdrop.innerHTML = `
      <div class="video-modal-card">
        <div class="video-modal-top">
          <div class="video-modal-title-row">
            <span class="video-live-dot" aria-hidden="true"></span>
            <span class="video-modal-brand">STEMinAction Video Tutor</span>
            <span class="badge badge-mono" id="vidCodeBadge">P1-KIN-01</span>
            <span class="badge" id="vidDiffBadge">Medium</span>
          </div>
          <div class="video-top-right">
            <button type="button" class="vid-btn" id="vidTranscriptBtn" aria-expanded="false">📄 Transcript</button>
            <button type="button" class="video-close-btn" id="vidCloseBtn" aria-label="Close video walkthrough">✕</button>
          </div>
        </div>

        <div class="video-stage-wrap">
          <canvas id="vidCanvas" width="960" height="540" aria-label="Animated chalkboard step-by-step math lesson"></canvas>
          <div class="video-captions" id="vidCaptions" aria-live="polite"></div>
          <div class="video-transcript-drawer" id="vidTranscriptDrawer" hidden></div>
        </div>

        <div class="video-timeline-wrap">
          <div class="video-timeline-bar" id="vidTimelineBar" role="slider" aria-label="Video progress" tabindex="0">
            <div class="video-timeline-fill" id="vidTimelineFill"></div>
            <div class="video-timeline-ticks" id="vidTimelineTicks"></div>
          </div>
          <div class="video-time-row">
            <span id="vidSceneLabel">Scene 1 / 5</span>
            <span id="vidClock">0:00 / 0:30</span>
          </div>
        </div>

        <div class="video-controls-bar">
          <div class="video-transport">
            <button type="button" class="vid-btn" id="vidPrevBtn" title="Previous Step">⏮ Prev</button>
            <button type="button" class="vid-btn vid-btn-primary" id="vidPlayBtn">▶ Play</button>
            <button type="button" class="vid-btn" id="vidNextBtn" title="Next Step">Next ⏭</button>
            <button type="button" class="vid-btn" id="vidReplayBtn" title="Restart Video">↻</button>
          </div>
          <div class="video-audio-opts">
            <label class="vid-speed-wrap">
              <span>Voice</span>
              <select id="vidVoiceSel" aria-label="Siri or device voice"></select>
            </label>
            <label class="vid-speed-wrap">
              <span>Speed</span>
              <select id="vidSpeedSel" aria-label="Narration speed">
                <option value="0.85">0.85×</option>
                <option value="1" selected>1.0×</option>
                <option value="1.15">1.15×</option>
                <option value="1.3">1.3×</option>
              </select>
            </label>
            <button type="button" class="vid-btn" id="vidMuteBtn" aria-pressed="false">🔊 Voice On</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? "0" : ""}${r}`;
  }

  function drawWrappedText(ctx, text, x, y, maxW, lineH, maxLines = 4) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    const lines = [];
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
        if (lines.length >= maxLines) break;
      } else {
        line = test;
      }
    }
    if (line && lines.length < maxLines) lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
    return lines.length * lineH;
  }

  function initPlayer() {
    const modal = createModal();
    const canvas = document.getElementById("vidCanvas");
    const ctx = canvas.getContext("2d");
    const els = {
      codeBadge: document.getElementById("vidCodeBadge"),
      diffBadge: document.getElementById("vidDiffBadge"),
      closeBtn: document.getElementById("vidCloseBtn"),
      transcriptBtn: document.getElementById("vidTranscriptBtn"),
      transcriptDrawer: document.getElementById("vidTranscriptDrawer"),
      captions: document.getElementById("vidCaptions"),
      timelineBar: document.getElementById("vidTimelineBar"),
      timelineFill: document.getElementById("vidTimelineFill"),
      timelineTicks: document.getElementById("vidTimelineTicks"),
      sceneLabel: document.getElementById("vidSceneLabel"),
      clock: document.getElementById("vidClock"),
      prevBtn: document.getElementById("vidPrevBtn"),
      playBtn: document.getElementById("vidPlayBtn"),
      nextBtn: document.getElementById("vidNextBtn"),
      replayBtn: document.getElementById("vidReplayBtn"),
      voiceSel: document.getElementById("vidVoiceSel"),
      speedSel: document.getElementById("vidSpeedSel"),
      muteBtn: document.getElementById("vidMuteBtn"),
    };

    const st = {
      open: false,
      lesson: null,
      sceneIdx: 0,
      sceneElapsed: 0,
      playing: false,
      muted: false,
      speed: 1.0,
      selectedVoiceName: "",
      speaking: false,
      inPauseBeat: false,
      activeCaption: "",
      speechFinished: false,
      lastTs: null,
      rafId: null,
      speechToken: 0,
      pauseTimer: null,
    };

    function setupDPI() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = VIDEO_W * dpr;
      canvas.height = VIDEO_H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Prioritize Apple Siri voices first! (Siri Voice 1–5, Aaron, Nicky, Ava, Zoe, Enhanced/Premium, Samantha)
    function scoreSiriVoice(v) {
      const name = v.name || "";
      const lang = v.lang || "";
      if (!/^en/i.test(lang)) return -1000;
      let score = /en[-_]?us/i.test(lang) ? 40 : /en[-_]?(gb|au|ca)/i.test(lang) ? 25 : 10;
      if (/\bsiri\b/i.test(name)) score += 300;
      if (/\b(aaron|nicky|ava|zoe|evan|allison|stephanie)\b/i.test(name)) score += 140;
      if (/premium|enhanced|natural|neural|online/i.test(name)) score += 120;
      if (/google us english|aria|jenny|guy|samantha|daniel|karen|moira|tessa|serena/i.test(name)) score += 60;
      if (/zarvox|trinoids|bells|bubbles|boing|cellos|albert|bad news|bahh|good news|jester|organ|superstar|whisper|wobble|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(name)) score -= 500;
      return score;
    }

    function getRankedVoices() {
      if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return [];
      const all = window.speechSynthesis.getVoices() || [];
      return all
        .filter((v) => /^en/i.test(v.lang || "") && scoreSiriVoice(v) > -50)
        .sort((a, b) => scoreSiriVoice(b) - scoreSiriVoice(a));
    }

    function populateVoices() {
      if (!els.voiceSel) return;
      const ranked = getRankedVoices().slice(0, 14);
      els.voiceSel.innerHTML = "";
      if (!ranked.length) {
        const opt = document.createElement("option");
        opt.value = "";
        opt.textContent = "System Default";
        els.voiceSel.appendChild(opt);
        return;
      }
      ranked.forEach((v, idx) => {
        const opt = document.createElement("option");
        opt.value = v.name;
        const isSiri = /\bsiri\b/i.test(v.name);
        opt.textContent = `${isSiri ? "★ " : ""}${v.name.replace(/Microsoft |Google |Apple /g, "").slice(0, 24)}`;
        if (st.selectedVoiceName ? v.name === st.selectedVoiceName : idx === 0) {
          opt.selected = true;
          st.selectedVoiceName = v.name;
        }
        els.voiceSel.appendChild(opt);
      });
    }

    populateVoices();
    if (window.speechSynthesis && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    function pickVoice() {
      const ranked = getRankedVoices();
      if (!ranked.length) return null;
      if (st.selectedVoiceName) {
        const chosen = ranked.find((v) => v.name === st.selectedVoiceName);
        if (chosen) return chosen;
      }
      return ranked[0];
    }

    function stopSpeech() {
      st.speechToken += 1;
      st.speaking = false;
      st.inPauseBeat = false;
      st.speechFinished = false;
      if (st.pauseTimer) {
        clearTimeout(st.pauseTimer);
        st.pauseTimer = null;
      }
      if (window.speechSynthesis && window.speechSynthesis.cancel) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    }

    function speakScene(scene) {
      stopSpeech();
      st.activeCaption = scene.caption || "";
      if (st.muted || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        st.speaking = false;
        st.speechFinished = true;
        return;
      }
      const token = st.speechToken;
      const beats = (scene.beats && scene.beats.length)
        ? scene.beats
        : [{ text: scene.narration, tone: "guide", pauseMs: 280, caption: scene.caption }];

      st.speechFinished = false;

      function playBeat(idx) {
        if (token !== st.speechToken || !st.playing || st.muted) return;
        if (idx >= beats.length) {
          st.speaking = false;
          st.inPauseBeat = false;
          st.speechFinished = true;
          return;
        }

        const beat = beats[idx];
        const profile = TONES[beat.tone] || TONES.guide;
        if (beat.text) {
          st.activeCaption = beat.text;
          els.captions.textContent = beat.text;
        }

        try {
          const utt = new SpeechSynthesisUtterance(beat.text);
          const voice = pickVoice();
          if (voice) utt.voice = voice;
          utt.lang = (voice && voice.lang) || "en-US";
          // Expressive tone shifts + subtle natural pitch variation between phrases
          const jitter = ((idx % 3) - 1) * 0.025;
          utt.pitch = Math.max(0.8, Math.min(1.3, profile.pitch + jitter));
          utt.rate = Math.max(0.7, Math.min(1.5, profile.rate * st.speed));

          let settled = false;
          const finishBeat = () => {
            if (settled || token !== st.speechToken) return;
            settled = true;
            st.speaking = false;
            st.inPauseBeat = true;
            const gap = Math.round((beat.pauseMs || 260) / st.speed);
            st.pauseTimer = setTimeout(() => {
              if (token !== st.speechToken) return;
              st.inPauseBeat = false;
              playBeat(idx + 1);
            }, gap);
          };

          utt.onstart = () => {
            if (token === st.speechToken) {
              st.speaking = true;
              st.inPauseBeat = false;
            }
          };
          utt.onend = finishBeat;
          utt.onerror = finishBeat;

          st.speaking = true;
          st.inPauseBeat = false;
          window.speechSynthesis.speak(utt);
        } catch {
          st.speaking = false;
          st.speechFinished = true;
        }
      }

      playBeat(0);
    }

    function renderTranscriptDrawer() {
      if (!els.transcriptDrawer || !st.lesson) return;
      els.transcriptDrawer.innerHTML = st.lesson.scenes
        .map((sc, i) => `
          <div class="transcript-scene${i === st.sceneIdx ? " active" : ""}">
            <div class="transcript-tag">${sc.tag}</div>
            <p>${sc.beats.map((b) => b.text).join(" ")}</p>
          </div>
        `)
        .join("");
    }

    function renderTicks() {
      els.timelineTicks.innerHTML = "";
      if (!st.lesson) return;
      st.lesson.scenes.forEach((sc, i) => {
        if (i === 0) return;
        const pct = (sc.startTime / Math.max(1, st.lesson.totalDur)) * 100;
        const tick = document.createElement("span");
        tick.className = "video-tick";
        tick.style.left = `${pct}%`;
        els.timelineTicks.appendChild(tick);
      });
    }

    function updateChrome() {
      if (!st.lesson) return;
      const sc = st.lesson.scenes[st.sceneIdx];
      const dur = sc.estDuration / st.speed;
      const sceneFrac = Math.min(1, st.sceneElapsed / Math.max(0.5, dur));
      const overallTime = sc.startTime + sceneFrac * sc.estDuration;
      const pct = Math.min(100, (overallTime / Math.max(1, st.lesson.totalDur)) * 100);

      els.timelineFill.style.width = `${pct}%`;
      els.sceneLabel.textContent = `Step ${st.sceneIdx + 1} / ${st.lesson.scenes.length} · ${sc.tag}`;
      els.clock.textContent = `${formatClock(overallTime / st.speed)} / ${formatClock(st.lesson.totalDur / st.speed)}`;
      els.captions.textContent = st.activeCaption || sc.narration;
      els.playBtn.textContent = st.playing ? "❚❚ Pause" : "▶ Play";
      els.muteBtn.textContent = st.muted ? "🔇 Captions Only" : "🔊 Voice On";
      els.muteBtn.setAttribute("aria-pressed", String(st.muted));
    }

    function drawFrame() {
      if (!st.lesson) return;
      const sc = st.lesson.scenes[st.sceneIdx];
      const accent = st.lesson.isCalc ? "#fb923c" : "#60a5fa";
      const accentSoft = st.lesson.isCalc ? "rgba(251,146,60,0.16)" : "rgba(96,165,250,0.16)";
      const dur = sc.estDuration / st.speed;
      const p = Math.min(1, st.sceneElapsed / Math.max(0.6, dur));
      const ease = 1 - Math.pow(1 - Math.min(1, st.sceneElapsed / 0.65), 3);

      const bg = ctx.createLinearGradient(0, 0, 0, VIDEO_H);
      bg.addColorStop(0, "#0b1220");
      bg.addColorStop(1, "#132038");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < VIDEO_W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, VIDEO_H); ctx.stroke();
      }
      for (let gy = 40; gy < VIDEO_H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(VIDEO_W, gy); ctx.stroke();
      }

      ctx.save();
      ctx.fillStyle = accentSoft;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(36, 26, 275, 28, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = "800 11.5px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(sc.tag, 50, 40);

      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.textAlign = "right";
      ctx.font = "700 12px 'Inter', sans-serif";
      ctx.fillText(`${st.lesson.courseBadge} · ${st.lesson.code}`, VIDEO_W - 36, 40);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = ease;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 25px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      drawWrappedText(ctx, sc.heading, 36, 70, VIDEO_W - 72, 32, 2);
      ctx.restore();

      if (sc.type === "intro") {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.roundRect(36, 146, 455, 250, 14); ctx.fill();
        if (sc.snapshotImg && sc.snapshotImg.complete && sc.snapshotImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath(); ctx.roundRect(42, 152, 443, 238, 10); ctx.clip();
          ctx.drawImage(sc.snapshotImg, 42, 152, 443, 238);
          ctx.restore();
        } else {
          ctx.fillStyle = "#334155";
          ctx.font = "600 15px 'Inter', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Live Problem Diagram", 263, 275);
        }
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "#94a3b8";
        ctx.font = "800 12px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText("GIVEN NUMBERS", 522, 150);

        const list = sc.params.slice(0, 5);
        if (list.length) {
          list.forEach((pr, idx) => {
            const reveal = Math.max(0, Math.min(1, (st.sceneElapsed - idx * 0.35) / 0.4));
            const ry = 176 + idx * 44;
            ctx.save();
            ctx.globalAlpha = 0.25 + 0.75 * reveal;
            ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
            ctx.strokeStyle = reveal > 0.8 ? accent : "rgba(148,163,184,0.25)";
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.roundRect(520, ry, 404, 36, 9); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "600 13.5px 'Inter', sans-serif";
            ctx.textBaseline = "middle";
            ctx.fillText(pr.label, 534, ry + 18);
            ctx.fillStyle = "#fde047";
            ctx.font = "800 14px 'JetBrains Mono', monospace";
            ctx.textAlign = "right";
            ctx.fillText(pr.val, 910, ry + 18);
            ctx.restore();
          });
        } else {
          ctx.fillStyle = "#e2e8f0";
          ctx.font = "500 15px 'Inter', sans-serif";
          drawWrappedText(ctx, sc.promptLines.join(" "), 522, 180, 400, 24, 8);
        }
        ctx.restore();
      } else if (sc.type === "formula") {
        ctx.save();
        ctx.fillStyle = "rgba(30, 41, 59, 0.88)";
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(66, 165, VIDEO_W - 132, 175, 16); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#fde047";
        ctx.font = "800 22px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        sc.formulaLines.slice(0, 3).forEach((ln, i) => {
          const ly = 215 + i * 44;
          drawWrappedText(ctx, ln, VIDEO_W / 2, ly, VIDEO_W - 180, 28, 2);
        });

        const sweepW = (VIDEO_W - 280) * Math.min(1, st.sceneElapsed / 1.4);
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(140, 315);
        ctx.lineTo(140 + sweepW, 315);
        ctx.stroke();
        ctx.restore();

        if (sc.params.length) {
          ctx.save();
          ctx.fillStyle = "#94a3b8";
          ctx.font = "700 13px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          const summary = sc.params.slice(0, 4).map((x) => `${x.label.split("(")[0].trim()} = ${x.val}`).join("   ·   ");
          ctx.fillText(summary, VIDEO_W / 2, 385);
          ctx.restore();
        }
      } else if (sc.type === "step") {
        let curY = 138;
        if (sc.prevSteps.length) {
          ctx.save();
          ctx.globalAlpha = 0.42;
          sc.prevSteps.forEach((ps) => {
            ctx.fillStyle = "#cbd5e1";
            ctx.font = "600 13.5px 'JetBrains Mono', monospace";
            ctx.textAlign = "left";
            ctx.fillText(`✓ ${ps.lines[0]}`, 44, curY);
            curY += 26;
          });
          ctx.restore();
          curY += 12;
        }

        ctx.save();
        const boxH = Math.min(245, 72 + sc.currentLines.length * 52);
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(40, curY, VIDEO_W - 80, boxH, 16); ctx.fill(); ctx.stroke();

        const hlX = 56 + ((VIDEO_W - 180) * p);
        const glow = ctx.createRadialGradient(hlX, curY + boxH / 2, 8, hlX, curY + boxH / 2, 120);
        glow.addColorStop(0, "rgba(253, 224, 71, 0.14)");
        glow.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = glow;
        ctx.fillRect(42, curY + 2, VIDEO_W - 84, boxH - 4);

        sc.currentLines.slice(0, 4).forEach((line, i) => {
          const lineReveal = Math.max(0, Math.min(1, (st.sceneElapsed - i * 0.55) / 0.45));
          ctx.save();
          ctx.globalAlpha = 0.2 + 0.8 * lineReveal;
          ctx.fillStyle = i === sc.currentLines.length - 1 ? "#4ade80" : "#f8fafc";
          ctx.font = "700 18.5px 'JetBrains Mono', monospace";
          ctx.textAlign = "left";
          ctx.textBaseline = "top";
          drawWrappedText(ctx, line, 62, curY + 28 + i * 52, VIDEO_W - 124, 24, 2);
          ctx.restore();
        });
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath(); ctx.roundRect(36, 146, 420, 240, 14); ctx.fill();
        if (sc.snapshotImg && sc.snapshotImg.complete && sc.snapshotImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath(); ctx.roundRect(42, 152, 408, 228, 10); ctx.clip();
          ctx.drawImage(sc.snapshotImg, 42, 152, 408, 228);
          ctx.restore();
        }
        ctx.restore();

        ctx.save();
        ctx.fillStyle = "#4ade80";
        ctx.font = "800 12.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillText("✓ BOXED FINAL ANSWERS", 486, 154);

        const resList = sc.results.slice(0, 4);
        if (resList.length) {
          resList.forEach((r, idx) => {
            const ry = 178 + idx * 54;
            ctx.fillStyle = "rgba(22, 101, 52, 0.35)";
            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.roundRect(486, ry, 438, 44, 10); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#dcfce7";
            ctx.font = "600 14px 'Inter', sans-serif";
            ctx.textBaseline = "middle";
            ctx.fillText(r.label, 502, ry + 22);
            ctx.fillStyle = "#4ade80";
            ctx.font = "800 16px 'JetBrains Mono', monospace";
            ctx.textAlign = "right";
            ctx.fillText(r.val, 910, ry + 22);
            ctx.textAlign = "left";
          });
        } else {
          ctx.fillStyle = "#dcfce7";
          ctx.font = "700 18px 'Inter', sans-serif";
          drawWrappedText(ctx, "Great job! Click New Numbers to test yourself with fresh values.", 486, 195, 425, 28, 4);
        }
        ctx.restore();
      }

      // Bottom Teacher Voice Bar
      ctx.save();
      const barY = VIDEO_H - 64;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(36, barY, 276, 40, 20); ctx.fill(); ctx.stroke();

      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(58, barY + 20, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 12px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("S", 58, barY + 21);

      const vObj = pickVoice();
      const vLabel = vObj ? vObj.name.replace(/Microsoft |Google |Apple /g, "").slice(0, 14) : "Siri Tutor";
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 12px 'Inter', sans-serif";
      ctx.textAlign = "left";
      const statusTxt = st.muted
        ? "Captions Mode"
        : !st.playing
        ? "Paused"
        : st.inPauseBeat
        ? "Taking a beat..."
        : vLabel;
      ctx.fillText(statusTxt, 80, barY + 20);

      for (let i = 0; i < 6; i++) {
        const activeWave = st.playing && !st.muted && st.speaking && !st.inPauseBeat;
        const h = activeWave ? 6 + 13 * Math.abs(Math.sin(st.sceneElapsed * 8.5 + i * 1.15)) : 4;
        ctx.fillStyle = activeWave ? "#4ade80" : "#64748b";
        ctx.fillRect(242 + i * 9, barY + 20 - h / 2, 5, h);
      }
      ctx.restore();
    }

    function goToScene(idx, autoSpeak = true) {
      if (!st.lesson) return;
      st.sceneIdx = Math.max(0, Math.min(st.lesson.scenes.length - 1, idx));
      st.sceneElapsed = 0;
      st.speechFinished = false;
      updateChrome();
      renderTranscriptDrawer();
      drawFrame();
      if (autoSpeak && st.playing) speakScene(st.lesson.scenes[st.sceneIdx]);
    }

    function tick(ts) {
      if (!st.open) return;
      if (st.lastTs === null) st.lastTs = ts;
      const dt = Math.min(0.05, (ts - st.lastTs) / 1000);
      st.lastTs = ts;

      if (st.playing && st.lesson) {
        st.sceneElapsed += dt;
        const sc = st.lesson.scenes[st.sceneIdx];
        const minDur = sc.estDuration / st.speed;
        const readyBySpeech = (st.muted || st.speechFinished) && st.sceneElapsed >= Math.min(minDur * 0.72, 2.5);
        const safetyTimeout = st.sceneElapsed >= minDur * 2.1 + 3.0;
        if (readyBySpeech || safetyTimeout) {
          if (st.sceneIdx < st.lesson.scenes.length - 1) {
            goToScene(st.sceneIdx + 1, true);
          } else {
            st.playing = false;
            stopSpeech();
          }
        }
        updateChrome();
      }

      drawFrame();
      st.rafId = requestAnimationFrame(tick);
    }

    function openVideoForSection(sectionEl) {
      populateVoices();
      st.lesson = extractLessonData(sectionEl);
      st.sceneIdx = 0;
      st.sceneElapsed = 0;
      st.playing = true;
      st.lastTs = null;
      st.open = true;

      els.codeBadge.textContent = st.lesson.code;
      els.diffBadge.textContent = st.lesson.diff;
      els.diffBadge.className = `badge diff-${st.lesson.diff.toLowerCase()}`;
      if (els.transcriptDrawer) els.transcriptDrawer.hidden = true;
      if (els.transcriptBtn) els.transcriptBtn.setAttribute("aria-expanded", "false");

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      setupDPI();
      renderTicks();
      goToScene(0, true);
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.rafId = requestAnimationFrame(tick);
    }

    function closeVideo() {
      st.open = false;
      st.playing = false;
      stopSpeech();
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.rafId = null;
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    els.closeBtn.addEventListener("click", closeVideo);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeVideo(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && st.open) closeVideo(); });

    if (els.transcriptBtn && els.transcriptDrawer) {
      els.transcriptBtn.addEventListener("click", () => {
        const nextOpen = els.transcriptDrawer.hidden;
        els.transcriptDrawer.hidden = !nextOpen;
        els.transcriptBtn.setAttribute("aria-expanded", String(nextOpen));
      });
    }

    els.playBtn.addEventListener("click", () => {
      if (!st.lesson) return;
      if (st.playing) {
        st.playing = false;
        stopSpeech();
      } else {
        if (st.sceneIdx === st.lesson.scenes.length - 1 && st.sceneElapsed >= (st.lesson.scenes[st.sceneIdx].estDuration / st.speed) * 0.7) {
          st.sceneIdx = 0;
          st.sceneElapsed = 0;
        }
        st.playing = true;
        speakScene(st.lesson.scenes[st.sceneIdx]);
      }
      updateChrome();
    });

    els.prevBtn.addEventListener("click", () => goToScene(st.sceneIdx - 1, st.playing));
    els.nextBtn.addEventListener("click", () => goToScene(st.sceneIdx + 1, st.playing));
    els.replayBtn.addEventListener("click", () => { st.playing = true; goToScene(0, true); });

    if (els.voiceSel) {
      els.voiceSel.addEventListener("change", () => {
        st.selectedVoiceName = els.voiceSel.value;
        if (st.playing && st.lesson) speakScene(st.lesson.scenes[st.sceneIdx]);
      });
    }

    els.speedSel.addEventListener("change", () => {
      st.speed = Number(els.speedSel.value) || 1.0;
      if (st.playing && st.lesson) speakScene(st.lesson.scenes[st.sceneIdx]);
      updateChrome();
    });

    els.muteBtn.addEventListener("click", () => {
      st.muted = !st.muted;
      if (st.muted) stopSpeech();
      else if (st.playing && st.lesson) speakScene(st.lesson.scenes[st.sceneIdx]);
      updateChrome();
    });

    els.timelineBar.addEventListener("click", (e) => {
      if (!st.lesson) return;
      const rect = els.timelineBar.getBoundingClientRect();
      const frac = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const targetTime = frac * st.lesson.totalDur;
      let targetIdx = 0;
      st.lesson.scenes.forEach((sc, i) => { if (targetTime >= sc.startTime) targetIdx = i; });
      goToScene(targetIdx, st.playing);
    });

    document.querySelectorAll(".sim-section .header-actions").forEach((actionsBar) => {
      if (actionsBar.querySelector(".btn-video-walkthrough")) return;
      const sectionEl = actionsBar.closest(".sim-section");
      if (!sectionEl) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-video btn-sm btn-video-walkthrough";
      btn.title = "Watch a Siri-voiced step-by-step video walkthrough for these exact numbers";
      btn.innerHTML = `<span class="vid-play-dot" aria-hidden="true">▶</span> Watch Video`;
      btn.addEventListener("click", () => openVideoForSection(sectionEl));
      actionsBar.prepend(btn);
    });

    window.STEM_VIDEO_TUTOR = {
      openVideoForSection,
      closeVideo,
      extractLessonData,
      buildLessonFromSpec,
      mathToSpeech,
      toDisplayText,
      parseSolutionHTML,
      parsePredictionsHTML,
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlayer);
  } else {
    initPlayer();
  }
})();
