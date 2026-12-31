// STEMinAction — Interactive Step-by-Step Voice Walkthrough Video Player
// Dynamically builds an animated chalkboard video lesson with live voice narration
// tailored to the EXACT current numbers on any AP Physics (Units 1–8) or AP Calculus (Units 1–10) problem!
(() => {
  const VIDEO_W = 960;
  const VIDEO_H = 540;

  // Cleanly convert visual math notation into natural spoken English for Web Speech API
  function mathToSpeech(raw) {
    let s = String(raw || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, " and ")
      .replace(/&minus;/g, " minus ")
      .replace(/&deg;/g, " degrees ")
      .replace(/&sup2;/g, " squared ")
      .replace(/&sup3;/g, " cubed ")
      .replace(/&le;/g, " is less than or equal to ")
      .replace(/&ge;/g, " is greater than or equal to ")
      .replace(/&lt;/g, " is less than ")
      .replace(/&gt;/g, " is greater than ");

    const subMap = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };
    const supMap = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
    s = s.replace(/∫([₀-₉])([⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (_, a, b) => ` the integral from ${subMap[a] || a} to ${supMap[b] || b} of `);
    s = s.replace(/∫_?([0-9a-zA-Z₀-₉−-]+)\^([0-9a-zA-Zπ∞.+−-]+)/g, " the integral from $1 to $2 of ");

    const replacements = [
      [/d²y\/dx²/g, " the second derivative of y with respect to x "],
      [/dy\/dx/g, " d y d x "],
      [/dy\/dt/g, " d y d t "],
      [/dx\/dt/g, " d x d t "],
      [/dr\/dθ/g, " d r d theta "],
      [/dV\/dt/g, " d V d t "],
      [/dA\/dt/g, " d A d t "],
      [/dh\/dt/g, " d h d t "],
      [/dP\/dt/g, " d P d t "],
      [/dT\/dt/g, " d T d t "],
      [/dW\/dt/g, " d W d t "],
      [/d\/dx/g, " the derivative with respect to x of "],
      [/d\/dt/g, " the derivative with respect to t of "],
      [/f''\(/g, " f double prime of ("],
      [/f'\(/g, " f prime of ("],
      [/g''\(/g, " g double prime of ("],
      [/g'\(/g, " g prime of ("],
      [/h'\(/g, " h prime of ("],
      [/F'\(/g, " F prime of ("],
      [/W'\(/g, " W prime of ("],
      [/f''/g, " f double prime "],
      [/f'/g, " f prime "],
      [/g'/g, " g prime "],
      [/x'/g, " x prime "],
      [/y'/g, " y prime "],
      [/f⁻¹/g, " f inverse "],
      [/lim_\{([^}]+)\}/g, " the limit as $1 of "],
      [/\blim\b/g, " the limit "],
      [/\bm\/s²|\bm\/s\^2/g, " meters per second squared "],
      [/\bm\/s\b/g, " meters per second "],
      [/\brad\/s²|\brad\/s\^2/g, " radians per second squared "],
      [/\brad\/s\b/g, " radians per second "],
      [/\bkg\/m³/g, " kilograms per cubic meter "],
      [/\bkg·m\/s/g, " kilogram meters per second "],
      [/\bkg·m²\/s/g, " kilogram meters squared per second "],
      [/\bkg·m²/g, " kilogram meters squared "],
      [/\bN·m\b/g, " newton meters "],
      [/\bN·s\b/g, " newton seconds "],
      [/\bN\/m\b/g, " newtons per meter "],
      [/\bkPa\b/g, " kilopascals "],
      [/\bkN\b/g, " kilonewtons "],
      [/\bkm\/s\b/g, " kilometers per second "],
      [/\bft\/s\b/g, " feet per second "],
      [/\bgal\/hr\b/g, " gallons per hour "],
      [/\bcm³\/s\b/g, " cubic centimeters per second "],
      [/\bm³\/min\b/g, " cubic meters per minute "],
      [/v₀ₓ/g, " v naught x "],
      [/v₀ᵧ/g, " v naught y "],
      [/v₀/g, " v naught "],
      [/x₀/g, " x naught "],
      [/y₀/g, " y naught "],
      [/ω₀/g, " omega naught "],
      [/P₀/g, " P naught "],
      [/vₓ/g, " v x "],
      [/vᵧ/g, " v y "],
      [/F_N/g, " normal force "],
      [/F_T/g, " tension "],
      [/F_g/g, " gravity "],
      [/F_b/g, " buoyant force "],
      [/F_app/g, " applied force "],
      [/f_s,max|f_s/g, " static friction "],
      [/f_k/g, " kinetic friction "],
      [/μ_s|μₛ/g, " mu s "],
      [/μ_k|μₖ/g, " mu k "],
      [/U_g/g, " gravitational potential energy "],
      [/U_s/g, " spring potential energy "],
      [/E_th/g, " thermal energy "],
      [/K_rot/g, " rotational kinetic energy "],
      [/K_trans/g, " translational kinetic energy "],
      [/H_max|Hmax/g, " maximum height "],
      [/v_max/g, " v max "],
      [/a_max/g, " a max "],
      [/v_cm/g, " center of mass velocity "],
      [/a_c/g, " centripetal acceleration "],
      [/sin\(/g, " sine of ("],
      [/cos\(/g, " cosine of ("],
      [/tan\(/g, " tangent of ("],
      [/arctan\(/g, " arc tangent of ("],
      [/arcsin\(/g, " arc sine of ("],
      [/sec²/g, " secant squared "],
      [/\bln\(/g, " natural log of ("],
      [/eˣ/g, " e to the x "],
      [/e\^/g, " e to the power of "],
      [/∫/g, " the integral of "],
      [/Σ/g, " the sum of "],
      [/√\(/g, " the square root of ("],
      [/√/g, " square root of "],
      [/Δ/g, " delta "],
      [/π/g, " pi "],
      [/θ/g, " theta "],
      [/ω/g, " omega "],
      [/α/g, " alpha "],
      [/τ/g, " tau "],
      [/ρ/g, " rho "],
      [/μ/g, " mu "],
      [/∞/g, " infinity "],
      [/±/g, " plus or minus "],
      [/°/g, " degrees "],
      [/²/g, " squared "],
      [/³/g, " cubed "],
      [/⁴/g, " to the fourth "],
      [/⁰/g, "0"], [/¹/g, "1"], [/⁵/g, "5"], [/⁶/g, "6"], [/⁷/g, "7"], [/⁸/g, "8"], [/⁹/g, "9"],
      [/₀/g, "0"], [/₁/g, "1"], [/₂/g, "2"], [/₃/g, "3"], [/₄/g, "4"], [/₅/g, "5"], [/₆/g, "6"], [/₇/g, "7"], [/₈/g, "8"], [/₉/g, "9"],
      [/⁻¹/g, " to the negative one "],
      [/⁻²/g, " to the negative two "],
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
      [/×/g, " times "],
      [/·/g, " times "],
      [/−/g, " minus "],
      [/\+/g, " plus "],
      [/\//g, " divided by "],
      [/=/g, " equals "],
      [/(\d)\s+m\b/g, "$1 meters"],
      [/(\d)\s+s\b/g, "$1 seconds"],
      [/(\d)\s+kg\b/g, "$1 kilograms"],
      [/(\d)\s+N\b/g, "$1 newtons"],
      [/(\d)\s+J\b/g, "$1 joules"],
      [/\bdx\b/g, " d x "],
      [/\bdy\b/g, " d y "],
      [/\bdt\b/g, " d t "],
      [/\bdθ\b/g, " d theta "],
      [/\s*✓\s*/g, " confirmed. "],
      [/\[BC\]/g, " AP Calculus B C. "],
      [/\s+/g, " "],
    ];

    for (const [re, rep] of replacements) {
      s = s.replace(re, rep);
    }
    return s.replace(/\(\s*/g, " ").replace(/\s*\)/g, " ").replace(/\s+/g, " ").trim();
  }

  function cleanText(el) {
    if (!el) return "";
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  // Genuine Neural Human Voices powered by Kokoro-82M (StyleTTS-2, 100% client-side, cached once)
  const KOKORO_VOICES = [
    { id: "kokoro:af_heart",   label: "★ Heart (HD Human · US F)" },
    { id: "kokoro:af_bella",   label: "★ Bella (HD Human · US F)" },
    { id: "kokoro:am_michael", label: "★ Michael (HD Human · US M)" },
    { id: "kokoro:am_fenrir",  label: "★ Fenrir (HD Human · US M)" },
    { id: "kokoro:bf_emma",    label: "★ Emma (HD Human · UK F)" },
    { id: "kokoro:bm_george",  label: "★ George (HD Human · UK M)" },
  ];

  // Expressive prosody tone presets (pitch + rate offsets for human-like cadence)
  const TONES = {
    hook:    { pitch: 1.09, rate: 1.03 }, // warm, upbeat opener
    guide:   { pitch: 1.02, rate: 0.99 }, // friendly conversational guide
    think:   { pitch: 0.95, rate: 0.92 }, // thoughtful pause-setter before key idea
    formula: { pitch: 0.93, rate: 0.89 }, // clear, deliberate pace for equations
    math:    { pitch: 1.00, rate: 0.95 }, // steady step-by-step substitution
    reveal:  { pitch: 1.13, rate: 1.01 }, // enthusiastic lift on results & final answers
    warm:    { pitch: 1.06, rate: 1.00 }, // encouraging closing voice
  };

  // Split a visual math line into expressive spoken beats with natural micro-pauses
  function splitMathIntoBeats(rawLine) {
    const beats = [];
    // Split clauses separated by middle-dot "·" or ";"
    const clauses = String(rawLine || "").split(/\s*[·;]\s*/).filter(Boolean);
    clauses.forEach((clause, cIdx) => {
      // Split right before an arrow (→ or ⇒) so the result gets a tiny pause + enthusiastic lift!
      const arrowParts = clause.split(/\s*(?:→|⇒)\s*/).filter(Boolean);
      if (arrowParts.length > 1) {
        arrowParts.forEach((part, aIdx) => {
          const isLast = aIdx === arrowParts.length - 1;
          const prefix = aIdx === 0 ? "" : isLast ? "and that gives us, " : "which simplifies to, ";
          beats.push({
            text: `${prefix}${mathToSpeech(part)}`,
            tone: isLast ? "reveal" : "math",
            pauseMs: isLast ? 360 : 250,
            caption: part.trim(),
          });
        });
      } else {
        const isFinalClause = cIdx === clauses.length - 1 && clauses.length > 1;
        beats.push({
          text: `${cIdx > 0 ? "Next, " : ""}${mathToSpeech(clause)}`,
          tone: isFinalClause ? "reveal" : "math",
          pauseMs: 280,
          caption: clause.trim(),
        });
      }
    });
    return beats;
  }

  // Extract structured lesson data right from the live DOM section so it ALWAYS matches exact current numbers!
  function extractLessonData(sectionEl) {
    const header = sectionEl.querySelector(".problem-header");
    const badges = Array.from(sectionEl.querySelectorAll(".badge-row .badge")).map((b) => cleanText(b));
    const code = cleanText(sectionEl.querySelector(".badge-mono")) || "STEM";
    const diff = cleanText(sectionEl.querySelector(".diff-indicator")) || "Medium";
    const title = cleanText(header ? header.querySelector("h2") : null) || "Interactive Walkthrough";
    const courseBadge = badges[0] || "STEMinAction";
    const isCalc = /calc/i.test(courseBadge);

    // Prompt paragraphs
    const promptPs = Array.from(sectionEl.querySelectorAll(".problem-prompt p"))
      .map((p) => cleanText(p))
      .filter(Boolean);
    const promptSummary = promptPs.join(" ");

    // Live exact parameter values (supports both .slider-group and .control-group)
    const params = [];
    sectionEl.querySelectorAll(".slider-group, .control-group").forEach((grp) => {
      const labelEl = grp.querySelector("label");
      const label = cleanText(labelEl);
      const numInput = grp.querySelector("input[type='number']");
      const sel = grp.querySelector("select");
      const unitEl = grp.querySelector(".value-unit, .input-pill span");
      const monoPill = grp.querySelector(".mono-pill");
      if (!label) return;
      if (numInput) {
        const u = cleanText(unitEl);
        params.push({ label, val: `${numInput.value}${u ? " " + u : ""}` });
      } else if (sel) {
        params.push({ label, val: monoPill ? cleanText(monoPill) : sel.options[sel.selectedIndex]?.text || sel.value });
      }
    });

    // Live equation box
    const eqLines = Array.from(sectionEl.querySelectorAll(".equation-box .eq-line, .equation-box .equation-line"))
      .map((e) => cleanText(e))
      .filter(Boolean);
    const eqText = eqLines.length ? eqLines.join("  ·  ") : cleanText(sectionEl.querySelector(".equation-box"));

    // Live predicted key answers (supports both .pred-box and .pred-item)
    const results = [];
    sectionEl.querySelectorAll(".predictions-grid .pred-box, .predictions-grid .pred-item").forEach((box) => {
      const lbl = cleanText(box.querySelector(".pred-label"));
      const val = cleanText(box.querySelector(".pred-value, .pred-val"));
      if (lbl && val) results.push({ label: lbl, val });
    });

    // Parse step-by-step solution into clean chalk steps!
    const solBody = sectionEl.querySelector(".solution-body");
    const steps = [];
    if (solBody) {
      const children = Array.from(solBody.children);
      let pendingHeading = "";
      children.forEach((child) => {
        const isMono = child.classList.contains("mono-block");
        if (!isMono) {
          const txt = cleanText(child);
          if (txt) pendingHeading = txt;
        } else {
          // Split <br> lines cleanly
          const htmlLines = child.innerHTML.split(/<br\s*\/?>/i);
          const cleanLines = htmlLines
            .map((hl) => {
              const tmp = document.createElement("div");
              tmp.innerHTML = hl;
              return cleanText(tmp);
            })
            .filter(Boolean);
          if (pendingHeading) {
            steps.push({ heading: pendingHeading, lines: cleanLines });
            pendingHeading = "";
          } else {
            cleanLines.forEach((line, idx) => {
              steps.push({ heading: `Step ${steps.length + 1}`, lines: [line] });
            });
          }
        }
      });
      if (pendingHeading) {
        steps.push({ heading: `Step ${steps.length + 1}`, lines: [pendingHeading] });
      }
    }

    if (!steps.length && eqText) {
      steps.push({ heading: "Core Formula & Substitution", lines: [eqText] });
    }

    // Snapshot the live diagram canvas if present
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

    // Build storyboard scenes with natural human teacher phrasing, breathing pauses & tone shifts!
    const scenes = [];

    // Scene 1: Setup & Given Numbers
    const introBeats = [
      { text: `Hey! Let's walk through ${mathToSpeech(title)} together.`, tone: "hook", pauseMs: 320, caption: title },
    ];
    if (params.length) {
      introBeats.push({ text: "First, let's check the exact numbers we're given.", tone: "guide", pauseMs: 260, caption: "Checking our given numbers..." });
      params.slice(0, 5).forEach((pr, idx) => {
        const connector = idx === params.length - 1 && params.length > 1 ? "and " : "";
        introBeats.push({
          text: `${connector}${mathToSpeech(pr.label)} is ${mathToSpeech(pr.val)}.`,
          tone: "math",
          pauseMs: 240,
          caption: `Given: ${pr.label} = ${pr.val}`,
        });
      });
      introBeats.push({ text: "Got those locked in? Let's set up our game plan.", tone: "warm", pauseMs: 380, caption: params.map((p) => `${p.label} = ${p.val}`).join(" · ") });
    } else if (promptSummary) {
      introBeats.push({ text: mathToSpeech(promptSummary), tone: "guide", pauseMs: 360, caption: promptSummary.slice(0, 140) });
    }

    scenes.push({
      tag: "SCENE 1 · GIVEN NUMBERS",
      heading: title,
      type: "intro",
      promptLines: promptPs,
      params,
      snapshotImg,
      beats: introBeats,
      narration: introBeats.map((b) => b.text).join(" "),
      caption: `Given: ${params.length ? params.map((p) => `${p.label} = ${p.val}`).join(" · ") : promptSummary.slice(0, 140)}`,
    });

    // Scene 2: Formula & Game Plan (if equation box exists)
    if (eqText) {
      const formBeats = [
        { text: "Now, before doing any heavy math, pause and pick the right relationship.", tone: "think", pauseMs: 340, caption: "Choosing the governing relationship..." },
        { text: `Here, our key equation is: ${mathToSpeech(eqText)}.`, tone: "formula", pauseMs: 420, caption: `Key Formula: ${eqText}` },
        { text: "Once you spot that equation, the rest is super clean. Let's plug in our numbers!", tone: "hook", pauseMs: 320, caption: `Key Formula: ${eqText}` },
      ];
      scenes.push({
        tag: "SCENE 2 · KEY FORMULA",
        heading: "Strategy & Governing Equation",
        type: "formula",
        formulaLines: eqLines.length ? eqLines : [eqText],
        params,
        beats: formBeats,
        narration: formBeats.map((b) => b.text).join(" "),
        caption: `Key Formula: ${eqText}`,
      });
    }

    // Scenes 3..N: Each algebraic calculation step with varied natural transitions
    const stepOpeners = [
      "Alright, let's jump into step one.",
      "Nice! Now let's tackle the next step.",
      "Looking good — moving right along.",
      "Almost at the finish line now.",
      "One last quick calculation here.",
    ];
    const prevStepsAccum = [];
    steps.forEach((stItem, idx) => {
      const stepNum = idx + 1;
      const isGenericHeading = /^step\s*\d+$/i.test(stItem.heading.trim());
      const stepBeats = [];
      if (isGenericHeading) {
        stepBeats.push({
          text: stepOpeners[idx % stepOpeners.length],
          tone: idx === 0 ? "hook" : "guide",
          pauseMs: 260,
          caption: `Step ${stepNum}: ${stItem.lines[0] || ""}`,
        });
      } else {
        stepBeats.push({
          text: `Now for step ${stepNum}: ${mathToSpeech(stItem.heading.replace(/^\d+\.\s*/, ""))}.`,
          tone: "think",
          pauseMs: 300,
          caption: stItem.heading,
        });
      }
      stItem.lines.forEach((ln) => {
        stepBeats.push(...splitMathIntoBeats(ln));
      });

      scenes.push({
        tag: `CALCULATION · STEP ${stepNum} OF ${steps.length}`,
        heading: stItem.heading,
        type: "step",
        stepIndex: idx,
        prevSteps: prevStepsAccum.slice(-2),
        currentLines: stItem.lines,
        beats: stepBeats,
        narration: stepBeats.map((b) => b.text).join(" "),
        caption: `${isGenericHeading ? "" : stItem.heading + " — "}${stItem.lines.join(" · ")}`,
      });
      prevStepsAccum.push({ heading: stItem.heading, lines: stItem.lines });
    });

    // Final Scene: Boxed Answer & Practice Prompt
    const outroBeats = [
      { text: "And boom — let's box up our final answer!", tone: "reveal", pauseMs: 340, caption: "Boxed Final Answer" },
    ];
    if (results.length) {
      results.slice(0, 4).forEach((r, idx) => {
        outroBeats.push({
          text: `${idx > 0 ? "And " : ""}${mathToSpeech(r.label)} comes out to ${mathToSpeech(r.val)}.`,
          tone: idx === results.length - 1 ? "reveal" : "math",
          pauseMs: 300,
          caption: `${r.label} = ${r.val}`,
        });
      });
    }
    outroBeats.push({
      text: "Want to lock this in? Tweak any slider or hit New Numbers, then open this video again to walk through a fresh problem!",
      tone: "warm",
      pauseMs: 220,
      caption: results.length
        ? `Final Answer: ${results.map((r) => `${r.label} = ${r.val}`).join("  ·  ")}`
        : "Walkthrough complete! Change any number or click New Numbers to test yourself.",
    });

    scenes.push({
      tag: "FINAL ANSWER & RECAP",
      heading: "Final Result & Next Challenge",
      type: "outro",
      results,
      snapshotImg,
      beats: outroBeats,
      narration: outroBeats.map((b) => b.text).join(" "),
      caption: results.length
        ? `Final Answer: ${results.map((r) => `${r.label} = ${r.val}`).join("  ·  ")}`
        : "Walkthrough complete! Change any number or click New Numbers to test yourself.",
    });

    // Estimate each scene's duration in seconds (including natural breathing pauses!)
    let totalDur = 0;
    scenes.forEach((sc) => {
      const words = sc.narration.split(/\s+/).filter(Boolean).length;
      const pauseSec = sc.beats.reduce((acc, b) => acc + (b.pauseMs || 220) / 1000, 0);
      sc.estDuration = Math.max(4.2, Math.min(18.0, words / 2.25 + pauseSec + 0.8));
      sc.startTime = totalDur;
      totalDur += sc.estDuration;
    });

    return { code, diff, title, courseBadge, isCalc, scenes, totalDur };
  }

  // Build the reusable Modal DOM once
  function createModal() {
    const backdrop = document.createElement("div");
    backdrop.id = "stemVideoModal";
    backdrop.className = "video-modal-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Step-by-Step Voice Walkthrough Video");

    backdrop.innerHTML = `
      <div class="video-modal-card">
        <div class="video-modal-top">
          <div class="video-modal-title-row">
            <span class="video-live-dot" aria-hidden="true"></span>
            <span class="video-modal-brand">STEMinAction Video Tutor</span>
            <span class="badge badge-mono" id="vidCodeBadge">P1-KIN-01</span>
            <span class="badge" id="vidDiffBadge">Medium</span>
          </div>
          <button type="button" class="video-close-btn" id="vidCloseBtn" aria-label="Close video walkthrough">✕</button>
        </div>

        <div class="video-stage-wrap">
          <canvas id="vidCanvas" width="960" height="540" aria-label="Animated chalkboard step-by-step math lesson"></canvas>
          <div class="video-captions" id="vidCaptions" aria-live="polite"></div>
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
              <select id="vidVoiceSel" aria-label="Tutor voice"></select>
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

  // Word-wrap helper for clean multi-line chalkboard text
  function drawWrappedText(ctx, text, x, y, maxW, lineH, maxLines = 4) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let lines = [];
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
      selectedVoiceId: "kokoro:af_heart",
      speaking: false,
      inPauseBeat: false,
      waitingForAudio: false,
      activeCaption: "",
      speechFinished: false,
      lastTs: null,
      rafId: null,
      speechToken: 0,
      pauseTimer: null,
      // Kokoro-82M Neural Voice Worker state
      worker: null,
      neuralReady: false,
      neuralFailed: false,
      neuralStatus: "",
      neuralPct: 0,
      neuralDevice: "",
      currentAudio: null,
      audioCache: new Map(), // key -> Promise<blobUrl>
      pendingJobs: new Map(), // jobId -> { resolve, reject }
      nextJobId: 1,
    };

    function setupDPI() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = VIDEO_W * dpr;
      canvas.height = VIDEO_H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ensureNeuralWorker() {
      if (st.neuralFailed) return null;
      if (st.worker) return st.worker;
      if (typeof Worker === "undefined") {
        st.neuralFailed = true;
        return null;
      }
      try {
        const w = new Worker("labs/neural-voice-worker.js?v=1", { type: "module" });
        w.onmessage = (e) => {
          const msg = e.data || {};
          if (msg.type === "status") {
            st.neuralStatus = msg.text || "Loading HD Human Voice...";
            st.neuralPct = msg.pct || 0;
          } else if (msg.type === "ready") {
            st.neuralReady = true;
            st.neuralDevice = msg.device || "wasm";
            st.neuralPct = 100;
            st.neuralStatus = `HD Human Voice Ready (${st.neuralDevice.toUpperCase()})`;
          } else if (msg.type === "audio") {
            const job = st.pendingJobs.get(msg.id);
            if (job) {
              st.pendingJobs.delete(msg.id);
              const blob = new Blob([msg.wavBuffer], { type: "audio/wav" });
              job.resolve(URL.createObjectURL(blob));
            }
          } else if (msg.type === "error") {
            if (msg.id && st.pendingJobs.has(msg.id)) {
              const job = st.pendingJobs.get(msg.id);
              st.pendingJobs.delete(msg.id);
              job.reject(new Error(msg.message || "Neural synth error"));
            } else {
              st.neuralFailed = true;
              st.neuralStatus = "Using device voice (HD unavailable)";
              st.pendingJobs.forEach((job) => job.reject(new Error(msg.message || "Worker init failed")));
              st.pendingJobs.clear();
            }
          }
        };
        w.onerror = () => {
          st.neuralFailed = true;
          st.neuralStatus = "Using device voice (HD unavailable)";
          st.pendingJobs.forEach((job) => job.reject(new Error("Worker failed")));
          st.pendingJobs.clear();
        };
        st.worker = w;
        st.neuralStatus = "Starting HD Human Voice engine...";
        w.postMessage({ type: "init" });
        return w;
      } catch {
        st.neuralFailed = true;
        return null;
      }
    }

    function requestNeuralBeat(text, kokoroVoice, beatSpeed) {
      const clean = String(text || "").trim();
      const spd = Math.max(0.75, Math.min(1.45, Number(beatSpeed.toFixed(2))));
      const cacheKey = `${kokoroVoice}|${spd}|${clean}`;
      if (st.audioCache.has(cacheKey)) return st.audioCache.get(cacheKey);

      const w = ensureNeuralWorker();
      if (!w) return Promise.reject(new Error("Neural voice unavailable"));

      const id = st.nextJobId++;
      const promise = new Promise((resolve, reject) => {
        st.pendingJobs.set(id, { resolve, reject });
        w.postMessage({ type: "synth", id, text: clean, voice: kokoroVoice, speed: spd });
      }).catch((err) => {
        st.audioCache.delete(cacheKey);
        throw err;
      });
      st.audioCache.set(cacheKey, promise);
      return promise;
    }

    function scoreVoice(v) {
      const name = v.name || "";
      const lang = v.lang || "";
      if (!/^en/i.test(lang)) return -1000;
      let score = /en[-_]?us/i.test(lang) ? 30 : /en[-_]?(gb|au|ca)/i.test(lang) ? 20 : 10;
      if (/natural|neural|premium|enhanced|siri|online/i.test(name)) score += 100;
      if (/ava|zoe|nicky|allison|samantha|aria|jenny|guy|google us english|daniel|karen|moira|serena|tessa|evan/i.test(name)) score += 50;
      if (/zarvox|trinoids|bells|bubbles|boing|cellos|albert|bad news|bahh|good news|jester|organ|superstar|whisper|wobble|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(name)) score -= 250;
      return score;
    }

    function getRankedDeviceVoices() {
      if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return [];
      const all = window.speechSynthesis.getVoices() || [];
      return all
        .filter((v) => /^en/i.test(v.lang || "") && scoreVoice(v) > -50)
        .sort((a, b) => scoreVoice(b) - scoreVoice(a));
    }

    function populateVoices() {
      if (!els.voiceSel) return;
      els.voiceSel.innerHTML = "";
      KOKORO_VOICES.forEach((kv) => {
        const opt = document.createElement("option");
        opt.value = kv.id;
        opt.textContent = kv.label;
        if (st.selectedVoiceId === kv.id) opt.selected = true;
        els.voiceSel.appendChild(opt);
      });
      const devVoices = getRankedDeviceVoices().slice(0, 4);
      devVoices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = `device:${v.name}`;
        opt.textContent = `Device · ${v.name.replace(/Microsoft |Google |Apple /g, "").slice(0, 18)}`;
        if (st.selectedVoiceId === opt.value) opt.selected = true;
        els.voiceSel.appendChild(opt);
      });
    }

    populateVoices();
    if (window.speechSynthesis && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    function pickBestDeviceVoice() {
      const ranked = getRankedDeviceVoices();
      if (!ranked.length) return null;
      if (st.selectedVoiceId.startsWith("device:")) {
        const target = st.selectedVoiceId.slice(7);
        const chosen = ranked.find((v) => v.name === target);
        if (chosen) return chosen;
      }
      return ranked[0];
    }

    function stopSpeech() {
      st.speechToken += 1;
      st.speaking = false;
      st.inPauseBeat = false;
      st.waitingForAudio = false;
      st.speechFinished = false;
      if (st.pauseTimer) {
        clearTimeout(st.pauseTimer);
        st.pauseTimer = null;
      }
      if (st.currentAudio) {
        try {
          st.currentAudio.pause();
          st.currentAudio.onended = null;
          st.currentAudio.onerror = null;
        } catch {}
        st.currentAudio = null;
      }
      if (window.speechSynthesis && window.speechSynthesis.cancel) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    }

    // Fallback expressive browser SpeechSynthesis (used if user chooses Device Voice or offline)
    function speakBeatsWithDevice(beats, startIdx, token) {
      if (token !== st.speechToken || !st.playing || st.muted) return;
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") {
        st.speaking = false;
        st.speechFinished = true;
        return;
      }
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
        if (beat.caption) {
          st.activeCaption = beat.caption;
          els.captions.textContent = beat.caption;
        }
        try {
          const utt = new SpeechSynthesisUtterance(beat.text);
          const voice = pickBestDeviceVoice();
          if (voice) utt.voice = voice;
          utt.lang = (voice && voice.lang) || "en-US";
          const jitter = ((idx % 3) - 1) * 0.025;
          utt.pitch = Math.max(0.75, Math.min(1.35, profile.pitch + jitter));
          utt.rate = Math.max(0.65, Math.min(1.6, profile.rate * st.speed));

          let settled = false;
          const finishBeat = () => {
            if (settled || token !== st.speechToken) return;
            settled = true;
            st.speaking = false;
            st.inPauseBeat = true;
            const gap = Math.round((beat.pauseMs || 240) / st.speed);
            st.pauseTimer = setTimeout(() => {
              if (token !== st.speechToken) return;
              st.inPauseBeat = false;
              playBeat(idx + 1);
            }, gap);
          };
          utt.onstart = () => { if (token === st.speechToken) { st.speaking = true; st.inPauseBeat = false; } };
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
      playBeat(startIdx);
    }

    // Speak each phrase beat with genuine Kokoro-82M Neural Human Voice + background prefetching!
    function speakScene(scene) {
      stopSpeech();
      st.activeCaption = scene.caption || "";
      if (st.muted) {
        st.speaking = false;
        st.speechFinished = true;
        return;
      }

      const token = st.speechToken;
      const beats = (scene.beats && scene.beats.length)
        ? scene.beats
        : [{ text: scene.narration, tone: "guide", pauseMs: 280, caption: scene.caption }];

      const useKokoro = st.selectedVoiceId.startsWith("kokoro:") && !st.neuralFailed;
      if (!useKokoro) {
        speakBeatsWithDevice(beats, 0, token);
        return;
      }

      const kokoroVoice = st.selectedVoiceId.slice(7) || "af_heart";
      st.speechFinished = false;

      function prefetchNext(idx) {
        if (idx + 1 < beats.length) {
          const nb = beats[idx + 1];
          const np = TONES[nb.tone] || TONES.guide;
          requestNeuralBeat(nb.text, kokoroVoice, np.rate * st.speed).catch(() => {});
        } else if (st.lesson && st.sceneIdx + 1 < st.lesson.scenes.length) {
          const nextSc = st.lesson.scenes[st.sceneIdx + 1];
          const fb = nextSc.beats && nextSc.beats[0];
          if (fb) {
            const fp = TONES[fb.tone] || TONES.guide;
            requestNeuralBeat(fb.text, kokoroVoice, fp.rate * st.speed).catch(() => {});
          }
        }
      }

      function playNeuralBeat(idx) {
        if (token !== st.speechToken || !st.playing || st.muted) return;
        if (idx >= beats.length) {
          st.speaking = false;
          st.inPauseBeat = false;
          st.waitingForAudio = false;
          st.speechFinished = true;
          return;
        }

        const beat = beats[idx];
        const profile = TONES[beat.tone] || TONES.guide;
        if (beat.caption) {
          st.activeCaption = beat.caption;
          els.captions.textContent = beat.caption;
        }

        st.waitingForAudio = true;
        st.speaking = false;
        const beatRate = profile.rate * st.speed;

        // Kick off generation of this beat + prefetch the next beat right away
        const pAudio = requestNeuralBeat(beat.text, kokoroVoice, beatRate);
        prefetchNext(idx);

        pAudio
          .then((blobUrl) => {
            if (token !== st.speechToken || !st.playing || st.muted) return;
            st.waitingForAudio = false;
            const audioEl = new Audio(blobUrl);
            st.currentAudio = audioEl;

            let settled = false;
            const finishBeat = () => {
              if (settled || token !== st.speechToken) return;
              settled = true;
              st.speaking = false;
              st.inPauseBeat = true;
              st.currentAudio = null;
              const gap = Math.round((beat.pauseMs || 260) / st.speed);
              st.pauseTimer = setTimeout(() => {
                if (token !== st.speechToken) return;
                st.inPauseBeat = false;
                playNeuralBeat(idx + 1);
              }, gap);
            };

            audioEl.onplay = () => {
              if (token === st.speechToken) {
                st.speaking = true;
                st.inPauseBeat = false;
              }
            };
            audioEl.onended = finishBeat;
            audioEl.onerror = finishBeat;

            const playPromise = audioEl.play();
            if (playPromise && typeof playPromise.catch === "function") {
              playPromise.catch(() => finishBeat());
            }
          })
          .catch(() => {
            if (token !== st.speechToken || !st.playing || st.muted) return;
            st.waitingForAudio = false;
            // Graceful fallback to device voice if neural CDN is blocked/offline
            speakBeatsWithDevice(beats, idx, token);
          });
      }

      playNeuralBeat(0);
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
      els.captions.textContent = st.activeCaption || sc.caption;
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

      // Chalkboard studio gradient background
      const bg = ctx.createLinearGradient(0, 0, 0, VIDEO_H);
      bg.addColorStop(0, "#0b1220");
      bg.addColorStop(1, "#132038");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, VIDEO_W, VIDEO_H);

      // Subtle math grid
      ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 40; gx < VIDEO_W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, VIDEO_H); ctx.stroke();
      }
      for (let gy = 40; gy < VIDEO_H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(VIDEO_W, gy); ctx.stroke();
      }

      // Top scene tag pill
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

      // Right top watermark
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.textAlign = "right";
      ctx.font = "700 12px 'Inter', sans-serif";
      ctx.fillText(`${st.lesson.courseBadge} · ${st.lesson.code}`, VIDEO_W - 36, 40);
      ctx.restore();

      // Heading
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 25px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      drawWrappedText(ctx, sc.heading, 36, 70, VIDEO_W - 72, 32, 2);
      ctx.restore();

      // Scene-specific visual chalkboard layout
      if (sc.type === "intro") {
        // Left: live diagram snapshot card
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

        // Right: Animated Given Numbers list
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
        // Big glowing chalk formula board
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

        // Animated chalk underline sweep
        const sweepW = (VIDEO_W - 280) * Math.min(1, st.sceneElapsed / 1.4);
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(140, 315);
        ctx.lineTo(140 + sweepW, 315);
        ctx.stroke();
        ctx.restore();

        // Compact given reminders below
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
        // Previous steps gently dimmed at top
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

        // Active glowing chalk step box
        ctx.save();
        const boxH = Math.min(245, 72 + sc.currentLines.length * 52);
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(40, curY, VIDEO_W - 80, boxH, 16); ctx.fill(); ctx.stroke();

        // Moving highlight bar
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
        // Outro: Boxed green final answers + snapshot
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

      // Bottom Teacher Voice Bar (Animated Audio Waveform!)
      ctx.save();
      const barY = VIDEO_H - 64;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(36, barY, 286, 40, 20); ctx.fill(); ctx.stroke();

      // Teacher avatar circle
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(58, barY + 20, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 12px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("T", 58, barY + 21);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 12px 'Inter', sans-serif";
      ctx.textAlign = "left";
      const statusTxt = st.muted
        ? "Captions Mode"
        : !st.playing
        ? "Paused"
        : st.waitingForAudio
        ? (st.neuralReady ? "Synthesizing..." : `Loading HD Voice ${st.neuralPct || ""}%`)
        : st.inPauseBeat
        ? "Taking a beat..."
        : "HD Human Tutor";
      ctx.fillText(statusTxt, 80, barY + 20);

      // Animated equalizer bars (smoothly dip during natural breathing pauses!)
      for (let i = 0; i < 6; i++) {
        const activeWave = st.playing && !st.muted && st.speaking && !st.inPauseBeat;
        const h = activeWave ? 6 + 13 * Math.abs(Math.sin(st.sceneElapsed * 9 + i * 1.15)) : 4;
        ctx.fillStyle = activeWave ? "#4ade80" : st.waitingForAudio ? "#fbbf24" : "#64748b";
        ctx.fillRect(252 + i * 9, barY + 20 - h / 2, 5, h);
      }

      // Live Neural Voice download progress badge on bottom-right during first-time model fetch
      if (st.waitingForAudio && st.neuralStatus && !st.neuralReady && !st.neuralFailed && !st.muted) {
        ctx.fillStyle = "rgba(30, 41, 59, 0.92)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(VIDEO_W - 410, barY, 374, 40, 20); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#7dd3fc";
        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(st.neuralStatus, VIDEO_W - 223, barY + 20);
      }
      ctx.restore();
    }

    function goToScene(idx, autoSpeak = true) {
      if (!st.lesson) return;
      st.sceneIdx = Math.max(0, Math.min(st.lesson.scenes.length - 1, idx));
      st.sceneElapsed = 0;
      st.speechFinished = false;
      updateChrome();
      drawFrame();
      if (autoSpeak && st.playing) speakScene(st.lesson.scenes[st.sceneIdx]);
    }

    function tick(ts) {
      if (!st.open) return;
      if (st.lastTs === null) st.lastTs = ts;
      const dt = Math.min(0.05, (ts - st.lastTs) / 1000);
      st.lastTs = ts;

      if (st.playing && st.lesson) {
        // Don't advance scene clock while first-time HD neural model is downloading/synthesizing
        if (!st.waitingForAudio) {
          st.sceneElapsed += dt;
        }
        const sc = st.lesson.scenes[st.sceneIdx];
        const minDur = (sc.estDuration / st.speed);
        // Advance when BOTH speech ended (or muted) AND minimum visual read time passed — OR safety max timeout!
        const readyBySpeech = (st.muted || st.speechFinished) && st.sceneElapsed >= Math.min(minDur * 0.72, 2.5);
        const safetyTimeout = !st.waitingForAudio && st.sceneElapsed >= minDur * 2.1 + 3.0;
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
      st.lesson = extractLessonData(sectionEl);
      st.sceneIdx = 0;
      st.sceneElapsed = 0;
      st.playing = true;
      st.lastTs = null;
      st.open = true;

      els.codeBadge.textContent = st.lesson.code;
      els.diffBadge.textContent = st.lesson.diff;
      els.diffBadge.className = `badge diff-${st.lesson.diff.toLowerCase()}`;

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

    // Transport bindings
    els.closeBtn.addEventListener("click", closeVideo);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeVideo(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && st.open) closeVideo(); });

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

    els.prevBtn.addEventListener("click", () => {
      goToScene(st.sceneIdx - 1, st.playing);
    });

    els.nextBtn.addEventListener("click", () => {
      goToScene(st.sceneIdx + 1, st.playing);
    });

    els.replayBtn.addEventListener("click", () => {
      st.playing = true;
      goToScene(0, true);
    });

    if (els.voiceSel) {
      els.voiceSel.addEventListener("change", () => {
        st.selectedVoiceId = els.voiceSel.value;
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

    // Inject "▶ Watch Video" button into EVERY lab header-actions across Physics Units 1–8 & Calculus Units 1–10!
    document.querySelectorAll(".sim-section .header-actions").forEach((actionsBar) => {
      if (actionsBar.querySelector(".btn-video-walkthrough")) return;
      const sectionEl = actionsBar.closest(".sim-section");
      if (!sectionEl) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-video btn-sm btn-video-walkthrough";
      btn.title = "Watch a voice-narrated step-by-step video walkthrough for these exact numbers";
      btn.innerHTML = `<span class="vid-play-dot" aria-hidden="true">▶</span> Watch Video`;
      btn.addEventListener("click", () => openVideoForSection(sectionEl));
      actionsBar.prepend(btn);
    });

    // Expose globally for testing & programmatic launch
    window.STEM_VIDEO_TUTOR = { openVideoForSection, closeVideo, extractLessonData, mathToSpeech };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlayer);
  } else {
    initPlayer();
  }
})();
