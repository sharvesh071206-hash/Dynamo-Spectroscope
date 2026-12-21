/* Flywheel Spectroscope - DOM UI controller (Phrase 3: Title screen & Controls) */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS, LEVELS } = window.FS;
  let lastOverlayKey = "";

  function renderTitleOverlay(state) {
    const selected = state.levelIndex;
    const l2Unlocked = state.progress.level2Unlocked;

    const bandsHtml = CONSTANTS.SPECTRUM.map(
      (b, idx) => `<span style="background:${b.color};animation-delay:${(idx * 0.22).toFixed(2)}s"></span>`
    ).join("");

    const levelCards = LEVELS.map((level, idx) => {
      const locked = idx === 1 && !l2Unlocked;
      const isSelected = selected === idx && !locked;
      return `
        <button
          type="button"
          class="level-card ${isSelected ? "selected" : ""}"
          data-action="select-level"
          data-level="${idx}"
          ${locked ? "disabled" : ""}
        >
          <div class="level-card-top">
            <span class="level-title">${level.name}</span>
            <span class="level-badge ${locked ? "locked" : ""}">${locked ? "LOCKED" : level.subtitle}</span>
          </div>
          <span class="level-meta">${level.locks.length} lock${level.locks.length > 1 ? "s" : ""} · ${level.timeLimit}s timer${locked ? " · Beat Level 1 to unlock" : ""}</span>
        </button>
      `;
    }).join("");

    return `
      <div class="overlay-center">
        <div class="title-card">
          <div class="title-eyebrow">Hydroelectric Lab · Optical Puzzle Arcade</div>
          <h1 class="title-heading">Flywheel Spectroscope</h1>
          <p class="title-desc">
            Spin up the turbine bay flywheel, split white beam light into elemental spectra, and lock every absorption line before the clock runs down.
          </p>
          <div class="title-bands" aria-hidden="true">${bandsHtml}</div>
          <div class="level-grid">${levelCards}</div>
          <div class="title-actions">
            <button type="button" class="btn btn-primary" data-action="play">Play ${LEVELS[selected]?.id === 2 && l2Unlocked ? "Level 2" : "Level 1"}</button>
            <button type="button" class="btn btn-ghost" data-action="open-controls">Controls</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderControlsOverlay() {
    return `
      <div class="overlay-center">
        <div class="modal-card">
          <div class="title-eyebrow">Field Manual</div>
          <h2 class="title-heading" style="font-size:28px;">Controls</h2>
          <div class="controls-list">
            <div class="control-row"><span>Move Engineer</span><span class="keycap">WASD / Arrows / Click</span></div>
            <div class="control-row"><span>Select Nearby Lock</span><span class="keycap">Tab / E / Click Lock</span></div>
            <div class="control-row"><span>Aim Flywheel</span><span class="keycap">Q / E or Drag Wheel</span></div>
            <div class="control-row"><span>Activate Light Beam</span><span class="keycap">Space</span></div>
            <div class="control-row"><span>Confirm Line Match</span><span class="keycap">Enter / F</span></div>
          </div>
          <div class="title-actions">
            <button type="button" class="btn btn-primary" data-action="close-controls">Back</button>
          </div>
        </div>
      </div>
    `;
  }

  function attachOverlayEvents(overlay, state) {
    overlay.onclick = (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn || btn.disabled) return;
      const action = btn.getAttribute("data-action");

      if (action === "select-level") {
        const idx = Number(btn.getAttribute("data-level"));
        if (idx === 1 && !state.progress.level2Unlocked) return;
        window.FS.State.loadLevelIntoState(state, idx);
        lastOverlayKey = "";
      } else if (action === "play") {
        window.FS.Engine.startLevel(state, state.levelIndex);
        lastOverlayKey = "";
      } else if (action === "open-controls") {
        state.previousScreen = state.screen;
        state.screen = CONSTANTS.SCREENS.CONTROLS;
        lastOverlayKey = "";
      } else if (action === "close-controls") {
        state.screen = state.previousScreen || CONSTANTS.SCREENS.TITLE;
        lastOverlayKey = "";
      }
    };
  }

  function syncUI(state) {
    const hud = document.getElementById("hud-bar");
    const panel = document.getElementById("lock-panel");
    const controls = document.getElementById("controls-bar");
    const overlay = document.getElementById("overlay-layer");

    if (hud) {
      hud.textContent = `Flywheel Spectroscope · ${state.currentLevel.name} · Score: ${state.score} · Time: ${Math.ceil(state.timeRemaining)}s`;
    }
    if (panel) {
      panel.innerHTML = `<div style="font-weight:600;margin-bottom:8px;">Lock Patterns</div><div style="color:#8ea2c8;font-size:13px;">${state.locks.length} lock(s) configured for this level.</div>`;
    }
    if (controls) {
      controls.textContent = "WASD / Arrow Keys: Move · Q/E or Drag: Aim Flywheel · Space: Beam · Enter: Confirm Match";
    }

    if (overlay) {
      const overlayKey = `${state.screen}|${state.levelIndex}|${state.progress.level2Unlocked}`;
      if (overlayKey !== lastOverlayKey) {
        lastOverlayKey = overlayKey;
        if (state.screen === CONSTANTS.SCREENS.TITLE) {
          overlay.innerHTML = renderTitleOverlay(state);
        } else if (state.screen === CONSTANTS.SCREENS.CONTROLS) {
          overlay.innerHTML = renderControlsOverlay();
        } else {
          overlay.innerHTML = "";
        }
        attachOverlayEvents(overlay, state);
      }
    }
  }

  window.FS.UI = { syncUI };
})();
