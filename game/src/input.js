// Compoundry — mouse + keyboard input. The canvas is a fixed 1280x480
// logical board scaled to the window; clicks are mapped back into it.
// Buttons and tiles are hit-tested here; render.js publishes their
// rectangles each frame through `hotspots`.
import { HOTKEYS } from './words.js';
import { clearSelection, restart, selectRoot, useHint } from './state.js';
import { sfx } from './audio.js';

export const hotspots = []; // {x,y,w,h,action,label} rebuilt every frame

export function clearHotspots() {
  hotspots.length = 0;
}

export function addHotspot(x, y, w, h, action, label) {
  hotspots.push({ x, y, w, h, action, label });
}

function atLogical(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * 1280,
    y: ((clientY - r.top) / r.height) * 480,
  };
}

function hit(x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/**
 * Wire the canvas and keys to the state. Returns a function that swaps
 * the live state object (restart replaces it) so handlers stay valid.
 */
export function bindInput(canvas, getState, setState) {
  canvas.addEventListener('click', (ev) => {
    const state = getState();
    const p = atLogical(canvas, ev.clientX, ev.clientY);
    const h = hit(p.x, p.y);
    if (!h) return;
    act(state, setState, h.action);
  });

  window.addEventListener('keydown', (ev) => {
    const state = getState();
    if (ev.repeat) return;
    const key = ev.key.toUpperCase();
    if (state.screen === 'play') {
      const tile = HOTKEYS.indexOf(key);
      if (tile !== -1 && tile < state.pantry.length) {
        selectRoot(state, state.pantry[tile]);
        sfx.click();
        return;
      }
      if (key === 'H') { useHint(state); sfx.hint(); return; }
      if (key === 'C') { clearSelection(state); return; }
      if (key === 'M') { state.muted = !state.muted; return; }
      if (key === 'R') { setState(restart(state)); return; }
      return;
    }
    if (key === 'ENTER' || key === ' ') {
      if (state.screen === 'title' || state.screen === 'howto') {
        state.screen = 'play';
        sfx.click();
      } else if (state.screen === 'over') {
        setState(restart(state));
      }
    }
    if (key === 'R' && state.screen === 'over') setState(restart(state));
    if (key === 'M') state.muted = !state.muted;
  });
}

function act(state, setState, action) {
  const [kind, arg] = action.split(':');
  if (kind === 'root') {
    selectRoot(state, arg);
    sfx.click();
  } else if (kind === 'screen') {
    state.screen = arg;
    sfx.click();
  } else if (kind === 'hint') {
    useHint(state);
    sfx.hint();
  } else if (kind === 'restart') {
    setState(restart(state));
  } else if (kind === 'mute') {
    state.muted = !state.muted;
  } else if (kind === 'clear') {
    clearSelection(state);
  }
}
