// Compoundry — everything the player sees, drawn on one 1280x480 canvas.
// Screens: title, howto, play, over. render(state) draws the current
// screen and publishes the clickable rectangles to input.js.
import { CONFIG } from './config.js';
import { BONUSES, HOTKEYS, TARGETS, TIERS } from './words.js';
import { bonusesForged, targetsForged, tierProgress } from './state.js';
import { addHotspot, clearHotspots } from './input.js';

const W = CONFIG.width;
const H = CONFIG.height;

const C = {
  bg: '#171310',
  panel: '#241c16',
  panel2: '#2e241b',
  line: '#4a3524',
  ember: '#ff8c2e',
  gold: '#ffc94d',
  parchment: '#f3e6c8',
  muted: '#b09a7a',
  dim: '#7a6a55',
  good: '#7dd87d',
  bad: '#ff7a6b',
  hint: '#c9a7ff',
  tile: '#3a2c1e',
  tileSel: '#7a4d16',
  tileHint: '#5b3d7a',
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function wrap(ctx, s, maxW) {
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function bar(ctx, x, y, w, h, frac, fill, bg) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg || '#3a2c1e';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function button(ctx, x, y, w, h, label, kind) {
  const fill = kind === 'primary' ? C.ember : kind === 'good' ? '#3f7a3a' : C.panel2;
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = kind === 'primary' ? C.gold : C.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 6, 16, kind === 'primary' ? '#1d1206' : C.parchment, 700, 'center');
  return { x, y, w, h };
}

export function render(ctx, state) {
  clearHotspots();
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  drawEmbers(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'howto') drawHowto(ctx, state);
  else if (state.screen === 'play') drawPlay(ctx, state);
  else drawOver(ctx, state);
  drawMute(ctx, state);
}

// A few drifting ember dots, purely decorative, seeded by elapsed time.
function drawEmbers(ctx, state) {
  const t = (state.elapsed || 0) + (state.screen === 'play' ? 0 : 40);
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + 61) % 1280);
    const y = 480 - ((t * (12 + (i % 5) * 6) + i * 97) % 520);
    ctx.globalAlpha = 0.12 + (i % 3) * 0.06;
    ctx.fillStyle = i % 2 ? C.ember : C.gold;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#1f1712';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = C.line;
  ctx.fillRect(0, 54, W, 1);
  text(ctx, '⚒ COMPOUNDRY', 18, 34, 24, C.gold, 800);
  text(ctx, 'forge words from roots', 228, 34, 13, C.muted, 500);

  // Score + streak, centre.
  const scoreLabel = `SCORE ${state.score}`;
  text(ctx, scoreLabel, W / 2 - 40, 34, 22, C.parchment, 800, 'center');
  if (state.streak >= 2) {
    text(ctx, `🔥 x${state.streak} streak`, W / 2 + 90, 33, 15, C.ember, 700);
  }

  // Sparks, right.
  const sx = W - 330;
  text(ctx, `⚡ ${state.sparks}`, sx, 33, 18, state.sparks <= 5 ? C.bad : C.gold, 800);
  bar(ctx, sx + 62, 20, 110, 14, state.sparks / CONFIG.startSparks, C.ember);
  // Daylight timer.
  const tx = W - 150;
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  const sun = state.timeLeft > 60 ? '☀️' : '🌇';
  text(ctx, `${sun} ${mins}:${String(secs).padStart(2, '0')}`, tx, 33, 16, state.timeLeft <= 30 ? C.bad : C.parchment, 700);
}

// ---------- TITLE ----------
function drawTitle(ctx, state) {
  text(ctx, '⚒', W / 2, 108, 64, C.ember, 800, 'center');
  text(ctx, 'COMPOUNDRY', W / 2, 172, 72, C.gold, 800, 'center');
  text(ctx, 'Forge new words from old roots — before dusk falls.', W / 2, 208, 20, C.parchment, 500, 'center');
  text(ctx, 'SUN + LIGHT = SUNLIGHT.   Every pair you try costs a spark; every real word pays you back.', W / 2, 238, 16, C.muted, 500, 'center');

  const b1 = button(ctx, W / 2 - 230, 272, 220, 52, '▶  START FORGING', 'primary');
  addHotspot(b1.x, b1.y, b1.w, b1.h, 'screen:play', 'Start');
  const b2 = button(ctx, W / 2 + 10, 272, 220, 52, 'HOW TO PLAY', 'ghost');
  addHotspot(b2.x, b2.y, b2.w, b2.h, 'screen:howto', 'How to play');

  text(ctx, '12 target words in 3 tiers  •  24 sparks  •  5 minutes of daylight  •  3 hints', W / 2, 356, 15, C.muted, 500, 'center');
  if (state.best.score > 0) {
    text(ctx, `Best forge yet: ${state.best.score} pts · ${state.best.words} words`, W / 2, 386, 15, C.gold, 600, 'center');
  }
  text(ctx, 'Click two roots to forge them. Keyboard: 1–0, Q–Y pick tiles · H hint · C clear · R restart · M mute', W / 2, 440, 13, C.dim, 500, 'center');
}

