// Sprout Hollow: boot, the frame loop, and the ?shot= scenes for screenshots.
// The rules live in world.js, the drawing in render.js, the input in input.js.
import { VIEW } from './config.js';
import { makeRandom } from './random.js';
import { newGame } from './state.js';
import { draw } from './render.js';
import { bedAt, handleKey, restart, useTool } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = newGame();
const random = makeRandom((Date.now() % 2147483647) || 1);
const mouse = { x: -1, y: -1 };
let shotStaged = false;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
}

/** Canvas pixels back to the game's 1280x800 coordinates. */
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function frame() {
  draw(ctx, state, mouse);
  if (status) status.textContent = state.message;
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const point = toGame(event);
  mouse.x = point.x;
  mouse.y = point.y;
});

canvas.addEventListener('click', (event) => {
  const point = toGame(event);
  if (state.screen === 'title') {
    state.screen = 'play';
    state.message = 'Pick a seed (keys 1–4), plant it, water it with the can.';
    return;
  }
  if (state.screen === 'over') return;
  const bed = bedAt(point.x, point.y);
  if (bed >= 0) useTool(state, bed, sfx);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && state.screen === 'title') {
    state.screen = 'play';
    return;
  }
  const action = handleKey(state, event.key, random, sfx);
  if (action === 'restart') state = restart(state);
});

window.addEventListener('resize', fitCanvas);

// Screenshot scenes: ?shot=start|play|end stages a real game, then one frame
// draws it and the shot is ready. The seed is fixed, so the frame is stable.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  shotStaged = true;
}

fitCanvas();
draw(ctx, state, mouse);
if (shotStaged) {
  requestAnimationFrame(() => {
    draw(ctx, state, mouse);
    window.__shotReady = true;
  });
}
requestAnimationFrame(frame);

// A handle for playtests and screenshots to read the live game.
window.__sprout = {
  get state() { return state; },
  get mouse() { return mouse; },
};
