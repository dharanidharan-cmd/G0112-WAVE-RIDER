# WAVE RIDER (G0112)

An HTML5 Canvas arcade surfing game with dynamic wave slope physics, balance control, environmental tide switches, Web Audio synthesized sound effects, and 10 progressive ocean stages.

## Features

- **Dynamic Wave Physics**: Real-time sinusoidal, breaking, and turbulent wave surfaces with slope-driven acceleration and board tilt.
- **Balance & Combo System**: Keep your balance needle inside the `40–60` Perfect zone for bonus points and slower combo decay; hitting `0` or `100` triggers a wipeout.
- **10 Handcrafted Stages**: Progress from calm tropical swells to bioluminescent dual-lane currents and the final sunset storm gauntlet.
- **Energy & Environmental Switches (Levels 6–10)**: Manage Energy across `Recover`, `Power Carve`, and `Switch` actions while activating beacons that calm swells, reverse tide direction, neutralize currents, or open safe routes.
- **1–3 Star Ratings & Persistent Saves**: Automatic `localStorage` persistence for unlocked stages, best scores, fastest completion times, max combos, and earned stars (up to 30 ★).
- **Keyboard & Touch Support**: Full desktop keyboard shortcuts plus responsive on-screen touch controls for mobile and tablet viewports.
- **Synthesized Web Audio**: Procedural ocean surf ambience and arcade sound effects with master volume, SFX, ambient, and screen-shake toggles.

## Controls

| Action | Keyboard | Touch / Mobile |
| :--- | :--- | :--- |
| Lean Left / Right | `A` / `D` or `◀` / `▶` | On-screen `◀` / `▶` |
| Jump / Upper Lane (Lv 8) | `W` or `▲` | `▲` button |
| Crouch / Lower Lane (Lv 8) | `S` or `▼` | `▼` button |
| Balance Recovery Pulse | `Space` | `RECOVER` button |
| Activate Nearby Switch (Lv 6–10) | `E` (or touch beacon) | `SW [E]` button |
| Power Carve Boost (Lv 6–10) | `Shift` | `CARVE` button |
| Pause / Resume | `Esc` or `P` | HUD `PAUSE` button |
| Quick Restart | `R` | HUD `RESTART` button |

## Stages Overview

| # | Stage Name | Difficulty | Theme | Key Mechanics |
| :--- | :--- | :--- | :--- | :--- |
| 1 | FIRST RIDE | Very Easy | Tropical | Balance & marker collection |
| 2 | FIND YOUR BALANCE | Easy | Sunny | Buoys & jumping |
| 3 | BLUE CURRENT | Easy-Medium | Azure | Rocks & crouching stability |
| 4 | WAVE MASTER | Medium | Turquoise | Breaking waves & debris |
| 5 | TURBULENT WATERS | Medium-Hard | Golden | Moving hazards & currents |
| 6 | SWITCH THE TIDE | Hard | Twilight | Energy meter & tide switches |
| 7 | STORM CHASER | Hard | Storm | Rain, lightning & sea mines |
| 8 | THE SPLIT CURRENT | Very Hard | Bioluminescent | Dual wave lanes (`W`/`S`) |
| 9 | EXTREME SURF | Expert | Crimson | Finish with Energy remaining |
| 10 | THE ULTIMATE WAVE | Final Challenge | Sunset Storm | Final Tide Gate & final path |

## Project Structure

- `index.html` — Game shell, HUD, overlay screens, and touch controls
- `style.css` — Responsive ocean UI theme, HUD meters, modals, and accessibility styles
- `levels.js` — All 10 stage definitions and level integrity validation helpers
- `audio.js` — Zero-dependency Web Audio synthesizer (`WaveAudio`)
- `script.js` — Core game loop, wave mathematics, physics, collision handling, and Canvas 2D renderer
- `manifest.webmanifest` — Progressive Web App metadata
- `tests/` — Automated Node unit tests (`levels.test.js`, `audio.test.js`)

## Running Locally

Open `index.html` directly in any modern browser, or serve the directory over HTTP:

```bash
npx serve .
```

## Running Tests

Requires Node.js (v18+):

```bash
npm test
```
