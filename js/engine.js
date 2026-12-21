/* Flywheel Spectroscope - Simulation engine (Phrase 1 scaffold) */
window.FS = window.FS || {};

(function () {
  function update(state, dt) {
    state.elapsed += dt;
    state.spectroscope.spinPhase += dt;
  }

  function startLevel(state, levelIndex) {
    window.FS.State.loadLevelIntoState(state, levelIndex);
    state.screen = window.FS.CONSTANTS.SCREENS.PLAYING;
  }

  window.FS.Engine = {
    update,
    startLevel
  };
})();
