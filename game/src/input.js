// Input for Sunpatch Hollow: mouse clicks and keyboard, mapped to game actions.
// One job: turn a pointer or key into a named action string the main loop can
// sound and animate. It never draws anything itself.
import { CROP_ORDER } from './crops.js';
import { buyCompost, buySeed, sellBasket } from './economy.js';
import { addCompost, harvestPlot, plantSeed, pullWeed, refillCan, waterPlot } from './garden.js';
import { hitZones, pointIn } from './render.js';
import { dismissOvernight, endDay } from './daycycle.js';
import { CAN_CAPACITY } from './config.js';

/** Recompute which plot (if any) the pointer hovers, for highlight + tooltip. */
export function updateHover(state, x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  const z = hitZones();
  state.hoverPlot = -1;
  for (const p of z.plots) {
    if (pointIn(p, x, y)) {
      state.hoverPlot = p.index;
      break;
    }
  }
}

/** Apply the selected tool to a plot. Returns the action name. */
function applyToolToPlot(state, index) {
  const plot = state.plots[index];
  const tool = state.selectedTool;
  if (tool === 'seed') return plantSeed(state, index);
  if (tool === 'can') return waterPlot(state, index);
  if (tool === 'compost') return addCompost(state, index);
  if (tool === 'trowel') {
    if (plot.weed) return pullWeed(state, index);
    if (plot.crop !== null) {
      const name = plot.crop;
      plot.crop = null;
      plot.growth = 0;
      state.log.unshift(`Dug up the ${name}. The bed is clear.`);
      return 'dig';
    }
    return '';
  }
  // Hand: weed first, then harvest, then inspect.
  if (plot.weed) return pullWeed(state, index);
  if (plot.crop !== null && plot.growth >= 1) return harvestPlot(state, index);
  if (plot.crop !== null) {
    state.log.unshift('Not ripe yet — give it sun and water.');
    return 'inspect';
  }
  state.log.unshift('Empty bed — pick a seed and plant it.');
  return 'inspect';
}

/**
 * Handle a click at canvas coordinates. Returns an action name for sound
 * and particles ('plant', 'water', 'harvest', 'sell', 'endday', ...).
 */
export function handleClick(state, x, y) {
  const z = hitZones();
  if (state.overnight) {
    dismissOvernight(state);
    return 'dismiss';
  }
  if (state.yearDone) {
    if (pointIn(z.keepPlaying, x, y)) {
      state.yearDone = false;
      return 'dismiss';
    }
    return '';
  }
  if (pointIn(z.mute, x, y)) {
    state.muted = !state.muted;
    return 'select';
  }
  for (const row of z.seeds) {
    if (pointIn(row, x, y)) {
      state.selectedSeed = row.crop;
      state.selectedTool = 'seed';
      return 'select';
    }
  }
  for (const buy of z.seedBuy) {
    if (pointIn(buy, x, y)) {
      return buySeed(state, buy.crop) ? 'buy' : 'error';
    }
  }
  for (const [name, rect] of Object.entries(z.tools)) {
    if (pointIn(rect, x, y)) {
      state.selectedTool = name;
      return 'select';
    }
  }
  if (pointIn(z.compostBuy, x, y)) {
    return buyCompost(state) ? 'buy' : 'error';
  }
  if (pointIn(z.well, x, y)) {
    return refillCan(state) === 'refill' ? 'refill' : 'inspect';
  }
  if (pointIn(z.sell, x, y)) {
    return sellBasket(state) > 0 ? 'sell' : 'error';
  }
  if (pointIn(z.endDay, x, y)) {
    endDay(state);
    return 'endday';
  }
  for (const p of z.plots) {
    if (pointIn(p, x, y)) return applyToolToPlot(state, p.index);
  }
  return '';
}

/** Handle a key press. Returns an action name, as handleClick does. */
export function handleKey(state, key) {
  if (state.overnight) {
    dismissOvernight(state);
    return 'dismiss';
  }
  if (state.yearDone) {
    state.yearDone = false;
    return 'dismiss';
  }
  const k = key.toLowerCase();
  if (k >= '1' && k <= '6') {
    state.selectedSeed = CROP_ORDER[Number(k) - 1];
    state.selectedTool = 'seed';
    return 'select';
  }
  if (k === 'c') {
    state.selectedTool = 'can';
    return 'select';
  }
  if (k === 'h') {
    state.selectedTool = 'hand';
    return 'select';
  }
  if (k === 't') {
    state.selectedTool = 'trowel';
    return 'select';
  }
  if (k === 'b') {
    state.selectedTool = 'compost';
    return 'select';
  }
  if (k === 'r') {
    return refillCan(state) === 'refill' ? 'refill' : 'inspect';
  }
  if (k === 'm') {
    state.muted = !state.muted;
    return 'select';
  }
  if (k === ' ' || k === 'enter' || k === 'n') {
    endDay(state);
    return 'endday';
  }
  return '';
}

/** Can capacity, for the well display. */
export { CAN_CAPACITY };
