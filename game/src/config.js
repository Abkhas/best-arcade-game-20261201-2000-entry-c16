// VOID TETHER — config.js
//
// One job: every number the game tunes on, in one place. The comet flies an
// orbit/gravity slingshot (the VOIDSLING family) and can anchor itself with a
// tether. Nothing here touches the screen or the keyboard; it only names the
// constants the other files read.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The look: a deep teal night with a single bright gold line for the tether.
// Warm and dense, never flat-vector: the teal is dark enough for the gold to
// pop, and the gold is the only saturated warm colour on the field.
export const PALETTE = {
  skyTop: [4, 34, 43],
  skyMid: [7, 58, 66],
  skyBottom: [10, 74, 82],
  nebulaTeal: [16, 96, 104],
  nebulaGold: [184, 134, 48],
  gold: [255, 196, 66],
  goldBright: [255, 224, 130],
  goldDim: [198, 148, 52],
  cometCore: [255, 250, 235],
  cometTrail: [255, 190, 80],
  hullGreen: [120, 220, 140],
  hullAmber: [255, 190, 70],
  hullRed: [255, 90, 70],
  text: [240, 244, 238],
  textDim: [180, 205, 198],
  panel: [6, 42, 50],
  panelEdge: [255, 196, 66],
};

// The slingshot: how hard planets pull, how hard the comet can push back.
export const PHYSICS = {
  gravity: 26000, // pull strength of a planet (mass / distance^2, scaled)
  thrust: 320, // pixels per second^2 while a direction key is held
  maxSpeed: 420, // the comet never flies faster than this
  drag: 0.12, // a whisper of drag so orbits decay instead of spinning forever
  cometRadius: 10,
  shardRadius: 7,
  rockRadius: 14,
};

// TETHER — the interlock. Press [T] to anchor to the nearest planet.
// Costs shards, lasts 5 seconds, the multiplier climbs while tethered and
// the hull drains. Press [X] to snap it: the release angle pays.
export const TETHER = {
  cost: 10, // shards to anchor
  duration: 5, // seconds the anchor holds
  multPerSec: 1, // the multiplier climbs +1 every second while tethered
  hullDrainPerSec: 1, // the hull loses 1% every second while tethered
  maxTethers: 4, // the tether budget for the whole run
  anchorRadius: 150, // the comet orbits its anchor at this radius
  perfectAngleDeg: 10, // a release within 10 degrees of a planet is PERFECT
  perfectMult: 2, // a perfect release pays x2
  snapHullLoss: 0, // snapping by choice costs no hull; a rock breaking it does
};

// BURST and ORBIT LOCK — the family's two other priced systems. Each has
// its own shard cost and its own HUD line; they are separate layers, never
// one shared pool with the tether.
export const BURST = { cost: 10, shardsPerBurst: 1, description: 'a burst of speed' };
export const ORBIT_LOCK = { cost: 5, description: 'hold the orbit for 3 seconds' };

// THE VOID KING — the boss. A black hole with a gold corona, top-centre.
// It cycles PULL, DEVOUR and FLARE, and it always shows what comes next.
export const BOSS = {
  name: 'THE VOID KING',
  maxHp: 6,
  radius: 46,
  states: ['PULL', 'DEVOUR', 'FLARE'],
  stateSeconds: 8,
};

// FLARES — the second threat. They arrive on a timer and they can break a
// tether, so a tethered comet must watch the sky as well as the angle.
export const FLARES = {
  incoming: 2,
  warningSeconds: 5,
  hullLoss: 10,
};

// The wave ladder: 12 named waves, one clear job each (a name and a threat).
export const WAVES = [
  'FIRST LIGHT',
  'GOLD RUSH',
  'CROSSWINDS',
  'SHARD STORM',
  'THE PULL',
  'FLARE WATCH',
  'TETHERED',
  'EMBERFALL',
  'THE LONG ARC',
  'VOID TIDE',
  'LAST LIGHT',
  'FINAL ORBIT',
];
export const WAVE_COUNT = 12;

// Rocks: a hit costs 15 hull, resets the multiplier to x1 and snaps a tether.
export const ROCK_HIT = { hullLoss: 15, multReset: 1 };
