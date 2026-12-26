// Heroic sculpted Explorer: articulated legs, cloak, crimson scarf, satchel & brass mini-astrolabe,
// broad-brimmed hat, glowing crystal staff, jump/mantle, and Solar Wing-Glider.
import * as THREE from '../vendor/three.module.min.js';
import { GRAVITY, SUN_CAIRNS, WATER_LEVEL } from './config.js';
import { getTerrainNormal, getWalkableHeight } from './terrain.js';

const { CylinderGeometry: Cyl, BoxGeometry: Box, TorusGeometry: Torus, Mesh } = THREE;
const mk = (g, m, x, y, z, cs = false) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = cs; return o; };

function buildExplorerMesh() {
  const root = new THREE.Group(), body = new THREE.Group(); body.position.y = 1.08; root.add(body);
  const leather = new THREE.MeshStandardMaterial({ color: 0x3b261a, roughness: 0.78 });
  const tunic = new THREE.MeshStandardMaterial({ color: 0x245646, roughness: 0.76 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: 0x1e4a3d, roughness: 0.82, side: THREE.DoubleSide });
  const scarfMat = new THREE.MeshStandardMaterial({ color: 0xb23228, roughness: 0.8, side: THREE.DoubleSide });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a448, metalness: 0.78, roughness: 0.28 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xdca984, roughness: 0.68 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.82 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.88, side: THREE.DoubleSide });
  const legL = new THREE.Group(); legL.position.set(-0.22, 1.05, 0);
  legL.add(mk(new Cyl(0.14, 0.12, 0.92, 8), leather, 0, -0.45, 0, true), mk(new Box(0.26, 0.34, 0.42), leather, 0, -0.92, 0.08));
  const legR = legL.clone(); legR.position.x = 0.22; root.add(legL, legR);
  const cloak = mk(new THREE.ConeGeometry(0.68, 1.48, 8, 1, true, Math.PI * 0.52, Math.PI * 0.96), cloakMat, 0, 0.38, -0.14, true); cloak.rotation.x = 0.18;
  const trim = mk(new Torus(0.4, 0.06, 6, 12), brass, 0, 0.98, 0); trim.rotation.x = Math.PI / 2;
  const scarf = mk(new Box(0.22, 0.1, 1.15), scarfMat, 0.14, 0.95, -0.58); scarf.rotation.x = 0.28;
  body.add(mk(new Cyl(0.32, 0.42, 1.02, 8), tunic, 0, 0.52, 0, true), mk(new Cyl(0.41, 0.42, 0.16, 8), leather, 0, 0.18, 0), mk(new Box(0.2, 0.18, 0.12), brass, 0, 0.18, 0.38), cloak, trim, mk(new Box(0.56, 0.62, 0.28), leather, 0, 0.56, -0.34, true), mk(new Torus(0.26, 0.045, 6, 14), brass, 0, 0.72, -0.52), scarf, mk(new THREE.SphereGeometry(0.27, 10, 10), skin, 0, 1.28, 0, true));
  const hat = new THREE.Group(); hat.position.set(0, 1.48, 0); hat.rotation.set(-0.08, 0, -0.06);
  const hb = mk(new Torus(0.28, 0.035, 6, 12), brass, 0, 0.06, 0); hb.rotation.x = Math.PI / 2;
  hat.add(mk(new Cyl(0.56, 0.6, 0.06, 12), hatMat, 0, 0, 0), mk(new Cyl(0.23, 0.29, 0.34, 10), hatMat, 0, 0.16, 0), hb);
  const armL = mk(new Cyl(0.1, 0.09, 0.72, 6), tunic, -0.46, 0.62, 0.08); armL.rotation.z = 0.22;
  const armR = new THREE.Group(); armR.position.set(0.45, 0.85, 0.08);
  const slR = mk(new Cyl(0.1, 0.09, 0.72, 6), tunic, 0.06, -0.25, 0.16); slR.rotation.x = -0.58;
  const stf = mk(new Cyl(0.042, 0.042, 2.25, 6), brass, 0.12, -0.08, 0.38); stf.rotation.x = 0.18;
  armR.add(slR, stf, mk(new Torus(0.16, 0.035, 6, 10), brass, 0.12, 1.04, 0.58), mk(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffaa36, emissiveIntensity: 0.95, roughness: 0.18 }), 0.12, 1.04, 0.58));
  body.add(hat, armL, armR);
  const glider = new THREE.Group(); glider.position.set(0, 1.85, -0.1); glider.visible = false;
  const wL = mk(new Box(2.6, 0.05, 1.25), cream, -1.35, 0, 0); wL.rotation.set(0, 0.16, 0.1);
  const wR = mk(new Box(2.6, 0.05, 1.25), cream, 1.35, 0, 0); wR.rotation.set(0, -0.16, -0.1);
  glider.add(wL, wR, mk(new Box(5.3, 0.1, 0.12), brass, 0, 0.08, 0.48)); root.add(glider);
  return { root, legL, legR, body, cloak, scarf, armR, glider };
}

