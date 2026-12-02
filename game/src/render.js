// VOID TETHER — render.js
//
// One job: draw the game on the canvas. Deep teal night, one bright gold
// tether line, planets as radial gradients with bands and halos and their
// names ON them — painted, never flat-vector, never a diagram. The same
// compositions the Pillow shots are rendered from, so the sheet and the
// game can never disagree about what the game looks like.

import { CANVAS_W, CANVAS_H, PALETTE } from './config.js';
import { LEDGER, PICK_CARDS, PICK_SET_BONUS, SAVE } from './dossier.js';
import { bossForecast, bossHud } from './boss.js';
import { flareHud, waveHud } from './world.js';
import { tetherHud } from './tether.js';

/** A deterministic scatter of stars, so the sky is the same every run. */
function starField(count, seed) {
  const stars = [];
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * CANVAS_W,
      y: next() * CANVAS_H,
      r: 0.6 + next() * 1.6,
      a: 0.25 + next() * 0.65,
    });
  }
  return stars;
}
const STARS = starField(180, 1234567);

/** The night sky: a teal gradient, soft nebula clouds, and the stars. */
export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, 'rgb(4,34,43)');
  g.addColorStop(0.55, 'rgb(7,58,66)');
  g.addColorStop(1, 'rgb(10,74,82)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Two soft nebula clouds: one teal, one gold, barely there.
  nebula(ctx, 220, 150, 320, 'rgba(16,96,104,0.20)');
  nebula(ctx, 1060, 560, 280, 'rgba(184,134,48,0.12)');
  nebula(ctx, 640, 90, 240, 'rgba(16,96,104,0.14)');
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#eaf6f0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function nebula(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A planet: a radial gradient, three bands, a halo, and its name ON it. */
export function drawPlanet(ctx, planet) {
  // The halo first, so the disc sits inside it.
  const halo = ctx.createRadialGradient(planet.x, planet.y, planet.radius * 0.8, planet.x, planet.y, planet.radius * 1.7);
  halo.addColorStop(0, planet.halo + '44');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius * 1.7, 0, Math.PI * 2);
  ctx.fill();
  // The disc: light from the top-left, dark at the bottom-right.
  const g = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35,
    planet.y - planet.radius * 0.4,
    planet.radius * 0.1,
    planet.x,
    planet.y,
    planet.radius,
  );
  g.addColorStop(0, planet.bands[2]);
  g.addColorStop(0.45, planet.bands[0]);
  g.addColorStop(0.8, planet.bands[1]);
  g.addColorStop(1, planet.base);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  // Two bands across the disc, clipped to it.
  ctx.save();
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = planet.bands[1] + '88';
  ctx.fillRect(planet.x - planet.radius, planet.y - planet.radius * 0.25, planet.radius * 2, planet.radius * 0.22);
  ctx.fillRect(planet.x - planet.radius, planet.y + planet.radius * 0.3, planet.radius * 2, planet.radius * 0.16);
  // The crescent highlight, top-left.
  ctx.strokeStyle = 'rgba(255,250,235,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius * 0.82, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
  ctx.restore();
  // The name ON the planet, never floating in empty space.
  ctx.fillStyle = 'rgba(255,250,235,0.92)';
  ctx.font = 'bold 17px "DejaVu Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(planet.name, planet.x, planet.y + 2);
}

