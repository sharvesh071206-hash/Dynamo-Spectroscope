/* Flywheel Spectroscope - Shared constants */
window.FS = window.FS || {};

window.FS.CONSTANTS = {
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,

  SCREENS: {
    TITLE: "title",
    PLAYING: "playing",
    VICTORY: "victory",
    DEFEAT: "defeat",
    CONTROLS: "controls"
  },

  PLAYER: {
    RADIUS: 18,
    SPEED: 260
  },

  FLYWHEEL: {
    RADIUS: 58,
    ROTATION_SPEED: 1.9,
    MATCH_TOLERANCE_DEG: 7
  },

  // Normalized absorption band positions (0..180 deg) and spectral colors
  SPECTRUM: [
    { id: "violet", label: "Violet", color: "#8b5cf6", nm: 410 },
    { id: "blue", label: "Blue", color: "#38bdf8", nm: 470 },
    { id: "cyan", label: "Cyan", color: "#22d3ee", nm: 500 },
    { id: "green", label: "Green", color: "#34d399", nm: 540 },
    { id: "amber", label: "Amber", color: "#fbbf24", nm: 590 },
    { id: "red", label: "Red", color: "#fb7185", nm: 650 }
  ],

  STORAGE_KEY: "flywheel-spectroscope-progress-v1"
};
