// Handcrafted landmarks: Oakhaven village & bell-clocktower, stone viaduct, amber-glass
// Crystal Sky-Bridge, sculpted Redrock Sun-Arch, Glacial Ice-Spire, feathered Abyssal Mist,
// Twin Cliff Windmills, Great Astrolabe Citadel, and 12 Sun-Cairns.
import * as THREE from '../vendor/three.module.min.js';
import { BRIDGE_COORDS, SUN_CAIRNS, WATER_LEVEL } from './config.js';
import { getTerrainHeight } from './terrain.js';
import { createCrystalDeckMaterial } from './shaders.js';

const { BoxGeometry: Box, CylinderGeometry: Cyl, ConeGeometry: Cone, TorusGeometry: Torus, OctahedronGeometry: Octa, DodecahedronGeometry: Dodec, PlaneGeometry: Plane, Mesh, Group } = THREE;
const seeded = (s) => () => (((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296));
const box = (w, h, d, m, x, y, z, cs = false, rs = false) => {
  const o = new Mesh(new Box(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = cs; o.receiveShadow = rs; return o;
};

function buildHalfTimberCottage(w, d, h, roofColor, mats, rand) {
  const g = new Group();
  g.add(box(w + 0.5, 4.2, d + 0.5, mats.stone, 0, -1.3, 0, true, true));
  g.add(box(w, h, d, mats.plaster, 0, 0.8 + h * 0.5, 0, true, true));
  const rH = w * 0.58;
  const sh = new THREE.Shape();
  sh.moveTo(-w * 0.64, 0); sh.lineTo(w * 0.64, 0); sh.lineTo(0, rH); sh.closePath();
  const rGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 1.25, bevelEnabled: false });
  rGeo.translate(0, 0, -(d + 1.25) * 0.5);
  const roof = new Mesh(rGeo, roofColor === 'slate' ? mats.slateRoof : mats.terracottaRoof);
  roof.position.y = 0.72 + h; roof.castShadow = true; roof.receiveShadow = true;
  g.add(roof, box(0.32, 0.34, d + 1.4, mats.darkWood, 0, 0.76 + h + rH, 0));
  for (const s of [-1, 1]) {
    g.add(
      box(0.95, 1.15, 0.2, mats.windowGlow, s * w * 0.24, 0.8 + h * 0.56, d * 0.5 + 0.03),
      box(1.16, 1.36, 0.14, mats.darkWood, s * w * 0.24, 0.8 + h * 0.56, d * 0.5),
      box(0.95, 1.15, 0.2, mats.windowGlow, s * w * 0.24, 0.8 + h * 0.56, -d * 0.5 - 0.03),
    );
  }
  const chX = (rand() > 0.5 ? 1 : -1) * w * 0.34;
  g.add(
    box(1.25, 2, 0.2, mats.darkWood, 0, 1.8, d * 0.5 + 0.04),
    box(1.05, rH + 2.1, 1.05, mats.stone, chX, 0.8 + h + rH * 0.52, -d * 0.22, true),
    box(1.32, 0.28, 1.32, mats.stone, chX, 0.8 + h + rH + 0.65, -d * 0.22),
  );
  return { group: g, chimneyTopLocal: new THREE.Vector3(chX, 0.8 + h + rH + 0.9, -d * 0.22) };
}

function buildClocktower(mats) {
  const g = new Group();
  g.add(box(6.8, 11.5, 6.8, mats.stone, 0, 3.6, 0, true, true), box(5.6, 8.2, 5.6, mats.plaster, 0, 13, 0, true));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const face = new Mesh(new Cyl(1.35, 1.35, 0.25, 16), mats.windowGlow);
    face.rotation.set(Math.PI / 2, 0, -a); face.position.set(Math.sin(a) * 2.86, 13.6, Math.cos(a) * 2.86);
    const bezel = new Mesh(new Torus(1.4, 0.14, 8, 16), mats.brass);
    bezel.rotation.y = a; bezel.position.set(Math.sin(a) * 2.9, 13.6, Math.cos(a) * 2.9);
    g.add(face, bezel);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.65, 3.6, 0.65, mats.darkWood, sx * 2.2, 18.8, sz * 2.2));
  const bell = new Mesh(new Cone(1, 1.6, 10), mats.brass); bell.position.y = 18.7;
  const spire = new Mesh(new Cone(4.4, 8.4, 4), mats.slateRoof); spire.rotation.y = Math.PI / 4; spire.position.y = 24.4; spire.castShadow = true;
  const finial = new Mesh(new Octa(0.55, 0), mats.brass); finial.position.y = 29;
  g.add(bell, spire, finial);
  return g;
}

