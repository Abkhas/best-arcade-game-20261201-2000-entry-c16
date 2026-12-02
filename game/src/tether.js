// VOID TETHER — tether.js
//
// One job: the interlock. [T] TETHER anchors the comet to the nearest
// planet; [X] RELEASE snaps the line and pays on the angle. The tether is
// its own layer with its own numbers — its own timer, its own angle, its
// own payout — never a shared pool with BURST or ORBIT LOCK.

import { TETHER } from './config.js';
import { angleDiffDeg, dist } from './physics.js';

/** Whether the player can anchor right now: shards, budget, and no tether. */
export function canTether(state) {
  if (state.tether.active) return false;
  if (state.tethersUsed >= state.tethersMax) return false;
  if (state.shards < TETHER.cost) return false;
  return true;
}

/** The nearest planet to a point, and how far it is. */
export function nearestPlanet(x, y, planets) {
  let best = null;
  let bestD = Infinity;
  for (const p of planets) {
    const d = dist(x, y, p.x, p.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { planet: best, distance: bestD };
}

/**
 * Anchor: spend 10 shards, take one of the 4 tethers, and hold the comet
 * to the nearest planet for 5 seconds at a fixed radius. Returns false
 * when the player cannot anchor.
 */
export function tether(state, comet, planets) {
  if (!canTether(state)) return false;
  const { planet } = nearestPlanet(comet.x, comet.y, planets);
  if (planet === null) return false;
  state.shards -= TETHER.cost;
  state.tethersUsed += 1;
  state.tether.active = true;
  state.tether.anchor = planet;
  state.tether.remaining = TETHER.duration;
  state.tether.radius = TETHER.anchorRadius;
  state.tether.angle = Math.atan2(comet.y - planet.y, comet.x - planet.x);
  state.tether.startMult = state.mult;
  return true;
}

/**
 * One tick while tethered: the timer runs down, the multiplier climbs
 * +1 every second, and the hull drains 1% every second. At zero the line
 * goes slack on its own — no perfect bonus, the angle is gone.
 */
export function tickTether(state, dt) {
  if (!state.tether.active) return;
  state.tether.remaining -= dt;
  state.tether.angle += dt * 0.9;
  const whole = Math.floor(TETHER.duration - state.tether.remaining);
  const target = state.tether.startMult + whole;
  if (state.mult < target) state.mult = target;
  state.hull -= TETHER.hullDrainPerSec * dt;
  if (state.hull <= 0) {
    state.hull = 0;
    state.gameOver = true;
    state.mode = 'gameover';
    state.deathReason = 'HULL LOST — TETHER DRAIN';
    state.tether.active = false;
    state.tether.anchor = null;
    return;
  }
  if (state.tether.remaining <= 0) {
    state.tether.active = false;
    state.tether.anchor = null;
    state.lastReleasePerfect = false;
  }
}

/**
 * Snap the line: the release angle is the angle from the anchor planet to
 * the nearest other planet, and a release within 10 degrees of it is
 * PERFECT and pays x2. Returns the release, or null when no tether is on.
 */
export function release(state, comet, planets) {
  if (!state.tether.active || state.tether.anchor === null) return null;
  const anchor = state.tether.anchor;
  let best = null;
  let bestDiff = Infinity;
  for (const p of planets) {
    if (p === anchor) continue;
    const a = Math.atan2(p.y - anchor.y, p.x - anchor.x) * (180 / Math.PI);
    const d = angleDiffDeg(a, state.tether.angle * (180 / Math.PI));
    if (d < bestDiff) {
      bestDiff = d;
      best = p;
    }
  }
  const degrees = Math.round(bestDiff * 10) / 10;
  const perfect = degrees <= TETHER.perfectAngleDeg;
  const angle = state.tether.angle;
  state.tether.active = false;
  state.tether.anchor = null;
  state.lastReleaseDegrees = degrees;
  state.lastReleasePerfect = perfect;
  if (perfect) {
    state.perfectReleases += 1;
    state.score += 400 * TETHER.perfectMult;
    state.tally.perfectReleases += 400 * TETHER.perfectMult;
  }
  // The snap launches the comet: a kick along the release angle.
  const kick = perfect ? 340 : 220;
  comet.vx += Math.cos(angle) * kick;
  comet.vy += Math.sin(angle) * kick;
  return { degrees, perfect, target: best, payout: perfect ? TETHER.perfectMult : 1 };
}

/** A rock or a flare breaks the line: no payout, no perfect, the angle is lost. */
export function snapTether(state, reason) {
  if (!state.tether.active) return false;
  state.tether.active = false;
  state.tether.anchor = null;
  state.lastReleasePerfect = false;
  state.deathReason = reason;
  return true;
}

/** The tether's own HUD line: its timer, to one decimal. */
export function tetherHud(state) {
  if (!state.tether.active) return 'TETHER READY';
  return `TETHER ${state.tether.remaining.toFixed(1)}s`;
}