export function createPlayer(scene) {
  const mesh = buildExplorerMesh(); scene.add(mesh.root);
  const state = { x: -79, y: getWalkableHeight(-79, 116, true), z: 116, vx: 0, vy: 0, vz: 0, yaw: 2.55, onGround: true, gliding: false, stamina: 1, stridePhase: 0, mounted: false, speed: 0, turnWheelPose: 0 };
  return {
    mesh, state,
    setPosition(x, z, yaw = state.yaw, ba = true, customY = null) {
      state.x = x; state.z = z; state.y = customY !== null ? customY : getWalkableHeight(x, z, ba); state.yaw = yaw;
      state.vx = state.vy = state.vz = 0; state.onGround = true; mesh.root.position.set(x, state.y, z); mesh.root.rotation.y = yaw;
    },
    toggleGlider() {
      if (state.mounted) return false;
      state.gliding = !state.gliding; if (state.gliding && state.onGround) { state.vy = 9; state.onGround = false; } return state.gliding;
    },
    update(dt, time, input, cameraYaw, ba, towers) {
      mesh.root.visible = !state.mounted; if (state.mounted) return;
      const mf = (input.forward ? 1 : 0) - (input.backward ? 1 : 0), mr = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const sp = input.sprint && state.stamina > 0.08 && (mf || mr) && !state.gliding;
      const ts = state.gliding ? 19.5 : sp ? 14.2 : 9;
      let wx = -Math.sin(cameraYaw) * mf + Math.cos(cameraYaw) * mr, wz = -Math.cos(cameraYaw) * mf - Math.sin(cameraYaw) * mr;
      const wl = Math.hypot(wx, wz);
      if (wl > 0.001) {
        wx /= wl; wz /= wl; let df = Math.atan2(wx, wz) - state.yaw;
        while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2; state.yaw += df * Math.min(1, dt * 10);
      }
      const ac = state.onGround ? 14 : 4.5;
      state.vx += (wx * ts - state.vx) * Math.min(1, dt * ac); state.vz += (wz * ts - state.vz) * Math.min(1, dt * ac);
      state.speed = Math.hypot(state.vx, state.vz);
      state.stamina = sp ? Math.max(0, state.stamina - dt * 0.24) : Math.min(1, state.stamina + dt * 0.22);
      if (input.consumeJump()) { if (state.onGround) { state.vy = 11.4; state.onGround = false; } else state.gliding = !state.gliding; }
      if (state.gliding) {
        let up = 0; for (const [cx, cz] of SUN_CAIRNS) if (Math.hypot(state.x - cx, state.z - cz) < 8.5) up = 9.5;
        state.vy = Math.max(-2.6, state.vy + (up - 5.2) * dt);
        if (wl < 0.01) { state.vx += Math.sin(state.yaw) * 4 * dt; state.vz += Math.cos(state.yaw) * 4 * dt; }
      } else state.vy -= GRAVITY * dt;
      state.x = Math.max(-355, Math.min(355, state.x + state.vx * dt)); state.z = Math.max(-355, Math.min(355, state.z + state.vz * dt)); state.y += state.vy * dt;
      let fy = getWalkableHeight(state.x, state.z, ba);
      for (const t of towers) if (Math.hypot(state.x - t.spec.x, state.z - t.spec.z) < 7.4 && state.y >= t.deckWorldY - 2.5) fy = Math.max(fy, t.deckWorldY);
      if (fy < WATER_LEVEL - 0.5 && state.y < WATER_LEVEL - 0.4) { state.y = WATER_LEVEL - 0.4; state.vy = 0; state.onGround = true; state.gliding = false; }
      else if (state.y <= fy) { state.y = fy; state.vy = 0; state.onGround = true; state.gliding = false; } else state.onGround = false;
      const ma = Math.min(1, state.speed / 10); if (state.onGround && ma > 0.05) state.stridePhase += dt * (7.5 + ma * 5);
      const sw = Math.sin(state.stridePhase) * 0.62 * ma;
      mesh.legL.rotation.x = state.gliding ? 0.35 : sw; mesh.legR.rotation.x = state.gliding ? 0.25 : -sw;
      mesh.body.position.y = 1.08 + Math.abs(Math.sin(state.stridePhase)) * 0.07 * ma;
      mesh.body.rotation.x = state.gliding ? 0.45 : ma * 0.14 + state.turnWheelPose * 0.18;
      mesh.cloak.rotation.x = 0.2 + ma * 0.45 + Math.sin(time * 3.8) * 0.06;
      mesh.scarf.rotation.x = 0.32 + ma * 0.55 + Math.sin(time * 6.5) * 0.12;
      mesh.armR.rotation.x = state.turnWheelPose > 0 ? -0.95 : -0.15 * ma; mesh.glider.visible = state.gliding;
      const n = getTerrainNormal(state.x, state.z); mesh.root.position.set(state.x, state.y, state.z);
      mesh.root.rotation.y = state.yaw; mesh.root.rotation.z = state.gliding ? mr * -0.25 : 0;
      if (n.y < 0.6 && state.onGround) { state.vx += n.x * 2.5 * dt; state.vz += n.z * 2.5 * dt; }
    },
  };
}
