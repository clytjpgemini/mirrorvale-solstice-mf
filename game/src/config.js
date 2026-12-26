// World configuration, single-source coordinates, splines, landmarks, and light palettes.

export const WORLD_HALF = 380;
export const TERRAIN_SIZE = 920;
export const TERRAIN_SEGMENTS = 180;
export const WATER_LEVEL = 4.0;
export const GRAVITY = 28.0;

export const BRIDGE_COORDS = {
  // Oakhaven multi-arch stone viaduct (caravan + road crossing)
  stoneViaduct: {
    startX: 2, startZ: 56,
    endX: 16, endZ: -12,
    width: 9.2,
    deckY: 16.5,
  },
  // Ornate translucent Golden Crystal Sky-Bridge spanning the sapphire river chasm
  crystalBridge: {
    startX: 34, startZ: 46,
    endX: 54, endZ: -48,
    width: 10.6,
    deckY: 25.0,
  },
};

export const RIVER_POINTS = [
  [-380, -170], [-300, -142], [-220, -104], [-152, -56], [-94, -18],
  [-38, 12], [10, 22], [44, 0], [82, -16], [132, -26], [192, -14],
  [265, 16], [345, 42], [430, 62],
];

// Primary carved stone road network (world X, Z polylines).
export const ROADS = {
  mainValley: [
    [-112, 138], [-82, 118], [-64, 92], [-50, 68], [-22, 58],
    [2, 56], [16, -12], [24, -44], [38, -86], [52, -138], [64, -178],
  ],
  eastRedrock: [
    [-22, 58], [10, 56], [34, 46], [54, -48], [86, -64], [116, -42],
    [134, -8], [118, 28], [102, 40],
  ],
  bridgeApproach: [
    [34, 46], [42, 68], [76, 56], [102, 34],
  ],
  citadelSwitchback: [
    [54, -48], [46, -78], [72, -102], [42, -126], [68, -152], [64, -182],
  ],
  westRidge: [
    [-50, 68], [-76, 56], [-88, 36], [-82, 6], [-64, -16],
  ],
  glacialTrail: [
    [-64, -16], [-98, -32], [-132, -58], [-164, -88], [-126, -112], [-74, -128], [24, -126],
  ],
};

// Caravan loop route crossing Stone Viaduct, Village Quay, Crystal Sky-Bridge, and East Approach.
export const CARAVAN_ROUTE = [
  [-56, 62], [-26, 58], [2, 56], [9, 22], [16, -12], [30, -34],
  [54, -48], [44, -1], [34, 46], [10, 56], [-26, 58], [-56, 62],
];

// Four colossal Bronze Heliostat Mirror Towers; each rotates among 3 real target coordinates.
export const HELIOSTATS = [
  {
    id: 'oakhaven',
    numeral: 'I',
    name: 'Oakhaven Ridge',
    x: -64, z: -16,
    baseOffset: 0,
    deckHeight: 6.2,
    targets: [
      { id: 'glacier', label: 'Glacial Gorge', x: -148, y: 20, z: -64, effect: 'thawGlacier' },
      { id: 'bridge', label: 'Crystal Sky-Bridge', x: 44, y: 29, z: -1, effect: 'chargeBridge' },
      { id: 'citadel', label: 'Astrolabe Citadel', x: 64, y: 92, z: -192, effect: 'citadelBeam' },
    ],
    defaultTarget: 0,
    alignedTarget: 0,
  },
  {
    id: 'redrock',
    numeral: 'II',
    name: 'Redrock Bastion',
    x: 102, z: 10,
    baseOffset: 0,
    deckHeight: 6.8,
    targets: [
      { id: 'bridge', label: 'Crystal Sky-Bridge', x: 44, y: 27, z: -1, effect: 'igniteBridge' },
      { id: 'arch', label: 'Cathedral Sun-Arch', x: 138, y: 48, z: -48, effect: 'archGlow' },
      { id: 'citadel', label: 'Astrolabe Citadel', x: 64, y: 92, z: -192, effect: 'citadelBeam' },
    ],
    defaultTarget: 1,
    alignedTarget: 0,
  },
  {
    id: 'glacial',
    numeral: 'III',
    name: 'Glacial Overlook',
    x: -118, z: -108,
    baseOffset: 0,
    deckHeight: 6.2,
    targets: [
      { id: 'mist', label: 'Abyssal Shadow-Mist', x: 52, y: 36, z: -114, effect: 'burnMist' },
      { id: 'citadel', label: 'Astrolabe Citadel', x: 64, y: 92, z: -192, effect: 'citadelBeam' },
      { id: 'glacier', label: 'Ice-Spire Core', x: -148, y: 24, z: -64, effect: 'thawGlacier' },
    ],
    defaultTarget: 2,
    alignedTarget: 0,
  },
  {
    id: 'windmill',
    numeral: 'IV',
    name: 'Windmill Bluff',
    x: -88, z: 46,
    baseOffset: 0,
    deckHeight: 5.8,
    targets: [
      { id: 'citadel', label: 'Astrolabe Citadel', x: 64, y: 120, z: -192, effect: 'citadelBeam' },
      { id: 'bridge', label: 'Crystal Sky-Bridge', x: 44, y: 29, z: -1, effect: 'chargeBridge' },
      { id: 'oakhaven', label: 'Oakhaven Tower I', x: -64, y: 52, z: -16, effect: 'relay' },
    ],
    defaultTarget: 2,
    alignedTarget: 0,
  },
];

