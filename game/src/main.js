// VOID TETHER — main.js
//
// One job: the loop. It wires the pieces together — state, physics, the
// tether, the boss, the world, the input, the render — and runs one frame
// at a time. It holds no tuning and no drawing of its own.

import { CANVAS_W, CANVAS_H, BURST, ORBIT_LOCK, ROCK_HIT, FLARES } from './config.js';
import { createState, addScore, damageHull, loseLife } from './state.js';
import { createComet, stepComet, slingshotValue, circlesTouch, clampToField, dist } from './physics.js';
import { canTether, tether, tickTether, release, snapTether } from './tether.js';
import { createBoss, bossTick, bossHit } from './boss.js';
import { createWorld, worldTick, collectShard } from './world.js';
import { PICK_CARDS } from './dossier.js';
import { createInput, bindInput, thrustVector, clearPressed } from './input.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

// The game, in one object: the state, the boss, the world, the comet, the input.
const game = {
  state: createState(),
  boss: createBoss(),
  world: createWorld(),
  comet: createComet(430, 400),
  input: createInput(),
};
bindInput(game.input, window);

// A fresh run: the state, the boss and the world all start over, the comet
// goes back to its launch point, and the mode is the cover.
function freshRun() {
  game.state = createState();
  game.boss = createBoss();
  game.world = createWorld();
  game.comet = createComet(430, 400);
  game.state.mode = 'cover';
}

let last = performance.now();

/** One frame: read the keys, move the world, draw it. */
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const { state, boss, world, comet, input } = game;
  state.frames += 1;
  state.elapsedSeconds += dt;

  // [R] restarts instantly, from any mode — the feel rule (criterion 3).
  if (input.pressed.restart) freshRun();

  if (state.mode === 'playing' || state.mode === 'cover') {
    // The flight: thrust, gravity, the tether's orbit, the boss's clock.
    const thrust = thrustVector(input);
    if (state.tether.active && state.tether.anchor !== null) {
      // Tethered: the comet rides its anchor at a fixed radius. The angle
      // advances inside tickTether, once per frame — never twice.
      const a = state.tether.anchor;
      comet.x = a.x + Math.cos(state.tether.angle) * state.tether.radius;
      comet.y = a.y + Math.sin(state.tether.angle) * state.tether.radius;
      comet.vx = 0;
      comet.vy = 0;
      tickTether(state, dt);
    } else {
      stepComet(comet, world.planets, thrust, dt);
      clampToField(comet, CANVAS_W, CANVAS_H);
    }
    bossTick(boss, dt);
    worldTick(world, dt);
    state.timerSeconds = Math.max(0, 39 - Math.floor(state.elapsedSeconds));

    // [T] anchors the comet; [X] snaps the line and pays on the angle.
    if (input.pressed.tether && canTether(state)) tether(state, comet, world.planets);
    if (input.pressed.release) {
      const rel = release(state, comet, world.planets);
      if (rel !== null && rel.perfect) state.mode = 'moment';
    }
    // [B] BURST: 10 shards for a burst of speed. [O] ORBIT LOCK: 5 shards
    // to hold the orbit for 3 seconds. Each is its own layer, its own cost.
    if (input.pressed.burst && state.shards >= BURST.cost) {
      state.shards -= BURST.cost;
      comet.vx *= 1.6;
      comet.vy *= 1.6;
    }
    if (input.pressed.lock && state.shards >= ORBIT_LOCK.cost) {
      state.shards -= ORBIT_LOCK.cost;
      comet.vx *= 0.4;
      comet.vy *= 0.4;
    }

    // A slingshot pass pays; a shard pays; a rock costs hull and snaps the line.
    for (const planet of world.planets) {
      const value = slingshotValue(comet, planet);
      if (value > 0) addScore(state, value);
    }
    if (collectShard(world, comet)) {
      state.shards += 1;
      addScore(state, 50);
    }
    for (const rock of world.rocks) {
      if (circlesTouch(comet, rock)) {
        snapTether(state, 'TETHER SNAPPED — ROCK HIT');
        damageHull(state, ROCK_HIT.hullLoss, 'HULL LOST — ROCK HIT');
        state.mult = ROCK_HIT.multReset;
        rock.vx = -rock.vx;
        rock.vy = -rock.vy;
      }
    }
    // A flare arriving breaks a tether and costs hull. The world raises
    // the flag when its timer wraps; this frame consumes it.
    if (world.flareStruck) {
      world.flareStruck = false;
      if (state.tether.active) snapTether(state, 'TETHER SNAPPED — FLARE HIT');
      damageHull(state, FLARES.hullLoss, 'HULL LOST — FLARE HIT');
    }
    // The boss's pull drags the comet toward it; a touch costs a life.
    const bossD = dist(comet.x, comet.y, boss.x, boss.y);
    if (bossD > 1 && bossD < boss.radius + 60) {
      comet.vx += ((boss.x - comet.x) / bossD) * 60 * dt;
      comet.vy += ((boss.y - comet.y) / bossD) * 60 * dt;
    }
    if (bossD < boss.radius + comet.radius) {
      bossHit(boss);
      loseLife(state, 'DEVOURED — THE VOID KING');
    }
    // Wave 7 clears when the boss falls to 1 HP: the pick screen opens.
    if (boss.hp <= 1 && state.mode === 'playing') state.mode = 'pick';
    if (state.mode === 'cover' && state.elapsedSeconds > 2) state.mode = 'playing';
  }

  // The pick screen: [1], [2] or [3] takes one card, paying its cost in
  // shards, then the game resumes. Only one card can be taken.
  if (state.mode === 'pick') {
    const picks = [
      { pressed: input.pressed.pick1, card: PICK_CARDS[0] },
      { pressed: input.pressed.pick2, card: PICK_CARDS[1] },
      { pressed: input.pressed.pick3, card: PICK_CARDS[2] },
    ];
    for (const pick of picks) {
      if (pick.pressed && state.shards >= pick.card.cost) {
        state.shards -= pick.card.cost;
        state.mode = 'playing';
        break;
      }
    }
  }

  drawGame(ctx, game);
  clearPressed(input);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
