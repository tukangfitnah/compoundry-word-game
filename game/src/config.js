// Compoundry — tuning: every number the rules run on, in one place.
export const CONFIG = {
  width: 1280,
  height: 480,
  // One full game: forge the whole Lexicon before the daylight runs out.
  timeLimitSec: 300,
  startSparks: 24,
  sparkRefundOnSuccess: 2,
  maxHints: 3,
  // Scoring.
  targetPoints: 100,
  streakBonus: 25,
  bonusPoints: 50,
  tierBonus: 150,
  timeBonusPerSec: 2,
  // Pantry: the seeded shuffle only reorders the tiles.
  seedDefault: 1,
};