// ---------- HOW TO PLAY ----------
function drawHowto(ctx, state) {
  text(ctx, 'HOW TO PLAY', 40, 52, 30, C.gold, 800);
  const rows = [
    ['THE WORDPLAY', 'Every word in the Lexicon is a compound: two roots joined into one real word. SUN + LIGHT = SUNLIGHT, FIRE + FLY = FIREFLY. The twist is the hunt — 16 roots, 12 target words, and most pairs are NOT words. You have to know (or guess) which pairs the language actually allows.'],
    ['THE FORGE', 'Click two roots in the pantry (or press their hotkeys). The forge tries the pair at once. A real word joins your Lexicon, pays points, and refunds sparks. A pair that is not a word fizzles — and the spark is gone.'],
    ['THE PRESSURE', 'You start with 24 sparks and 5 minutes of daylight. Each attempt costs 1 spark; each success refunds 2. Finish all 12 target words before dusk or before the sparks run out. Complete a whole tier for +150 pts and +3 sparks. Streaks pay +25 per chain.'],
    ['HINTS & BONUS', 'H gives one of 3 hints: the first root of a word you have not found. Eighteen bonus words (SUNSET, RAINFALL…) are real compounds too — they score +50 but are not needed to win.'],
  ];
  let y = 86;
  for (const [head, body] of rows) {
    text(ctx, head, 40, y, 16, C.ember, 800);
    ctx.font = '500 15px system-ui, sans-serif';
    const lines = wrap(ctx, body, 1160);
    lines.forEach((ln, i) => text(ctx, ln, 40, y + 22 + i * 20, 15, C.parchment, 500));
    y += 22 + lines.length * 20 + 14;
  }
  const b1 = button(ctx, W / 2 - 230, 412, 220, 52, '▶  START FORGING', 'primary');
  addHotspot(b1.x, b1.y, b1.w, b1.h, 'screen:play', 'Start');
  const b2 = button(ctx, W / 2 + 10, 412, 220, 52, '←  BACK TO TITLE', 'ghost');
  addHotspot(b2.x, b2.y, b2.w, b2.h, 'screen:title', 'Back');
}

// ---------- PLAY ----------
function drawPlay(ctx, state) {
  drawTopBar(ctx, state);
  drawLexicon(ctx, state);
  drawCrucible(ctx, state);
  drawPantry(ctx, state);
  drawSide(ctx, state);
}

function drawLexicon(ctx, state) {
  const x = 16, y = 66, w = 268, h = 402;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.stroke();
  const done = targetsForged(state);
  text(ctx, `THE LEXICON  ${done}/12`, x + 14, y + 26, 16, C.gold, 800);
  bar(ctx, x + 14, y + 36, w - 28, 8, done / TARGETS.length, C.gold);
  let yy = y + 60;
  for (const tier of TIERS) {
    const prog = tierProgress(state, tier.n);
    const complete = prog === tier.words.length;
    text(ctx, `TIER ${tier.n} — ${tier.name}`, x + 14, yy, 13, complete ? C.good : C.ember, 800);
    text(ctx, `${prog}/4`, x + w - 16, yy, 13, complete ? C.good : C.muted, 700, 'right');
    yy += 6;
    for (const word of tier.words) {
      yy += 20;
      const found = !!state.forged[word];
      rr(ctx, x + 14, yy - 16, w - 28, 19, 5);
      ctx.fillStyle = found ? '#33482e' : C.panel2;
      ctx.fill();
      text(ctx, found ? `✓ ${word}` : '· · · · · · · ·', x + 24, yy, 13, found ? C.good : C.dim, found ? 700 : 500);
    }
    yy += 16;
  }
  const bonus = bonusesForged(state);
  text(ctx, `Bonus words forged: ${bonus}/${BONUSES.length}  (+50 each)`, x + 14, y + h - 16, 13, C.muted, 600);
}

