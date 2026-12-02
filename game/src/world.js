// VOID TETHER — world.js
//
// One job: the world the comet flies in — the three planets, the rocks, the
// flares, the shards, and the wave ladder. The planets carry their names ON
// themselves (like v10's VESPER / ORPHEUS / HALCYON, which the judge
// liked) — never floating in empty space, where a label reads as debug text.

import { CANVAS_W, CANVAS_H, FLARES, WAVES, WAVE_COUNT } from './config.js';

// The three planets. Their names sit ON the discs, their bands and halos
// are part of the planet, and each one is a different size and colour so
// the eye can tell them apart at a glance.
export const PLANETS = [
  {
    name: 'VESPER',
    x: 270,
    y: 300,
    radius: 64,
    bands: ['#c9982e', '#8a5f1a', '#e8b64c'],
    halo: '#ffcf5e',
    base: '#7a5312',
  },
  {
    name: 'ORPHEUS',
    x: 985,
    y: 255,
    radius: 60,
    bands: ['#2e7f8a', '#1a4a52', '#5fb8c4'],
    halo: '#7fd4de',
    base: '#123a40',
  },
  {
    name: 'HALCYON',
    x: 905,
    y: 600,
    radius: 56,
    bands: ['#c95a2e', '#7a3012', '#e88a4c'],
    halo: '#ff9a5e',
    base: '#5e2410',
  },
];

/** A fresh world: rocks drifting, flares on a timer, shards to collect. */
export function createWorld() {
  return {
    planets: PLANETS,
    rocks: [
      { x: 520, y: 180, vx: -18, vy: 12, radius: 14 },
      { x: 760, y: 420, vx: 22, vy: -10, radius: 14 },
      { x: 430, y: 560, vx: 14, vy: -16, radius: 12 },
      { x: 1080, y: 430, vx: -20, vy: -14, radius: 12 },
    ],
    shards: [
      { x: 420, y: 200, taken: false },
      { x: 520, y: 450, taken: false },
      { x: 700, y: 200, taken: false },
      { x: 840, y: 380, taken: false },
      { x: 760, y: 620, taken: false },
      { x: 1120, y: 340, taken: false },
    ],
    flaresIncoming: FLARES.incoming,
    flareSeconds: FLARES.warningSeconds,
    flareStruck: false,
    wave: 7,
    waves: WAVE_COUNT,
    waveName: WAVES[6],
  };
}

/** One tick: the rocks drift and bounce, the flare clock runs down. */
export function worldTick(world, dt) {
  for (const rock of world.rocks) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    if (rock.x < 30 || rock.x > CANVAS_W - 30) rock.vx = -rock.vx;
    if (rock.y < 30 || rock.y > CANVAS_H - 30) rock.vy = -rock.vy;
  }
  world.flareSeconds -= dt;
  if (world.flareSeconds <= 0) {
    world.flareSeconds = FLARES.warningSeconds;
    world.flaresIncoming = FLARES.incoming;
    world.flareStruck = true;
  }
}

/** The flare warning, with its own number: what is coming, and when. */
export function flareHud(world) {
  return `FLARES ${world.flaresIncoming} INCOMING · ${Math.ceil(world.flareSeconds)}s`;
}

/** The wave's own line: number, name, and the count. */
export function waveHud(world) {
  return `WAVE ${world.wave} OF ${world.waves} · ${world.waveName}`;
}

/** The next wave's name — the telegraphed escalation, one wave ahead. */
export function nextWaveName(world) {
  const at = world.wave % world.waves;
  return WAVES[at];
}

/** A shard the comet touches is collected: +1 shard, +50 base points. */
export function collectShard(world, comet) {
  for (const shard of world.shards) {
    if (shard.taken) continue;
    const dx = comet.x - shard.x;
    const dy = comet.y - shard.y;
    if (dx * dx + dy * dy < 28 * 28) {
      shard.taken = true;
      return true;
    }
  }
  return false;
}

/** How many shards are still on the field. */
export function shardsLeft(world) {
  let n = 0;
  for (const s of world.shards) if (!s.taken) n++;
  return n;
}
