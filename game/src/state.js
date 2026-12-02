// Game state for Sunpatch Hollow: one plain object, created fresh by newGame.
// One job: hold everything that can change, and nothing else.
import { CAN_CAPACITY, PLOT_COUNT } from './config.js';
import { rollWeather } from './seasons.js';

/** Deterministic PRNG (mulberry32) so staged screenshots replay exactly. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One empty plot: nothing planted, dry soil, no compost, no weed. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 20, fertility: 0, weed: false, tilled: true };
}

/** Fresh game. `seed` drives weather and weed rolls; play uses a random one. */
export function newGame(seed) {
  const rand = mulberry32(seed >>> 0 || 1);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(emptyPlot());
  return {
    seed: seed >>> 0 || 1,
    rand,
    day: 1,
    weather: 'sunny',
    coins: 30,
    earned: 0,
    canWater: CAN_CAPACITY,
    seeds: { radish: 4, lettuce: 2, carrot: 2, tomato: 1, pumpkin: 1, starberry: 0 },
    basket: { radish: 0, lettuce: 0, carrot: 0, tomato: 0, pumpkin: 0, starberry: 0 },
    compost: 2,
    plots,
    selectedTool: 'can',
    selectedSeed: 'radish',
    muted: false,
    log: ['Welcome to Sunpatch Hollow! Plant a seed, water it, harvest at dusk.'],
    overnight: null,
    yearDone: false,
    yearRank: '',
    hoverPlot: -1,
    mouse: { x: -1, y: -1, inside: false },
    droplets: [],
    sparkles: [],
    justPlanted: -1,
    justHarvested: -1,
  };
}

/** Roll the weather for the coming day, using the game's own RNG. */
export function rollNextWeather(state) {
  state.weather = rollWeather(state.rand);
}
