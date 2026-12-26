// Deterministic terrain heightfield, river carving, road distances, bridge elevation & biome weights.
import { BRIDGE_COORDS, HELIOSTATS, RIVER_POINTS, ROADS, WATER_LEVEL } from './config.js';

const hash2 = (ix, iz) => { const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453; return n - Math.floor(n); };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function noise2D(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
export function fbm(x, z, oct = 5) {
  let s = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += noise2D(x * f, z * f) * a; n += a; a *= 0.5; f *= 2.02; }
  return s / n;
}
const distSeg = (px, pz, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
};
export function getRiverDistance(x, z) {
  let dist = Infinity, halfWidth = 17;
  for (let i = 0; i < RIVER_POINTS.length - 1; i++) {
    const [ax, az] = RIVER_POINTS[i], [bx, bz] = RIVER_POINTS[i + 1], d = distSeg(x, z, ax, az, bx, bz);
    if (d < dist) { dist = d; const mx = (ax + bx) * 0.5; halfWidth = mx > 15 && mx < 78 ? 22 : mx < -100 ? 14 : 17; }
  }
  return { dist, halfWidth };
}
export function getRoadDistance(x, z) {
  let m = Infinity;
  for (const k in ROADS) { const p = ROADS[k]; for (let i = 0; i < p.length - 1; i++) m = Math.min(m, distSeg(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1])); }
  return m;
}
const plat = (x, z, cx, cz, ir, or, th, h) => { const w = 1 - sm(ir, or, Math.hypot(x - cx, z - cz)); return h * (1 - w) + th * w; };

export function getBridgeSurfaceHeight(x, z, bridgeActive = true) {
  for (const [b, act, ah] of [[BRIDGE_COORDS.stoneViaduct, true, 2.2], [BRIDGE_COORDS.crystalBridge, bridgeActive, 4]]) {
    const dx = b.endX - b.startX, dz = b.endZ - b.startZ, t = ((x - b.startX) * dx + (z - b.startZ) * dz) / (dx * dx + dz * dz);
    if (t >= -0.02 && t <= 1.02) {
      const ct = Math.max(0, Math.min(1, t));
      if (Math.hypot(x - b.startX - dx * ct, z - b.startZ - dz * ct) <= b.width * 0.54) return act ? b.deckY + Math.sin(ct * Math.PI) * ah : null;
    }
  }
  return null;
}

export function getTerrainHeight(x, z) {
  const nB = fbm(x * 0.0042 + 2.3, z * 0.0042 - 1.7, 5), nM = fbm(x * 0.0115 - 4.1, z * 0.0115 + 3.2, 4), nF = fbm(x * 0.032 + 1.2, z * 0.032 - 5.4, 3);
  let h = 10.5 + nB * 24 + (nM - 0.5) * 10 + (nF - 0.5) * 2.2;
  const rim = sm(200, 420, Math.hypot(x, z));
  h += rim * rim * (78 + 68 * nB * (0.55 + 0.45 * Math.abs(Math.sin(Math.atan2(z, x) * 5.5 + nB * 3.2)))) + sm(-50, -250, z) * (32 + 38 * nM);
  const ew = sm(25, 130, x) * (1 - sm(140, 260, Math.abs(z)));
  if (ew > 0.01) { const mr = 24 + 26 * fbm(x * 0.009 + 7.1, z * 0.009 + 2.4, 3), tr = Math.floor(mr / 8.5) * 8.5 + sm(0.65, 0.98, (mr % 8.5) / 8.5) * 8.5; h += (tr - h) * ew * 0.7; }
  h = plat(x, z, -44, 56, 28, 62, 13.5, h); h = plat(x, z, -82, 118, 12, 34, 30, h);
  h = plat(x, z, -88, 36, 12, 32, 31.5, h); h = plat(x, z, 64, -192, 24, 68, 76, h);
  h = plat(x, z, 142, -50, 16, 48, 29, h); h = plat(x, z, -148, -64, 10, 36, 5.5, h);
  [40, 41.5, 42, 34.5].forEach((th, i) => { h = plat(x, z, HELIOSTATS[i].x, HELIOSTATS[i].z, 9.5, 28, th, h); });
  for (const [bx, bz, ir, or, th] of [[2, 56, 8, 22, 16.2], [16, -12, 8, 22, 16.2], [34, 46, 9, 25, 24.6], [54, -48, 9, 25, 24.6]]) h = plat(x, z, bx, bz, ir, or, th, h);
  const { dist: rd, halfWidth: rw } = getRiverDistance(x, z), bf = 1 - sm(rw * 0.55, rw * 1.95, rd);
  if (bf > 0) { const cb = x > 22 && x < 76 && z > -46 && z < 38 ? 1 : 0.78, w = bf * cb + (1 - cb) * Math.pow(bf, 1.4); h = h * (1 - w) + (-2.2 + 1.8 * sm(rw * 0.15, rw * 0.9, rd)) * w; }
  return h;
}
export function getTerrainNormal(x, z, e = 0.8) {
  const nx = getTerrainHeight(x - e, z) - getTerrainHeight(x + e, z), nz = getTerrainHeight(x, z - e) - getTerrainHeight(x, z + e), l = Math.hypot(nx, 2 * e, nz) || 1;
  return { x: nx / l, y: (2 * e) / l, z: nz / l };
}
export const getWalkableHeight = (x, z, ba = true) => { const b = getBridgeSurfaceHeight(x, z, ba), t = getTerrainHeight(x, z); return b !== null && b > t ? b : t; };
export function getBiomeWeights(x, z, h) {
  const gl = sm(-58, -145, x) * sm(25, -45, z), rr = sm(36, 118, x) * (1 - sm(-108, -192, z)), al = sm(-85, -168, z) + sm(50, 74, h) * 0.7;
  const au = Math.max(0.08, 1 - Math.min(1, gl + rr + al * 0.85)), tot = gl + rr + al + au;
  return { autumn: au / tot, redrock: rr / tot, glacial: gl / tot, alpine: al / tot };
}
export const isInWater = (x, z) => getTerrainHeight(x, z) < WATER_LEVEL - 0.15;
