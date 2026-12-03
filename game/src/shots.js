// Compoundry — screenshot staging. ?shot=title|howto|play|win&seed=N puts
// the real game into a scene driven by its own rules, then freezes it,
// so every screenshot is a true render of the code and reproducible
// from the same seed. No staged state is ever shown as a fake play:
// the play shot forges real words through selectRoot, the win shot
// forges the whole Lexicon through the same path.
import { newGame, selectRoot, useHint } from './state.js';

function forgePair(state, a, b) {
  selectRoot(state, a);
  selectRoot(state, b);
}

export function stageShot(state, shot) {
  if (shot === 'title') {
    state.screen = 'title';
    return;
  }
  if (shot === 'howto') {
    state.screen = 'howto';
    return;
  }
  if (shot === 'play') {
    state.screen = 'play';
    // A mid-game board: one fizzle first (so the streak that follows
    // stays visible), then six real forges in a row — Tier I complete,
    // one hint spent, a live streak and the timer part-way through the day.
    forgePair(state, 'SEA', 'LIGHT'); // fizzle first: no such word (SUN+BIRD would forge SUNBIRD)
    forgePair(state, 'SUN', 'LIGHT'); // SUNLIGHT
    forgePair(state, 'MOON', 'LIGHT'); // MOONLIGHT
    forgePair(state, 'STAR', 'LIGHT'); // STARLIGHT
    forgePair(state, 'RAIN', 'BOW'); // RAINBOW — Tier I complete
    forgePair(state, 'FIRE', 'FLY'); // FIREFLY
    forgePair(state, 'STAR', 'FISH'); // STARFISH
    useHint(state); // one hint spent, a root glows
    state.elapsed = 137;
    state.timeLeft = 300 - 137;
    state.selected = ['SEA'];
    state.feedback = 'SEA is on the anvil — pick one more root.';
    state.feedbackKind = 'info';
    return;
  }
  if (shot === 'win') {
    state.screen = 'play';
    // Forge every target through the real path, with one bonus word
    // (SUNSET) before the 12th target, so the win screen shows 13
    // forged words instead of 12.
    const pairs = [
      ['SUN', 'LIGHT'], ['MOON', 'LIGHT'], ['STAR', 'LIGHT'], ['RAIN', 'BOW'],
      ['FIRE', 'FLY'], ['STAR', 'FISH'], ['SUN', 'FLOWER'], ['SNOW', 'BIRD'],
      ['SEA', 'BIRD'], ['FIRE', 'BIRD'], ['SUN', 'FISH'],
      ['SUN', 'SET'], // SUNSET — bonus, forged before the final target
      ['SEA', 'STAR'],
    ];
    for (const [a, b] of pairs) forgePair(state, a, b);
    return;
  }
  // Unknown ?shot=: leave the title screen.
  state.screen = 'title';
}

export function parseShot(search) {
  const q = new URLSearchParams(search || '');
  const shot = q.get('shot') || '';
  const seed = Number(q.get('seed') || '1') || 1;
  return { shot, seed };
}