// Ten named landmarks displayed in the world, spyglass scanner, compass bar, and Cartographer's Atlas.
export const LANDMARKS = [
  { id: 'village', name: 'Oakhaven Village', biome: 'Autumn Valley', x: -46, z: 54, kind: 'village' },
  { id: 'viaduct', name: 'Stone River Viaduct', biome: 'Autumn Valley', x: 9, z: 22, kind: 'bridge' },
  { id: 'skybridge', name: 'Crystal Sky-Bridge', biome: 'River Chasm', x: 44, z: -1, kind: 'crystal' },
  { id: 'tower1', name: 'Heliostat I · Oakhaven', biome: 'Autumn Ridge', x: -64, z: -16, kind: 'tower' },
  { id: 'tower2', name: 'Heliostat II · Redrock', biome: 'Redrock Mesas', x: 102, z: 10, kind: 'tower' },
  { id: 'tower3', name: 'Heliostat III · Glacier', biome: 'Glacial Gorge', x: -118, z: -108, kind: 'tower' },
  { id: 'windmills', name: 'Twin Cliff Windmills', biome: 'Autumn Bluff', x: -86, z: 36, kind: 'windmill' },
  { id: 'arch', name: 'Redrock Sun-Arch', biome: 'Redrock Mesas', x: 142, z: -50, kind: 'arch' },
  { id: 'glacier', name: 'Glacial Ice-Spire', biome: 'Glacial Gorge', x: -148, z: -64, kind: 'glacier' },
  { id: 'citadel', name: 'Great Astrolabe Citadel', biome: 'Solstice Peaks', x: 64, z: -192, kind: 'citadel' },
];

export const SUN_CAIRNS = [
  [-98, 122], [-34, 86], [-12, 34], [26, 62], [72, 48], [128, 36],
  [124, -40], [82, -88], [-4, -68], [-86, -54], [-142, -26], [-32, -138],
];

// Sun-Hour Dial lighting presets: 0 = Crisp Golden Morning, 1 = High Noon, 2 = Crimson-Gold Sunset.
export const TIME_PRESETS = [
  {
    name: 'Golden Morning',
    hour: '08:20',
    sunDir: [-0.62, 0.44, 0.65],
    sunColor: 0xffe4b8,
    sunIntensity: 2.35,
    hemiSky: 0x99caf5,
    hemiGround: 0x866848,
    hemiIntensity: 1.0,
    fogColor: 0xcfe0ec,
    fogDensity: 0.00145,
    skyTop: [0.16, 0.42, 0.78],
    skyHorizon: [0.91, 0.84, 0.72],
    skyGlow: [1.0, 0.82, 0.52],
    exposure: 0.98,
    lanternGlow: 0.45,
  },
  {
    name: 'Solstice Noon',
    hour: '12:30',
    sunDir: [-0.18, 0.88, 0.44],
    sunColor: 0xfff5e0,
    sunIntensity: 2.65,
    hemiSky: 0xaed8ff,
    hemiGround: 0x7c6e58,
    hemiIntensity: 1.12,
    fogColor: 0xd4e6f2,
    fogDensity: 0.00118,
    skyTop: [0.12, 0.44, 0.85],
    skyHorizon: [0.80, 0.90, 0.96],
    skyGlow: [1.0, 0.95, 0.80],
    exposure: 0.94,
    lanternGlow: 0.18,
  },
  {
    name: 'Crimson Sunset',
    hour: '18:40',
    sunDir: [-0.78, 0.22, -0.58],
    sunColor: 0xffa65e,
    sunIntensity: 2.35,
    hemiSky: 0x8d6fb8,
    hemiGround: 0x8a523e,
    hemiIntensity: 1.15,
    fogColor: 0xa66466,
    fogDensity: 0.00142,
    skyTop: [0.13, 0.14, 0.38],
    skyHorizon: [0.96, 0.49, 0.28],
    skyGlow: [1.0, 0.68, 0.30],
    exposure: 0.96,
    lanternGlow: 1.55,
  },
];

// Deterministic color palette shared by world meshes and Cartographer's Atlas.
export const COLORS = {
  gold: 0xdcb45c,
  brass: 0xb68638,
  darkBrass: 0x4e391b,
  amberGlass: 0xe69f34,
  cream: 0xece1c8,
  terracotta: 0xb85b3a,
  slateRoof: 0x435162,
  redrock: 0xc26c44,
  crimsonCloak: 0x9e2d28,
  emeraldCloak: 0x245646,
  sapphire: 0x165e84,
  turquoise: 0x2c98a4,
};
