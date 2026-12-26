// Expedition progression: heliostat world-transformation states, landmark discovery,
// sun-cairn collection, plotted Atlas route, and active task descriptions.

import { LANDMARKS } from './config.js';

export function createTasks() {
  const discovered = new Set(['village', 'viaduct', 'skybridge']);
  const collectedCairns = new Set();

  const state = {
    glacierThawed: false,
    bridgeIgnited: true, // Visually radiant at start so cover & rover shots shine; toggleable live via Heliostat II!
    mistBurned: false,
    citadelAwakened: false,
    plottedLandmarkId: 'citadel',
    bannerText: '',
    bannerTimer: 0,
    discovered,
    collectedCairns,
  };

  function evaluateTowers(towers, notifyFn) {
    const prevBridge = state.bridgeIgnited;
    const prevGlacier = state.glacierThawed;
    const prevMist = state.mistBurned;
    const prevCitadel = state.citadelAwakened;

    let glacierHit = false;
    let bridgeHit = false;
    let mistHit = false;
    let citadelBeams = 0;

    for (const t of towers) {
      const eff = t.getActiveTarget().effect;
      if (eff === 'thawGlacier') glacierHit = true;
      if (eff === 'igniteBridge' || eff === 'chargeBridge') bridgeHit = true;
      if (eff === 'burnMist') mistHit = true;
      if (eff === 'citadelBeam') citadelBeams += 1;
    }

    state.glacierThawed = glacierHit;
    state.bridgeIgnited = bridgeHit;
    state.mistBurned = mistHit;
    state.citadelAwakened = citadelBeams >= 2;

    if (notifyFn) {
      if (!prevGlacier && glacierHit) {
        triggerBanner('HELIOSTAT I ALIGNED · GLACIAL GORGE THAWED — RAPIDS OPEN');
        notifyFn('align');
      } else if (!prevBridge && bridgeHit) {
        triggerBanner('HELIOSTAT II ALIGNED · CRYSTAL SKY-BRIDGE IGNITED — CARAVAN ROUTE OPEN');
        notifyFn('bridge');
      } else if (!prevMist && mistHit) {
        triggerBanner('HELIOSTAT III ALIGNED · ABYSSAL SHADOW-MIST DISSIPATED');
        notifyFn('align');
      } else if (!prevCitadel && state.citadelAwakened) {
        triggerBanner('SOLSTICE ENGINE AWAKENED · CITADEL ASTROLABE ILLUMINATED');
        notifyFn('fanfare');
      }
    }
  }

  function triggerBanner(text, seconds = 5.5) {
    state.bannerText = text;
    state.bannerTimer = seconds;
  }

  function getActiveObjective() {
    if (!state.glacierThawed) {
      return { title: 'Thaw Glacial Gorge', detail: 'Rotate Heliostat I toward the ice barrier.' };
    }
    if (!state.bridgeIgnited) {
      return { title: 'Ignite Crystal Sky-Bridge', detail: 'Align Heliostat II onto the sapphire chasm.' };
    }
    if (!state.mistBurned) {
      return { title: 'Burn Away Shadow-Mist', detail: 'Aim Heliostat III at the northern switchback.' };
    }
    if (!state.citadelAwakened) {
      return { title: 'Awaken Solstice Ring', detail: 'Chain 2 sunbeams into the Astrolabe Citadel.' };
    }
    return { title: 'Solstice Engine Restored', detail: 'Guide the Supply Caravan to the Citadel.' };
  }

  function getPlottedLandmark() {
    return LANDMARKS.find((l) => l.id === state.plottedLandmarkId) ?? LANDMARKS[9];
  }

  function checkProximity(px, pz, cairns, audio) {
    for (const lm of LANDMARKS) {
      if (!discovered.has(lm.id) && Math.hypot(px - lm.x, pz - lm.z) < 28) {
        discovered.add(lm.id);
        triggerBanner(`DISCOVERED · ${lm.name.toUpperCase()}`, 4.0);
        audio?.playChime('discover');
      }
    }
    for (const c of cairns) {
      if (!c.collected && Math.hypot(px - c.x, pz - c.z) < 4.5) {
        c.collected = true;
        collectedCairns.add(c.id);
        triggerBanner(`SUN-CAIRN COLLECTED (${collectedCairns.size} / 12)`, 3.2);
        audio?.playChime('cairn');
      }
    }
  }

  return {
    state,
    evaluateTowers,
    triggerBanner,
    getActiveObjective,
    getPlottedLandmark,
    plotRoute(landmarkId) {
      state.plottedLandmarkId = landmarkId;
    },
    checkProximity,
    update(dt) {
      if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    },
  };
}