function drawCrucible(ctx, state) {
  const x = 300, y = 66, w = 648, h = 150;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = state.forgeFlash > 0
    ? (state.lastForge && state.lastForge.ok ? C.good : C.bad)
    : C.line;
  ctx.lineWidth = state.forgeFlash > 0 ? 2.5 : 1;
  ctx.stroke();
  ctx.lineWidth = 1;

  text(ctx, 'THE CRUCIBLE', x + 16, y + 24, 13, C.muted, 800);
  // Two anvil slots.
  const slots = [state.selected[0] || null, state.selected[1] || null];
  slots.forEach((root, i) => {
    const sx = x + 16 + i * 150;
    rr(ctx, sx, y + 34, 136, 44, 8);
    ctx.fillStyle = root ? C.tileSel : C.panel2;
    ctx.fill();
    ctx.strokeStyle = root ? C.ember : C.line;
    ctx.stroke();
    text(ctx, root || '— pick a root —', sx + 68, y + 62, root ? 20 : 12, root ? C.parchment : C.dim, 700, 'center');
  });
  // The '+' sits centred in the 14px gap between the two anvil slots
  // (slot 1 ends x+152, slot 2 starts x+166) so it never touches a slot.
  text(ctx, '+', x + 159, y + 64, 20, C.ember, 800, 'center');
  text(ctx, '=', x + 318, y + 64, 26, C.ember, 800);
  // Result of the last forge.
  const lf = state.lastForge;
  const rx = x + 340;
  rr(ctx, rx, y + 34, 292, 44, 8);
  ctx.fillStyle = lf && lf.ok ? '#33482e' : lf ? '#4a2620' : C.panel2;
  ctx.fill();
  ctx.strokeStyle = lf && lf.ok ? C.good : lf ? C.bad : C.line;
  ctx.stroke();
  const result = lf ? (lf.ok ? `✓ ${lf.word}` : `${lf.a} + ${lf.b} — no word`) : '— nothing forged yet —';
  text(ctx, result, rx + 146, y + 62, lf && lf.ok ? 20 : 14, lf ? (lf.ok ? C.good : C.bad) : C.dim, 700, 'center');

  // Feedback line, wrapped to two lines max.
  ctx.font = '500 15px system-ui, sans-serif';
  const color = state.feedbackKind === 'good' ? C.good : state.feedbackKind === 'bad' ? C.bad : state.feedbackKind === 'hint' ? C.hint : C.parchment;
  const lines = wrap(ctx, state.feedback, 420);
  lines.slice(0, 2).forEach((ln, i) => text(ctx, ln, x + 16, y + 106 + i * 20, 15, color, 500));

  // Hint + clear buttons, right side of the crucible.
  const hb = button(ctx, x + w - 196, y + 118 - 26, 92, 30, `? HINT (${state.hints})`, 'ghost');
  addHotspot(hb.x, hb.y, hb.w, hb.h, 'hint', 'Hint');
  const cb = button(ctx, x + w - 94, y + 118 - 26, 78, 30, 'CLEAR', 'ghost');
  addHotspot(cb.x, cb.y, cb.w, cb.h, 'clear', 'Clear');
}

function drawPantry(ctx, state) {
  const x = 300, y = 228, w = 648, h = 240;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.stroke();
  text(ctx, 'THE PANTRY — click two roots to forge them', x + 16, y + 24, 13, C.muted, 800);
  const cols = 4;
  const tw = 148, th = 46, gap = 10;
  const ox = x + 16, oy = y + 36;
  state.pantry.forEach((root, i) => {
    const cx = ox + (i % cols) * (tw + gap);
    const cy = oy + Math.floor(i / cols) * (th + gap);
    const selected = state.selected.includes(root);
    const hinted = state.hintRoot === root;
    rr(ctx, cx, cy, tw, th, 8);
    ctx.fillStyle = selected ? C.tileSel : hinted ? C.tileHint : C.tile;
    ctx.fill();
    ctx.strokeStyle = selected ? C.gold : hinted ? C.hint : C.line;
    ctx.lineWidth = selected || hinted ? 2 : 1;
    ctx.stroke();
    ctx.lineWidth = 1;
    text(ctx, root, cx + tw / 2, cy + 29, 19, selected || hinted ? '#fff2d8' : C.parchment, 800, 'center');
    text(ctx, HOTKEYS[i], cx + tw - 8, cy + 14, 10, C.dim, 600, 'right');
    addHotspot(cx, cy, tw, th, `root:${root}`, `Forge ${root}`);
  });
}