/** The comet: a white-hot core and a gold trail of fading sparks. */
export function drawComet(ctx, comet) {
  for (let i = 0; i < comet.trail.length; i++) {
    const p = comet.trail[i];
    const t = i / comet.trail.length;
    ctx.globalAlpha = t * 0.7;
    ctx.fillStyle = '#ffbe50';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2 + t * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(comet.x, comet.y, 0, comet.x, comet.y, 26);
  glow.addColorStop(0, 'rgba(255,250,235,0.95)');
  glow.addColorStop(0.4, 'rgba(255,196,66,0.55)');
  glow.addColorStop(1, 'rgba(255,196,66,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(comet.x, comet.y, 9, 0, Math.PI * 2);
  ctx.fill();
}

/** The tether: one taut gold line from the comet to its anchor planet. */
export function drawTether(ctx, comet, tether) {
  if (!tether.active || tether.anchor === null) return;
  const a = tether.anchor;
  // The line ends at the planet's surface, not its centre — the name sits
  // at the centre, and the line must not cross it.
  const dx = comet.x - a.x;
  const dy = comet.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const ex = a.x + (dx / d) * a.radius;
  const ey = a.y + (dy / d) * a.radius;
  // The glow under the line, then the line itself, then the anchor point.
  ctx.strokeStyle = 'rgba(255,196,66,0.25)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(comet.x, comet.y);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.strokeStyle = '#ffc442';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(comet.x, comet.y);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, 18);
  glow.addColorStop(0, 'rgba(255,224,130,0.95)');
  glow.addColorStop(1, 'rgba(255,196,66,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(ex, ey, 18, 0, Math.PI * 2);
  ctx.fill();
}

/** The boss: a black eclipsed disc with a gold corona, top-centre. */
export function drawBoss(ctx, boss) {
  // The corona: a gold ring with rays.
  ctx.strokeStyle = 'rgba(255,196,66,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius + 6, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = boss.radius + 8;
    const r1 = boss.radius + (i % 2 === 0 ? 18 : 12);
    ctx.strokeStyle = 'rgba(255,196,66,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(boss.x + Math.cos(a) * r0, boss.y + Math.sin(a) * r0);
    ctx.lineTo(boss.x + Math.cos(a) * r1, boss.y + Math.sin(a) * r1);
    ctx.stroke();
  }
  // The disc itself: pure black, with a thin gold rim.
  ctx.fillStyle = '#020608';
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffc442';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, boss.radius, 0, Math.PI * 2);
  ctx.stroke();
  // The HP pips, under the disc.
  for (let i = 0; i < boss.maxHp; i++) {
    ctx.fillStyle = i < boss.hp ? '#ffc442' : 'rgba(255,196,66,0.25)';
    ctx.fillRect(boss.x - 33 + i * 12, boss.y + boss.radius + 10, 9, 9);
  }
}

/** Small text with a dark shadow, so it reads on any background. */
function text(ctx, str, x, y, size, colour, align, bold) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "DejaVu Sans", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(2,10,12,0.7)';
  ctx.fillText(str, x + 2, y + 2);
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

/** The HUD: score top-left, boss top-centre, wave top-right, one rail. */
export function drawHud(ctx, state, boss, world) {
  // Score, top-left — the biggest number after the headline.
  text(ctx, `SCORE ${fmt(state.score)}`, 24, 30, 30, '#ffe082', 'left', true);
  text(ctx, `BEST ${fmt(state.best)} · RUNS ${state.runs}`, 24, 58, 15, '#b4cdc6', 'left', false);
  // Boss, top-centre — name, HP, state, and what comes next.
  text(ctx, bossHud(boss), 640, 26, 17, '#ffe082', 'center', true);
  text(ctx, bossForecast(boss), 640, 48, 14, '#b4cdc6', 'center', false);
  // Wave and flares, top-right — each its own line, each its own number.
  text(ctx, waveHud(world), 1256, 26, 17, '#eaf6f0', 'right', true);
  text(ctx, `${state.timerSeconds > 0 ? `0:${String(state.timerSeconds).padStart(2, '0')}` : SAVE.timer} · ${flareHud(world)}`, 1256, 50, 14, '#b4cdc6', 'right', false);
  // The bottom rail: one segment per system, each with its own number.
  const rail = [
    `LIVES ${'♥'.repeat(state.lives)}${'♡'.repeat(Math.max(0, 5 - state.lives))}`,
    `HULL ${Math.round(state.hull)}%`,
    `SHARDS ${state.shards}`,
    tetherHud(state),
    `RELEASE ${state.lastReleaseDegrees}°${state.lastReleasePerfect ? ' PERFECT' : ''}`,
    `TETHERS ${state.tethersUsed}/${state.tethersMax}`,
    `×${state.mult}`,
  ];
  ctx.fillStyle = 'rgba(4,30,38,0.72)';
  ctx.fillRect(16, 668, 1248, 40);
  ctx.strokeStyle = 'rgba(255,196,66,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(16, 668, 1248, 40);
  const segW = 1248 / rail.length;
  rail.forEach((s, i) => {
    text(ctx, s, 16 + segW * i + segW / 2, 688, 15, i === 3 || i === 4 ? '#ffe082' : '#eaf6f0', 'center', true);
  });
  // The keys, small, above the rail — costs, not instructions.
  text(ctx, '[T] TETHER 10 · [X] RELEASE ×2 · [B] BURST 10 · [O] LOCK 5', 640, 652, 13, '#b4cdc6', 'center', false);
}

/** The pick screen: three cards, each with a cost, clean and spaced. */
export function drawPick(ctx, state) {
  text(ctx, 'PICK 1 OF 3 — THE TETHER REMEMBERS', 640, 205, 34, '#ffe082', 'center', true);
  text(ctx, 'ONE CARD ONLY — THE OTHERS RIDE AWAY', 640, 240, 16, '#b4cdc6', 'center', false);
  const cardW = 300;
  const gap = 40;
  const x0 = 640 - (cardW * 3 + gap * 2) / 2;
  PICK_CARDS.forEach((card, i) => {
    const x = x0 + i * (cardW + gap);
    const y = 270;
    ctx.fillStyle = 'rgba(6,42,50,0.92)';
    ctx.fillRect(x, y, cardW, 260);
    ctx.strokeStyle = '#ffc442';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cardW, 260);
    text(ctx, `[${card.key}]`, x + cardW / 2, y + 42, 20, '#b4cdc6', 'center', true);
    text(ctx, card.title, x + cardW / 2, y + 92, 24, '#ffe082', 'center', true);
    text(ctx, card.detail, x + cardW / 2, y + 140, 16, '#eaf6f0', 'center', false);
    text(ctx, card.costLabel, x + cardW / 2, y + 200, 19, '#ffc442', 'center', true);
  });
  // Centred left of HALCYON, so no line runs behind the planet.
  text(ctx, PICK_SET_BONUS, 560, 562, 16, '#b4cdc6', 'center', false);
  text(ctx, `SCORE ${fmt(state.score)} · SHARDS ${state.shards} · WAVE ${state.wave} OF ${state.waves}`, 560, 592, 16, '#eaf6f0', 'center', false);
}

/** The game-over screen: the reason, the final score, the ledger. */
export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(2,12,16,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'GAME OVER — TETHER SNAPPED', 640, 96, 40, '#ff8a6e', 'center', true);
  text(ctx, state.deathReason || 'THE TETHER SNAPPED — FLARE HIT', 640, 138, 17, '#eaf6f0', 'center', false);
  text(ctx, `FINAL SCORE ${fmt(state.score)}`, 640, 190, 30, '#ffe082', 'center', true);
  // The ledger: seven rows, each its own line, summing exactly to the score.
  // Shifted left of HALCYON, so no value sits on the planet.
  const x0 = 360;
  const x1 = 840;
  let y = 240;
  for (const row of LEDGER) {
    text(ctx, row.label, x0, y, 18, '#eaf6f0', 'left', false);
    text(ctx, fmt(row.value), x1, y, 18, '#eaf6f0', 'right', false);
    y += 34;
  }
  ctx.strokeStyle = 'rgba(255,196,66,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y - 8);
  ctx.lineTo(x1, y - 8);
  ctx.stroke();
  text(ctx, 'TOTAL', x0, y + 14, 20, '#ffe082', 'left', true);
  text(ctx, fmt(SAVE.score), x1, y + 14, 20, '#ffe082', 'right', true);
  text(
    ctx,
    `TETHERS ${SAVE.tethersUsed}/${SAVE.tethersMax} USED · BEST ${fmt(SAVE.best)} · RUNS ${SAVE.runs} · WAVE ${SAVE.wave}/${SAVE.waves} ${SAVE.waveName}`,
    560,
    y + 62,
    16,
    '#b4cdc6',
    'center',
    false,
  );
  text(ctx, 'PRESS R — INSTANT RESTART', 640, y + 100, 17, '#ffe082', 'center', true);
}