function buildStoneViaduct(mats) {
  const b = BRIDGE_COORDS.stoneViaduct;
  const s = new THREE.Vector3(b.startX, b.deckY, b.startZ), e = new THREE.Vector3(b.endX, b.deckY, b.endZ);
  const span = s.distanceTo(e), dir = new THREE.Vector3().subVectors(e, s).normalize();
  const g = new Group(), mid = s.clone().lerp(e, 0.5);
  g.position.set(mid.x, 0, mid.z); g.rotation.y = Math.atan2(dir.x, dir.z);
  const segs = 16;
  for (let i = 0; i < segs; i++) {
    const tm = (i + 0.5) / segs, y = b.deckY + Math.sin(tm * Math.PI) * 2.2, z = (tm - 0.5) * span, len = span / segs + 0.35;
    g.add(box(b.width, 1.2, len, mats.cobble, 0, y - 0.6, z, true, true));
    for (const side of [-1, 1]) g.add(box(0.68, 1.15, len, mats.stone, side * (b.width * 0.5 - 0.34), y + 0.52, z, true));
  }
  for (let p = 0; p < 5; p++) {
    const t = 0.1 + p * 0.2, y = b.deckY + Math.sin(t * Math.PI) * 2.2, z = (t - 0.5) * span, h = y + 5;
    g.add(box(b.width + 0.8, h, 3.6, mats.stone, 0, y - h * 0.5 - 0.9, z, true, true));
    const cut = new Mesh(new Cyl(1.8, 2.2, 6, 4), mats.stone); cut.position.set(b.width * 0.5 + 0.4, WATER_LEVEL + 1.2, z); g.add(cut);
    for (const side of [-1, 1]) g.add(box(0.5, 2, 0.5, mats.darkBrass, side * (b.width * 0.5 - 0.3), y + 1.5, z), box(0.45, 0.58, 0.45, mats.windowGlow, side * (b.width * 0.5 - 0.3), y + 2.65, z));
  }
  for (let a = 0; a < 4; a++) {
    const ar = new Mesh(new Torus(span * 0.088, 1.05, 6, 14, Math.PI), mats.stone);
    ar.position.set(0, b.deckY - 6, (0.2 + a * 0.2 - 0.5) * span); ar.rotation.y = Math.PI / 2; ar.scale.set(1, 0.85, b.width * 0.46); g.add(ar);
  }
  return g;
}

