// Bootstrap for Sunpatch Hollow: canvas, game loop, input wiring, particles.
// One job: run the game. ?shot=cover|plant|harvest|festival stages a screenshot
// scene instead of a fresh game; everything else is the same code path.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { playSound } from './audio.js';
import { handleClick, handleKey, updateHover } from './input.js';
import { hitZones, plotRect, render } from './render.js';
import { stageShot } from './shots.js';
import { newGame } from './state.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = shotName ? 20261202 : (Date.now() % 2147483647);
const state = newGame(seed);
if (shotName) stageShot(shotName, state);

/** Canvas coordinates for a pointer event, honouring the CSS scaling. */
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

/** Burst of droplets over a plot when the can waters it. */
function spawnDroplets(index) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const p = plotRect(row, col);
  for (let i = 0; i < 10; i += 1) {
    state.droplets.push({
      x: p.x + 20 + Math.random() * (p.w - 40),
      y: p.y + 10 + Math.random() * 20,
      vy: 90 + Math.random() * 60,
      life: 1,
    });
  }
}

/** Burst of sparkles over a plot when a crop is harvested. */
function spawnSparkles(index) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const p = plotRect(row, col);
  for (let i = 0; i < 12; i += 1) {
    state.sparkles.push({
      x: p.x + p.w / 2 + (Math.random() - 0.5) * 90,
      y: p.y + p.h / 2 + (Math.random() - 0.5) * 60,
      life: 1,
    });
  }
}

/** React to a named action: sound, particles, and the one-frame highlights. */
function onAction(action, x, y) {
  playSound(action, state.muted);
  if (action === 'water' && state.hoverPlot >= 0) spawnDroplets(state.hoverPlot);
  if (action === 'harvest') spawnSparkles(state.justHarvested);
  if (action === 'plant') spawnSparkles(state.justPlanted);
}

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toCanvas(event);
  updateHover(state, x, y);
});
canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
  state.hoverPlot = -1;
});
canvas.addEventListener('click', (event) => {
  const { x, y } = toCanvas(event);
  const action = handleClick(state, x, y);
  onAction(action, x, y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  const action = handleKey(state, event.key);
  onAction(action, state.mouse.x, state.mouse.y);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const d of state.droplets) {
    d.y += d.vy * dt;
    d.life -= dt * 2.2;
  }
  state.droplets = state.droplets.filter((d) => d.life > 0);
  for (const s of state.sparkles) s.life -= dt * 1.6;
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  render(ctx, state, now);
  requestAnimationFrame(frame);
}

render(ctx, state, 1200);
requestAnimationFrame(frame);

// Test hook: the play-test driver reads the live state through this.
window.__game = { state, hitZones, version: 'sunpatch-hollow-1.0' };
window.__ready = true;
document.title = shotName
  ? `Sunpatch Hollow — shot ${shotName}`
  : 'Sunpatch Hollow — a gardening game';
