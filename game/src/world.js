// World assembly: vertex-shaded continuous terrain, GLSL water, carved stone overlook,
// landmarks, heliostats, foliage, caravan, explorer, rover, tasks & deterministic shot staging.
import * as THREE from '../vendor/three.module.min.js';
import { LANDMARKS, TERRAIN_SEGMENTS, TERRAIN_SIZE, TIME_PRESETS, WATER_LEVEL } from './config.js';
import { getBiomeWeights, getRiverDistance, getRoadDistance, getTerrainHeight } from './terrain.js';
import { createTextureLibrary } from './textures.js';
import { buildTerrainHeightTexture, createWaterMaterial } from './shaders.js';
import { createHeliostats } from './heliostats.js';
import { createLandmarks } from './landmarks.js';
import { createFoliage } from './foliage.js';
import { createCaravanAndLife } from './caravan.js';
import { createPlayer } from './player.js';
import { createRover } from './rover.js';
import { createTasks } from './tasks.js';

function buildTerrainMesh(textures) {
  const geo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, TERRAIN_SEGMENTS, TERRAIN_SEGMENTS);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, colors = new Float32Array(pos.count * 3), col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) pos.setY(i, getTerrainHeight(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = pos.getY(i), slope = 1 - Math.max(0, Math.min(1, nrm.getY(i)));
    const b = getBiomeWeights(x, z, h);
    let r = 0.42 * b.autumn + 0.72 * b.redrock + 0.62 * b.glacial + 0.86 * b.alpine;
    let g = 0.50 * b.autumn + 0.36 * b.redrock + 0.73 * b.glacial + 0.88 * b.alpine;
    let bl = 0.25 * b.autumn + 0.23 * b.redrock + 0.80 * b.glacial + 0.91 * b.alpine;
    const p = 0.5 + 0.5 * Math.sin(x * 0.045) * Math.cos(z * 0.038);
    if (b.autumn > 0.35 && h > WATER_LEVEL + 1.5 && h < 42) { r += p * 0.11 * b.autumn; g += p * 0.04 * b.autumn; }
    if (slope > 0.16) {
      const rt = Math.min(1, (slope - 0.16) * 2.8), bd = 0.5 + 0.5 * Math.sin(h * 0.85), rr = b.redrock > 0.28;
      r += ((rr ? 0.68 + bd * 0.16 : 0.46 + bd * 0.1) - r) * rt;
      g += ((rr ? 0.34 + bd * 0.1 : 0.43 + bd * 0.08) - g) * rt;
      bl += ((rr ? 0.22 + bd * 0.06 : 0.40 + bd * 0.08) - bl) * rt;
    }
    if (h > 56 && slope < 0.38) { const st = Math.min(1, (h - 56) / 14); r += (0.9 - r) * st; g += (0.92 - g) * st; bl += (0.95 - bl) * st; }
    const { dist: rd, halfWidth: rw } = getRiverDistance(x, z);
    if (h < WATER_LEVEL + 1.6) { const bt = Math.max(0, Math.min(1, 1 - (h - (WATER_LEVEL - 2)) / 3.6)); r += (0.26 - r) * bt; g += (0.3 - g) * bt; bl += (0.28 - bl) * bt; }
    if (rd > rw * 1.04) {
      const d = getRoadDistance(x, z);
      if (d < 4.6) { const rt = Math.max(0, Math.min(1, 1 - (d - 2.2) / 2.4)); r += (0.72 - r) * rt; g += (0.63 - g) * rt; bl += (0.48 - bl) * rt; }
    }
    col.setRGB(r, g, bl).convertSRGBToLinear(); colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, bumpMap: textures.stoneBump, bumpScale: 0.14, roughness: 0.9, metalness: 0.02 }));
  mesh.receiveShadow = true; mesh.castShadow = false; return mesh;
}

