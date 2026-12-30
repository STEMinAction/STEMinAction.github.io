// STEMinAction — Top-Level Kinematics Topic Router
// Switches between the 5 Kinematics Topic Labs (Projectiles, 1D Motion, Motion Graphs, Vectors, Units)
(() => {
  const topicTabs = document.querySelectorAll("[data-topic-target]");
  const panels = document.querySelectorAll(".topic-panel");

  function showTopic(panelId, scroll = false) {
    topicTabs.forEach((t) => {
      const active = t.dataset.topicTarget === panelId;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => {
      p.hidden = p.id !== panelId;
    });
    if (scroll) {
      const bar = document.getElementById("kinematics-hub");
      if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // Re-trigger resize so canvases fit nicely when switching from hidden → visible
    window.dispatchEvent(new Event("resize"));
  }

  topicTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      showTopic(tab.dataset.topicTarget, false);
    });
  });

  // Problem Library deep-links (works across all 5 topics!)
  document.querySelectorAll("[data-open-topic]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      const target = card.dataset.openTopic;
      const code = card.dataset.openCode;
      showTopic(target, true);
      if (target === "p1-kin-01" && code && window.loadProjectileProblem) {
        window.loadProjectileProblem(code, true);
      } else if (target === "lab-1d" && code && window.loadKin1dProblem) {
        window.loadKin1dProblem(code);
      } else if (target === "lab-graphs" && code && window.loadGraphsProblem) {
        window.loadGraphsProblem(code);
      } else if (target === "lab-vectors" && code && window.loadVectorsProblem) {
        window.loadVectorsProblem(code);
      } else if (target === "lab-units" && code && window.loadUnitsProblem) {
        window.loadUnitsProblem(code);
      }
      if (code && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", `#${code.toLowerCase()}`);
      }
    });
  });

  // Honor URL hashes on initial load (e.g. #1d-03, #gr-02, #vec-01, #unit-02, #p1-kin-05)
  const hash = (window.location.hash || "").replace("#", "").toUpperCase();
  if (hash.startsWith("1D-")) {
    showTopic("lab-1d", false);
    if (window.loadKin1dProblem) window.loadKin1dProblem(hash);
  } else if (hash.startsWith("GR-")) {
    showTopic("lab-graphs", false);
    if (window.loadGraphsProblem) window.loadGraphsProblem(hash);
  } else if (hash.startsWith("VEC-")) {
    showTopic("lab-vectors", false);
    if (window.loadVectorsProblem) window.loadVectorsProblem(hash);
  } else if (hash.startsWith("UNIT-")) {
    showTopic("lab-units", false);
    if (window.loadUnitsProblem) window.loadUnitsProblem(hash);
  } else {
    showTopic("p1-kin-01", false);
  }
})();
