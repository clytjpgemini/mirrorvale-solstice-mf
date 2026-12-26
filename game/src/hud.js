// Expedition HUD: crest, compass ribbon, brass minimap, active expedition card, context prompt,
// milestone banner, rover telemetry, spyglass reticle, Atlas Field Journal & landing screen.
import { LANDMARKS } from './config.js';

const $ = (id) => document.getElementById(id);

export function createHUD(callbacks) {
  const e = {
    landing: $('landing'), playBtn: $('play-btn'), compass: $('compass-track'),
    tTitle: $('task-title'), tDetail: $('task-detail'), tCount: $('task-count'),
    mode: $('mode-pill'), time: $('time-pill'), tele: $('rover-telemetry'),
    speed: $('rover-speed'), turbo: $('rover-turbo'), prompt: $('context-prompt'),
    banner: $('milestone-banner'), spy: $('spyglass-overlay'), spyLabel: $('spyglass-label'),
    atlas: $('atlas-overlay'), aClose: $('atlas-close'), aRoute: $('atlas-route-text'),
    aTowers: $('atlas-towers-list'), aStats: $('atlas-stats'),
  };
  const hideLanding = () => e.landing?.classList.add('hidden');
  e.playBtn?.addEventListener('click', () => { hideLanding(); callbacks.onPlay?.(); });
  e.aClose?.addEventListener('click', () => callbacks.onCloseAtlas?.());

  function syncAtlasJournal(world) {
    if (!e.aTowers) return;
    const pl = world.tasks.getPlottedLandmark(), aligned = world.heliostats.towers.filter((t) => t.isAligned()).length;
    if (e.aRoute) e.aRoute.textContent = `${pl.name} · ${pl.biome}`;
    if (e.aStats) e.aStats.innerHTML =
      `<div><span>Heliostats Aligned</span><strong>${aligned} / 4</strong></div>` +
      `<div><span>Landmarks Surveyed</span><strong>${world.tasks.state.discovered.size} / ${LANDMARKS.length}</strong></div>` +
      `<div><span>Sun-Cairns Found</span><strong>${world.tasks.state.collectedCairns.size} / 12</strong></div>` +
      `<div><span>Crystal Sky-Bridge</span><strong>${world.tasks.state.bridgeIgnited ? 'IGNITED' : 'DORMANT'}</strong></div>`;
    e.aTowers.innerHTML = '';
    for (const t of world.heliostats.towers) {
      const row = document.createElement('div'); row.className = `tower-row ${t.isAligned() ? 'aligned' : ''}`;
      row.innerHTML = `<div><strong>${t.spec.numeral}. ${t.spec.name}</strong><small>→ ${t.getActiveTarget().label}</small></div>`;
      const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Rotate';
      btn.addEventListener('click', () => callbacks.onRotateTower?.(t.spec.id));
      row.appendChild(btn); e.aTowers.appendChild(row);
    }
  }

  function update(world, cameraYaw) {
    const obj = world.tasks.getActiveObjective(), pos = world.getActiveCoords();
    const aligned = world.heliostats.towers.filter((t) => t.isAligned()).length, p = world.getTimePreset();
    if (e.tTitle) e.tTitle.textContent = obj.title;
    if (e.tDetail) e.tDetail.textContent = obj.detail;
    if (e.tCount) e.tCount.textContent = `${aligned}/4 TOWERS · ${world.tasks.state.discovered.size}/10 LANDMARKS`;
    if (e.time) e.time.textContent = `${p.hour} · ${p.name.toUpperCase()}`;
    if (e.mode) e.mode.textContent = world.player.state.mounted ? 'TRAIL-ROVER' : world.player.state.gliding ? 'SOLAR GLIDER' : 'ON FOOT';
    const drv = world.player.state.mounted; e.tele?.classList.toggle('hidden', !drv);
    if (drv) {
      if (e.speed) e.speed.textContent = `${world.rover.state.kmh} KM/H`;
      if (e.turbo) { e.turbo.textContent = world.rover.state.turboActive ? 'SUN-TURBO' : 'CRUISE'; e.turbo.classList.toggle('active', world.rover.state.turboActive); }
    }
    const nt = world.getNearestTower(11.5);
    const pr = nt && !drv ? `[F] Rotate Heliostat ${nt.spec.numeral} (${nt.spec.name})`
      : !drv && Math.hypot(pos.x - world.rover.state.x, pos.z - world.rover.state.z) < 7.5 ? '[E] Mount Brass Trail-Rover'
        : drv ? '[E] Dismount · [Shift] Sun-Turbo · [T] Sun-Hour' : '';
    if (e.prompt) { e.prompt.textContent = pr; e.prompt.classList.toggle('hidden', !pr || world.isAtlasOpen()); }
    const showBan = world.tasks.state.bannerTimer > 0 && world.tasks.state.bannerText;
    if (e.banner) { e.banner.textContent = world.tasks.state.bannerText; e.banner.classList.toggle('hidden', !showBan || world.isAtlasOpen()); }
    e.spy?.classList.toggle('hidden', !world.isSpyglass());
    if (world.isSpyglass() && e.spyLabel) {
      let best = null, bd = 0.25;
      for (const lm of LANDMARKS) { let df = Math.atan2(-(lm.x - pos.x), -(lm.z - pos.z)) - cameraYaw; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2; if (Math.abs(df) < bd) { bd = Math.abs(df); best = lm; } }
      e.spyLabel.textContent = best ? `${best.name.toUpperCase()} · ${Math.round(Math.hypot(best.x - pos.x, best.z - pos.z))}m · ${best.biome}` : 'SCANNING HORIZON…';
    }
    e.atlas?.classList.toggle('hidden', !world.isAtlasOpen());
    if (e.compass) {
      let html = '';
      for (const [lb, dx, dz] of [['N', 0, -200], ['E', 200, 0], ['S', 0, 200], ['W', -200, 0]]) {
        let df = Math.atan2(-dx, -dz) - cameraYaw; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2;
        if (Math.abs(df) < 1.35) html += `<span class="compass-dir" style="left:${(50 - (df / 1.35) * 48).toFixed(1)}%">${lb}</span>`;
      }
      for (const lm of LANDMARKS) {
        let df = Math.atan2(-(lm.x - pos.x), -(lm.z - pos.z)) - cameraYaw; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2;
        if (Math.abs(df) < 1.35) html += `<span class="compass-pip ${lm.kind === 'tower' ? 'pip-gold' : lm.kind === 'citadel' ? 'pip-citadel' : 'pip-std'}" style="left:${(50 - (df / 1.35) * 48).toFixed(1)}%"></span>`;
      }
      e.compass.innerHTML = html;
    }
  }
  return { hideLanding, showLanding: (s) => e.landing?.classList.toggle('hidden', !s), syncAtlasJournal, update };
}