export function createWorld(scene) {
  const textures = createTextureLibrary();
  const terrainMesh = buildTerrainMesh(textures); scene.add(terrainMesh);
  const waterGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, 120, 120); waterGeo.rotateX(-Math.PI / 2);
  const waterMat = createWaterMaterial(buildTerrainHeightTexture(getTerrainHeight, TERRAIN_SIZE, 192));
  const waterMesh = new THREE.Mesh(waterGeo, waterMat); waterMesh.position.y = WATER_LEVEL; scene.add(waterMesh);
  const heliostats = createHeliostats(scene, textures), landmarks = createLandmarks(scene, textures);
  const foliage = createFoliage(scene), caravan = createCaravanAndLife(scene, textures, landmarks.chimneyAnchors);
  const ovY = getTerrainHeight(-74.5, 115.5) + 0.35;
  const ovPad = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 13.2, 2.6, 18), new THREE.MeshStandardMaterial({ map: textures.cobble, roughness: 0.88 }));
  ovPad.position.set(-74.5, ovY - 1.3, 115.5); ovPad.receiveShadow = true; scene.add(ovPad);
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.stone, roughness: 0.9 });
  for (let i = -3; i <= 3; i++) {
    const a = -0.78 + i * 0.22, blk = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.05, 0.72), wallMat);
    blk.position.set(-74.5 + Math.sin(a) * 11.2, ovY + 0.48, 115.5 - Math.cos(a) * 11.2); blk.rotation.y = -a; blk.castShadow = blk.receiveShadow = true; scene.add(blk);
  }
  const player = createPlayer(scene), rover = createRover(scene, textures), tasks = createTasks();
  tasks.evaluateTowers(heliostats.towers, null);
  let timePresetIndex = 0, spyglassActive = false, atlasOpen = false, simTime = 0;

  function applyTimePreset(idx, rendererApi) {
    timePresetIndex = ((idx % TIME_PRESETS.length) + TIME_PRESETS.length) % TIME_PRESETS.length;
    const p = TIME_PRESETS[timePresetIndex];
    rendererApi.applyPreset(p, timePresetIndex === 2 ? 1 : 0);
    waterMat.uniforms.uSunDir.value.set(...p.sunDir).normalize();
    waterMat.uniforms.uSunColor.value.setHex(p.sunColor);
    waterMat.uniforms.uSkyColor.value.setRGB(...p.skyTop).lerp(new THREE.Color(0.55, 0.72, 0.88), 0.35);
    waterMat.uniforms.uHorizonColor.value.setRGB(...p.skyHorizon);
    landmarks.windowGlowMat.emissiveIntensity = 0.5 + p.lanternGlow * 0.65;
    heliostats.lanternMat.emissiveIntensity = 0.5 + p.lanternGlow * 0.7;
  }
  const getActiveCoords = () => player.state.mounted
    ? { x: rover.state.x, y: rover.state.y, z: rover.state.z, yaw: rover.state.yaw }
    : { x: player.state.x, y: player.state.y, z: player.state.z, yaw: player.state.yaw };
  const getNearestTower = (maxD = 11.5) => {
    const pos = getActiveCoords(); let best = null, bd = maxD;
    for (const t of heliostats.towers) { const d = Math.hypot(pos.x - t.spec.x, pos.z - t.spec.z); if (d < bd) { bd = d; best = t; } }
    return best;
  };
  function configureShot(shotName, rendererApi) {
    if (shotName === 'cover' || shotName === 'atlas') {
      applyTimePreset(0, rendererApi);
      heliostats.setTowerTarget('oakhaven', 0); heliostats.setTowerTarget('redrock', 0); heliostats.setTowerTarget('glacial', 0); heliostats.setTowerTarget('windmill', 0);
      heliostats.snapAllImmediate(); tasks.evaluateTowers(heliostats.towers, null);
      caravan.setProgress(shotName === 'atlas' ? 0.58 : 0.24); caravan.update(0, 0.016, tasks.state.bridgeIgnited);
      player.state.mounted = player.state.gliding = false; player.setPosition(-77.8, 117.2, 2.25, true, ovY + 0.02);
      rover.setPosition(-70.2, 113.8, 2.12, true, 0); rover.state.y = rover.mesh.root.position.y = ovY + 0.02;
      if (shotName === 'atlas') tasks.plotRoute('citadel');
      atlasOpen = shotName === 'atlas';
      rendererApi.setFixedCamera([-85.5, 38.2, 130.5], [22, 23.5, -42], 50);
    } else if (shotName === 'mirror') {
      applyTimePreset(0, rendererApi);
      heliostats.setTowerTarget('redrock', 0); heliostats.setTowerTarget('oakhaven', 0); heliostats.setTowerTarget('glacial', 1);
      heliostats.snapAllImmediate(); tasks.state.discovered.add('tower2'); tasks.evaluateTowers(heliostats.towers, null);
      tasks.triggerBanner('HELIOSTAT II ALIGNED · CRYSTAL SKY-BRIDGE IGNITED — CARAVAN ROUTE OPEN', 99);
      const t2 = heliostats.towers[1]; player.state.mounted = player.state.gliding = false; player.state.turnWheelPose = 1;
      player.setPosition(t2.spec.x - 4.4, t2.spec.z + 3.8, -1.9, true, t2.deckWorldY);
      rendererApi.setFixedCamera([t2.spec.x - 19.2, t2.deckWorldY + 6.4, t2.spec.z + 25.5], [t2.spec.x - 17.5, t2.deckWorldY + 1.4, t2.spec.z - 8.5], 58);
      atlasOpen = false;
    } else if (shotName === 'rover') {
      applyTimePreset(2, rendererApi);
      heliostats.setTowerTarget('redrock', 0); heliostats.setTowerTarget('oakhaven', 1); heliostats.setTowerTarget('glacial', 1);
      heliostats.snapAllImmediate(); tasks.evaluateTowers(heliostats.towers, null);
      caravan.setProgress(0.24); caravan.update(0, 0.016, tasks.state.bridgeIgnited);
      player.state.mounted = true; player.state.gliding = false;
      rover.setPosition(43.2, 2, 2.94, true, 25.4); rover.state.turboActive = true; rover.state.kmh = 78; rover.spawnDustBurst(9);
      rendererApi.setFixedCamera([49.2, 31.6, 17.5], [46.5, 32.8, -32], 58); atlasOpen = false;
    }
  }
  return {
    textures, terrainMesh, waterMat, heliostats, landmarks, foliage, caravan, player, rover, tasks, landmarksList: LANDMARKS,
    getTimePresetIndex: () => timePresetIndex, getTimePreset: () => TIME_PRESETS[timePresetIndex],
    isAtlasOpen: () => atlasOpen, setAtlasOpen: (v) => { atlasOpen = v; }, toggleAtlas: () => (atlasOpen = !atlasOpen),
    isSpyglass: () => spyglassActive, setSpyglass: (v) => { spyglassActive = v; },
    applyTimePreset, getActiveCoords, getNearestTower, configureShot,
    update(dt, input, cameraYaw, audio) {
      simTime += dt; waterMat.uniforms.uTime.value = simTime;
      player.update(dt, simTime, input, cameraYaw, tasks.state.bridgeIgnited, heliostats.towers);
      rover.update(dt, simTime, input, player.state.mounted, tasks.state.bridgeIgnited);
      heliostats.update(simTime, dt, timePresetIndex === 2 ? 0.85 : 1);
      landmarks.update(simTime, dt, tasks.state); caravan.update(simTime, dt, tasks.state.bridgeIgnited);
      const pos = getActiveCoords(); tasks.checkProximity(pos.x, pos.z, landmarks.cairns, audio); tasks.update(dt);
    },
  };
}
