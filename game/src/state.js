// Compoundry — the game state: screens, the forge, sparks, daylight,
// score, streak, hints and the event log. No drawing here; render.js
// reads this state, input.js writes to it through these functions.
import { CONFIG } from './config.js';
import { BONUSES, COMPOUNDS, FIZZLES, ROOTS, TARGETS, TIERS, findCompound } from './words.js';
import { makeRng, shuffled } from './random.js';

export const SCREENS = ['title', 'howto', 'play', 'over'];

export function newGame(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    screen: 'title',
    // Pantry order is the only thing the seed changes: the same seed
    // always deals the same board.
    pantry: shuffled(ROOTS, rng),
    selected: [], // 0-2 root names, in click order
    forged: {}, // word -> true, for every compound found
    log: [],
    score: 0,
    streak: 0,
    bestStreak: 0,
    sparks: CONFIG.startSparks,
    hints: CONFIG.maxHints,
    hintRoot: null, // root highlighted by the last hint
    timeLeft: CONFIG.timeLimitSec,
    elapsed: 0,
    attempts: 0,
    hits: 0,
    tierDone: { 1: false, 2: false, 3: false },
    won: false,
    overReason: '',
    // Feedback line under the crucible + what kind it is.
    feedback: 'Pick two roots from the pantry below.',
    feedbackKind: 'info',
    lastForge: null, // { a, b, word, ok } for the crucible animation
    forgeFlash: 0, // seconds left on the crucible flash
    best: loadBest(),
    muted: false,
    // Deterministic fizzle lines, drawn from the seeded RNG in order.
    fizzleIndex: Math.floor(rng() * FIZZLES.length),
    rng,
  };
}

function loadBest() {
  try {
    const raw = localStorage.getItem('compoundry-best');
    return raw ? JSON.parse(raw) : { score: 0, words: 0 };
  } catch {
    return { score: 0, words: 0 };
  }
}

export function saveBest(state) {
  const words = Object.keys(state.forged).length;
  if (state.score > state.best.score || words > state.best.words) {
    state.best = { score: Math.max(state.score, state.best.score), words: Math.max(words, state.best.words) };
    try {
      localStorage.setItem('compoundry-best', JSON.stringify(state.best));
    } catch {
      // No storage (sandboxed browser): the best line just stays in memory.
    }
  }
}

export function targetsForged(state) {
  return TARGETS.filter((c) => state.forged[c.word]).length;
}

export function bonusesForged(state) {
  return BONUSES.filter((c) => state.forged[c.word]).length;
}

export function tierProgress(state, tier) {
  const words = TIERS[tier - 1].words;
  return words.filter((w) => state.forged[w]).length;
}

export function tierComplete(state, tier) {
  return tierProgress(state, tier) === TIERS[tier - 1].words.length;
}

export function pushLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.length = 5;
}

/** Click (or hotkey) a pantry root: select it, or deselect it. */
export function selectRoot(state, root) {
  if (state.screen !== 'play') return;
  const at = state.selected.indexOf(root);
  if (at !== -1) {
    state.selected.splice(at, 1);
    state.feedback = `${root} set back down.`;
    state.feedbackKind = 'info';
    return;
  }
  if (state.selected.length >= 2) state.selected.shift();
  state.selected.push(root);
  if (state.selected.length === 2) {
    forge(state);
  } else {
    state.feedback = `${root} is on the anvil — pick one more root.`;
    state.feedbackKind = 'info';
  }
}

