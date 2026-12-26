// Sleek 4-wheel Brass Trail-Rover with cream/brass chassis, spoked tires, windscreen,
// twin headlamps, tail-lanterns, cabin glow, feathered dust sprites, and SUN-TURBO.
import * as THREE from '../vendor/three.module.min.js';
import { BRIDGE_COORDS, GRAVITY, WATER_LEVEL } from './config.js';
import { getTerrainNormal, getWalkableHeight } from './terrain.js';

const { BoxGeometry: Box, CylinderGeometry: Cyl, TorusGeometry: Torus, Mesh } = THREE;
const mk = (geo, mat, x, y, z, cs = false) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cs; return m; };

function buildRoverMesh(textures) {
  const root = new THREE.Group(), chassis = new THREE.Group(); chassis.position.y = 0.85; root.add(chassis);
  const cream = new THREE.MeshStandardMaterial({ color: 0xe6d8b9, roughness: 0.42, metalness: 0.18 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc99640, map: textures.brass, metalness: 0.82, roughness: 0.28 });
  const darkB = new THREE.MeshStandardMaterial({ color: 0x3b2c1a, metalness: 0.72, roughness: 0.42 });
  const tire = new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.92 });
  const wood = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.82 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x9cd2e6, transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.35 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xfff0b8, emissive: 0xffc048, emissiveIntensity: 1.35, roughness: 0.18 });
  const penMat = new THREE.MeshStandardMaterial({ color: 0xb62e26, roughness: 0.78, side: THREE.DoubleSide });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xffb868, emissive: 0xff5a24, emissiveIntensity: 1.4 });
  chassis.add(mk(new Box(2.05, 0.32, 4.15), darkB, 0, 0.08, 0, true), mk(new Box(1.72, 0.72, 1.85), cream, 0, 0.56, 1.05, true), mk(new Box(1.24, 0.58, 0.12), darkB, 0, 0.54, 1.98), mk(new Box(1.88, 0.52, 1.75), cream, 0, 0.46, -1, true));
  for (const s of [-1, 1]) {
    chassis.add(mk(new Box(0.08, 0.14, 3.6), brass, s * 0.9, 0.52, 0.1), mk(new Box(0.55, 0.14, 1.1), brass, s * 1.1, 0.42, 1.25), mk(new Box(0.55, 0.14, 1.1), brass, s * 1.1, 0.42, -1.25));
    const bz = mk(new Cyl(0.24, 0.24, 0.24, 12), brass, s * 0.72, 0.62, 1.96); bz.rotation.x = Math.PI / 2;
    const bar = mk(new Cyl(0.055, 0.055, 1.55, 6), brass, s * 0.82, 1.48, -0.58); bar.rotation.x = Math.PI / 2 + 0.12;
    chassis.add(bz, mk(new THREE.CircleGeometry(0.18, 12), lamp, s * 0.72, 0.62, 2.09), bar, mk(new Cyl(0.06, 0.06, 1.05, 6), brass, s * 0.82, 1.02, -1.25), mk(new Box(0.24, 0.16, 0.12), tailMat, s * 0.72, 0.56, -2.02));
  }
  for (let i = -3; i <= 3; i++) chassis.add(mk(new Box(0.06, 0.52, 0.15), brass, i * 0.15, 0.54, 2));
  const wf = mk(new Box(1.76, 0.72, 0.1), brass, 0, 1.18, 0.22); wf.rotation.x = -0.24;
  const gl = mk(new THREE.PlaneGeometry(1.56, 0.56), glass, 0, 1.18, 0.29); gl.rotation.x = -0.24; chassis.add(wf, gl);
  const rider = new THREE.Group(); rider.position.set(-0.28, 0.92, -0.35); rider.visible = false;
  rider.add(mk(new Cyl(0.24, 0.3, 0.72, 8), new THREE.MeshStandardMaterial({ color: 0x245646, roughness: 0.8 }), 0, 0, 0), mk(new THREE.SphereGeometry(0.22, 8, 8), new THREE.MeshStandardMaterial({ color: 0xdca984, roughness: 0.7 }), 0, 0.52, 0), mk(new Cyl(0.42, 0.44, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.85 }), 0, 0.68, 0), mk(new Box(0.18, 0.08, 0.68), penMat, 0.05, 0.35, -0.36));
  const pennant = mk(new Box(0.04, 0.34, 0.92), penMat, 0.75, 2.42, -2.28);
  const cabGlow = new THREE.PointLight(0xffcb78, 3.6, 16); cabGlow.position.set(0, 2.2, -1.6);
  chassis.add(rider, mk(new Box(1.18, 0.62, 0.76), wood, 0, 0.98, -1.25, true), mk(new Torus(0.52, 0.16, 8, 14), tire, 0, 0.85, -2.02), mk(new Cyl(0.035, 0.045, 1.9, 6), brass, 0.75, 1.65, -1.82), pennant, cabGlow);
  const wheels = [];
  for (const [wx, wy, wz, isFront] of [[-1.18, 0.62, 1.32, true], [1.18, 0.62, 1.32, true], [-1.18, 0.62, -1.28, false], [1.18, 0.62, -1.28, false]]) {
    const pv = new THREE.Group(); pv.position.set(wx, wy, wz); const sp = new THREE.Group();
    const tr = mk(new Torus(0.5, 0.2, 8, 16), tire, 0, 0, 0, true); tr.rotation.y = Math.PI / 2;
    const hb = mk(new Cyl(0.24, 0.24, 0.28, 8), brass, 0, 0, 0); hb.rotation.z = Math.PI / 2; sp.add(tr, hb);
    for (let s = 0; s < 5; s++) { const b = mk(new Box(0.14, 0.92, 0.08), brass, 0, 0, 0); b.rotation.x = (s / 5) * Math.PI; sp.add(b); }
    pv.add(sp); root.add(pv, mk(new Box(0.65, 0.1, 0.16), darkB, wx * 0.62, 0.62, wz)); wheels.push({ pivot: pv, spin: sp, isFront });
  }
  return { root, chassis, wheels, rider, pennant };
}

