// Engraved Shaded-Relief Cartographer's Atlas: single-pass height hillshade, 14m contours,
// 4 watercolor biome washes, sunbeams, Caravan, plotted route, elevation profile & minimap.
import { BRIDGE_COORDS, LANDMARKS, RIVER_POINTS, ROADS, WATER_LEVEL } from './config.js';
import { getBiomeWeights, getTerrainHeight } from './terrain.js';

const MAP_SPAN = 490, HALF = 245;
const worldToMap = (x, z, w, h) => [((x + HALF) / MAP_SPAN) * w, ((z + HALF) / MAP_SPAN) * h];
const mapToWorld = (mx, my, w, h) => [(mx / w) * MAP_SPAN - HALF, (my / h) * MAP_SPAN - HALF];

function bakeReliefCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data, ht = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const z = (y / (h - 1)) * MAP_SPAN - HALF; for (let x = 0; x < w; x++) ht[y * w + x] = getTerrainHeight((x / (w - 1)) * MAP_SPAN - HALF, z); }
  const sx = (MAP_SPAN / (w - 1)) * 2;
  for (let y = 0; y < h; y++) {
    const z = (y / (h - 1)) * MAP_SPAN - HALF, y0 = Math.max(0, y - 1), y1 = Math.min(h - 1, y + 1);
    for (let x = 0; x < w; x++) {
      const wx = (x / (w - 1)) * MAP_SPAN - HALF, x0 = Math.max(0, x - 1), x1 = Math.min(w - 1, x + 1);
      const hv = ht[y * w + x], nx = ht[y * w + x0] - ht[y * w + x1], nz = ht[y0 * w + x] - ht[y1 * w + x];
      const sh = Math.max(0.56, Math.min(1.22, 0.72 + ((nx * -0.64 + sx * 0.62 + nz * -0.45) / (Math.hypot(nx, sx, nz) || 1)) * 0.62));
      const i = (y * w + x) * 4;
      if (hv < WATER_LEVEL) {
        const dp = Math.min(1, (WATER_LEVEL - hv) / 6);
        d[i] = (86 - dp * 30) * (0.9 + 0.1 * sh); d[i + 1] = (156 - dp * 42) * (0.9 + 0.1 * sh); d[i + 2] = (180 - dp * 26) * (0.9 + 0.1 * sh); d[i + 3] = 255; continue;
      }
      const b = getBiomeWeights(wx, z, hv);
      let r = 216 * b.autumn + 224 * b.redrock + 196 * b.glacial + 236 * b.alpine;
      let g = 207 * b.autumn + 178 * b.redrock + 216 * b.glacial + 235 * b.alpine;
      let bl = 164 * b.autumn + 144 * b.redrock + 224 * b.glacial + 232 * b.alpine;
      if (hv > 58) { const st = Math.min(1, (hv - 58) / 22); r += (245 - r) * st; g += (243 - g) * st; bl += (238 - bl) * st; }
      const bd = hv / 14, fr = bd - Math.floor(bd);
      if (fr < 0.06 || fr > 0.94) { const ink = Math.floor(bd) % 3 === 0 ? 0.42 : 0.2; r += (92 - r) * ink; g += (68 - g) * ink; bl += (46 - bl) * ink; }
      const gr = (Math.sin(x * 12.99 + y * 78.23) * 43758.5 % 1) * 4 - 2;
      d[i] = Math.max(0, Math.min(255, r * sh + gr)); d[i + 1] = Math.max(0, Math.min(255, g * sh + gr)); d[i + 2] = Math.max(0, Math.min(255, bl * sh + gr)); d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const strokePath = (pts, col, lw) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([rx, rz], idx) => { const [mx, my] = worldToMap(rx, rz, w, h); idx ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my); }); ctx.stroke(); };
  ctx.lineJoin = ctx.lineCap = 'round'; strokePath(RIVER_POINTS, 'rgba(38,92,120,.52)', 3);
  for (const k in ROADS) strokePath(ROADS[k], 'rgba(116,86,54,.72)', 2.2);
  ctx.strokeStyle = 'rgba(92,68,42,.14)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo((i / 6) * w, 0); ctx.lineTo((i / 6) * w, h); ctx.moveTo(0, (i / 6) * h); ctx.lineTo(w, (i / 6) * h); ctx.stroke(); }
  return c;
}

function drawCompassRose(ctx, cx, cy, r) {
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = 'rgba(246,238,218,.88)';
  ctx.beginPath(); ctx.arc(0, 0, r + 4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#5c4123'; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.save(); ctx.rotate((i * Math.PI) / 4); const len = i % 2 ? r * 0.56 : r * 0.92;
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(len * 0.18, 0); ctx.lineTo(0, 0); ctx.fillStyle = i ? '#4a331a' : '#a83424'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -len); ctx.lineTo(-len * 0.18, 0); ctx.lineTo(0, 0); ctx.fillStyle = '#d4b375'; ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = '#3b2410'; ctx.font = 'bold 10px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -r - 7); ctx.restore();
}

