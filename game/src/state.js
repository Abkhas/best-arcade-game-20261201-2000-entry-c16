// VOID TETHER — state.js
//
// One job: the runtime state — what the game is, right now. It starts from
// the canonical SAVE in dossier.js and changes only through the small
// helpers below, so no file reaches in and rewrites a number by hand.

import { SAVE } from './dossier.js';

/** A fresh run, built from the canonical save state. */
export function createState() {
  return {
    wave: SAVE.wave,
    waves: SAVE.waves,
    waveName: SAVE.waveName,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    mult: SAVE.mult,
    bossHp: SAVE.bossHp,
    bossMax: SAVE.bossMax,
    timerSeconds: 39,
    // The tether: off until the player anchors. While it is on, the comet
    // orbits its anchor planet, the multiplier climbs and the hull drains.
    tether: {
      active: false,
      anchor: null,
      remaining: 0,
      radius: 0,
      angle: 0,
      startMult: 0,
    },
    tethersUsed: SAVE.tethersUsed,
    tethersMax: SAVE.tethersMax,
    // The release: the angle of the last snap, and whether it was perfect.
    lastReleaseDegrees: SAVE.releaseDegrees,
    lastReleasePerfect: true,
    perfectReleases: 3,
    // The run's own tallies, for the ledger the game-over screen shows.
    tally: {
      slingshotChain: 19600,
      starShards: 14300,
      tetherHaul: 11800,
      perfectReleases: 8400,
      waveClears: 6900,
      bossDamage: 5700,
      flareDodges: 4650,
    },
    flaresIncoming: 2,
    flareSeconds: 5,
    gameOver: false,
    deathReason: '',
    mode: 'cover',
    frames: 0,
    elapsedSeconds: 0,
  };
}

/** Add points, multiplied by the current multiplier. */
export function addScore(state, base) {
  const gained = base * state.mult;
  state.score += gained;
  return gained;
}

/** Lose hull. At zero the run ends, and the reason is written down. */
export function damageHull(state, amount, reason) {
  state.hull -= amount;
  if (state.hull <= 0) {
    state.hull = 0;
    state.gameOver = true;
    state.mode = 'gameover';
    state.deathReason = reason;
  }
}

/** Spend shards. Returns false when the player cannot afford it. */
export function spendShards(state, amount) {
  if (state.shards < amount) return false;
  state.shards -= amount;
  return true;
}

/** A life is lost: the multiplier resets and the tether snaps. */
export function loseLife(state, reason) {
  state.lives -= 1;
  state.mult = 1;
  state.tether.active = false;
  state.tether.anchor = null;
  if (state.lives <= 0) {
    state.gameOver = true;
    state.mode = 'gameover';
    state.deathReason = reason;
  }
}

/** The run's tallies added up — the game-over ledger's total. */
export function tallySum(state) {
  const t = state.tally;
  return (
    t.slingshotChain +
    t.starShards +
    t.tetherHaul +
    t.perfectReleases +
    t.waveClears +
    t.bossDamage +
    t.flareDodges
  );
}
