# MIRRORVALE: THE SOLSTICE ENGINE

[![Competition](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![Rank](https://make.fun/badge/best-open-world-game-20261224-0000/clytjpgemini/mirrorvale-solstice-mf/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![Reward](https://make.fun/badge/best-open-world-game-20261224-0000/clytjpgemini/mirrorvale-solstice-mf/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An offline, true-3D four-biome open world adventure built for the make.fun bounty [`best-open-world-game-20261224-0000`](https://make.fun/bounty/best-open-world-game-20261224-0000) using vendored **Three.js r170**, custom GLSL shaders, procedural Canvas PBR textures, and offline Web Audio synthesis.

## Overview

Traverse the sweeping valley of **Mirrorvale** across four living biomes — **Oakhaven Autumn Valley**, **Redrock Mesas**, **Glacial Gorge**, and the snow-capped **Solstice Peaks** — **on foot**, by **4-wheel Brass Trail-Rover**, or soaring on a **Solar Wing-Glider**.

Climb towering stone ridges to rotate **4 colossal Bronze Heliostat Mirror Towers**, casting volumetric golden sunbeams across the sky that physically **thaw frozen glacial gorges**, **ignite an ornate translucent Golden Crystal Sky-Bridge**, and **burn away abyssal shadow-mist** so the living **Oakhaven Supply Caravan** can reach the **Great Astrolabe Citadel** while your engraved **Cartographer's Atlas** updates live.

## Controls

- `WASD` / Arrows — Move Explorer or drive Brass Trail-Rover (`Shift` sprint)
- Mouse drag / Wheel — Orbit camera / adjust distance
- `Space` — Jump / mantle (or tap mid-air to deploy Solar Wing-Glider)
- `E` — Mount / dismount Brass Trail-Rover (`V` recall to road)
- `G` — Deploy / stow Solar Wing-Glider
- `F` — Rotate nearby Bronze Heliostat Mirror Tower
- `Q` / Right-Click — Brass Spyglass landmark scanner
- `T` — Cycle Sun-Hour Dial (Morning / Noon / Crimson-Gold Sunset)
- `M` — Toggle Engraved Cartographer's Atlas (click landmarks to plot route, rotate heliostats)

## Local Play & Packaging

```bash
node serve.ts
# Open http://localhost:8080
```

Generate the offline dossier into a local folder:

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Architecture

- `game/vendor/three.module.min.js` — Vendored Three.js r170 (offline, zero network requests)
- `game/src/` — 18 single-responsibility ES modules (`config.js`, `terrain.js`, `textures.js`, `shaders.js`, `heliostats.js`, `landmarks.js`, `foliage.js`, `caravan.js`, `player.js`, `rover.js`, `tasks.js`, `world.js`, `renderer.js`, `atlas.js`, `hud.js`, `audio.js`, `input.js`, `main.js`)
- `screenshots/` — Four live 1280×720 renders captured from the running engine (`1-cover.jpg`, `2-atlas.jpg`, `3-mirror-foot.jpg`, `4-rover-sunset.jpg`)

## License

MIT — see [LICENSE](LICENSE).
