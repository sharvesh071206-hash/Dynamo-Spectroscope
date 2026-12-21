/* Flywheel Spectroscope - Level definitions */
window.FS = window.FS || {};

window.FS.LEVELS = [
  {
    id: 1,
    name: "Level 1: Turbine Bay",
    subtitle: "Starter Calibration",
    objective: "Match the lock's light lines.",
    timeLimit: 150,
    hasTutorial: true,
    hasSpotlight: false,
    hasBackspin: false,
    playerStart: { x: 250, y: 375 },
    spectroscope: { x: 610, y: 375 },
    obstacles: [
      { id: "pipe-nw", x: 90, y: 126, w: 185, h: 46, kind: "pipe" },
      { id: "pipe-ne", x: 1005, y: 126, w: 185, h: 46, kind: "pipe" },
      { id: "pipe-sw", x: 90, y: 552, w: 185, h: 46, kind: "pipe" }
    ],
    locks: [
      {
        id: "lock-h1",
        name: "Hydrogen Seal",
        symbol: "H",
        element: "Hydrogen",
        lane: "Main Bay",
        x: 990,
        y: 375,
        radius: 44,
        targetAngles: [35, 95, 145],
        color: "#22d3ee"
      }
    ]
  },
  {
    id: 2,
    name: "Level 2: Dual Lanes",
    subtitle: "Spotlight & Backspin",
    objective: "Match both elemental locks before time runs out.",
    timeLimit: 95,
    hasTutorial: false,
    hasSpotlight: true,
    hasBackspin: true,
    playerStart: { x: 210, y: 360 },
    spectroscope: { x: 590, y: 360 },
    obstacles: [
      { id: "lane-divider-top", x: 736, y: 120, w: 28, h: 175, kind: "pillar" },
      { id: "lane-divider-bottom", x: 736, y: 425, w: 28, h: 175, kind: "pillar" }
    ],
    locks: [
      {
        id: "lock-na1",
        name: "Sodium Gate",
        symbol: "Na",
        element: "Sodium",
        lane: "North Lane",
        x: 1040,
        y: 220,
        radius: 42,
        targetAngles: [24, 88, 152],
        color: "#f59e0b"
      },
      {
        id: "lock-hg1",
        name: "Mercury Gate",
        symbol: "Hg",
        element: "Mercury",
        lane: "South Lane",
        x: 1040,
        y: 500,
        radius: 42,
        targetAngles: [48, 112, 166],
        color: "#38bdf8"
      }
    ]
  }
];
