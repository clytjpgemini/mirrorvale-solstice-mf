// Procedural offline Canvas PBR textures (masonry, cobble, half-timber, roof, sandstone, rune glass, brass, wood).
import * as THREE from '../vendor/three.module.min.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const seeded = (s) => () => (((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296));
function toTex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createTextureLibrary() {
  const rand = seeded(42071);
  const [stoneC, sx] = mk(256, 256); sx.fillStyle = '#5c554c'; sx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let c = -1; c < 6; c++) {
    const x = c * 52 + (r % 2) * 28, y = r * 32, v = 132 + Math.floor((rand() - 0.5) * 34), w = Math.floor((rand() - 0.4) * 14);
    sx.fillStyle = `rgb(${v + w},${v},${v - 10})`; sx.fillRect(x + 2, y + 2, 48, 28);
    sx.fillStyle = 'rgba(255,244,225,.14)'; sx.fillRect(x + 2, y + 2, 48, 3);
    sx.fillStyle = 'rgba(30,24,18,.22)'; sx.fillRect(x + 2, y + 27, 48, 3);
  }
  const [cobC, cx] = mk(256, 256); cx.fillStyle = '#5a4f42'; cx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) for (let x = -16; x < 272; x += 26) {
    const s = 128 + Math.floor((rand() - 0.5) * 38); cx.fillStyle = `rgb(${s + 14},${s + 4},${s - 10})`;
    cx.beginPath(); cx.roundRect(x + ((y / 22) % 2) * 14 + 2, y + 2, 22, 18, 5); cx.fill();
    cx.strokeStyle = 'rgba(40,32,24,.3)'; cx.lineWidth = 1.5; cx.stroke();
  }
  const [plC, px] = mk(256, 256); px.fillStyle = '#e7dcc5'; px.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { px.fillStyle = rand() > 0.5 ? 'rgba(255,250,235,.22)' : 'rgba(145,120,90,.08)'; px.fillRect(rand() * 256, rand() * 256, 8 + rand() * 12, 4 + rand() * 8); }
  px.fillStyle = '#4e3522'; px.fillRect(0, 0, 256, 16); px.fillRect(0, 118, 256, 14); px.fillRect(0, 240, 256, 16);
  for (let x = 0; x <= 256; x += 64) px.fillRect(x - 6, 0, 12, 256);
  px.strokeStyle = '#4e3522'; px.lineWidth = 9; px.beginPath(); px.moveTo(4, 124); px.lineTo(60, 16); px.moveTo(252, 124); px.lineTo(196, 16); px.moveTo(4, 246); px.lineTo(60, 130); px.moveTo(252, 246); px.lineTo(196, 130); px.stroke();
  const [rfC, rx] = mk(256, 256); rx.fillStyle = '#7e3622'; rx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) for (let x = -16; x < 280; x += 24) {
    const dr = Math.floor((rand() - 0.5) * 28), tx = x + (r % 2) * 12, ty = r * 22;
    rx.fillStyle = `rgb(${178 + dr},${82 + dr * 0.6},${50 + dr * 0.4})`; rx.beginPath(); rx.roundRect(tx, ty, 22, 22, [2, 2, 8, 8]); rx.fill();
    rx.fillStyle = 'rgba(40,12,6,.28)'; rx.fillRect(tx, ty + 18, 22, 4); rx.fillStyle = 'rgba(255,205,165,.16)'; rx.fillRect(tx + 3, ty + 2, 16, 4);
  }
  const [rdC, rdx] = mk(256, 256), st = ['#b85c3a', '#cd7748', '#a04b31', '#d68a58', '#8d432f', '#c46b42', '#e09b68'];
  for (let sy = 0; sy < 256;) { const sh = 6 + Math.floor(rand() * 20); rdx.fillStyle = st[Math.floor(rand() * st.length)]; rdx.fillRect(0, sy, 256, sh); rdx.fillStyle = 'rgba(45,18,12,.16)'; rdx.fillRect(0, sy + sh - 2, 256, 2); sy += sh; }
  const [brgC, bx] = mk(512, 512); bx.fillStyle = '#3a2914'; bx.fillRect(0, 0, 512, 512);
  for (let cy = 0; cy < 512; cy += 128) for (let cx0 = 0; cx0 < 512; cx0 += 128) {
    const g = bx.createRadialGradient(cx0 + 64, cy + 64, 6, cx0 + 64, cy + 64, 68);
    g.addColorStop(0, '#f0bb52'); g.addColorStop(0.55, '#c97e24'); g.addColorStop(1, '#714314');
    bx.fillStyle = g; bx.fillRect(cx0 + 10, cy + 10, 108, 108); bx.strokeStyle = '#2d1f0d'; bx.lineWidth = 5; bx.strokeRect(cx0 + 10, cy + 10, 108, 108);
    bx.beginPath(); bx.moveTo(cx0 + 64, cy + 14); bx.lineTo(cx0 + 114, cy + 64); bx.lineTo(cx0 + 64, cy + 114); bx.lineTo(cx0 + 14, cy + 64); bx.closePath(); bx.strokeStyle = '#473014'; bx.lineWidth = 4; bx.stroke();
    bx.beginPath(); bx.arc(cx0 + 64, cy + 64, 24, 0, Math.PI * 2); bx.strokeStyle = '#ffe29c'; bx.lineWidth = 2.5; bx.stroke();
  }
  bx.fillStyle = '#4c3518'; bx.fillRect(0, 0, 26, 512); bx.fillRect(486, 0, 26, 512); bx.fillRect(248, 0, 16, 512);
  bx.fillStyle = '#d4a64c'; bx.fillRect(26, 0, 8, 512); bx.fillRect(478, 0, 8, 512); bx.fillStyle = '#ffe092'; bx.fillRect(254, 0, 4, 512);
  const [brC, brx] = mk(256, 256), bg = brx.createLinearGradient(0, 0, 256, 256);
  bg.addColorStop(0, '#c89a45'); bg.addColorStop(0.5, '#e2be6e'); bg.addColorStop(1, '#9a6d28'); brx.fillStyle = bg; brx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) { brx.fillStyle = rand() > 0.5 ? 'rgba(255,244,210,.08)' : 'rgba(65,42,10,.1)'; brx.fillRect(0, rand() * 256, 256, 1 + rand() * 2); }
  const [wdC, wx] = mk(256, 256);
  for (let i = 0; i < 8; i++) { const t = 104 + Math.floor((rand() - 0.5) * 28); wx.fillStyle = `rgb(${t + 26},${t},${t - 26})`; wx.fillRect(0, i * 32, 256, 30); wx.fillStyle = 'rgba(35,20,10,.35)'; wx.fillRect(0, i * 32 + 30, 256, 2); }
  return {
    stone: toTex(stoneC, 2, 2), stoneWall: toTex(stoneC, 4, 2), cobble: toTex(cobC, 3, 12), plaster: toTex(plC),
    roof: toTex(rfC, 2, 2), redrock: toTex(rdC, 3, 2), crystalDeck: toTex(brgC, 1, 7), brass: toTex(brC),
    wood: toTex(wdC, 2, 2), stoneBump: toTex(stoneC, 2, 2, false), redrockBump: toTex(rdC, 3, 2, false),
  };
}
