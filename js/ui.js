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

  function renderResultOverlay(state, won) {
    const unlockedCount = state.locks.filter((l) => l.status === "unlocked").length;
    const best = state.progress.bestScores[`level-${state.currentLevel.id}`] || state.score;
    const canContinue = won && state.levelIndex === 0;

    return `
      <div class="overlay-center">
        <div class="modal-card" style="text-align:center;">
          <div class="title-eyebrow" style="color:${won ? "var(--green)" : "var(--coral)"};">${state.currentLevel.name}</div>
          <h2 class="title-heading" style="font-size:38px;margin-bottom:10px;">${won ? "Calibration Complete" : "Time Expired"}</h2>
          <p class="title-desc" style="margin:0 auto 20px;">
            ${won ? (canContinue ? "Hydrogen Seal unlocked! Level 2 is now open." : "Both elemental locks matched. Facility stabilized!") : "The turbine timer ran out before all absorption lines were locked."}
          </p>
          <div class="level-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:22px;">
            <div class="control-row" style="flex-direction:column;gap:2px;"><span class="metric-label">Score</span><strong class="metric-val tabular" style="font-size:20px;">${state.score}</strong></div>
            <div class="control-row" style="flex-direction:column;gap:2px;"><span class="metric-label">Locks</span><strong class="metric-val tabular" style="font-size:20px;color:var(--green);">${unlockedCount}/${state.locks.length}</strong></div>
            <div class="control-row" style="flex-direction:column;gap:2px;"><span class="metric-label">Best</span><strong class="metric-val tabular" style="font-size:20px;color:var(--amber);">${best}</strong></div>
          </div>
          <div class="title-actions" style="justify-content:center;">
            ${canContinue ? `<button type="button" class="btn btn-amber" data-action="next-level">Continue to Level 2</button>` : ""}
            <button type="button" class="btn btn-primary" data-action="restart">Restart Level</button>
            <button type="button" class="btn btn-ghost" data-action="title">Title Screen</button>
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
      } else if (action === "restart") {
        window.FS.Engine.startLevel(state, state.levelIndex);
        lastOverlayKey = "";
      } else if (action === "next-level") {
        window.FS.Engine.startLevel(state, 1);
        lastOverlayKey = "";
      } else if (action === "title") {
        state.screen = CONSTANTS.SCREENS.TITLE;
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

  let lastPanelKey = "";
  let lastHudKey = "";

  function renderHudBar(state) {
    const unlockedCount = state.locks.filter((l) => l.status === "unlocked").length;
    const totalLocks = state.locks.length || 1;
    const lockPct = Math.round((unlockedCount / totalLocks) * 100);
    const timeSec = Math.max(0, Math.ceil(state.timeRemaining));
    const timePct = Math.max(0, Math.min(100, Math.round((state.timeRemaining / state.currentLevel.timeLimit) * 100)));
    const timeClass = timeSec <= 15 ? "danger" : timeSec <= 30 ? "warn" : "";

    return `
      <div class="hud-row">
        <div class="hud-brand">
          <span class="hud-brand-title">Flywheel Spectroscope</span>
          <span class="level-badge">${state.currentLevel.name}</span>
        </div>
        <div class="hud-metrics">
          <span class="metric-chip">
            <svg class="hud-icon" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2"><polygon points="12 2 15 9 22 9 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9 9 9 12 2"/></svg>
            <span class="metric-label">Score</span>
            <span class="metric-val tabular">${state.score}</span>
          </span>
          <span class="metric-chip ${timeClass}">
            <svg class="hud-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <span class="metric-label">Time</span>
            <span class="metric-val tabular">${timeSec}s</span>
            <span class="hud-progress"><span style="width:${timePct}%;background:${timeSec <= 15 ? "#fb7185" : timeSec <= 30 ? "#f59e0b" : "#22d3ee"}"></span></span>
          </span>
          <span class="metric-chip">
            <svg class="hud-icon" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
            <span class="metric-label">Locks</span>
            <span class="metric-val tabular" style="color:var(--green)">${unlockedCount}/${totalLocks}</span>
            <span class="hud-progress"><span style="width:${lockPct}%;background:#34d399"></span></span>
          </span>
          ${state.screen === CONSTANTS.SCREENS.PLAYING && state.currentLevel.hasTutorial ? `<button type="button" class="btn btn-ghost hud-mini-btn" data-action="${state.tutorial.active && !state.tutorial.dismissed ? "dismiss-tutorial" : "repeat-tutorial"}">${state.tutorial.active && !state.tutorial.dismissed ? "Skip Guide" : "Guide"}</button>` : ""}
          ${state.screen === CONSTANTS.SCREENS.PLAYING ? `<button type="button" class="btn btn-ghost hud-mini-btn" data-action="go-title">Menu</button>` : ""}
        </div>
      </div>
      ${state.screen === CONSTANTS.SCREENS.PLAYING ? `<div class="hud-objective"><strong style="color:var(--cyan);font-size:10px;letter-spacing:0.08em;text-transform:uppercase;">Objective</strong><span>${state.currentLevel.objective}</span></div>` : ""}
    `;
  }

  function renderLockPanel(state) {
    const cards = state.locks
      .map((lock) => {
        const isSelected = lock.id === state.selectedLockId;
        const statusClass =
          lock.status === "unlocked"
            ? "unlocked"
            : lock.matchedAngles.length > 0
              ? "partial"
              : isSelected
                ? "selected"
                : "locked";
        const targetTicks = lock.targetAngles
          .map((deg) => {
            const pct = (deg / 180) * 100;
            const matched = lock.matchedAngles.includes(deg);
            return `<span class="spectrum-line" style="left:${pct}%;background:${matched ? "#34d399" : lock.color};box-shadow:0 0 6px ${matched ? "#34d399" : lock.color};"></span>`;
          })
          .join("");
        const normAngle = ((state.spectroscope.angle % 180) + 180) % 180;
        const needlePct = (normAngle / 180) * 100;
        const liveNeedle =
          isSelected && state.spectroscope.beamActive
            ? `<span class="spectrum-line" style="left:${needlePct}%;width:2px;background:#ffffff;box-shadow:0 0 8px #22d3ee;"></span>`
            : "";
        return `
          <div class="lock-card ${isSelected ? "selected" : ""} ${lock.status === "unlocked" ? "unlocked" : ""}" data-select-lock="${lock.id}">
            <div class="lock-card-head">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="lock-symbol" style="background:${lock.color}">${lock.symbol}</span>
                <div>
                  <div style="font-weight:700;font-size:13px;">${lock.name}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${lock.lane || lock.element}</div>
                </div>
              </div>
              <span class="lock-status-pill ${statusClass}">${lock.status}</span>
            </div>
            <div class="spectrum-bar" title="Target absorption lines">${targetTicks}${liveNeedle}</div>
          </div>
        `;
      })
      .join("");

    const preview = window.FS.Engine.getAlignmentPreview(state);
    const alignHint = preview.lock
      ? preview.aligned
        ? `<div style="margin-top:8px;font-size:12px;font-weight:700;color:var(--green);">● LINE ALIGNED — Press Enter to lock!</div>`
        : state.spectroscope.beamActive
          ? `<div style="margin-top:8px;font-size:12px;color:var(--amber);">Nearest target: ${preview.deg}° (off by ${Math.round(preview.diff)}°)</div>`
          : `<div style="margin-top:8px;font-size:12px;color:var(--text-muted);">Beam offline — press Space to scan.</div>`
      : "";

    return `
      <div class="panel-heading">
        <span>Lock Patterns</span>
        <span class="tabular" style="color:var(--text-muted);font-size:11px;">${Math.round(((state.spectroscope.angle % 180) + 180) % 180)}°</span>
      </div>
      ${cards}
      <div style="display:grid;gap:8px;margin-top:10px;">
        <button type="button" class="btn btn-ghost" style="width:100%;padding:8px 12px;font-size:12px;" data-action="toggle-beam">${state.spectroscope.beamActive ? "Beam: ON (Space)" : "Turn Beam ON (Space)"}</button>
        <button type="button" class="btn ${preview.aligned ? "btn-amber" : "btn-primary"}" style="width:100%;padding:9px 12px;font-size:12px;" data-action="confirm-match">Confirm Match (Enter)</button>
      </div>
      ${alignHint}
      <div style="margin-top:12px;padding:10px;border-radius:8px;background:rgba(9,17,36,0.58);border:1px solid var(--border-subtle);font-size:12px;color:var(--text-secondary);">
        <strong style="color:var(--cyan);">Objective:</strong> ${state.currentLevel.objective}
      </div>
    `;
  }

  function renderControlsBar() {
    return `
      <span class="hint-group"><span class="keycap">WASD / Arrows</span> Move</span>
      <span class="hint-group"><span class="keycap">Q / E / Drag</span> Aim Flywheel</span>
      <span class="hint-group"><span class="keycap">Space</span> Toggle Beam</span>
      <span class="hint-group"><span class="keycap">Enter / F</span> Confirm Match</span>
      <span class="hint-group"><span class="keycap">Tab</span> Next Lock</span>
    `;
  }

  function syncUI(state) {
    const hud = document.getElementById("hud-bar");
    const panel = document.getElementById("lock-panel");
    const controls = document.getElementById("controls-bar");
    const overlay = document.getElementById("overlay-layer");

    if (hud) {
      const hudKey = `${state.screen}|${state.currentLevel.id}|${state.score}|${Math.ceil(state.timeRemaining)}|${state.locks.filter((l) => l.status === "unlocked").length}|${state.tutorial.active}:${state.tutorial.dismissed}`;
      if (hudKey !== lastHudKey) {
        lastHudKey = hudKey;
        hud.innerHTML = renderHudBar(state);
        hud.onclick = (e) => {
          if (e.target.closest("[data-action='go-title']")) {
            state.screen = CONSTANTS.SCREENS.TITLE;
            lastOverlayKey = "";
          } else if (e.target.closest("[data-action='dismiss-tutorial']")) {
            state.tutorial.dismissed = true;
            state.tutorial.active = false;
          } else if (e.target.closest("[data-action='repeat-tutorial']")) {
            window.FS.Engine.resetTutorial(state);
          }
        };
      }
    }
    if (panel) {
      const panelKey = `${state.currentLevel.id}|${state.selectedLockId}|${state.spectroscope.beamActive}|${Math.round(state.spectroscope.angle)}|${state.locks.map((l) => `${l.status}:${l.matchedAngles.length}`).join(",")}`;
      if (panelKey !== lastPanelKey) {
        lastPanelKey = panelKey;
        panel.innerHTML = renderLockPanel(state);
      }
    }
    if (controls && !controls.dataset.ready) {
      controls.dataset.ready = "1";
      controls.innerHTML = renderControlsBar();
    }

    if (overlay) {
      const overlayKey = `${state.screen}|${state.levelIndex}|${state.progress.level2Unlocked}`;
      if (overlayKey !== lastOverlayKey) {
        lastOverlayKey = overlayKey;
        if (state.screen === CONSTANTS.SCREENS.TITLE) {
          overlay.innerHTML = renderTitleOverlay(state);
        } else if (state.screen === CONSTANTS.SCREENS.CONTROLS) {
          overlay.innerHTML = renderControlsOverlay();
        } else if (state.screen === CONSTANTS.SCREENS.VICTORY) {
          overlay.innerHTML = renderResultOverlay(state, true);
        } else if (state.screen === CONSTANTS.SCREENS.DEFEAT) {
          overlay.innerHTML = renderResultOverlay(state, false);
        } else {
          overlay.innerHTML = "";
        }
        attachOverlayEvents(overlay, state);
      }
    }
  }

  window.FS.UI = { syncUI };
})();
