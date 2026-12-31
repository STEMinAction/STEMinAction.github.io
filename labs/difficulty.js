// STEMinAction — Shared Difficulty Controller (Easy / Medium / Hard)
(() => {
  window.STEM_DIFFICULTY = "medium";

  // Pick a random value from the Easy, Medium, or Hard pool (avoiding immediate repeats)
  window.stemPick = function stemPick(easyArr, medArr, hardArr, avoid) {
    const d = window.STEM_DIFFICULTY || "medium";
    const arr = d === "easy" ? easyArr : d === "hard" ? hardArr : medArr;
    const filtered = avoid === undefined ? arr : arr.filter((v) => v !== avoid);
    const pool = filtered.length ? filtered : arr;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  window.stemDiffLabel = function stemDiffLabel() {
    const d = window.STEM_DIFFICULTY || "medium";
    return d === "easy" ? "Easy" : d === "hard" ? "Hard" : "Medium";
  };

  document.addEventListener("DOMContentLoaded", () => {
    const btns = document.querySelectorAll("[data-set-difficulty]");
    const badges = document.querySelectorAll(".diff-indicator");

    function updateUI(level) {
      window.STEM_DIFFICULTY = level;
      btns.forEach((b) => {
        const active = b.dataset.setDifficulty === level;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      badges.forEach((el) => {
        el.textContent = window.stemDiffLabel();
        el.className = `badge diff-indicator diff-${level}`;
      });
    }

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.setDifficulty;
        if (!next) return;
        updateUI(next);
        window.dispatchEvent(new CustomEvent("stem:difficulty-change", { detail: { level: next } }));
      });
    });

    updateUI("medium");
  });
})();
