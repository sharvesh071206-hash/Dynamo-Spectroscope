/* Flywheel Spectroscope - Centralized game state */
window.FS = window.FS || {};

(function () {
  const { CONSTANTS, LEVELS } = window.FS;

  function loadProgress() {
    try {
      const raw = localStorage.getItem(CONSTANTS.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          level2Unlocked: Boolean(parsed.level2Unlocked),
          bestScores: parsed.bestScores || {}
        };
      }
    } catch (_) {
      // Ignore storage errors in restricted contexts
    }
    return { level2Unlocked: false, bestScores: {} };
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(CONSTANTS.STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function cloneLocks(level) {
    return level.locks.map((lock) => ({
      ...lock,
      targetAngles: [...lock.targetAngles],
      matchedAngles: [],
      status: "locked" // locked | selected | partial | unlocked
    }));
  }

  function createInitialState() {
    const progress = loadProgress();
    return {
      screen: CONSTANTS.SCREENS.TITLE,
      previousScreen: CONSTANTS.SCREENS.TITLE,
      levelIndex: 0,
      currentLevel: LEVELS[0],
      timeRemaining: LEVELS[0].timeLimit,
      score: 0,
      combo: 0,
      elapsed: 0,

      progress,

      player: {
        x: LEVELS[0].playerStart.x,
        y: LEVELS[0].playerStart.y,
        vx: 0,
        vy: 0,
        radius: CONSTANTS.PLAYER.RADIUS,
        facing: 0,
        moving: false,
        targetPos: null
      },

      spectroscope: {
        x: LEVELS[0].spectroscope.x,
        y: LEVELS[0].spectroscope.y,
        radius: CONSTANTS.FLYWHEEL.RADIUS,
        angle: 0,
        targetAngle: 0,
        beamActive: false,
        spinPhase: 0
      },

      locks: cloneLocks(LEVELS[0]),
      selectedLockId: LEVELS[0].locks[0].id,
      nearbyLockId: null,
      nearSpectroscope: false,

      tutorial: {
        active: false,
        dismissed: false,
        step: 0
      },

      spotlight: {
        angle: -0.35,
        speed: 0.42
      },

      backspin: {
        warningTimer: 0,
        activeTimer: 0,
        cooldown: 8,
        direction: -1
      },

      feedback: {
        banner: "",
        tone: "info",
        timer: 0,
        particles: [],
        pulses: []
      },

      input: {
        keys: {},
        mouseX: CONSTANTS.CANVAS_WIDTH / 2,
        mouseY: CONSTANTS.CANVAS_HEIGHT / 2,
        mouseDown: false
      }
    };
  }

  function loadLevelIntoState(state, levelIndex) {
    const level = LEVELS[levelIndex] || LEVELS[0];
    state.levelIndex = levelIndex;
    state.currentLevel = level;
    state.timeRemaining = level.timeLimit;
    state.score = 0;
    state.combo = 0;

    state.player.x = level.playerStart.x;
    state.player.y = level.playerStart.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.moving = false;
    state.player.targetPos = null;

    state.spectroscope.x = level.spectroscope.x;
    state.spectroscope.y = level.spectroscope.y;
    state.spectroscope.angle = 0;
    state.spectroscope.targetAngle = 0;
    state.spectroscope.beamActive = false;

    state.locks = cloneLocks(level);
    state.selectedLockId = state.locks[0] ? state.locks[0].id : null;
    if (state.locks[0]) state.locks[0].status = "selected";

    state.nearbyLockId = null;
    state.nearSpectroscope = false;

    state.tutorial.active = Boolean(level.hasTutorial);
    state.tutorial.dismissed = false;
    state.tutorial.step = 0;

    state.spotlight.angle = -0.35;
    state.backspin.warningTimer = 0;
    state.backspin.activeTimer = 0;
    state.backspin.cooldown = 8;

    state.feedback.banner = "";
    state.feedback.timer = 0;
    state.feedback.particles = [];
    state.feedback.pulses = [];
  }

  window.FS.State = {
    createInitialState,
    loadLevelIntoState,
    saveProgress
  };
})();
