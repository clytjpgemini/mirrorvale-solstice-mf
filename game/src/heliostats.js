// Four colossal Bronze Heliostat Mirror Towers with octagonal stone bases,
// cantilevered timber decks, spiral stairs, meridian yokes, hand-wheels, gold parabolic mirrors, and volumetric beams.
import * as THREE from '../vendor/three.module.min.js';
import { HELIOSTATS } from './config.js';
import { getTerrainHeight } from './terrain.js';
import { createSunbeamMaterial } from './shaders.js';

function buildParabolicDish(brassTex) {
  const pts = [], R = 5.4;
  for (let i = 0; i <= 9; i++) { const r = (i / 9) * R; pts.push(new THREE.Vector2(r, (r * r) / (R * 3.8))); }
  const dishGeo = new THREE.LatheGeometry(pts, 12); dishGeo.rotateX(Math.PI / 2);
  // In Three.js LatheGeometry (i=0..9), BackSide faces INTO the concave bowl (+Z) toward target & camera.
  const frontMat = new THREE.MeshStandardMaterial({ color: 0xfad468, map: brassTex, emissive: 0xdca02a, emissiveIntensity: 0.68, metalness: 0.36, roughness: 0.3, flatShading: true, side: THREE.BackSide });
  const backMat = new THREE.MeshStandardMaterial({ color: 0xb28238, map: brassTex, emissive: 0x3b260c, emissiveIntensity: 0.22, metalness: 0.45, roughness: 0.52, side: THREE.FrontSide });
  const g = new THREE.Group();
  const fMesh = new THREE.Mesh(dishGeo, frontMat); fMesh.castShadow = true; fMesh.receiveShadow = true;
  g.add(fMesh, new THREE.Mesh(dishGeo, backMat));
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x8b6229, metalness: 0.72, roughness: 0.34 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.16, 0.32, 8, 12), rimMat); rim.position.z = R / 3.8; rim.castShadow = true; g.add(rim);
  const hubPos = new THREE.Vector3(0, 0, 3.6);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6, p1 = new THREE.Vector3(Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, R / 3.8);
    const dir = new THREE.Vector3().subVectors(hubPos, p1);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, dir.length(), 6), rimMat);
    st.position.copy(p1).addScaledVector(dir, 0.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(st);
  }
  const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), new THREE.MeshStandardMaterial({ color: 0xffe8a6, emissive: 0xffb838, emissiveIntensity: 1.05, roughness: 0.2, metalness: 0.4 }));
  hub.position.copy(hubPos);
  const light = new THREE.PointLight(0xffd272, 6, 22); light.position.copy(hubPos); g.add(hub, light);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, R * 1.98, 0.16), rimMat); sp.position.z = 0.65; sp.rotation.z = (i / 6) * Math.PI; g.add(sp);
  }
  return g;
}

