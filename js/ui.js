/* Flywheel Spectroscope - DOM UI controller (Phrase 1 scaffold) */
window.FS = window.FS || {};

(function () {
  function syncUI(state) {
    const hud = document.getElementById("hud-bar");
    const panel = document.getElementById("lock-panel");
    const controls = document.getElementById("controls-bar");

    if (hud) {
      hud.textContent = `Flywheel Spectroscope · ${state.currentLevel.name} · Score: ${state.score} · Time: ${Math.ceil(state.timeRemaining)}s`;
    }
    if (panel) {
      panel.innerHTML = `<div style="font-weight:600;margin-bottom:8px;">Lock Patterns</div><div style="color:#93a4c3;font-size:13px;">${state.locks.length} lock(s) configured for this level.</div>`;
    }
    if (controls) {
      controls.textContent = "WASD / Arrow Keys: Move · Q/E or Drag: Aim Flywheel · Space: Beam · Enter: Confirm Match";
    }
  }

  window.FS.UI = { syncUI };
})();
