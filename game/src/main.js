// Compoundry — bootstrap: canvas scaling, the frame loop, and the
// ?shot= staging used for screenshots. The game runs at a fixed
// logical 1280x480 and scales to the window, letterboxed.
import { CONFIG } from './config.js';
import { newGame, tick } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { parseShot, stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const { shot, seed } = parseShot(window.location.search);
let state = newGame(seed);
let staged = false;

function resize() {
  const scale = Math.min(window.innerWidth / CONFIG.width, window.innerHeight / CONFIG.height);
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;
  canvas.style.width = `${Math.floor(CONFIG.width * scale)}px`;
  canvas.style.height = `${Math.floor(CONFIG.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - CONFIG.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - CONFIG.height * scale) / 2)}px`;
}

window.addEventListener('resize', resize);
resize();

bindInput(canvas, () => state, (next) => { state = next; });

// Sound effects follow state changes: a forge, a fizzle, a tier.
let lastScore = 0;
let lastSparks = CONFIG.startSparks;
let lastScreen = state.screen;

function effects() {
  if (state.muted) return;
  if (state.screen === 'over' && lastScreen !== 'over') {
    if (state.won) sfx.win();
    else sfx.lose();
  } else if (state.score > lastScore && state.feedbackKind === 'good') {
    if (state.feedback.includes('Tier')) sfx.tier();
    else sfx.forge();
  } else if (state.sparks < lastSparks && state.feedbackKind === 'bad') {
    sfx.fizzle();
  }
  lastScore = state.score;
  lastSparks = state.sparks;
  lastScreen = state.screen;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shot && !staged) {
    stageShot(state, shot);
    staged = true;
  }
  if (!shot) tick(state, dt);
  effects();
  render(ctx, state);
  if (status) {
    const line = state.screen === 'play'
      ? `Score ${state.score}. ${state.sparks} sparks. ${Math.ceil(state.timeLeft)} seconds of daylight left.`
      : state.screen === 'over'
        ? `Game over: ${state.overReason}. Final score ${state.score}.`
        : 'Compoundry: forge compound words from roots.';
    if (status.textContent !== line) status.textContent = line;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
