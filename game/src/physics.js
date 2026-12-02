// VOID TETHER — physics.js
//
// One job: how the comet moves. A planet pulls it, the player pushes back,
// and a slingshot pass around a planet is what pays. No drawing, no input,
// no score — only the numbers of the flight.

import { PHYSICS } from './config.js';

/** The distance between two points. */
export function dist(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

/** The angle from one point to another, in degrees (0 is east). */
export function angleDeg(ax, ay, bx, by) {
  return (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
}

/** The smallest difference between two angles, in degrees (0 to 180). */
export function angleDiffDeg(a, b) {
  let d = Math.abs(a - b) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

/** A fresh comet: position, velocity, and the trail it leaves behind. */
export function createComet(x, y) {
  return { x, y, vx: 0, vy: 0, radius: PHYSICS.cometRadius, trail: [] };
}

/**
 * One step of the flight: every planet pulls the comet, the thrust pushes
 * it, drag bleeds a little speed, and the position moves. The speed is
 * capped so the comet never outruns the screen.
 */
export function stepComet(comet, planets, thrust, dt) {
  let ax = 0;
  let ay = 0;
  for (const p of planets) {
    const d = dist(comet.x, comet.y, p.x, p.y);
    const pull = PHYSICS.gravity / Math.max(d * d, 900);
    ax += ((p.x - comet.x) / d) * pull;
    ay += ((p.y - comet.y) / d) * pull;
  }
  ax += thrust.x * PHYSICS.thrust;
  ay += thrust.y * PHYSICS.thrust;
  comet.vx += ax * dt;
  comet.vy += ay * dt;
  const drag = 1 - PHYSICS.drag * dt;
  comet.vx *= drag;
  comet.vy *= drag;
  const speed = Math.sqrt(comet.vx * comet.vx + comet.vy * comet.vy);
  if (speed > PHYSICS.maxSpeed) {
    comet.vx = (comet.vx / speed) * PHYSICS.maxSpeed;
    comet.vy = (comet.vy / speed) * PHYSICS.maxSpeed;
  }
  comet.x += comet.vx * dt;
  comet.y += comet.vy * dt;
  comet.trail.push({ x: comet.x, y: comet.y });
  if (comet.trail.length > 28) comet.trail.shift();
  return speed;
}

/** The comet's speed, in pixels per second. */
export function cometSpeed(comet) {
  return Math.sqrt(comet.vx * comet.vx + comet.vy * comet.vy);
}

/**
 * A slingshot pass: when the comet sweeps close past a planet at speed, the
 * pass is worth points — the closer and faster, the more it pays. Returns
 * the base points (the caller multiplies by the multiplier).
 */
export function slingshotValue(comet, planet) {
  const d = dist(comet.x, comet.y, planet.x, planet.y);
  const speed = cometSpeed(comet);
  const closeness = Math.max(0, 1 - (d - planet.radius) / 220);
  if (closeness <= 0 || speed < 120) return 0;
  return Math.round(120 + closeness * 380 + speed * 0.4);
}

/** Whether two circles touch. */
export function circlesTouch(a, b) {
  return dist(a.x, a.y, b.x, b.y) < a.radius + b.radius;
}

/** Keep the comet inside the field: it bounces softly off the edges. */
export function clampToField(comet, w, h) {
  if (comet.x < 20) {
    comet.x = 20;
    comet.vx = Math.abs(comet.vx) * 0.6;
  }
  if (comet.x > w - 20) {
    comet.x = w - 20;
    comet.vx = -Math.abs(comet.vx) * 0.6;
  }
  if (comet.y < 20) {
    comet.y = 20;
    comet.vy = Math.abs(comet.vy) * 0.6;
  }
  if (comet.y > h - 20) {
    comet.y = h - 20;
    comet.vy = -Math.abs(comet.vy) * 0.6;
  }
}