export function createRover(scene, textures) {
  const mesh = buildRoverMesh(textures); scene.add(mesh.root);
  const dc = document.createElement('canvas'); dc.width = 64; dc.height = 64;
  const ctx = dc.getContext('2d'), dg = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  dg.addColorStop(0, 'rgba(242,212,162,0.72)'); dg.addColorStop(0.55, 'rgba(220,184,130,0.32)'); dg.addColorStop(1, 'rgba(220,184,130,0)');
  ctx.fillStyle = dg; ctx.fillRect(0, 0, 64, 64);
  const dustTex = new THREE.CanvasTexture(dc), dustPool = [];
  for (let i = 0; i < 18; i++) {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, opacity: 0.42, depthWrite: false }));
    p.visible = false; scene.add(p); dustPool.push({ mesh: p, life: 0, vx: 0, vy: 0, vz: 0 });
  }
  let dustCursor = 0;
  const state = { x: -71, y: getWalkableHeight(-71, 113, true), z: 113, yaw: 2.15, speed: 0, steer: 0, vy: 0, turboActive: false, kmh: 0, wheelSpin: 0 };
  const spawnDust = (wx, wy, wz, str) => {
    const d = dustPool[dustCursor]; dustCursor = (dustCursor + 1) % dustPool.length;
    d.mesh.position.set(wx, wy, wz); d.mesh.visible = true; d.life = 0.75 + str * 0.4;
    d.vx = (Math.random() - 0.5) * 1.4; d.vy = 1.4 + str * 1.2; d.vz = (Math.random() - 0.5) * 1.4; d.mesh.scale.setScalar(0.55);
  };
  const alignToSlope = (ba) => {
    const n = getTerrainNormal(state.x, state.z), onBr = Math.hypot(state.x - 9, state.z - 22) < 34 || (ba && Math.hypot(state.x - 44, state.z + 1) < 48);
    const up = onBr ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(n.x, n.y, n.z).normalize();
    const fwd = new THREE.Vector3(Math.sin(state.yaw), 0, Math.cos(state.yaw)), rgt = new THREE.Vector3().crossVectors(up, fwd).normalize();
    mesh.root.position.set(state.x, state.y, state.z); mesh.root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rgt, up, new THREE.Vector3().crossVectors(rgt, up).normalize()));
  };
  alignToSlope(true);
  return {
    mesh, state,
    setPosition(x, z, yaw, ba = true, speed = 0) {
      state.x = x; state.z = z; state.y = getWalkableHeight(x, z, ba); state.yaw = yaw; state.speed = speed; state.kmh = Math.round(Math.abs(speed) * 3.1); alignToSlope(ba);
    },
    recallNear(x, z, yaw, ba) {
      state.x = x + Math.sin(yaw + 1.2) * 5.2; state.z = z + Math.cos(yaw + 1.2) * 5.2; state.y = getWalkableHeight(state.x, state.z, ba); state.yaw = yaw; state.speed = 0; alignToSlope(ba);
    },
    spawnDustBurst(n = 6) {
      for (let i = 0; i < n; i++) spawnDust(state.x - Math.sin(state.yaw) * (2.4 + i * 0.9) + (i % 2 ? 0.9 : -0.9), state.y + 0.45 + i * 0.14, state.z - Math.cos(state.yaw) * (2.4 + i * 0.9), 0.9);
    },
    update(dt, time, input, driving, ba) {
      mesh.rider.visible = driving;
      if (driving) {
        const th = (input.forward ? 1 : 0) - (input.backward ? 1 : 0), st = (input.left ? 1 : 0) - (input.right ? 1 : 0);
        state.steer += (st * 0.45 - state.steer) * Math.min(1, dt * 8);
        state.turboActive = (ba && Math.hypot(state.x - 44, state.z + 1) < 46 && Math.abs(state.y - BRIDGE_COORDS.crystalBridge.deckY) < 8) || (input.sprint && th > 0);
        state.speed = th ? Math.max(-9, Math.min(state.turboActive ? 26.5 : 19, state.speed + th * (state.turboActive ? 24 : 15) * dt)) : state.speed * Math.max(0, 1 - dt * 2.8);
        state.yaw += state.steer * (state.speed / 12) * dt * 1.45;
        const nx = state.x + Math.sin(state.yaw) * state.speed * dt, nz = state.z + Math.cos(state.yaw) * state.speed * dt;
        if (getWalkableHeight(nx, nz, ba) > WATER_LEVEL + 0.1) { state.x = Math.max(-355, Math.min(355, nx)); state.z = Math.max(-355, Math.min(355, nz)); } else state.speed *= -0.25;
      } else { state.speed *= Math.max(0, 1 - dt * 5); state.turboActive = false; }
      const fy = getWalkableHeight(state.x, state.z, ba); state.vy -= GRAVITY * dt; state.y += state.vy * dt;
      if (state.y <= fy) { state.y = fy; state.vy = 0; }
      state.kmh = Math.round(Math.abs(state.speed) * 3.1); state.wheelSpin += state.speed * dt * 1.5;
      for (const w of mesh.wheels) { w.spin.rotation.x = state.wheelSpin; if (w.isFront) w.pivot.rotation.y = state.steer; }
      mesh.chassis.position.y = 0.85 + Math.sin(time * 12) * Math.min(0.03, Math.abs(state.speed) * 0.002);
      mesh.pennant.rotation.y = Math.sin(time * 9 + state.speed) * (0.14 + Math.min(0.2, Math.abs(state.speed) * 0.01));
      alignToSlope(ba);
      if (Math.abs(state.speed) > 4.5 && Math.random() < dt * 14) spawnDust(state.x - Math.sin(state.yaw) * 2.1 + (Math.random() - 0.5) * 1.2, state.y + 0.4, state.z - Math.cos(state.yaw) * 2.1 + (Math.random() - 0.5) * 1.2, Math.abs(state.speed) / 22);
      for (const d of dustPool) {
        if (d.life <= 0) { d.mesh.visible = false; continue; }
        d.life -= dt; d.mesh.position.x += d.vx * dt; d.mesh.position.y += d.vy * dt; d.mesh.position.z += d.vz * dt;
        const f = Math.max(0, d.life); d.mesh.scale.setScalar(1.4 + (1.1 - f) * 2.2); d.mesh.material.opacity = f * 0.42;
      }
    },
  };
}