export function createHeliostats(scene, textures) {
  const stone = new THREE.MeshStandardMaterial({ map: textures.stone, bumpMap: textures.stoneBump, bumpScale: 0.18, roughness: 0.86, metalness: 0.04 });
  const wood = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.84, metalness: 0.05 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc08f3d, map: textures.brass, metalness: 0.78, roughness: 0.32 });
  const darkB = new THREE.MeshStandardMaterial({ color: 0x523a1d, metalness: 0.72, roughness: 0.42 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xffdf9a, emissive: 0xffaa3b, emissiveIntensity: 0.9, roughness: 0.25 });
  const towers = [], beamMaterials = [];

  for (const spec of HELIOSTATS) {
    const groundY = getTerrainHeight(spec.x, spec.z), root = new THREE.Group();
    root.position.set(spec.x, groundY, spec.z); scene.add(root);
    const deckY = spec.deckHeight;
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.8, 10, 8), stone); plinth.position.y = -1.6; plinth.castShadow = true; plinth.receiveShadow = true;
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.6, deckY + 1.5, 8), stone); upper.position.y = (deckY + 1.5) * 0.5; upper.castShadow = true; upper.receiveShadow = true;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.2, 0.55, 8), wood); deck.position.y = deckY; deck.castShadow = true; deck.receiveShadow = true;
    root.add(plinth, upper, deck);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, br = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.8, 0.45), darkB);
      br.position.set(Math.cos(a) * 6, deckY - 1.35, Math.sin(a) * 6); br.rotation.set(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55); root.add(br);
    }
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, na = ((i + 1) / 16) * Math.PI * 2, r = 7.25;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.35, 0.24), wood); post.position.set(Math.cos(a) * r, deckY + 0.85, Math.sin(a) * r);
      const len = Math.hypot(Math.cos(na) - Math.cos(a), Math.sin(na) - Math.sin(a)) * r;
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.2), darkB);
      rail.position.set((Math.cos(a) + Math.cos(na)) * 0.5 * r, deckY + 1.48, (Math.sin(a) + Math.sin(na)) * 0.5 * r);
      rail.rotation.y = -Math.atan2(Math.sin(na) - Math.sin(a), Math.cos(na) - Math.cos(a)); root.add(post, rail);
      if (i % 4 === 0) { const lm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.36), lanternMat); lm.position.set(Math.cos(a) * r, deckY + 1.85, Math.sin(a) * r); root.add(lm); }
    }
    for (let s = 0; s < 14; s++) {
      const t = s / 13, a = -1.2 + t * Math.PI * 1.4, st = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 1.05), stone);
      st.position.set(Math.cos(a) * 6.9, 0.6 + t * (deckY - 0.8), Math.sin(a) * 6.9); st.rotation.y = -a; st.castShadow = true; st.receiveShadow = true; root.add(st);
    }
    const yoke = new THREE.Group(); yoke.position.y = deckY + 0.3; root.add(yoke);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 1.4, 12), darkB); turret.position.y = 0.7; turret.castShadow = true; yoke.add(turret);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.92, 9.4, 1.2), brass); arm.position.set(side * 5.8, 5.4, 0); arm.rotation.z = side * -0.06; arm.castShadow = true;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.35, 10), darkB); cap.rotation.z = Math.PI / 2; cap.position.set(side * 5.6, 9.4, 0); yoke.add(arm, cap);
    }
    const mirrorPivot = new THREE.Group(); mirrorPivot.position.set(0, 9.4, 0); yoke.add(mirrorPivot);
    mirrorPivot.add(buildParabolicDish(textures.brass));
    const wg = new THREE.Group(); wg.position.set(-4.9, deckY + 0.3, 4.4); root.add(wg);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.6, 1.45, 8), darkB); ped.position.y = 0.72; ped.castShadow = true;
    const hw = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.1, 8, 16), brass); hw.position.set(0, 1.42, 0.42); wg.add(ped, hw);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.44, 6), brass); sp.position.set(0, 1.42, 0.42); sp.rotation.z = (k / 4) * Math.PI; wg.add(sp); }
    const bOutM = createSunbeamMaterial(0.14), bInM = createSunbeamMaterial(0.2); beamMaterials.push(bOutM, bInM);
    const outerBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 4.2, 1, 16, 1, true), bOutM);
    const innerBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.55, 1, 12, 1, true), bInM);
    outerBeam.frustumCulled = false; innerBeam.frustumCulled = false; scene.add(outerBeam, innerBeam);
    const flare = new THREE.Mesh(new THREE.SphereGeometry(2.8, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffd782, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(flare);
    towers.push({
      spec, root, yoke, mirrorPivot, handWheel: hw, wheelGroup: wg, outerBeam, innerBeam, flare,
      originWorld: new THREE.Vector3(spec.x, groundY + deckY + 9.7, spec.z),
      deckWorldY: groundY + deckY + 0.28, targetIndex: spec.defaultTarget, currentDir: new THREE.Vector3(0, 0, -1), wheelAngle: 0,
      isAligned() { return this.targetIndex === this.spec.alignedTarget; },
      getActiveTarget() { return this.spec.targets[this.targetIndex]; },
    });
  }

  function updateBeamGeometry(t, time, sunFactor = 1) {
    const tgt = t.getActiveTarget(), tp = new THREE.Vector3(tgt.x, tgt.y, tgt.z);
    t.currentDir.lerp(new THREE.Vector3().subVectors(tp, t.originWorld).normalize(), 0.14).normalize();
    const ap = t.originWorld.clone().addScaledVector(t.currentDir, 25);
    t.yoke.rotation.y = Math.atan2(ap.x - t.spec.x, ap.z - t.spec.z);
    t.mirrorPivot.rotation.x = -Math.atan2(ap.y - t.originWorld.y, Math.hypot(ap.x - t.spec.x, ap.z - t.spec.z));
    const hs = t.originWorld.clone().addScaledVector(t.currentDir, 3.2), av = new THREE.Vector3().subVectors(tp, hs);
    const bl = Math.max(8, av.length()), bu = av.clone().normalize(), mid = hs.clone().addScaledVector(bu, bl * 0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bu);
    t.outerBeam.position.copy(mid); t.outerBeam.quaternion.copy(q); t.outerBeam.scale.set(1, bl, 1);
    t.innerBeam.position.copy(mid); t.innerBeam.quaternion.copy(q); t.innerBeam.scale.set(1, bl, 1);
    t.flare.position.copy(tp); t.flare.scale.setScalar((0.9 + 0.16 * Math.sin(time * 3.1 + t.spec.x)) * (t.isAligned() ? 1.25 : 0.85));
    t.handWheel.rotation.z = t.wheelAngle;
    for (const m of beamMaterials) { m.uniforms.uTime.value = time; m.uniforms.uOpacity.value = (m === beamMaterials[0] ? 0.14 : 0.2) * sunFactor; }
  }
  const snapAllImmediate = () => { for (const t of towers) { const g = t.getActiveTarget(); t.currentDir.set(g.x - t.originWorld.x, g.y - t.originWorld.y, g.z - t.originWorld.z).normalize(); updateBeamGeometry(t, 0, 1); } };
  snapAllImmediate();
  return {
    towers, lanternMat, snapAllImmediate,
    rotateTower(idOrIdx, d = 1) {
      const t = typeof idOrIdx === 'number' ? towers[idOrIdx] : towers.find((i) => i.spec.id === idOrIdx);
      if (!t) return null;
      t.targetIndex = (t.targetIndex + d + t.spec.targets.length) % t.spec.targets.length; t.wheelAngle += d * 1.6; return t;
    },
    setTowerTarget(id, idx) {
      const t = towers.find((i) => i.spec.id === id); if (!t) return null;
      t.targetIndex = Math.max(0, Math.min(t.spec.targets.length - 1, idx)); t.wheelAngle += 1.4; return t;
    },
    update(time, dt, sf = 1) { for (const t of towers) { updateBeamGeometry(t, time, sf); t.wheelAngle += dt * 0.08 * (t.isAligned() ? 1 : 0); } },
  };
}