function buildCrystalSkyBridge(mats, textures) {
  const b = BRIDGE_COORDS.crystalBridge;
  const s = new THREE.Vector3(b.startX, b.deckY, b.startZ), e = new THREE.Vector3(b.endX, b.deckY, b.endZ);
  const span = s.distanceTo(e), dir = new THREE.Vector3().subVectors(e, s).normalize();
  const group = new Group(), deckGroup = new Group(), mid = s.clone().lerp(e, 0.5);
  group.position.set(mid.x, 0, mid.z); group.rotation.y = Math.atan2(dir.x, dir.z); group.add(deckGroup);
  const deckShaderMat = createCrystalDeckMaterial(textures.crystalDeck);
  const segs = 22, segGeo = new Plane(b.width, span / segs + 0.08); segGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs, tm = (t0 + t1) * 0.5;
    const y0 = b.deckY + Math.sin(t0 * Math.PI) * 4, y1 = b.deckY + Math.sin(t1 * Math.PI) * 4, ym = (y0 + y1) * 0.5;
    const z = (tm - 0.5) * span, pitch = Math.atan2(y1 - y0, span / segs), len = span / segs + 0.14;
    const tile = new Mesh(segGeo.clone(), deckShaderMat);
    const uv = tile.geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setY(k, t0 + uv.getY(k) * (t1 - t0));
    tile.position.set(0, ym, z); tile.rotation.x = -pitch; tile.receiveShadow = true;
    deckGroup.add(tile, box(b.width + 0.8, 0.55, 0.52, mats.darkBrass, 0, ym - 0.32, z, true));
    for (const side of [-1, 1]) {
      const curb = box(0.65, 0.58, len, mats.darkBrass, side * (b.width * 0.5 + 0.15), ym + 0.15, z); curb.rotation.x = -pitch;
      const rail = box(0.32, 0.24, len, mats.brass, side * (b.width * 0.5 + 0.18), ym + 1.48, z); rail.rotation.x = -pitch;
      const bal = new Mesh(new Cyl(0.09, 0.12, 1.24, 6), mats.brass); bal.position.set(side * (b.width * 0.5 + 0.18), ym + 0.86, z);
      deckGroup.add(curb, rail, bal);
      if (i % 3 === 1) { const fin = new Mesh(new Octa(0.32, 0), mats.amberRune); fin.position.set(side * (b.width * 0.5 + 0.18), ym + 1.9, z); deckGroup.add(fin); }
    }
  }
  for (const side of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 18; i++) { const t = i / 18; pts.push(new THREE.Vector3(side * b.width * 0.45, b.deckY - 12.5 + Math.sin(t * Math.PI) * 15.8, (t - 0.5) * span * 0.94)); }
    const rib = new Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.62, 6, false), mats.darkBrass);
    rib.castShadow = true; deckGroup.add(rib);
  }
  for (const es of [-1, 1]) {
    const ze = es * (span * 0.5 + 0.2);
    for (const side of [-1, 1]) {
      const x = side * (b.width * 0.5 + 1.2);
      group.add(box(2.6, 22, 3, mats.stone, x, b.deckY - 2, ze, true, true), box(3, 1, 3.4, mats.brass, x, b.deckY + 8.6, ze));
      const sp = new Mesh(new Cone(1.5, 4.6, 4), mats.darkBrass); sp.rotation.y = Math.PI / 4; sp.position.set(x, b.deckY + 11.4, ze); group.add(sp);
    }
    const ga = new Mesh(new Torus(b.width * 0.5 + 1.2, 0.85, 6, 16, Math.PI), mats.brass); ga.position.set(0, b.deckY + 8.4, ze);
    const ks = new Mesh(new Octa(1.05, 0), mats.amberRune); ks.position.set(0, b.deckY + 15.1, ze);
    group.add(ga, ks);
  }
  return { group, deckGroup, deckShaderMat };
}

function buildRedrockSunArch(mats, rand) {
  const cx = 142, cz = -50, g = new Group();
  g.position.set(cx, getTerrainHeight(cx, cz) - 4, cz); g.rotation.y = -0.35;
  const cols = [0xc2653c, 0xa85032, 0xd48352, 0x94432b, 0xcc7244, 0xba6e44];
  const rock = (rx, ry, rz, x, y, z, ryRot) => {
    const geo = new Dodec(1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), r = 1 + 0.16 * Math.sin(vy * 4.5 + vx * 1.8) + 0.1 * Math.cos(vz * 3.1);
      p.setXYZ(i, vx * rx * r, vy * ry, vz * rz * r);
    }
    geo.computeVertexNormals();
    const m = new Mesh(geo, new THREE.MeshStandardMaterial({ color: cols[Math.floor(rand() * cols.length)], map: mats.redrockTex, bumpMap: mats.redrockBump, bumpScale: 0.25, roughness: 0.94, flatShading: true }));
    m.position.set(x, y, z); m.rotation.set((rand() - 0.5) * 0.12, ryRot, (rand() - 0.5) * 0.12); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  for (let i = 0; i < 10; i++) {
    const t = i / 9, y = i * 4.4 + 1.5, lean = Math.pow(t, 1.45) * 15, rx = 8.4 - t * 3.2 + rand() * 1.2, rz = 7.4 - t * 2.2 + rand() * 1.1;
    rock(rx, 3.6 + rand() * 0.8, rz, -26 + lean, y, (rand() - 0.5) * 1.6, rand() * Math.PI);
    rock(rx, 3.6 + rand() * 0.8, rz, 26 - lean, y, (rand() - 0.5) * 1.6, rand() * Math.PI);
  }
  for (let k = -4; k <= 4; k++) {
    const x = k * 4.4, h = 44 + (1 - Math.abs(k) / 4.8) * 6.8;
    rock(5.4 + rand() * 1.4, 3.8 + rand() * 0.9, 6.2 + rand() * 1.2, x, h, (rand() - 0.5) * 1.4, rand() * Math.PI);
    if (Math.abs(k) <= 2) rock(4.6, 2.8, 5.2, x, h + 3.4, (rand() - 0.5), rand() * Math.PI);
  }
  return g;
}

