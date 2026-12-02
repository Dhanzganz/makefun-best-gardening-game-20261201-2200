// Screenshot scenes for Sunpatch Hollow: ?shot=cover|plant|harvest|festival.
// One job: stage a real frame. Each scene plays the real rules forward from a
// fresh game — planting, watering and ending days with the same functions a
// player uses — so the picture is what a short game really looks like, and
// the same seed always gives the same frame.
import { GARDEN } from './config.js';
import { endDay } from './daycycle.js';
import { harvestPlot, plantSeed, pullWeed, refillCan, waterPlot } from './garden.js';
import { plotRect } from './render.js';

function plantAt(state, index, cropId) {
  state.selectedSeed = cropId;
  state.selectedTool = 'seed';
  plantSeed(state, index);
}

function waterPlanted(state) {
  refillCan(state);
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].crop !== null) {
      if (state.canWater <= 0) refillCan(state);
      waterPlot(state, i);
    }
  }
}

function sleepNight(state) {
  endDay(state);
  state.overnight = null;
}

function clearWeeds(state) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].weed) pullWeed(state, i);
  }
}

function stockUp(state) {
  for (const id of Object.keys(state.seeds)) state.seeds[id] = 12;
  state.compost = 6;
  state.coins = 120;
}

/** Put the mouse over a plot so the tool in hand and its tooltip show. */
function hoverPlot(state, index) {
  const row = Math.floor(index / 5);
  const col = index % 5;
  const p = plotRect(row, col);
  state.mouse.x = p.x + p.w / 2;
  state.mouse.y = p.y + p.h / 2;
  state.mouse.inside = true;
  state.hoverPlot = index;
}

/** Cover: day 6 of Spring, beds at every stage, can in hand. */
function stageCover(state) {
  stockUp(state);
  plantAt(state, 0, 'radish');
  plantAt(state, 1, 'radish');
  plantAt(state, 2, 'lettuce');
  plantAt(state, 3, 'lettuce');
  waterPlanted(state);
  sleepNight(state); // day 2
  plantAt(state, 5, 'tomato');
  plantAt(state, 6, 'tomato');
  plantAt(state, 7, 'tomato');
  plantAt(state, 8, 'pumpkin');
  plantAt(state, 9, 'pumpkin');
  waterPlanted(state);
  sleepNight(state); // day 3
  plantAt(state, 10, 'carrot');
  plantAt(state, 11, 'carrot');
  plantAt(state, 12, 'starberry');
  plantAt(state, 13, 'starberry');
  waterPlanted(state);
  sleepNight(state); // day 4
  waterPlanted(state);
  sleepNight(state); // day 5
  plantAt(state, 14, 'lettuce');
  plantAt(state, 15, 'radish');
  waterPlanted(state);
  sleepNight(state); // day 6
  waterPlanted(state);
  // Fresh seeds on the morning itself: seed mounds beside ripe crops.
  plantAt(state, 16, 'radish');
  plantAt(state, 17, 'lettuce');
  state.selectedTool = 'can';
  hoverPlot(state, 12);
}

/** Plant: day 1, fresh beds, first seeds going in. */
function stagePlant(state) {
  stockUp(state);
  plantAt(state, 0, 'radish');
  plantAt(state, 1, 'lettuce');
  plantAt(state, 2, 'carrot');
  waterPlanted(state);
  state.selectedSeed = 'tomato';
  state.selectedTool = 'seed';
  hoverPlot(state, 5);
}

/** Harvest: Spring festival day, basket filling, ripe crops waiting. */
function stageHarvest(state) {
  stockUp(state);
  plantAt(state, 0, 'radish');
  plantAt(state, 1, 'radish');
  plantAt(state, 2, 'lettuce');
  plantAt(state, 3, 'lettuce');
  plantAt(state, 4, 'carrot');
  plantAt(state, 5, 'carrot');
  plantAt(state, 6, 'tomato');
  plantAt(state, 7, 'tomato');
  plantAt(state, 8, 'tomato');
  plantAt(state, 9, 'pumpkin');
  plantAt(state, 10, 'pumpkin');
  waterPlanted(state);
  while (state.day < 7) {
    sleepNight(state);
    waterPlanted(state);
  }
  state.selectedTool = 'hand';
  harvestPlot(state, 0);
  harvestPlot(state, 2);
  harvestPlot(state, 4);
  harvestPlot(state, 6);
  harvestPlot(state, 9);
  hoverPlot(state, 7);
}

/** Festival: Autumn festival day, pumpkins ripe, star crop doubled. */
function stageFestival(state) {
  stockUp(state);
  while (state.day < 15) sleepNight(state);
  clearWeeds(state);
  plantAt(state, 0, 'pumpkin');
  plantAt(state, 1, 'pumpkin');
  plantAt(state, 2, 'pumpkin');
  plantAt(state, 3, 'pumpkin');
  plantAt(state, 4, 'tomato');
  plantAt(state, 5, 'tomato');
  plantAt(state, 6, 'starberry');
  plantAt(state, 7, 'starberry');
  plantAt(state, 8, 'starberry');
  plantAt(state, 10, 'carrot');
  plantAt(state, 11, 'carrot');
  waterPlanted(state);
  while (state.day < 21) {
    sleepNight(state);
    waterPlanted(state);
  }
  state.selectedTool = 'hand';
  harvestPlot(state, 0);
  harvestPlot(state, 4);
  harvestPlot(state, 6);
  hoverPlot(state, 1);
}

/** Stage the named scene on a fresh state (any other name is the cover). */
export function stageShot(name, state) {
  if (name === 'plant') stagePlant(state);
  else if (name === 'harvest') stageHarvest(state);
  else if (name === 'festival') stageFestival(state);
  else stageCover(state);
  return { scene: name || 'cover', day: state.day };
}

// Re-exported so the garden geometry stays in one place.
export { GARDEN };
