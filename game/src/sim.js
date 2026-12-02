// VOID TETHER — sim.js
//
// One job: prove the game works without a browser. It runs the pure logic
// (config, dossier, state, physics, tether, boss, world) through its paces
// and prints how many assertions pass. Run it with `node game/src/sim.js`
// from the repo root. It imports nothing that touches the screen or the
// keyboard, so it runs headless.

import { TETHER, BURST, ORBIT_LOCK, BOSS, FLARES, ROCK_HIT, WAVES } from './config.js';
import { SAVE, LEDGER, PICK_CARDS, ledgerSum } from './dossier.js';
import { createState, addScore, damageHull, spendShards, loseLife, tallySum } from './state.js';
import { createComet, stepComet, slingshotValue, circlesTouch, clampToField, dist, angleDiffDeg } from './physics.js';
import { canTether, nearestPlanet, tether, tickTether, release, snapTether, tetherHud } from './tether.js';
import { createBoss, bossTick, bossHit, bossForecast, bossHud, bossBeaten } from './boss.js';
import { PLANETS, createWorld, worldTick, flareHud, waveHud, nextWaveName, collectShard, shardsLeft } from './world.js';

let pass = 0;
let fail = 0;
const check = (name, ok) => {
  if (ok) {
    pass += 1;
  } else {
    fail += 1;
    console.log(`FAIL: ${name}`);
  }
};
const eq = (a, b) => a === b;
const near = (a, b, eps) => Math.abs(a - b) <= eps;

// ---- the save state, exactly as the brief mandates ----
check('save score is 71,350', eq(SAVE.score, 71350));
check('save best is 74,200', eq(SAVE.best, 74200));
check('save runs is 48', eq(SAVE.runs, 48));
check('save lives is 2', eq(SAVE.lives, 2));
check('save shards is 61', eq(SAVE.shards, 61));
check('save hull is 68%', eq(SAVE.hull, 68));
check('save tether is 3.2s', eq(SAVE.tetherSeconds, 3.2));
check('save release is 8 degrees', eq(SAVE.releaseDegrees, 8));
check('save tethers 2/4', eq(SAVE.tethersUsed, 2) && eq(SAVE.tethersMax, 4));
check('save multiplier is x15', eq(SAVE.mult, 15));
check('save boss is 1/6', eq(SAVE.bossHp, 1) && eq(SAVE.bossMax, 6));
check('save wave is 7 of 12 TETHERED', eq(SAVE.wave, 7) && eq(SAVE.waves, 12) && SAVE.waveName === 'TETHERED');
check('save timer is 0:39', SAVE.timer === '0:39');

// ---- the ledger sums exactly to the score ----
check('ledger has 7 rows', eq(LEDGER.length, 7));
check('ledger sums to 71,350', eq(ledgerSum(), 71350));
check('ledger equals the save score', eq(ledgerSum(), SAVE.score));

// ---- the pick cards each have their own cost ----
check('three pick cards', eq(PICK_CARDS.length, 3));
check('pick costs are 20 / 25 / 15', eq(PICK_CARDS[0].cost, 20) && eq(PICK_CARDS[1].cost, 25) && eq(PICK_CARDS[2].cost, 15));

// ---- tether pricing: 10 shards, budget 4, one at a time ----
{
  const s = createState();
  const c = createComet(430, 400);
  check('can tether with 61 shards', canTether(s));
  check('tether costs 10 shards', tether(s, c, PLANETS) && eq(s.shards, 51));
  check('tether uses one of 4', eq(s.tethersUsed, 3));
  check('tether is active for 5s', s.tether.active && eq(s.tether.remaining, 5));
  check('cannot tether twice at once', !canTether(s));
  check('tether anchors to the nearest planet', s.tether.anchor !== null && s.tether.anchor.name === 'VESPER');
}

// ---- tether tick: multiplier climbs +1/s, hull drains 1%/s ----
{
  const s = createState();
  const c = createComet(430, 400);
  tether(s, c, PLANETS);
  const hull0 = s.hull;
  tickTether(s, 2);
  check('multiplier climbs +1/s while tethered', eq(s.mult, 17));
  check('hull drains 1%/s while tethered', near(s.hull, hull0 - 2, 0.001));
  check('tether timer runs down', near(s.tether.remaining, 3, 0.001));
  check('tether HUD shows its own timer', tetherHud(s) === 'TETHER 3.0s');
  tickTether(s, 3.5);
  check('tether expires at zero', !s.tether.active);
}

// ---- release: the angle pays, perfect within 10 degrees pays x2 ----
{
  const s = createState();
  const c = createComet(430, 400);
  tether(s, c, PLANETS);
  // Aim the tether at ORPHEUS: the angle from VESPER to ORPHEUS.
  const a = s.tether.anchor;
  const target = PLANETS[1];
  s.tether.angle = Math.atan2(target.y - a.y, target.x - a.x);
  const rel = release(s, c, PLANETS);
  check('release returns an angle', rel !== null && eq(rel.degrees, 0));
  check('a release within 10 degrees is perfect', rel.perfect === true);
  check('a perfect release pays x2', eq(rel.payout, 2));
  check('a perfect release scores', s.perfectReleases === 4);
  check('the snap launches the comet', Math.abs(c.vx) + Math.abs(c.vy) > 200);
}
{
  const s = createState();
  const c = createComet(430, 400);
  tether(s, c, PLANETS);
  s.tether.angle = 1.2; // ~69 degrees off any planet: far from perfect.
  const rel = release(s, c, PLANETS);
  check('a wide release is not perfect', rel !== null && rel.perfect === false);
  check('a wide release pays x1', rel !== null && eq(rel.payout, 1));
}