function buildGlacialSpireAndBarrier(rand) {
  const cx = -148, cz = -64, g = new Group();
  g.position.set(cx, getTerrainHeight(cx, cz), cz);
  const ice = new THREE.MeshStandardMaterial({ color: 0x9ce2f6, emissive: 0x1a5c7e, emissiveIntensity: 0.28, metalness: 0.25, roughness: 0.16, transparent: true, opacity: 0.88, flatShading: true });
  for (const [x, y, z, r, h, rx, rz] of [[-12, 22, -6, 4.2, 34, 0.16, 0.22], [14, 19, -8, 3.8, 30, -0.18, -0.14], [-19, 13, 4, 3.4, 22, 0.24, -0.12], [20, 14, 5, 3.1, 24, -0.25, 0.14], [-6, 15, -14, 3, 26, 0.08, 0.25], [8, 16, -15, 3.3, 28, -0.12, 0.18]]) {
    const m = new Mesh(new Cone(r, h, 6), ice); m.position.set(x, y * 0.55 - 2, z); m.rotation.set(rx, rand() * Math.PI, rz); m.castShadow = true; g.add(m);
  }
  const barrier = new Group();
  for (let i = -3; i <= 3; i++) {
    const sh = new Mesh(new Cone(2.6 + rand() * 1.4, 10 + rand() * 8, 5), ice);
    sh.position.set(i * 3.1, 3.5, 4 + (rand() - 0.5) * 3.5); sh.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI, (rand() - 0.5) * 0.3); barrier.add(sh);
  }
  g.add(barrier);
  return { group: g, barrier };
}

function buildAbyssalMist() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d'), gr = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  gr.addColorStop(0, 'rgba(38,28,62,0.88)'); gr.addColorStop(0.55, 'rgba(48,34,72,0.42)'); gr.addColorStop(1, 'rgba(48,34,72,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c), g = new Group(), layers = [];
  g.position.set(52, getTerrainHeight(52, -114) + 8, -114);
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.65, depthWrite: false }));
    sp.position.set((i - 3.5) * 7.5, (i % 3) * 3.5, i % 2 === 0 ? -4 : 4); sp.scale.set(28 + (i % 3) * 8, 18 + (i % 2) * 6, 1); g.add(sp); layers.push(sp);
  }
  return { group: g, layers };
}

function buildWindmill(mats) {
  const g = new Group();
  const base = new Mesh(new Cyl(2.8, 4.6, 15.5, 8), mats.stone); base.position.y = 5.5; base.castShadow = true; base.receiveShadow = true;
  const cap = new Mesh(new Cone(3.4, 4.4, 8), mats.terracottaRoof); cap.position.y = 15.3; cap.castShadow = true;
  const rotor = new Group(); rotor.position.set(0, 12.6, 3.2);
  const hub = new Mesh(new Cyl(0.65, 0.75, 1.4, 8), mats.darkBrass); hub.rotation.x = Math.PI / 2; rotor.add(hub);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf0e4c8, roughness: 0.85, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const arm = new Group(); arm.rotation.z = (i / 4) * Math.PI * 2;
    const sail = new Mesh(new Plane(2.2, 7.6), sailMat); sail.position.set(1.2, 5.4, 0.08);
    arm.add(box(0.28, 9.8, 0.24, mats.darkWood, 0, 4.9, 0), sail); rotor.add(arm);
  }
  g.add(base, cap, rotor);
  return { group: g, rotor };
}

function buildAstrolabeCitadel(mats) {
  const cx = 64, cz = -192, g = new Group();
  g.position.set(cx, getTerrainHeight(cx, cz), cz);
  const marble = new THREE.MeshStandardMaterial({ color: 0xeee8dc, map: mats.stone.map, roughness: 0.62, metalness: 0.06 });
  for (const [rt, rb, h, y] of [[24, 28, 12, 2], [16.5, 19.5, 11, 12], [9.5, 11.5, 14, 23]]) {
    const m = new Mesh(new Cyl(rt, rb, h, 12), marble); m.position.y = y; m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, col = new Mesh(new Cyl(0.75, 0.9, 10.5, 8), marble);
    col.position.set(Math.cos(a) * 14.5, 22, Math.sin(a) * 14.5); col.castShadow = true; g.add(col);
  }
  const rings = [19, 14.5, 10.2].map((r, i) => {
    const m = new Mesh(new Torus(r, 0.95 - i * 0.14, 8, 36), mats.brass);
    m.position.y = 48; m.rotation.set(i * 0.85, i * 0.65, 0.3); m.castShadow = true; g.add(m); return m;
  });
  const core = new Mesh(new Octa(4.2, 2), new THREE.MeshStandardMaterial({ color: 0xffe9aa, emissive: 0xffb83c, emissiveIntensity: 1, roughness: 0.18, metalness: 0.3 }));
  core.position.y = 48; g.add(core);
  return { group: g, rings, core };
}