const OFFSETS = { village: [-56, 18], viaduct: [-118, 12], skybridge: [-40, 34], windmills: [-112, -8], tower1: [-74, -12], tower2: [11, 14], tower3: [10, 4], arch: [10, 4], glacier: [10, 4], citadel: [-68, -14] };

export function createAtlas(atlasCanvas, profileCanvas, minimapCanvas) {
  const reliefFull = bakeReliefCanvas(440, 408), reliefMini = bakeReliefCanvas(180, 180);

  function renderElevationProfile(world) {
    if (!profileCanvas) return;
    const ctx = profileCanvas.getContext('2d'), W = profileCanvas.width, H = profileCanvas.height;
    ctx.fillStyle = '#efe6cf'; ctx.fillRect(0, 0, W, H);
    const pos = world.getActiveCoords(), tgt = world.tasks.getPlottedLandmark();
    const yAt = (i) => H - 14 - (Math.max(0, getTerrainHeight(pos.x + (tgt.x - pos.x) * (i / 48), pos.z + (tgt.z - pos.z) * (i / 48))) / 95) * (H - 28);
    ctx.beginPath(); ctx.moveTo(0, H); for (let i = 0; i <= 48; i++) ctx.lineTo((i / 48) * W, yAt(i)); ctx.lineTo(W, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(182,128,62,.55)'); g.addColorStop(1, 'rgba(182,128,62,.12)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#6e4722'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 48; i++) i ? ctx.lineTo((i / 48) * W, yAt(i)) : ctx.moveTo(0, yAt(0)); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.strokeStyle = '#d4941e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(8, H - 36); ctx.quadraticCurveTo(W * 0.5, 8, W - 8, H - 64); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4a321b'; ctx.font = 'bold 9px Georgia,serif'; ctx.fillText('START', 6, H - 4); ctx.textAlign = 'right'; ctx.fillText(tgt.name.toUpperCase(), W - 6, H - 4); ctx.textAlign = 'left';
  }

  function renderAtlas(world) {
    if (!atlasCanvas) return;
    const ctx = atlasCanvas.getContext('2d'), W = atlasCanvas.width, H = atlasCanvas.height;
    ctx.drawImage(reliefFull, 0, 0, W, H);
    const drawBr = (b, col, lw) => { const [x1, y1] = worldToMap(b.startX, b.startZ, W, H), [x2, y2] = worldToMap(b.endX, b.endZ, W, H); ctx.strokeStyle = '#3b2610'; ctx.lineWidth = lw + 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    drawBr(BRIDGE_COORDS.stoneViaduct, '#d0c2a6', 5);
    drawBr(BRIDGE_COORDS.crystalBridge, world.tasks.state.bridgeIgnited ? '#f5c04a' : '#8d6c3a', 6);
    for (const t of world.heliostats.towers) {
      const g = t.getActiveTarget(), [x1, y1] = worldToMap(t.spec.x, t.spec.z, W, H), [x2, y2] = worldToMap(g.x, g.z, W, H);
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,198,66,.38)'; ctx.lineWidth = 8.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,146,.94)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    const pos = world.getActiveCoords(), pl = world.tasks.getPlottedLandmark();
    const [px, py] = worldToMap(pos.x, pos.z, W, H), [tx, ty] = worldToMap(pl.x, pl.z, W, H), [bx, by] = worldToMap(44, -1, W, H);
    ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#a8281c'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(px, py); pl.id === 'citadel' ? ctx.quadraticCurveTo(bx, by + 18, tx, ty) : ctx.lineTo(tx, ty); ctx.stroke(); ctx.restore();
    ctx.font = 'bold 11px Georgia,serif';
    for (const lm of LANDMARKS) {
      const [lx, ly] = worldToMap(lm.x, lm.z, W, H); ctx.beginPath();
      if (lm.kind === 'tower') { ctx.arc(lx, ly, 6.2, 0, 7); ctx.fillStyle = '#e5b03e'; }
      else if (lm.kind === 'citadel') { ctx.arc(lx, ly, 8.2, 0, 7); ctx.fillStyle = '#ffcf5c'; }
      else if (lm.kind === 'crystal') { ctx.moveTo(lx, ly - 7); ctx.lineTo(lx + 6, ly); ctx.lineTo(lx, ly + 7); ctx.lineTo(lx - 6, ly); ctx.closePath(); ctx.fillStyle = '#f2b83e'; }
      else { ctx.arc(lx, ly, 4.8, 0, 7); ctx.fillStyle = lm.kind === 'glacier' ? '#4ea4c4' : lm.kind === 'arch' ? '#b84c2e' : '#3a5a42'; }
      ctx.fill(); ctx.lineWidth = lm.id === pl.id ? 2.5 : 1.5; ctx.strokeStyle = lm.id === pl.id ? '#a8281c' : '#2d1c0c'; ctx.stroke();
      const [ox, oy] = OFFSETS[lm.id] || [8, 4]; ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(244,236,214,.94)'; ctx.strokeText(lm.name, lx + ox, ly + oy); ctx.fillStyle = '#2d1d0e'; ctx.fillText(lm.name, lx + ox, ly + oy);
    }
    const cv = world.caravan.getPosition(), [cx, cy] = worldToMap(cv.x, cv.z, W, H);
    ctx.fillStyle = '#b43422'; ctx.strokeStyle = '#fff3d4'; ctx.lineWidth = 1.6; ctx.fillRect(cx - 5, cy - 4, 10, 8); ctx.strokeRect(cx - 5, cy - 4, 10, 8);
    ctx.font = 'italic bold 10px Georgia,serif'; ctx.strokeStyle = 'rgba(244,236,214,.92)'; ctx.lineWidth = 2.6; ctx.strokeText('Caravan', cx + 8, cy + 3); ctx.fillStyle = '#7a1f14'; ctx.fillText('Caravan', cx + 8, cy + 3);
    const [rx, ry] = worldToMap(world.rover.state.x, world.rover.state.z, W, H);
    ctx.fillStyle = '#c88c28'; ctx.strokeStyle = '#26180a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(rx, ry, 5.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f5a46'; ctx.strokeStyle = '#fff3d4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 6.2, 0, 7); ctx.fill(); ctx.stroke();
    drawCompassRose(ctx, W - 56, H - 56, 28);
    ctx.strokeStyle = '#5c4123'; ctx.lineWidth = 2; ctx.strokeRect(8, 8, W - 16, H - 16); ctx.strokeStyle = 'rgba(92,65,35,.45)'; ctx.lineWidth = 1; ctx.strokeRect(13, 13, W - 26, H - 26);
    const p100 = (100 / MAP_SPAN) * W; ctx.fillStyle = '#3b2814'; ctx.fillRect(24, H - 22, p100, 5); ctx.fillStyle = '#f6eed8'; ctx.fillRect(24 + p100, H - 22, p100, 5);
    ctx.strokeStyle = '#3b2814'; ctx.lineWidth = 1.2; ctx.strokeRect(24, H - 22, p100 * 2, 5);
    ctx.fillStyle = '#3b2814'; ctx.font = 'bold 10px Georgia,serif'; ctx.fillText('0', 22, H - 26); ctx.fillText('100m', 12 + p100, H - 26); ctx.fillText('200m', 10 + p100 * 2, H - 26);
    renderElevationProfile(world);
  }

  function renderMinimap(world, cameraYaw) {
    if (!minimapCanvas) return;
    const ctx = minimapCanvas.getContext('2d'), S = minimapCanvas.width, half = S / 2;
    ctx.clearRect(0, 0, S, S); ctx.save(); ctx.beginPath(); ctx.arc(half, half, half - 2, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(reliefMini, 0, 0, S, S);
    for (const t of world.heliostats.towers) {
      const g = t.getActiveTarget(), [x1, y1] = worldToMap(t.spec.x, t.spec.z, S, S), [x2, y2] = worldToMap(g.x, g.z, S, S);
      ctx.strokeStyle = 'rgba(255,224,118,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    const [b1, c1] = worldToMap(BRIDGE_COORDS.crystalBridge.startX, BRIDGE_COORDS.crystalBridge.startZ, S, S), [b2, c2] = worldToMap(BRIDGE_COORDS.crystalBridge.endX, BRIDGE_COORDS.crystalBridge.endZ, S, S);
    ctx.strokeStyle = '#f5c04a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(b1, c1); ctx.lineTo(b2, c2); ctx.stroke();
    for (const lm of LANDMARKS) { const [lx, ly] = worldToMap(lm.x, lm.z, S, S); ctx.fillStyle = lm.kind === 'tower' ? '#f0be42' : lm.kind === 'citadel' ? '#fff09c' : '#3a5a42'; ctx.beginPath(); ctx.arc(lx, ly, lm.kind === 'citadel' ? 3.5 : 2.3, 0, 7); ctx.fill(); }
    const pos = world.getActiveCoords(), [px, py] = worldToMap(pos.x, pos.z, S, S);
    ctx.translate(px, py); ctx.rotate(-cameraYaw); ctx.fillStyle = 'rgba(255,224,140,.32)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 22, -Math.PI * 0.68, -Math.PI * 0.32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d5d48'; ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  function pickLandmark(evt, world) {
    if (!atlasCanvas) return null;
    const r = atlasCanvas.getBoundingClientRect(), [wx, wz] = mapToWorld(((evt.clientX - r.left) / r.width) * atlasCanvas.width, ((evt.clientY - r.top) / r.height) * atlasCanvas.height, atlasCanvas.width, atlasCanvas.height);
    const best = LANDMARKS.find((lm) => Math.hypot(wx - lm.x, wz - lm.z) < 32);
    if (best) { world.tasks.plotRoute(best.id); renderAtlas(world); } return best;
  }
  return { renderAtlas, renderMinimap, pickLandmark };
}
