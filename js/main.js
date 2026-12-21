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
        if (e.code === "Space" && !e.repeat) {
          state.spectroscope.beamActive = !state.spectroscope.beamActive;
        }
        if ((e.code === "Enter" || e.code === "KeyF") && !e.repeat) {
          window.FS.Engine.confirmMatch(state);
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      state.input.keys[e.code] = false;
    });

    let draggingWheel = false;

    canvas.addEventListener("mousemove", (e) => {
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      state.input.mouseX = pos.x;
      state.input.mouseY = pos.y;

      if (draggingWheel && state.screen === CONSTANTS.SCREENS.PLAYING) {
        const s = state.spectroscope;
        const deg = (Math.atan2(pos.y - s.y, pos.x - s.x) * 180) / Math.PI;
        s.targetAngle = deg;
      }
    });

    canvas.addEventListener("mousedown", (e) => {
      if (state.screen !== CONSTANTS.SCREENS.PLAYING) return;
      const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
      state.input.mouseDown = true;
      state.input.mouseX = pos.x;
      state.input.mouseY = pos.y;

      // Drag on or near the spectroscope flywheel to aim
      const s = state.spectroscope;
      if (Math.hypot(pos.x - s.x, pos.y - s.y) <= s.radius + 34) {
        draggingWheel = true;
        const deg = (Math.atan2(pos.y - s.y, pos.x - s.x) * 180) / Math.PI;
        s.targetAngle = deg;
        return;
      }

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
      draggingWheel = false;
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        if (state.screen !== CONSTANTS.SCREENS.PLAYING) return;
        e.preventDefault();
        state.spectroscope.targetAngle += e.deltaY > 0 ? 4 : -4;
      },
      { passive: false }
    );

    // Click lock cards or confirm button inside right side panel
    const panel = document.getElementById("lock-panel");
    if (panel) {
      panel.addEventListener("click", (e) => {
        const confirmBtn = e.target.closest("[data-action='confirm-match']");
        if (confirmBtn) {
          window.FS.Engine.confirmMatch(state);
          return;
        }
        const beamBtn = e.target.closest("[data-action='toggle-beam']");
        if (beamBtn) {
          state.spectroscope.beamActive = !state.spectroscope.beamActive;
          return;
        }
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
