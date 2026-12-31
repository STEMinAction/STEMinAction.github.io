// STEMinAction — Shared Difficulty Controller, Quiz Shuffler & Math HTML Formatter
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

  // Fisher-Yates shuffle returning a new array (eliminates fixed-slot quiz bias!)
  window.stemShuffle = function stemShuffle(arr) {
    const copy = Array.isArray(arr) ? arr.slice() : [];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  };

  // Safe numeric clamping for user-typed slider inputs (allows flexible study values while blocking 0-division / NaN)
  window.stemSafeNum = function stemSafeNum(val, s) {
    if (!Number.isFinite(val)) return s.min;
    const lo = s.min > 0 ? Math.max(0.01, s.min * 0.1) : Math.min(s.min * 3, s.min - 50);
    const hi = s.max > 0 ? Math.max(s.max * 5, s.max + 100) : Math.max(s.max, 100);
    return Math.max(lo, Math.min(hi, val));
  };

  // Format proper English ordinals (1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 34th...)
  function fmtOrdinal(numStr) {
    const n = parseInt(numStr, 10);
    if (!Number.isFinite(n)) return `${numStr}th`;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    const mod10 = n % 10;
    if (mod10 === 1) return `${n}st`;
    if (mod10 === 2) return `${n}nd`;
    if (mod10 === 3) return `${n}rd`;
    return `${n}th`;
  }

  // Clean up generated math HTML so students NEVER see "+ -2", "− -1", "1x²", "4-th", "x^1", or "-0.00"
  window.stemCleanMathHTML = function stemCleanMathHTML(html) {
    return String(html || "")
      .replace(/\b(\d+)-th\b/g, (_, n) => fmtOrdinal(n))
      .replace(/\+\s*-\s*(\d)/g, "− $1")
      .replace(/\+\s*−\s*(\d)/g, "− $1")
      .replace(/−\s*-\s*(\d)/g, "+ $1")
      .replace(/−\s*−\s*(\d)/g, "+ $1")
      .replace(/\(1x\s*\+\s*0\)/g, "x")
      .replace(/\(1x\s*−\s*0\)/g, "x")
      .replace(/\(x\s*\+\s*0\)/g, "x")
      .replace(/(^|[\s(>+=−\-·×])1x(?![a-zA-Z0-9_])/g, "$1x")
      .replace(/(^|[\s(>+=−\-·×])1x([²³⁴⁵^])/g, "$1x$2")
      .replace(/\b1x\^0\b/g, "1")
      .replace(/x\^1(?![0-9])/g, "x")
      .replace(/e<sup>1x<\/sup>/g, "e<sup>x</sup>")
      .replace(/[-−]0\.00\b/g, "0.00")
      .replace(/[-−]0\.0\b/g, "0.0");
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