// ---- a rock breaks the tether: no payout, no perfect ----
{
  const s = createState();
  const c = createComet(430, 400);
  tether(s, c, PLANETS);
  check('a rock snaps the tether', snapTether(s, 'ROCK HIT'));
  check('the tether is gone after the snap', !s.tether.active);
  check('the snap is not a perfect release', s.lastReleasePerfect === false);
}

// ---- BURST and ORBIT LOCK are their own layers with their own costs ----
check('BURST costs 10 shards', eq(BURST.cost, 10));
check('ORBIT LOCK costs 5 shards', eq(ORBIT_LOCK.cost, 5));
check('BURST and LOCK cost differently', BURST.cost !== ORBIT_LOCK.cost);
{
  const s = createState();
  check('spending 10 shards works', spendShards(s, 10) && eq(s.shards, 51));
  check('spending more than held fails', !spendShards(s, 999) && eq(s.shards, 51));
}

// ---- the boss: 6 HP, PULL first, DEVOUR next, a forecast with a number ----
{
  const b = createBoss();
  check('boss is THE VOID KING with 6 HP', b.name === 'THE VOID KING' && eq(b.hp, 6) && eq(b.maxHp, 6));
  check('boss starts in PULL', b.state === 'PULL');
  check('boss forecast names DEVOUR with seconds', bossForecast(b).startsWith('NEXT: DEVOUR'));
  check('boss HUD names it with HP and state', bossHud(b).includes('HP 6/6'));
  bossHit(b);
  check('a boss hit costs 1 HP', eq(b.hp, 5));
  bossTick(b, 9);
  check('the boss cycles PULL to DEVOUR', b.state === 'DEVOUR');
  check('the boss is not beaten at 5 HP', !bossBeaten(b));
}

// ---- the world: 3 named planets, 2 flares in 5s, 12 named waves ----
check('three planets, named on themselves', eq(PLANETS.length, 3) && PLANETS[0].name === 'VESPER');
check('12 named waves', eq(WAVES.length, 12) && WAVES[6] === 'TETHERED');
{
  const w = createWorld();
  check('flares warn 2 incoming in 5s', flareHud(w) === 'FLARES 2 INCOMING · 5s');
  check('wave line names WAVE 7 TETHERED', waveHud(w) === 'WAVE 7 OF 12 · TETHERED');
  check('the next wave is EMBERFALL', nextWaveName(w) === 'EMBERFALL');
  check('six shards on the field', eq(shardsLeft(w), 6));
  const c = createComet(420, 200);
  check('a shard is collected on touch', collectShard(w, c) && eq(shardsLeft(w), 5));
  worldTick(w, 6);
  check('the flare timer wraps and strikes again', w.flareSeconds > 0 && w.flareStruck === true);
}

// ---- the flight: gravity pulls, a slingshot pays, a rock costs 15 hull ----
{
  const c = createComet(430, 400);
  const before = { x: c.x, y: c.y };
  stepComet(c, PLANETS, { x: 0, y: 0 }, 0.5);
  check('gravity moves the comet', c.x !== before.x || c.y !== before.y);
  const fast = createComet(372, 310);
  fast.vx = 300;
  fast.vy = 0;
  check('a close fast pass pays', slingshotValue(fast, PLANETS[0]) > 0);
  const slow = createComet(372, 310);
  slow.vx = 10;
  check('a slow pass pays nothing', eq(slingshotValue(slow, PLANETS[0]), 0));
  const edge = createComet(10, 10);
  clampToField(edge, 1280, 720);
  check('the comet stays inside the field', edge.x >= 20 && edge.y >= 20);
  check('two touching circles touch', circlesTouch({ x: 0, y: 0, radius: 10 }, { x: 15, y: 0, radius: 10 }));
  check('two far circles do not touch', !circlesTouch({ x: 0, y: 0, radius: 10 }, { x: 100, y: 0, radius: 10 }));
  check('angle difference wraps at 180', eq(angleDiffDeg(350, 10), 20));
  check('a rock hit costs 15 hull', eq(ROCK_HIT.hullLoss, 15));
}

// ---- the run ends honestly: hull zero, lives zero, tallies match ----
{
  const s = createState();
  damageHull(s, 68, 'HULL LOST — ROCK HIT');
  check('hull zero ends the run with a reason', s.gameOver && s.deathReason === 'HULL LOST — ROCK HIT');
  check('the tallies sum to the score', eq(tallySum(s), SAVE.score));
  const s2 = createState();
  loseLife(s2, 'DEVOURED');
  check('a lost life resets the multiplier', eq(s2.mult, 1) && eq(s2.lives, 1));
  loseLife(s2, 'DEVOURED');
  check('no lives left ends the run', s2.gameOver === true);
  const s3 = createState();
  addScore(s3, 100);
  check('score pays through the multiplier', eq(s3.score, SAVE.score + 100 * 15));
}

// ---- 600 frames stay finite: nothing blows up over a full run ----
{
  const s = createState();
  const c = createComet(430, 400);
  const w = createWorld();
  const b = createBoss();
  let finite = true;
  for (let i = 0; i < 600; i++) {
    stepComet(c, w.planets, { x: 0, y: 0 }, 1 / 60);
    clampToField(c, 1280, 720);
    worldTick(w, 1 / 60);
    bossTick(b, 1 / 60);
    if (!Number.isFinite(c.x) || !Number.isFinite(c.y) || !Number.isFinite(c.vx)) finite = false;
  }
  check('600 frames stay finite', finite);
}

console.log(`sim: ${pass} passed, ${fail} failed`);
if (fail > 0) process.exitCode = 1;
