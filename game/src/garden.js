// Garden rules for Sunpatch Hollow: planting, watering, weeding, compost.
// One job: what a click on a plot does, and how a plot grows overnight.
// Water and compost carry between days: moisture lingers, fertility stays
// until a harvest eats some of it, so today's care pays off tomorrow.
import { CAN_CAPACITY, MOISTURE_DECAY, RAIN_MOISTURE, WATER_PER_USE } from './config.js';
import { CROPS, isMature } from './crops.js';
import { WEATHERS } from './seasons.js';

/** Plot index from grid row/col, or -1 when outside the beds. */
export function plotIndexAt(row, col) {
  if (row < 0 || row > 3 || col < 0 || col > 4) return -1;
  return row * 5 + col;
}

/** Plant the selected seed on a plot. Returns a message for the log, or ''. */
export function plantSeed(state, index) {
  const plot = state.plots[index];
  const crop = CROPS[state.selectedSeed];
  if (!plot || plot.crop !== null) return '';
  if ((state.seeds[crop.id] | 0) <= 0) {
    state.log.unshift(`No ${crop.name} seeds left — buy more from the pouch.`);
    return 'noseed';
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.weed = false;
  state.justPlanted = index;
  state.log.unshift(`Planted ${crop.name}. Keep it watered!`);
  return 'plant';
}

/** Water a plot with the can. Returns a result string for sound + particles. */
export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return '';
  if (state.canWater <= 0) {
    state.log.unshift('The can is empty — click the well to refill it.');
    return 'empty';
  }
  state.canWater -= 1;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_USE);
  return 'water';
}

/** Refill the watering can at the well. */
export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return '';
  state.canWater = CAN_CAPACITY;
  state.log.unshift('Can refilled at the well. Fresh rainwater!');
  return 'refill';
}

/** Pull a weed off a plot. */
export function pullWeed(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.weed) return '';
  plot.weed = false;
  state.log.unshift('Weed pulled. The bed breathes again.');
  return 'weed';
}

/** Spread compost on a plot: +1 fertility (max 3), eaten slowly by harvests. */
export function addCompost(state, index) {
  const plot = state.plots[index];
  if (!plot) return '';
  if (state.compost <= 0) {
    state.log.unshift('No compost left — buy more at the market stall.');
    return 'nocompost';
  }
  if (plot.fertility >= 3) return '';
  state.compost -= 1;
  plot.fertility += 1;
  state.log.unshift('Compost worked into the soil. Rich earth!');
  return 'compost';
}

/** Harvest a mature crop into the basket. */
export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !isMature(plot)) return '';
  const crop = CROPS[plot.crop];
  state.basket[crop.id] = (state.basket[crop.id] | 0) + 1;
  plot.crop = null;
  plot.growth = 0;
  plot.fertility = Math.max(0, plot.fertility - 1);
  state.justHarvested = index;
  state.log.unshift(`Harvested a ${crop.name} — into the basket!`);
  return 'harvest';
}

/** How much a plot grows in one night (0..1 of its full schedule). */
export function nightlyGrowth(state, plot) {
  if (plot.crop === null) return 0;
  const crop = CROPS[plot.crop];
  const weather = WEATHERS[state.weather];
  const wet = plot.moisture >= 45 ? 1 : plot.moisture >= 20 ? 0.55 : 0.2;
  const fed = 1 + plot.fertility * 0.25;
  const weed = plot.weed ? 0.5 : 1;
  return (weather.growth * wet * fed * weed) / crop.days;
}

/** Overnight step for one plot: grow, dry out, maybe sprout a weed. */
export function nightStep(state, plot) {
  if (plot.crop !== null) {
    plot.growth = Math.min(1, plot.growth + nightlyGrowth(state, plot));
  }
  if (state.weather === 'rainy') {
    plot.moisture = Math.min(100, Math.max(plot.moisture, RAIN_MOISTURE));
  } else {
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY);
  }
}