function drawSide(ctx, state) {
  const x = 964, y = 66, w = 300, h = 402;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = C.panel;
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.stroke();
  text(ctx, 'FORGE LOG', x + 14, y + 26, 16, C.gold, 800);
  ctx.font = '500 13px system-ui, sans-serif';
  const lines = state.log.length ? state.log : ['No forges yet — pick two roots.'];
  lines.forEach((ln, i) => {
    const color = ln.startsWith('✓') ? C.good : ln.startsWith('✗') ? C.bad : ln.startsWith('★') ? C.gold : ln.startsWith('?') ? C.hint : C.parchment;
    const wrapped = wrap(ctx, ln, w - 28);
    wrapped.slice(0, 2).forEach((wl, j) => text(ctx, wl, x + 14, y + 50 + i * 30 + j * 15, 13, color, 500));
  });
  const by = y + 210;
  ctx.fillStyle = C.line;
  ctx.fillRect(x + 14, by, w - 28, 1);
  text(ctx, 'CONTROLS', x + 14, by + 24, 13, C.ember, 800);
  const help = [
    'Click 2 roots (or keys 1–0, Q–Y)',
    'H — hint · C — clear · R — restart',
    'M — mute · Enter — start',
    '',
    `Best: ${state.best.score} pts · ${state.best.words} words`,
    `This game: ${state.hits} forged · ${state.attempts} tries`,
    `Accuracy: ${state.attempts ? Math.round((state.hits / state.attempts) * 100) : 0}%`,
  ];
  help.forEach((ln, i) => text(ctx, ln, x + 14, by + 48 + i * 19, 13, ln.startsWith('Best') ? C.gold : C.muted, 500));
  const tb = button(ctx, x + 14, y + h - 48, 131, 34, '←  TITLE', 'ghost');
  addHotspot(tb.x, tb.y, tb.w, tb.h, 'screen:title', 'Title');
  const rb = button(ctx, x + 155, y + h - 48, 131, 34, '↻  RESTART (R)', 'ghost');
  addHotspot(rb.x, rb.y, rb.w, rb.h, 'restart', 'Restart');
}

// ---------- GAME OVER ----------
function drawOver(ctx, state) {
  const won = state.won;
  text(ctx, won ? '★ THE LEXICON IS COMPLETE ★' : state.overReason, W / 2, 96, 40, won ? C.gold : C.bad, 800, 'center');
  text(ctx, won
    ? 'Master Lexicographer — every target word now lives in your Lexicon.'
    : 'The forge cools, but the words remain. The Lexicon keeps what you found.', W / 2, 130, 17, C.parchment, 500, 'center');

  const words = Object.keys(state.forged).length;
  const acc = state.attempts ? Math.round((state.hits / state.attempts) * 100) : 0;
  const rows = [
    ['FINAL SCORE', `${state.score} pts`],
    ['WORDS FORGED', `${words}  (${targetsForged(state)}/12 targets · ${bonusesForged(state)}/${BONUSES.length} bonus)`],
    ['BEST STREAK', `x${state.bestStreak}`],
    ['ACCURACY', `${state.hits}/${state.attempts} — ${acc}%`],
    ['TIME LEFT', `${Math.floor(state.timeLeft / 60)}:${String(Math.floor(state.timeLeft % 60)).padStart(2, '0')}`],
    ['BEST EVER', `${state.best.score} pts · ${state.best.words} words`],
  ];
  let y = 176;
  for (const [k, v] of rows) {
    text(ctx, k, W / 2 - 260, y, 16, C.muted, 700);
    text(ctx, v, W / 2 + 260, y, 16, C.parchment, 700, 'right');
    y += 30;
  }
  // The forged words, as proof the game was played.
  const forgedWords = Object.keys(state.forged);
  if (forgedWords.length) {
    ctx.font = '600 14px system-ui, sans-serif';
    const line = forgedWords.join('  ·  ');
    const lines = wrap(ctx, line, 900);
    lines.slice(0, 2).forEach((ln, i) => text(ctx, ln, W / 2, 380 + i * 20, 14, C.good, 600, 'center'));
  }
  const b1 = button(ctx, W / 2 - 230, 412, 220, 52, '↻  FORGE AGAIN (R)', 'primary');
  addHotspot(b1.x, b1.y, b1.w, b1.h, 'restart', 'Play again');
  const b2 = button(ctx, W / 2 + 10, 412, 220, 52, '←  TITLE SCREEN', 'ghost');
  addHotspot(b2.x, b2.y, b2.w, b2.h, 'screen:title', 'Title');
}

function drawMute(ctx, state) {
  const label = state.muted ? '🔇' : '🔊';
  text(ctx, label, W - 24, H - 14, 16, C.muted, 600, 'right');
  addHotspot(W - 44, H - 32, 34, 26, 'mute', 'Mute');
}
