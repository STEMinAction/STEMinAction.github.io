// STEMinAction — Course & Topic Router
// Manages the Front Page (Home) → AP Physics / AP Calculus views + Kinematics sub-topic tabs
(() => {
  const views = {
    home: document.getElementById("view-home"),
    physics: document.getElementById("view-physics"),
    calculus: document.getElementById("view-calculus"),
  };

  const unitTabs = document.querySelectorAll(".unit-tab[data-unit-target]");
  const unitPanels = document.querySelectorAll(".unit-panel");
  const topicTabs = document.querySelectorAll("[data-topic-target]");
  const panels = document.querySelectorAll(".topic-panel");
  const navCourseLinks = document.querySelectorAll("[data-course-nav]");

  function showPhysicsUnit(unitId) {
    showCourse("physics", false);
    unitTabs.forEach((u) => {
      const active = u.dataset.unitTarget === unitId;
      u.classList.toggle("active", active);
      u.setAttribute("aria-selected", String(active));
    });
    unitPanels.forEach((p) => {
      p.hidden = p.id !== unitId;
    });
    window.dispatchEvent(new Event("resize"));
  }

  function showCourse(course, updateHash = false) {
    Object.entries(views).forEach(([key, el]) => {
      if (el) el.hidden = key !== course;
    });

    navCourseLinks.forEach((a) => {
      a.classList.toggle("active-nav", a.dataset.courseNav === course);
    });

    if (updateHash && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", course === "home" ? "#home" : `#${course}`);
    }

    if (window.scrollTo) window.scrollTo({ top: 0, behavior: "smooth" });
    // Re-trigger resize so newly visible canvases render at crisp DPI
    window.dispatchEvent(new Event("resize"));
  }

  function showPhysicsTopic(panelId, scroll = false) {
    showPhysicsUnit("unit-1-kinematics");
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
    window.dispatchEvent(new Event("resize"));
  }

  // Course choice buttons (front page cards, nav bar, back-to-courses buttons)
  document.querySelectorAll("[data-select-course]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const scrollPlanner = btn.dataset.scrollPlanner === "true";
      showCourse(btn.dataset.selectCourse, !scrollPlanner);
      if (scrollPlanner) {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#planner");
        }
        navCourseLinks.forEach((a) => {
          a.classList.toggle("active-nav", a.dataset.courseNav === "planner");
        });
        const sec = document.getElementById("study-planner");
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Unit tabs inside AP Physics (Unit 1: Kinematics, Unit 2: Dynamics, etc.)
  document.querySelectorAll("[data-unit-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showPhysicsUnit(btn.dataset.unitTarget);
    });
  });

  // Kinematics sub-topic tabs inside AP Physics
  topicTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      showPhysicsTopic(tab.dataset.topicTarget, false);
    });
  });

  // Problem Library deep-links
  document.querySelectorAll("[data-open-topic]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      const target = card.dataset.openTopic;
      const code = card.dataset.openCode;
      if (target === "view-calculus") {
        showCourse("calculus", false);
        if (code && window.loadCalculusProblem) window.loadCalculusProblem(code);
      } else if (target === "unit-2-dynamics") {
        showPhysicsUnit("unit-2-dynamics");
        if (code && window.loadDynamicsProblem) window.loadDynamicsProblem(code);
        const hub = document.getElementById("dynamics-hub");
        if (hub && hub.scrollIntoView) hub.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (target === "unit-3-energy") {
        showPhysicsUnit("unit-3-energy");
        if (code && window.loadEnergyProblem) window.loadEnergyProblem(code);
        const hub = document.getElementById("energy-hub");
        if (hub && hub.scrollIntoView) hub.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (target === "unit-4-momentum") {
        showPhysicsUnit("unit-4-momentum");
        if (code && window.loadMomentumProblem) window.loadMomentumProblem(code);
      } else if (target === "unit-5-torque") {
        showPhysicsUnit("unit-5-torque");
        if (code && window.loadTorqueProblem) window.loadTorqueProblem(code);
      } else if (target === "unit-6-rotenergy") {
        showPhysicsUnit("unit-6-rotenergy");
        if (code && window.loadRotEnergyProblem) window.loadRotEnergyProblem(code);
      } else if (target === "unit-7-oscillations") {
        showPhysicsUnit("unit-7-oscillations");
        if (code && window.loadOscillationsProblem) window.loadOscillationsProblem(code);
      } else if (target === "unit-8-fluids") {
        showPhysicsUnit("unit-8-fluids");
        if (code && window.loadFluidsProblem) window.loadFluidsProblem(code);
      } else {
        showPhysicsTopic(target, true);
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
      }
      if (code && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", `#${code.toLowerCase()}`);
      }
    });
  });

  // Expose clean router helper so Study Planner calendar items can launch directly into any Physics or Calculus unit
  window.STEM_ROUTER = {
    showCourse,
    showPhysicsUnit,
    showPhysicsTopic,
    openLabLink(linkKey) {
      if (!linkKey) return;
      if (linkKey.startsWith("phys:")) {
        const unitId = linkKey.slice(5);
        showPhysicsUnit(unitId);
      } else if (linkKey.startsWith("calc:")) {
        const code = linkKey.slice(5);
        showCourse("calculus", false);
        if (window.loadCalculusProblem) window.loadCalculusProblem(code);
      }
    },
  };

  // Initial route from URL hash (defaults to Front Page course chooser!)
  const hash = (window.location.hash || "").replace("#", "").toUpperCase();
  if (hash === "PLANNER") {
    showCourse("home", false);
    setTimeout(() => {
      const sec = document.getElementById("study-planner");
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  } else if (hash === "PHYSICS") {
    showPhysicsTopic("p1-kin-01", false);
  } else if (hash === "CALCULUS" || hash.startsWith("CA-") || /^C(10|[1-9])-/.test(hash)) {
    showCourse("calculus", false);
    if ((hash.startsWith("CA-") || /^C(10|[1-9])-/.test(hash)) && window.loadCalculusProblem) {
      window.loadCalculusProblem(hash);
    }
  } else if (hash.startsWith("P1-KIN-")) {
    showPhysicsTopic("p1-kin-01", false);
    if (window.loadProjectileProblem) window.loadProjectileProblem(hash, false);
  } else if (hash.startsWith("1D-")) {
    showPhysicsTopic("lab-1d", false);
    if (window.loadKin1dProblem) window.loadKin1dProblem(hash);
  } else if (hash.startsWith("GR-")) {
    showPhysicsTopic("lab-graphs", false);
    if (window.loadGraphsProblem) window.loadGraphsProblem(hash);
  } else if (hash.startsWith("VEC-")) {
    showPhysicsTopic("lab-vectors", false);
    if (window.loadVectorsProblem) window.loadVectorsProblem(hash);
  } else if (hash === "DYNAMICS" || hash.startsWith("DYN-")) {
    showPhysicsUnit("unit-2-dynamics");
    if (hash.startsWith("DYN-") && window.loadDynamicsProblem) window.loadDynamicsProblem(hash);
  } else if (hash === "ENERGY" || hash.startsWith("EN-")) {
    showPhysicsUnit("unit-3-energy");
    if (hash.startsWith("EN-") && window.loadEnergyProblem) window.loadEnergyProblem(hash);
  } else if (hash === "MOMENTUM" || hash.startsWith("MOM-")) {
    showPhysicsUnit("unit-4-momentum");
    if (hash.startsWith("MOM-") && window.loadMomentumProblem) window.loadMomentumProblem(hash);
  } else if (hash === "TORQUE" || hash.startsWith("ROT-")) {
    showPhysicsUnit("unit-5-torque");
    if (hash.startsWith("ROT-") && window.loadTorqueProblem) window.loadTorqueProblem(hash);
  } else if (hash === "ROTENERGY" || hash.startsWith("ANG-")) {
    showPhysicsUnit("unit-6-rotenergy");
    if (hash.startsWith("ANG-") && window.loadRotEnergyProblem) window.loadRotEnergyProblem(hash);
  } else if (hash === "OSCILLATIONS" || hash.startsWith("SHM-")) {
    showPhysicsUnit("unit-7-oscillations");
    if (hash.startsWith("SHM-") && window.loadOscillationsProblem) window.loadOscillationsProblem(hash);
  } else if (hash === "FLUIDS" || hash.startsWith("FLU-")) {
    showPhysicsUnit("unit-8-fluids");
    if (hash.startsWith("FLU-") && window.loadFluidsProblem) window.loadFluidsProblem(hash);
  } else if (hash.startsWith("UNIT-")) {
    showPhysicsTopic("lab-units", false);
    if (window.loadUnitsProblem) window.loadUnitsProblem(hash);
  } else {
    showCourse("home", false);
  }
})();
