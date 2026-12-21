/* Flywheel Spectroscope - Entry point */
window.FS = window.FS || {};

(function () {
  function boot() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const state = window.FS.State.createInitialState();
    window.FS.currentState = state;

    let lastTime = performance.now();

    function frame(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      window.FS.Engine.update(state, dt);
      window.FS.Renderer.render(ctx, state);
      window.FS.UI.syncUI(state);

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
