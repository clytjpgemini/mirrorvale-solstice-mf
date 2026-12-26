// Engine bootstrap, deterministic URL shot hooks (?shot=cover|atlas|mirror|rover),
// fixed-timestep simulation loop, and inspection interface.

import { createRenderer } from './renderer.js';
import { createWorld } from './world.js';
import { createAtlas } from './atlas.js';
import { createHUD } from './hud.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');

const canvas = document.getElementById('game-canvas');
const atlasCanvas = document.getElementById('atlas-canvas');
const profileCanvas = document.getElementById('profile-canvas');
const minimapCanvas = document.getElementById('minimap-canvas');

const rendererApi = createRenderer(canvas);
const world = createWorld(rendererApi.scene);
const atlas = createAtlas(atlasCanvas, profileCanvas, minimapCanvas);
const audio = createAudio();

let started = Boolean(shotParam);
let lastFrame = performance.now();
let simClock = 0;

function rotateTowerByIdOrNear(id = null) {
  const tower = id ? world.heliostats.rotateTower(id, 1) : world.getNearestTower(14.0);
  if (!tower) return false;
  if (!id) world.heliostats.rotateTower(tower.spec.id, 1);
  audio.playChime('rotate');
  world.tasks.evaluateTowers(world.heliostats.towers, (k) => audio.playChime(k));
  hud.syncAtlasJournal(world);
  if (world.isAtlasOpen()) atlas.renderAtlas(world);
  return true;
}

const hud = createHUD({
  onPlay() {
    started = true;
    audio.unlock();
    rendererApi.releaseFixedCamera();
  },
  onCloseAtlas() {
    world.setAtlasOpen(false);
  },
  onRotateTower(id) {
    rotateTowerByIdOrNear(id);
  },
});

const input = createInput(canvas, {
  onUserInteract() {
    audio.unlock();
    if (started && !shotParam) rendererApi.releaseFixedCamera();
  },
  onOrbit(dx, dy) {
    if (!world.isAtlasOpen()) rendererApi.orbit(dx, dy);
  },
  onZoom(delta) {
    if (!world.isAtlasOpen()) rendererApi.zoom(delta);
  },
  onToggleMount() {
    if (!started || world.isAtlasOpen()) return;
    if (world.player.state.mounted) {
      world.player.state.mounted = false;
      world.player.setPosition(world.rover.state.x - 2.6, world.rover.state.z + 1.4, world.rover.state.yaw, world.tasks.state.bridgeIgnited);
    } else if (Math.hypot(world.player.state.x - world.rover.state.x, world.player.state.z - world.rover.state.z) < 9.5) {
      world.player.state.mounted = true;
      world.player.state.gliding = false;
      audio.playChime('rotate');
    }
  },
  onRecallRover() {
    if (!started || world.isAtlasOpen()) return;
    world.rover.recallNear(world.player.state.x, world.player.state.z, world.player.state.yaw, world.tasks.state.bridgeIgnited);
  },
  onToggleGlider() {
    if (!started || world.isAtlasOpen()) return;
    world.player.toggleGlider();
  },
  onRotateTower() {
    if (!started) return;
    rotateTowerByIdOrNear(null);
  },
  onCycleTime() {
    if (!started) return;
    world.applyTimePreset(world.getTimePresetIndex() + 1, rendererApi);
  },
  onToggleAtlas() {
    if (!started) return;
    const open = world.toggleAtlas();
    if (open) {
      hud.syncAtlasJournal(world);
      atlas.renderAtlas(world);
    }
  },
  onToggleSpyglass(active) {
    if (!started || world.isAtlasOpen()) return;
    world.setSpyglass(active);
  },
  onEscape() {
    if (world.isAtlasOpen()) world.setAtlasOpen(false);
    else world.setSpyglass(false);
  },
});

atlasCanvas?.addEventListener('click', (evt) => {
  const picked = atlas.pickLandmark(evt, world);
  if (picked) {
    hud.syncAtlasJournal(world);
    audio.playChime('cairn');
  }
});

// Initial preset & deterministic shot staging.
world.applyTimePreset(0, rendererApi);
if (shotParam) {
  hud.hideLanding();
  world.configureShot(shotParam, rendererApi);
  hud.syncAtlasJournal(world);
  if (shotParam === 'atlas') atlas.renderAtlas(world);
  world.update(0.016, input, rendererApi.getYaw(), audio);
} else {
  // Show sweeping live valley vista behind dismissible landing title.
  world.configureShot('cover', rendererApi);
  hud.showLanding(true);
}

let minimapTick = 0;

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
  lastFrame = now;
  simClock += dt;

  if (!shotParam && started && !world.isAtlasOpen()) {
    world.update(dt, input, rendererApi.getYaw(), audio);
    rendererApi.updateFollowCamera(
      world.getActiveCoords(),
      world.player.state.yaw,
      world.player.state.mounted,
      world.isSpyglass(),
      dt,
    );
    audio.update(world.player.state.mounted, world.rover.state.speed, world.player.state.gliding);
  } else {
    // Keep sunbeams, water shimmer, windmills, eagles, and dust alive even on paused landing/shots.
    world.waterMat.uniforms.uTime.value = simClock;
    world.heliostats.update(simClock, 0, world.getTimePresetIndex() === 2 ? 0.85 : 1.0);
    world.landmarks.update(simClock, 0, world.tasks.state);
  }

  minimapTick += dt;
  if (minimapTick > 0.08) {
    minimapTick = 0;
    atlas.renderMinimap(world, rendererApi.getYaw());
  }

  hud.update(world, rendererApi.getYaw());
  rendererApi.render(simClock);
  requestAnimationFrame(tick);
}

window.__MIRRORVALE__ = {
  getState: () => ({
    started,
    shot: shotParam,
    atlasOpen: world.isAtlasOpen(),
    timePreset: world.getTimePresetIndex(),
    mounted: world.player.state.mounted,
    gliding: world.player.state.gliding,
    spyglass: world.isSpyglass(),
    player: { x: world.player.state.x, y: world.player.state.y, z: world.player.state.z },
    rover: { x: world.rover.state.x, y: world.rover.state.y, z: world.rover.state.z, kmh: world.rover.state.kmh },
    aligned: world.heliostats.towers.filter((t) => t.isAligned()).length,
    bridgeIgnited: world.tasks.state.bridgeIgnited,
    glacierThawed: world.tasks.state.glacierThawed,
    mistBurned: world.tasks.state.mistBurned,
  }),
  renderAtlasNow: () => {
    hud.syncAtlasJournal(world);
    atlas.renderAtlas(world);
  },
  setCamera: (pos, target, fov) => rendererApi.setFixedCamera(pos, target, fov),
  configureShot: (name) => {
    world.configureShot(name, rendererApi);
    hud.syncAtlasJournal(world);
    if (name === 'atlas') atlas.renderAtlas(world);
  },
};

atlas.renderMinimap(world, rendererApi.getYaw());
hud.update(world, rendererApi.getYaw());
requestAnimationFrame(tick);
