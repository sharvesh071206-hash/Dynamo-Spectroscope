/* Flywheel Spectroscope - Entry point & input wiring (Phrase 9) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS } = window.FS;

  function toCanvasCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CONSTANTS.CANVAS_WIDTH / rect.width;
    const scaleY = CONSTANTS.CANVAS_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function bindInputs(canvas, state) {
    window.addEventListener("keydown", (e) => {
      state.input.keys[e.code] = true;
      if (state.screen === CONSTANTS.SCREENS.PLAYING) {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === "Tab") {
          window.FS.Engine.cycleLock(state);
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      state.input.keys[e.code] = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      state.input.mouseX = pos.x;
      state.input.mouseY = pos.y;
    });

    canvas.addEventListener("mousedown", (e) => {
      if (state.screen !== CONSTANTS.SCREENS.PLAYING) return;
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      state.input.mouseDown = true;
      state.input.mouseX = pos.x;
      state.input.mouseY = pos.y;

      // Click on a lock to select it
      const clickedLock = state.locks.find(
        (l) => Math.hypot(pos.x - l.x, pos.y - l.y) <= l.radius + 14
      );
      if (clickedLock) {
        window.FS.Engine.selectLock(state, clickedLock.id);
        return;
      }

      // Click on open floor to walk there
      state.player.targetPos = { x: pos.x, y: pos.y };
    });

    window.addEventListener("mouseup", () => {
      state.input.mouseDown = false;
    });

    // Click lock cards inside right side panel
    const panel = document.getElementById("lock-panel");
    if (panel) {
      panel.addEventListener("click", (e) => {
        const card = e.target.closest("[data-select-lock]");
        if (card) {
          window.FS.Engine.selectLock(state, card.getAttribute("data-select-lock"));
        }
      });
    }
  }

  function boot() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const state = window.FS.State.createInitialState();
    window.FS.currentState = state;
    bindInputs(canvas, state);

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