export function createLandmarks(scene, textures) {
  const rand = seeded(91823);
  const mats = {
    stone: new THREE.MeshStandardMaterial({ map: textures.stone, bumpMap: textures.stoneBump, bumpScale: 0.18, roughness: 0.88 }),
    cobble: new THREE.MeshStandardMaterial({ map: textures.cobble, roughness: 0.86 }),
    plaster: new THREE.MeshStandardMaterial({ map: textures.plaster, roughness: 0.85 }),
    terracottaRoof: new THREE.MeshStandardMaterial({ map: textures.roof, roughness: 0.78 }),
    slateRoof: new THREE.MeshStandardMaterial({ color: 0x3b4858, roughness: 0.72 }),
    wood: new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.86 }),
    darkWood: new THREE.MeshStandardMaterial({ color: 0x452d1a, roughness: 0.88 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd0a24a, map: textures.brass, metalness: 0.78, roughness: 0.3 }),
    darkBrass: new THREE.MeshStandardMaterial({ color: 0x4c371c, metalness: 0.72, roughness: 0.44 }),
    windowGlow: new THREE.MeshStandardMaterial({ color: 0xffdfa0, emissive: 0xffa634, emissiveIntensity: 0.65, roughness: 0.3 }),
    amberRune: new THREE.MeshStandardMaterial({ color: 0xf4c45c, emissive: 0xd98418, emissiveIntensity: 0.75, roughness: 0.25 }),
    redrockTex: textures.redrock, redrockBump: textures.redrockBump,
  };
  const chimneyAnchors = [];
  const plaza = new Mesh(new Cyl(16.5, 17.5, 1.2, 20), mats.cobble);
  plaza.position.set(-46, getTerrainHeight(-46, 54) - 0.3, 54); plaza.receiveShadow = true; scene.add(plaza);
  const ct = buildClocktower(mats); ct.position.set(-54, getTerrainHeight(-54, 48), 48); ct.rotation.y = 0.42; scene.add(ct);
  const cottages = [
    [-64,58,7.2,5.6,4.4,0.35,'t'],[-58,70,6.4,5.4,4.2,-0.2,'s'],[-42,72,7.6,5.8,4.8,0.12,'t'],[-30,67,6.8,5,4.1,-0.45,'t'],
    [-25,52,7.4,5.8,4.6,-1.2,'s'],[-33,41,6.2,5.2,4.2,0.65,'t'],[-47,36,7,5.4,4.5,0.08,'s'],[-62,40,6.6,5,4.3,1.05,'t'],
    [-70,48,5.8,4.8,3.9,0.72,'s'],[-38,82,6.5,5.2,4.2,0.25,'t'],[-52,82,6,5,4,-0.15,'t'],[-20,44,5.8,4.6,3.8,-0.6,'s'],
    [-71,66,6.2,5.2,4.1,0.5,'t'],[-16,65,6.4,5,4.1,-0.25,'t'],[-44,28,5.6,4.8,3.8,0.1,'t'],[-29,31,6,4.8,3.9,-0.35,'s'],
    [-58,30,5.8,4.6,3.7,0.35,'t'],[-68,76,5.8,4.8,3.9,-0.28,'s'],[-34,58,5,4.2,3.4,0.18,'t'],[-56,57,5.2,4.4,3.6,-0.4,'s'],
    [-8,60,5.8,4.8,3.8,-0.1,'t'],[-14,74,5.6,4.6,3.6,0.22,'s'],
  ];
  for (const [cx, cz, w, d, h, rot, rf] of cottages) {
    const gy = getTerrainHeight(cx, cz), c = buildHalfTimberCottage(w, d, h, rf === 's' ? 'slate' : 'terra', mats, rand);
    c.group.position.set(cx, gy, cz); c.group.rotation.y = rot; scene.add(c.group);
    chimneyAnchors.push(c.chimneyTopLocal.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(new THREE.Vector3(cx, gy, cz)));
  }
  const awCols = [0xa83b2a, 0xc88d32, 0x2c6452];
  for (let i = 0; i < 4; i++) {
    const ax = -48 + i * 5.2, az = 58 + (i % 2) * 3, aw = box(3.8, 0.25, 2.8, new THREE.MeshStandardMaterial({ color: awCols[i % 3], roughness: 0.85 }), ax, getTerrainHeight(ax, az) + 2.8, az);
    aw.rotation.x = 0.22; scene.add(aw);
  }
  scene.add(box(14, 1.2, 8, mats.wood, -46, WATER_LEVEL + 1, 22, false, true));
  for (let s = 0; s < 2; s++) { const sk = box(1.8, 0.65, 5.2, mats.darkWood, -51 + s * 9, WATER_LEVEL + 0.15, 16.5); sk.rotation.y = 0.18 + s * 0.25; scene.add(sk); }
  const viaduct = buildStoneViaduct(mats); scene.add(viaduct);
  const crystalBridge = buildCrystalSkyBridge(mats, textures); scene.add(crystalBridge.group);
  scene.add(buildRedrockSunArch(mats, rand));
  const glacier = buildGlacialSpireAndBarrier(rand); scene.add(glacier.group);
  const shadowMist = buildAbyssalMist(); scene.add(shadowMist.group);
  const windmills = [[-86, 36, 0.52], [-99, 30, 0.65]].map(([wx, wz, rot]) => {
    const wm = buildWindmill(mats); wm.group.position.set(wx, getTerrainHeight(wx, wz), wz); wm.group.rotation.y = rot; scene.add(wm.group); return wm;
  });
  const citadel = buildAstrolabeCitadel(mats); scene.add(citadel.group);
  const tMat = new THREE.MeshBasicMaterial({ color: 0xffdf8c, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const cairns = SUN_CAIRNS.map(([x, z], id) => {
    const y = getTerrainHeight(x, z), cg = new Group(); cg.position.set(x, y, z);
    const ped = new Mesh(new Cyl(0.9, 1.3, 2.2, 6), mats.stone); ped.position.y = 0.8;
    const gem = new Mesh(new Octa(0.75, 0), mats.amberRune.clone()); gem.position.y = 2.8;
    const ring = new Mesh(new Torus(2.6, 0.08, 6, 20), tMat.clone()); ring.rotation.x = Math.PI / 2; ring.position.y = 4.5;
    cg.add(ped, gem, ring); scene.add(cg); return { id, x, y, z, gem, ring, collected: false };
  });
  return {
    chimneyAnchors, windowGlowMat: mats.windowGlow, amberRuneMat: mats.amberRune,
    crystalBridge, glacier, shadowMist, windmills, citadel, cairns,
    update(time, dt, state) {
      const ds = crystalBridge.deckShaderMat.uniforms;
      ds.uActive.value += ((state.bridgeIgnited ? 1 : 0.25) - ds.uActive.value) * Math.min(1, dt * 3); ds.uTime.value = time;
      glacier.barrier.position.y += ((state.glacierThawed ? -13.5 : 0) - glacier.barrier.position.y) * Math.min(1, dt * 1.8);
      glacier.barrier.scale.y = state.glacierThawed ? 0.35 : 1;
      for (let i = 0; i < shadowMist.layers.length; i++) {
        const l = shadowMist.layers[i];
        l.material.opacity += ((state.mistBurned ? 0 : 0.52) - l.material.opacity) * Math.min(1, dt * 2.2);
        l.position.y += Math.sin(time * 0.6 + i) * 0.015; l.visible = l.material.opacity > 0.02;
      }
      windmills[0].rotor.rotation.z -= dt * 0.58; windmills[1].rotor.rotation.z -= dt * 0.44;
      const rt = state.citadelAwakened ? 0.72 : 0.22;
      citadel.rings[0].rotation.y += dt * rt * 0.55; citadel.rings[1].rotation.x += dt * rt * 0.75; citadel.rings[2].rotation.z -= dt * rt;
      citadel.core.rotation.y += dt * 0.8; citadel.core.material.emissiveIntensity = state.citadelAwakened ? 1.35 : 0.85;
      for (const c of cairns) {
        c.gem.rotation.y = time * 1.2 + c.id; c.gem.position.y = 2.8 + Math.sin(time * 2.2 + c.id) * 0.25; c.gem.visible = !c.collected;
        c.ring.position.y = 2.6 + ((time * 2.8 + c.id * 1.3) % 10);
        c.ring.scale.setScalar(0.85 + ((c.ring.position.y - 2.6) / 10) * 0.75);
        c.ring.material.opacity = (1 - (c.ring.position.y - 2.6) / 10) * (c.collected ? 0.2 : 0.42);
      }
    },
  };
}
