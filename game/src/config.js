// Lantern Brawl — tuning numbers, palette and fighter definitions.
// Every number the fight runs on lives here so the rest of the game
// reads one table instead of scattering magic constants around.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2100;
export const JUMP_VELOCITY = 760;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const BUFFER_SECONDS = 0.18;
export const HIT_FLASH_SECONDS = 0.12;
export const LANTERN_COST = 50;
export const PROJECTILE_SPEED = 520;
export const PROJECTILE_LIFE = 1.6;
export const PROJECTILE_RADIUS = 16;

export const PALETTE = {
  skyTop: '#1b1740',
  skyMid: '#2c2358',
  skyLow: '#4a2b5e',
  moon: '#f7e9c4',
  moonGlow: 'rgba(247, 233, 196, 0.25)',
  roofFar: '#241a3d',
  roofNear: '#1a1230',
  floorTop: '#6b4a2f',
  floorDark: '#4c3320',
  plankLine: '#3a2716',
  lanternRed: '#e84a3a',
  lanternOrange: '#f59a2e',
  lanternGlow: 'rgba(245, 154, 46, 0.35)',
  spark: '#ffd94a',
  sparkWhite: '#fff6d8',
  hudBack: 'rgba(10, 8, 26, 0.72)',
  hudBorder: '#8f7fd0',
  text: '#fff7e6',
  textDim: '#cfc4ee',
  danger: '#e83a3a',
};

// Moves are defined in frames at 60 Hz: startup / active / recovery,
// reach in pixels, damage, chip damage on block, knockback, hitstop,
// hitstun and blockstun.
export const MOVES = {
  jab: {
    name: 'Ember Jab', startup: 5, active: 4, recovery: 9,
    range: 92, damage: 5, chip: 0, knockback: 60,
    hitstop: 3, hitstun: 12, blockstun: 8, shake: 4,
  },
  sweep: {
    name: 'Tide Sweep', startup: 11, active: 5, recovery: 18,
    range: 168, damage: 11, chip: 2, knockback: 260,
    hitstop: 5, hitstun: 22, blockstun: 14, shake: 8,
  },
  lantern: {
    name: 'Lantern Toss', startup: 16, active: 2, recovery: 22,
    range: 64, damage: 9, chip: 2, knockback: 180,
    hitstop: 4, hitstun: 18, blockstun: 12, shake: 5,
  },
};

export const METER_GAIN = { onHitDealt: 14, onHitTaken: 8, onBlock: 6 };

export const FIGHTERS = [
  {
    id: 'kaji',
    name: 'KAJI',
    title: 'the Ember Fox',
    color: '#e8712a',
    dark: '#a84e14',
    light: '#ffb066',
    cream: '#ffe3c2',
    width: 66,
    height: 96,
    walkSpeed: 305,
    jumpSpeed: JUMP_VELOCITY,
    startX: 380,
    facing: 1,
  },
  {
    id: 'umi',
    name: 'UMI',
    title: 'the Tide Heron',
    color: '#1fa8a0',
    dark: '#0f6f68',
    light: '#6fe3d8',
    cream: '#dffcf7',
    width: 56,
    height: 132,
    walkSpeed: 282,
    jumpSpeed: JUMP_VELOCITY,
    startX: 900,
    facing: -1,
  },
];

export const CONTROLS = {
  p1: [
    ['A / D', 'Move'], ['W', 'Jump'], ['S (hold)', 'Block'],
    ['F', 'Ember Jab'], ['G', 'Tide Sweep'], ['H', 'Lantern Toss (50 meter)'],
  ],
  p2: [
    ['← / →', 'Move'], ['↑', 'Jump'], ['↓ (hold)', 'Block'],
    ['J', 'Ember Jab'], ['K', 'Tide Sweep'], ['L', 'Lantern Toss (50 meter)'],
  ],
};

export const KEYS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', sweep: 'KeyG', lantern: 'KeyH',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'KeyJ', sweep: 'KeyK', lantern: 'KeyL',
  },
};
