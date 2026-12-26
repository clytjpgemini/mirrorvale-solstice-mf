// Living valley: animated Oakhaven Supply Caravan, circling eagles, smoke wisps & sky lanterns.
import * as THREE from '../vendor/three.module.min.js';
import { CARAVAN_ROUTE } from './config.js';
import { getWalkableHeight } from './terrain.js';

function samplePolyline(pts, t) {
  const n = pts.length - 1, f = (((t % 1) + 1) % 1) * n, i = Math.floor(f), s = f - i;
  const a = pts[i], b = pts[(i + 1) % pts.length];
  return { x: a[0] + (b[0] - a[0]) * s, z: a[1] + (b[1] - a[1]) * s, dx: b[0] - a[0], dz: b[1] - a[1] };
}

export function createCaravanAndLife(scene, textures, chimneyAnchors) {
  const wagon = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.82 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc99640, metalness: 0.78, roughness: 0.34 });
  const canvas = new THREE.MeshStandardMaterial({ color: 0xefe3ca, roughness: 0.9 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x452d1a, roughness: 0.88 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xffe49c, emissive: 0xffaa36, emissiveIntensity: 1, roughness: 0.2 });
  const draft = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.85 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 5.4), wood); bed.position.y = 1.45; bed.castShadow = true;
  const can = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 5, 12, 1, false, 0, Math.PI), canvas);
  can.rotation.set(0, Math.PI / 2, Math.PI / 2); can.position.y = 1.92; can.castShadow = true; wagon.add(bed, can);
  for (const rz of [-1.8, 0, 1.8]) { const hp = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.08, 6, 12, Math.PI), brass); hp.position.set(0, 1.92, rz); wagon.add(hp); }
  const wheels = [];
  for (const sx of [-1.45, 1.45]) for (const sz of [-1.7, 1.7]) {
    const wg = new THREE.Group(); wg.position.set(sx, 0.95, sz);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.14, 6, 14), wheelMat); rim.rotation.y = Math.PI / 2; rim.castShadow = true; wg.add(rim);
    for (let s = 0; s < 4; s++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.72, 0.1), brass); sp.rotation.x = (s / 4) * Math.PI; wg.add(sp); }
    wagon.add(wg); wheels.push(wg);
  }
  for (const sx of [-1.25, 1.25]) for (const sz of [2.75, -2.75]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), glow); l.position.set(sx, 2.3, sz); wagon.add(l); }
  for (const sx of [-0.65, 0.65]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 2.6), wood); sh.position.set(sx, 1.35, 3.6);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.95, 2.1), draft); bd.position.set(sx, 1.48, 4.4); bd.castShadow = true;
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.85), draft); hd.position.set(sx, 2.05, 5.45); wagon.add(sh, bd, hd);
  }
  scene.add(wagon);

  const wMat = new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.82, side: THREE.DoubleSide });
  const eagles = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group(), wL = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.72), wMat), wR = wL.clone();
    wL.position.x = -1.15; wR.position.x = 1.15;
    const bd = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.4, 5), wMat); bd.rotation.x = Math.PI / 2;
    g.add(wL, wR, bd); scene.add(g);
    return { g, wL, wR, cx: (i % 2 ? -42 : 12) + (i - 2) * 18, cz: -28 - (i % 3) * 38, r: 26 + i * 7, h: 56 + (i % 3) * 12, sp: 0.14 + (i % 3) * 0.03, ph: i * 1.1 };
  });
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xe6e0d6, transparent: true, opacity: 0.28, depthWrite: false }), smokePuffs = [];
  for (const ch of chimneyAnchors.slice(0, 8)) for (let k = 0; k < 3; k++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), smokeMat.clone()); scene.add(m); smokePuffs.push({ m, anchor: ch, off: k / 3 });
  }
  const lanterns = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.56, 6), glow); scene.add(m);
    return { m, x: -70 + (i * 19) % 180, z: -45 + (i * 27) % 140, y: 28 + (i % 5) * 9, ph: i * 0.77 };
  });
  let progress = 0.24;
  return {
    wagon, setProgress: (p) => { progress = p; }, getPosition: () => ({ x: wagon.position.x, y: wagon.position.y, z: wagon.position.z }),
    update(time, dt, bridgeActive) {
      progress = (progress + dt * 0.012) % 1;
      const s = samplePolyline(CARAVAN_ROUTE, bridgeActive ? progress : 0.04 + ((progress * 0.5) % 0.34));
      wagon.position.set(s.x, getWalkableHeight(s.x, s.z, bridgeActive) + 0.05, s.z); wagon.rotation.y = Math.atan2(s.dx, s.dz);
      for (const w of wheels) w.rotation.x += dt * 1.9;
      for (const e of eagles) {
        const a = time * e.sp + e.ph; e.g.position.set(e.cx + Math.cos(a) * e.r, e.h + Math.sin(time * 0.8 + e.ph) * 3.2, e.cz + Math.sin(a) * e.r);
        e.g.rotation.set(0, -a, 0.22); e.wL.rotation.z = -(e.wR.rotation.z = -Math.sin(time * 3.2 + e.ph * 2) * 0.16);
      }
      for (const p of smokePuffs) {
        const l = (time * 0.2 + p.off) % 1;
        p.m.position.set(p.anchor.x + l * 4.5 + Math.sin(time * 0.9 + p.off * 6) * 0.8, p.anchor.y + l * 11, p.anchor.z + l * 2);
        p.m.scale.setScalar(0.6 + l * 2.4); p.m.material.opacity = (1 - l) * 0.28;
      }
      for (const l of lanterns) l.m.position.set(l.x + Math.sin(time * 0.22 + l.ph) * 8, l.y + Math.sin(time * 0.55 + l.ph) * 2.6, l.z + Math.cos(time * 0.19 + l.ph) * 6);
    },
  };
}
