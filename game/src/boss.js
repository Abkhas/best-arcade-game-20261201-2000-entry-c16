// VOID TETHER — boss.js
//
// One job: THE VOID KING. A black hole with a gold corona, top-centre of
// the field. It cycles PULL, DEVOUR and FLARE on an 8-second clock, and it
// always shows what comes next — the telegraphed escalation is what ties
// SOLAR ANVIL, so the forecast is on screen, not hidden.

import { BOSS } from './config.js';

/** A fresh boss: full health, PULL first, DEVOUR next. */
export function createBoss() {
  return {
    name: BOSS.name,
    hp: BOSS.maxHp,
    maxHp: BOSS.maxHp,
    state: 'PULL',
    next: 'DEVOUR',
    stateSeconds: BOSS.stateSeconds,
    remaining: BOSS.stateSeconds,
    x: 640,
    y: 122,
    radius: BOSS.radius,
    devoured: 0,
  };
}

/** The boss's state machine: PULL, then DEVOUR, then FLARE, then PULL. */
export function bossTick(boss, dt) {
  boss.remaining -= dt;
  if (boss.remaining > 0) return boss.state;
  boss.remaining = BOSS.stateSeconds;
  const order = BOSS.states;
  const at = order.indexOf(boss.state);
  boss.state = order[(at + 1) % order.length];
  boss.next = order[(at + 2) % order.length];
  return boss.state;
}

/** A hit on the boss: one HP, and the state clock shortens. */
export function bossHit(boss) {
  if (boss.hp <= 0) return false;
  boss.hp -= 1;
  boss.remaining = Math.max(2, boss.remaining - 1);
  return true;
}

/** What the boss will do next, with its own number: the forecast line. */
export function bossForecast(boss) {
  return `NEXT: ${boss.next} · ${Math.ceil(boss.remaining)}s`;
}

/** The boss's own HUD line: name, HP pips, current state. */
export function bossHud(boss) {
  return `${boss.name} · HP ${boss.hp}/${boss.maxHp} · ${boss.state}`;
}

/** Whether the boss is beaten. */
export function bossBeaten(boss) {
  return boss.hp <= 0;
}
