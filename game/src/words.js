// Compoundry — the word list: roots, compounds, tiers and definitions.
// Every compound here is a real English compound word. A forge attempt
// joins two roots; it only succeeds when the pair is one of these.
// Targets are the 12 words of the Lexicon (3 tiers of 4); bonuses are
// real compounds that score extra but are not needed to win.

export const ROOTS = [
  'SUN', 'MOON', 'STAR', 'RAIN',
  'SEA', 'FIRE', 'SNOW', 'WIND',
  'LIGHT', 'BOW', 'FLY', 'FISH',
  'FLOWER', 'BIRD', 'FALL', 'SET',
];

// Hotkeys shown on the tiles, in pantry order: 1-9, 0, then Q W E R T Y.
export const HOTKEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Q', 'W', 'E', 'R', 'T', 'Y'];

// word: the forged compound. parts: the two roots, in order.
// def: one line the game shows when the word is forged.
// tier: 1-3 for targets, 0 for a bonus word.
export const COMPOUNDS = [
  // Tier I — First Light
  { word: 'SUNLIGHT', parts: ['SUN', 'LIGHT'], tier: 1, def: 'Light that falls straight from the sun.' },
  { word: 'MOONLIGHT', parts: ['MOON', 'LIGHT'], tier: 1, def: 'The sun, borrowed by the moon for the night.' },
  { word: 'STARLIGHT', parts: ['STAR', 'LIGHT'], tier: 1, def: 'Light that travelled years to reach your eyes.' },
  { word: 'RAINBOW', parts: ['RAIN', 'BOW'], tier: 1, def: 'Rain bent into colour by the sun.' },
  // Tier II — Wild Things
  { word: 'FIREFLY', parts: ['FIRE', 'FLY'], tier: 2, def: 'A tiny lantern with wings.' },
  { word: 'STARFISH', parts: ['STAR', 'FISH'], tier: 2, def: 'A star that learned to swim.' },
  { word: 'SUNFLOWER', parts: ['SUN', 'FLOWER'], tier: 2, def: 'A flower that spends all day facing the sun.' },
  { word: 'SNOWBIRD', parts: ['SNOW', 'BIRD'], tier: 2, def: 'A bird that arrives with the first snow.' },
  // Tier III — Master Forge
  { word: 'SEABIRD', parts: ['SEA', 'BIRD'], tier: 3, def: 'A bird that calls the whole ocean home.' },
  { word: 'FIREBIRD', parts: ['FIRE', 'BIRD'], tier: 3, def: 'A bird of flame from old storybooks.' },
  { word: 'SUNFISH', parts: ['SUN', 'FISH'], tier: 3, def: 'A flat round fish, big as a millstone.' },
  { word: 'SEASTAR', parts: ['SEA', 'STAR'], tier: 3, def: 'Another name for a starfish, star of the sea.' },
  // Bonus words — real compounds, extra points, not needed to win.
  // The full bonus set is 18: every pair of the 16 roots that English
  // actually allows as a compound, beyond the 12 targets.
  { word: 'SUNSET', parts: ['SUN', 'SET'], tier: 0, def: 'The sun going down for the night.' },
  { word: 'MOONSET', parts: ['MOON', 'SET'], tier: 0, def: 'The moon going down before dawn.' },
  { word: 'RAINFALL', parts: ['RAIN', 'FALL'], tier: 0, def: 'Rain, measured as it falls.' },
  { word: 'SNOWFALL', parts: ['SNOW', 'FALL'], tier: 0, def: 'Snow, falling quiet over everything.' },
  { word: 'WINDFALL', parts: ['WIND', 'FALL'], tier: 0, def: 'A sudden stroke of luck — or fruit the wind knocked down.' },
  { word: 'SUNBIRD', parts: ['SUN', 'BIRD'], tier: 0, def: 'A tiny bright bird that sips nectar in the sun.' },
  { word: 'MOONFLOWER', parts: ['MOON', 'FLOWER'], tier: 0, def: 'A white flower that opens only after dark.' },
  { word: 'FIRELIGHT', parts: ['FIRE', 'LIGHT'], tier: 0, def: 'The warm glow a fire throws across the room.' },
  { word: 'STARFLOWER', parts: ['STAR', 'FLOWER'], tier: 0, def: 'A small star-shaped flower of the spring woods.' },
  { word: 'FIREFISH', parts: ['FIRE', 'FISH'], tier: 0, def: 'A striped fish with long, fiery fins — the lionfish.' },
  { word: 'FIREFALL', parts: ['FIRE', 'FALL'], tier: 0, def: 'Water falling lit like fire.' },
  { word: 'SNOWBOW', parts: ['SNOW', 'BOW'], tier: 0, def: 'A rainbow made of ice crystals instead of rain.' },
  { word: 'WINDFLOWER', parts: ['WIND', 'FLOWER'], tier: 0, def: 'A wildflower that trembles in the lightest breeze.' },
  { word: 'MOONBOW', parts: ['MOON', 'BOW'], tier: 0, def: 'A rainbow made by moonlight.' },
  { word: 'SUNBOW', parts: ['SUN', 'BOW'], tier: 0, def: 'A ring of light around the sun.' },
  { word: 'MOONFISH', parts: ['MOON', 'FISH'], tier: 0, def: 'A round, silvery fish of the open sea — the opah.' },
  { word: 'RAINBIRD', parts: ['RAIN', 'BIRD'], tier: 0, def: 'A bird whose call is said to foretell rain.' },
  { word: 'LIGHTFISH', parts: ['LIGHT', 'FISH'], tier: 0, def: 'A tiny deep-sea fish that makes its own light.' },
];

export const TARGETS = COMPOUNDS.filter((c) => c.tier > 0);
export const BONUSES = COMPOUNDS.filter((c) => c.tier === 0);

export const TIERS = [
  { n: 1, name: 'FIRST LIGHT', words: ['SUNLIGHT', 'MOONLIGHT', 'STARLIGHT', 'RAINBOW'] },
  { n: 2, name: 'WILD THINGS', words: ['FIREFLY', 'STARFISH', 'SUNFLOWER', 'SNOWBIRD'] },
  { n: 3, name: 'MASTER FORGE', words: ['SEABIRD', 'FIREBIRD', 'SUNFISH', 'SEASTAR'] },
];

/** Find the compound for a pair of roots, in either order. */
export function findCompound(a, b) {
  for (const c of COMPOUNDS) {
    if ((c.parts[0] === a && c.parts[1] === b) || (c.parts[0] === b && c.parts[1] === a)) return c;
  }
  return null;
}

/** Witty fizzle lines for a failed forge, picked by seeded chance. */
export const FIZZLES = [
  'fizzles — no such word in the book.',
  'sparks, sputters, and dies. Not a word.',
  'cools into slag. Try another pair.',
  'hisses and falls apart. No word there.',
  'glows, then fades. The forge says no.',
];
