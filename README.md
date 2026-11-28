# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/longd487/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/longd487/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

This repository is an entry for the make.fun bounty ["Make the best turkey escape game"](https://make.fun/bounty/turkey-run-game-01). The entry is a complete turkey escape game that runs in a desktop browser from its own static files, with no network request: a turkey flees the farmer across the farmyard, the barn and the kitchen, and has to reach the forest before Thanksgiving dinner.

## The game

**Gobble Dash — The Great Turkey Escape.** Thanksgiving is coming, and you are the dinner. Run 1,200 metres from the farmyard to the forest while the farmer chases you down. Jump the fences and hay bales, slide under the washing line, dash through the bales, dodge the falling carving knives and the glowing oven — and grab corn on the way.

- A farmer who never stops: every stumble lets him gain, every corn and clean stretch pulls you away; if he reaches you, you are caught
- Three stages that grow harder: Farmyard, Barn, Kitchen — faster, denser, with new hazards in each
- Hide in the golden haystacks to make the farmer lose you for a moment
- HUD with score, distance to the forest, three lives and a farmer-gap meter, plus stage banners
- Title screen, pause, and end screens for both fates — caught or escaped — with a restart
- Synthesised gobbles, jumps, chimes and a banjo-ish pluck loop (WebAudio, no audio files)
- All art drawn in code: the turkey, the farmer, the barn, the kitchen — one autumn palette

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server, e.g. `node serve.ts`). No install, no network.

| Control | What it does |
| --- | --- |
| Space / ↑ / W / click | Jump |
| S / ↓ | Slide under the washing line |
| Shift / D | Dash (smashes hay bales) |
| P | Pause |
| M | Sound on / off |
| R | Restart after being caught or escaping |

## Layout

- `game/` — the playable game as static files: `index.html`, `style.css`, `src/` (one clear job per file: `config`, `random`, `audio`, `input`, `world`, `render`, `hud`, `shots`, `main`)
- `screenshots/` — 4 renders of the game's own code: title, farmyard run, kitchen run, escaped
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local play-testing

## Screenshots

The four screenshots are deterministic renders of the game's own code: `game/src/shots.js` plays the real rules forward from a fixed seed with an autopilot (`?shot=title|farm|kitchen|escaped`), and the frames are captured in a browser.

<sub>Entered on make.fun — [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)</sub>
