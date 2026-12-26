// InstancedMesh living nature: 480 tiered pines, 380 multi-lobe autumn maples,
// 260 faceted boulders, and 1,200 grass/wildflower tufts.
import * as THREE from '../vendor/three.module.min.js';
import { HELIOSTATS, WATER_LEVEL } from './config.js';
import { getBiomeWeights, getRiverDistance, getRoadDistance, getTerrainHeight } from './terrain.js';

const seeded = (s) => () => (((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296));
function nearMonument(x, z) {
  for (const [cx, cz, r] of [[-46, 54, 34], [-82, 118, 16], [-88, 36, 16], [64, -192, 32], [142, -50, 28], [-148, -64, 24], [44, -1, 18], [9, 22, 18]]) {
    if (Math.hypot(x - cx, z - cz) < r) return true;
  }
  return HELIOSTATS.some((t) => Math.hypot(x - t.x, z - t.z) < 15.5);
}

export function createFoliage(scene) {
  const rand = seeded(77123), dummy = new THREE.Object3D(), col = new THREE.Color();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.94 });
  const pineSpots = [];
  for (let tr = 0; pineSpots.length < 480 && tr < 6000; tr++) {
    const x = (rand() - 0.5) * 600, z = (rand() - 0.5) * 600, h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL + 2 || h > 72 || getRiverDistance(x, z).dist < getRiverDistance(x, z).halfWidth + 4.5 || getRoadDistance(x, z) < 7.2 || nearMonument(x, z)) continue;
    if (getBiomeWeights(x, z, h).redrock > 0.52 && rand() < 0.72) continue;
    pineSpots.push({ x, y: h, z, s: 0.78 + rand() * 0.95, ry: rand() * Math.PI * 2 });
  }
  const pineTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.48, 4.2, 6), trunkMat, pineSpots.length);
  const pineCanopies = new THREE.InstancedMesh(new THREE.ConeGeometry(2.6, 4.2, 7), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.86, flatShading: true }), pineSpots.length * 3);
  pineCanopies.receiveShadow = true;
  const pCols = [0x264b34, 0x2f5a3c, 0x1f4130, 0x3b6342, 0x2c5244];
  let pi = 0;
  pineSpots.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 1.8 * p.s, p.z); dummy.rotation.set(0, p.ry, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix(); pineTrunks.setMatrixAt(i, dummy.matrix);
    const base = new THREE.Color(pCols[Math.floor(rand() * pCols.length)]);
    for (let t = 0; t < 3; t++) {
      const ts = p.s * (1.08 - t * 0.27);
      dummy.position.set(p.x + (rand() - 0.5) * 0.25, p.y + (3.6 + t * 2.5) * p.s, p.z + (rand() - 0.5) * 0.25);
      dummy.rotation.set((rand() - 0.5) * 0.08, p.ry + t * 0.9, (rand() - 0.5) * 0.08);
      dummy.scale.set(ts * 1.04, ts * 1.12, ts * 0.96); dummy.updateMatrix();
      pineCanopies.setMatrixAt(pi, dummy.matrix); pineCanopies.setColorAt(pi++, col.copy(base).offsetHSL(0, 0, t * 0.03));
    }
  });
  pineTrunks.instanceMatrix.needsUpdate = pineCanopies.instanceMatrix.needsUpdate = pineCanopies.instanceColor.needsUpdate = true;
  scene.add(pineTrunks, pineCanopies);

  const mapleSpots = [];
  for (let tr = 0; mapleSpots.length < 380 && tr < 6000; tr++) {
    const x = -220 + rand() * 340, z = -90 + rand() * 300, h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL + 1.8 || h > 48 || getRiverDistance(x, z).dist < getRiverDistance(x, z).halfWidth + 3.5 || getRoadDistance(x, z) < 6.8 || nearMonument(x, z)) continue;
    if (getBiomeWeights(x, z, h).autumn < 0.28 && rand() < 0.65) continue;
    mapleSpots.push({ x, y: h, z, s: 0.72 + rand() * 0.85, ry: rand() * Math.PI * 2 });
  }
  const mapleTrunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.24, 0.45, 3.8, 6), trunkMat, mapleSpots.length);
  const mapleLobes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84, flatShading: true }), mapleSpots.length * 4);
  mapleTrunks.castShadow = mapleLobes.castShadow = mapleLobes.receiveShadow = true;
  const aCols = [0xc23e28, 0xd86724, 0xe49d2a, 0xb85226, 0xcf7c26, 0x768534, 0xa83226];
  const lo = [[0, 5.2, 0, 1.15, 0.78, 1.05], [-1.4, 4.4, 0.8, 0.88, 0.65, 0.82], [1.35, 4.5, -0.6, 0.92, 0.68, 0.85], [0.2, 4.6, -1.2, 0.8, 0.6, 0.88]];
  let mi = 0;
  mapleSpots.forEach((p, i) => {
    dummy.position.set(p.x, p.y + 1.65 * p.s, p.z); dummy.rotation.set(0.04, p.ry, (rand() - 0.5) * 0.08); dummy.scale.setScalar(p.s); dummy.updateMatrix(); mapleTrunks.setMatrixAt(i, dummy.matrix);
    const base = new THREE.Color(aCols[Math.floor(rand() * aCols.length)]), cr = Math.cos(p.ry), sr = Math.sin(p.ry);
    lo.forEach(([ox, oy, oz, sx, sy, sz], l) => {
      dummy.position.set(p.x + (ox * cr - oz * sr) * p.s, p.y + oy * p.s, p.z + (ox * sr + oz * cr) * p.s);
      dummy.rotation.set(rand() * 0.6, p.ry + rand() * 0.8, rand() * 0.4); dummy.scale.set(sx * p.s, sy * p.s, sz * p.s); dummy.updateMatrix();
      mapleLobes.setMatrixAt(mi, dummy.matrix); mapleLobes.setColorAt(mi++, col.copy(base).offsetHSL((rand() - 0.5) * 0.04, 0, l ? -0.02 : 0.05));
    });
  });
  mapleTrunks.instanceMatrix.needsUpdate = mapleLobes.instanceMatrix.needsUpdate = mapleLobes.instanceColor.needsUpdate = true;
  scene.add(mapleTrunks, mapleLobes);

  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.7, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, flatShading: true }), 260);
  rocks.castShadow = rocks.receiveShadow = true;
  let ri = 0;
  for (let tr = 0; ri < 260 && tr < 3000; tr++) {
    const x = (rand() - 0.5) * 480, z = (rand() - 0.5) * 440, h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL + 0.5 || h > 44 || nearMonument(x, z) || getRoadDistance(x, z) < 6) continue;
    const s = 0.65 + rand() * 2.1, b = getBiomeWeights(x, z, h);
    dummy.position.set(x, h + s * 0.12, z); dummy.rotation.set(rand() * 1.2, rand() * Math.PI, rand()); dummy.scale.set(s * 1.25, s * (0.52 + rand() * 0.4), s * 1.05); dummy.updateMatrix();
    rocks.setMatrixAt(ri, dummy.matrix); rocks.setColorAt(ri++, col.setHex(b.redrock > 0.4 ? 0xb36846 : b.glacial > 0.4 ? 0x8899a8 : 0x7c766c).offsetHSL(0, 0, (rand() - 0.5) * 0.08));
  }
  rocks.count = ri; rocks.instanceMatrix.needsUpdate = rocks.instanceColor.needsUpdate = true; scene.add(rocks);

  const gGeo = new THREE.ConeGeometry(0.32, 1.05, 3); gGeo.translate(0, 0.5, 0);
  const grass = new THREE.InstancedMesh(gGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }), 1200);
  const gCols = [0x6f8442, 0x8e8f3c, 0xaa8634, 0x5d763c, 0xd8a83c, 0xc45e32];
  let gi = 0;
  for (let tr = 0; gi < 1200 && tr < 9000; tr++) {
    const x = -180 + rand() * 340, z = -100 + rand() * 290, h = getTerrainHeight(x, z);
    if (h < WATER_LEVEL + 0.9 || h > 52 || getRiverDistance(x, z).dist < getRiverDistance(x, z).halfWidth + 1.5 || getRoadDistance(x, z) < 4.8) continue;
    const s = 0.65 + rand() * 0.85;
    dummy.position.set(x, h - 0.05, z); dummy.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI * 2, (rand() - 0.5) * 0.25); dummy.scale.set(s, s * (0.75 + rand() * 0.7), s); dummy.updateMatrix();
    grass.setMatrixAt(gi, dummy.matrix); grass.setColorAt(gi++, col.setHex(gCols[Math.floor(rand() * gCols.length)]));
  }
  grass.count = gi; grass.instanceMatrix.needsUpdate = grass.instanceColor.needsUpdate = true; scene.add(grass);
  return { pineCanopies, mapleLobes, grass, rocks };
}