/** Forge the two selected roots. Returns the compound or null. */
export function forge(state) {
  if (state.selected.length !== 2) return null;
  const [a, b] = state.selected;
  state.selected = [];
  state.attempts += 1;
  state.sparks -= 1;
  const found = findCompound(a, b);
  state.lastForge = { a, b, word: found ? found.word : null, ok: !!found };
  state.forgeFlash = 0.9;
  if (!found) {
    state.streak = 0;
    const line = FIZZLES[state.fizzleIndex % FIZZLES.length];
    state.fizzleIndex += 1;
    state.feedback = `${a} + ${b} ${line}`;
    state.feedbackKind = 'bad';
    pushLog(state, `✗ ${a} + ${b} — fizzled (−1 spark)`);
    checkOver(state);
    return null;
  }
  if (state.forged[found.word]) {
    // Already in the Lexicon: refund the spark and keep the streak —
    // the player paid for a word they already own.
    state.sparks += 1;
    state.feedback = `${found.word} is already in your Lexicon — spark refunded, no points twice.`;
    state.feedbackKind = 'info';
    pushLog(state, `– ${found.word} already forged (spark refunded)`);
    checkOver(state);
    return found;
  }
  state.forged[found.word] = true;
  state.hits += 1;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.sparks += CONFIG.sparkRefundOnSuccess;
  const points = (found.tier > 0 ? CONFIG.targetPoints : CONFIG.bonusPoints)
    + CONFIG.streakBonus * (state.streak - 1);
  state.score += points;
  state.feedback = `${found.word}! ${found.def}`;
  state.feedbackKind = 'good';
  pushLog(state, `✓ ${a} + ${b} = ${found.word} (+${points})`);
  if (found.tier > 0 && tierComplete(state, found.tier) && !state.tierDone[found.tier]) {
    state.tierDone[found.tier] = true;
    state.score += CONFIG.tierBonus;
    state.sparks += 3;
    state.feedback = `Tier ${found.tier} complete — ${TIERS[found.tier - 1].name}! +${CONFIG.tierBonus} pts, +3 sparks.`;
    pushLog(state, `★ Tier ${found.tier} ${TIERS[found.tier - 1].name} complete (+${CONFIG.tierBonus})`);
  }
  if (targetsForged(state) === TARGETS.length) {
    winGame(state);
  } else {
    checkOver(state);
  }
  return found;
}

/** Spend a hint: reveal the first root of one undiscovered target. */
export function useHint(state) {
  if (state.screen !== 'play') return;
  if (state.hints <= 0) {
    state.feedback = 'No hints left.';
    state.feedbackKind = 'info';
    return;
  }
  const missing = TARGETS.filter((c) => !state.forged[c.word]);
  if (missing.length === 0) {
    state.feedback = 'Lexicon complete.';
    state.feedbackKind = 'info';
    return;
  }
  state.hints -= 1;
  const pick = missing[Math.floor(state.rng() * missing.length)];
  state.hintRoot = pick.parts[0];
  state.feedback = `Hint: a word in Tier ${pick.tier} starts with ${pick.parts[0]} — find its partner.`;
  state.feedbackKind = 'hint';
  pushLog(state, `? Hint: a Tier ${pick.tier} word starts with ${pick.parts[0]}`);
}

function winGame(state) {
  state.won = true;
  state.screen = 'over';
  state.overReason = 'LEXICON COMPLETE';
  const bonus = Math.ceil(state.timeLeft) * CONFIG.timeBonusPerSec;
  state.score += bonus;
  state.feedback = `The Lexicon is complete! Time bonus +${bonus}.`;
  pushLog(state, `★ LEXICON COMPLETE — time bonus +${bonus}`);
  saveBest(state);
}

function checkOver(state) {
  if (state.screen !== 'play') return;
  if (state.sparks <= 0) {
    state.won = false;
    state.screen = 'over';
    state.overReason = 'OUT OF SPARKS';
    state.feedback = 'The forge has gone cold — no sparks left.';
    pushLog(state, '✗ Out of sparks — the forge cools.');
    saveBest(state);
  }
}

/** Advance the clock; called once per frame with dt in seconds. */
export function tick(state, dt) {
  if (state.screen !== 'play') return;
  state.elapsed += dt;
  state.timeLeft = Math.max(0, CONFIG.timeLimitSec - state.elapsed);
  if (state.forgeFlash > 0) state.forgeFlash = Math.max(0, state.forgeFlash - dt);
  if (state.timeLeft <= 0) {
    state.won = false;
    state.screen = 'over';
    state.overReason = 'DUSK FELL';
    state.feedback = 'Dusk fell over the forge — daylight ran out.';
    pushLog(state, '✗ Dusk fell — daylight ran out.');
    saveBest(state);
  }
}

/** Clear the roots on the anvil (C key / CLEAR button). */
export function clearSelection(state) {
  if (state.screen !== 'play') return;
  state.selected = [];
  state.feedback = 'Anvil cleared — pick two roots.';
  state.feedbackKind = 'info';
}

/** Start a fresh game on the same seed (R key / button). */
export function restart(state) {
  const fresh = newGame(state.seed);
  fresh.muted = state.muted;
  fresh.screen = 'play';
  return fresh;
}

export function compoundDef(word) {
  const c = COMPOUNDS.find((x) => x.word === word);
  return c ? c.def : '';
}