/** The whole frame, for the mode the game is in. */
export function drawGame(ctx, game) {
  const { state, boss, world, comet } = game;
  drawBackground(ctx);
  for (const p of world.planets) drawPlanet(ctx, p);
  drawBoss(ctx, boss);
  if (state.mode === 'pick') {
    drawHud(ctx, state, boss, world);
    drawPick(ctx, state);
    return;
  }
  if (state.mode === 'gameover') {
    drawGameOver(ctx, state);
    return;
  }
  drawTether(ctx, comet, state.tether);
  drawComet(ctx, comet);
  // The headline: a game headline, never an instruction.
  if (state.mode === 'cover') {
    text(ctx, `TETHERED ×${state.mult}`, 660, 325, 58, '#ffc442', 'center', true);
    text(ctx, 'THE LINE HOLDS — THE ANGLE PAYS', 660, 375, 18, '#eaf6f0', 'center', false);
  }
  if (state.mode === 'moment') {
    text(ctx, 'PERFECT RELEASE ×2', 640, 260, 40, '#ffc442', 'center', true);
    text(ctx, `RELEASE ${state.lastReleaseDegrees}° — WITHIN 10° OF THE PLANET`, 640, 305, 18, '#eaf6f0', 'center', false);
  }
  drawHud(ctx, state, boss, world);
}
