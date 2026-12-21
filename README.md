# Flywheel Spectroscope (Dynamo Spectroscope)

A single-screen 2D optical puzzle arcade game set inside a hydroelectric turbine facility. Spin up the flywheel spectroscope, split white beam light into elemental absorption bands, and lock every target line before the timer runs out.

## Objective
- **Level 1 — Turbine Bay**: A calm starter bay with one elemental lock (**Hydrogen Seal**) and a generous 150-second timer. Includes a guided 5-step tutorial that can be skipped or replayed at any time.
- **Level 2 — Dual Lanes** *(unlocked after completing Level 1)*: Two distinct lanes containing **Sodium Gate (Na)** and **Mercury Gate (Hg)** locks, a rotating spotlight cone, occasional backspin torque spikes, and a tighter 95-second timer.

## Controls
| Action | Input |
| --- | --- |
| Move player | `WASD`, `Arrow Keys`, or click on the floor |
| Select lock | Click a lock, click its card in the right panel, or press `Tab` |
| Toggle light beam | `Space` (or **Turn Beam ON** button) |
| Aim flywheel | `Q` / `E`, `[` / `]`, drag the flywheel, or scroll wheel |
| Confirm line match | `Enter`, `F`, or **Confirm Match** button |

## How to Open
No build step or server is required — all scripts use standard browser globals so the game works directly from disk:

1. Clone or download this repository.
2. Open `index.html` in any modern web browser (Chrome, Edge, Firefox, Safari).

*(Optional)* You can also serve the folder with any static server, such as:
```bash
npx serve .
```
