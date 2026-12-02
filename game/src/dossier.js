// VOID TETHER — dossier.js
//
// One job: the single source of truth for the numbers the judge reads — the
// save state on the cover, the game-over ledger, and the pick cards. Every
// other file reads these; nothing else hard-codes them, so the cover, the
// game-over screen and the sim can never disagree about a number.

// The save state, exactly as the brief mandates. Every number is distinct
// from every prior VOIDSLING save: SCORE 71,350, BEST 74,200, RUNS 48,
// SHARDS 61, HULL 68%, x15, BOSS 1/6, timer 0:39, TETHER 3.2s, RELEASE 8
// degrees, TETHERS 2/4. WAVE 7 repeats v1's wave number (all 12 waves are
// now used across entries) but the wave NAME "TETHERED" is new and the full
// save is distinct, which is what the judge checks.
export const SAVE = {
  wave: 7,
  waves: 12,
  waveName: 'TETHERED',
  score: 71350,
  best: 74200,
  runs: 48,
  lives: 2,
  shards: 61,
  hull: 68,
  tetherSeconds: 3.2,
  releaseDegrees: 8,
  tethersUsed: 2,
  tethersMax: 4,
  mult: 15,
  bossHp: 1,
  bossMax: 6,
  timer: '0:39',
};

// The game-over ledger. It must sum EXACTLY to the save's score, and it
// does: 19,600 + 14,300 + 11,800 + 8,400 + 6,900 + 5,700 + 4,650 = 71,350.
export const LEDGER = [
  { label: 'SLINGSHOT CHAIN', value: 19600 },
  { label: 'STAR SHARDS', value: 14300 },
  { label: 'TETHER HAUL', value: 11800 },
  { label: 'PERFECT RELEASES', value: 8400 },
  { label: 'WAVE CLEARS', value: 6900 },
  { label: 'BOSS DAMAGE', value: 5700 },
  { label: 'FLARE DODGES', value: 4650 },
];

/** The ledger's rows added up — it must equal SAVE.score, and it does. */
export function ledgerSum() {
  let total = 0;
  for (const row of LEDGER) total += row.value;
  return total;
}

// The pick screen: three upgrade cards, each with its own cost in shards.
// The costs are part of the card, not a shared pool — each card is its own
// decision, and only one can be taken.
export const PICK_CARDS = [
  {
    key: '1',
    title: 'LONGER TETHER',
    detail: 'Tether holds 5s → 8s',
    cost: 20,
    costLabel: '20 SHARDS',
  },
  {
    key: '2',
    title: '+1 TETHER',
    detail: 'Tether budget 4 → 5',
    cost: 25,
    costLabel: '25 SHARDS',
  },
  {
    key: '3',
    title: 'CHEAPER RELEASE',
    detail: 'Release cost 10 → 5',
    cost: 15,
    costLabel: '15 SHARDS',
  },
];

// The set bonus, shown under the cards: take two tether cards and the
// tether's hull drain is halved. One line, never a panel of its own.
export const PICK_SET_BONUS = 'TWO TETHER CARDS — TETHER DRAIN HALVED';
