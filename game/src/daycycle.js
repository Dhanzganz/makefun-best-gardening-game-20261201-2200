// Day cycle for Sunpatch Hollow: ending a day, rolling weather and weeds.
// One job: turn one day into the next, and write the overnight report the
// player reads at dawn. Growth, drying and weeds all happen here.
import { MAX_WEEDS_PER_NIGHT, WEED_CHANCE } from './config.js';
import { CROPS } from './crops.js';
import { dayInSeason, isFestivalDay, seasonOf, totalDaysInYear } from './seasons.js';
import { nightStep } from './garden.js';
import { rollNextWeather } from './state.js';

/** End the current day: grow everything, dry the soil, sprout weeds, roll weather. */
export function endDay(state) {
  const lines = [];
  const matured = [];
  const dried = [];
  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const wasMature = plot.crop !== null && plot.growth >= 1;
    nightStep(state, plot);
    if (plot.crop !== null && plot.growth >= 1 && !wasMature) matured.push(CROPS[plot.crop].name);
    if (plot.crop !== null && plot.moisture < 20) dried.push(i);
  }

  // Weeds creep in overnight.
  let weeds = 0;
  for (let i = 0; i < state.plots.length && weeds < MAX_WEEDS_PER_NIGHT; i += 1) {
    const plot = state.plots[i];
    if (!plot.weed && state.rand() < WEED_CHANCE) {
      plot.weed = true;
      weeds += 1;
    }
  }

  const festival = isFestivalDay(state.day);
  state.day += 1;
  rollNextWeather(state);
  state.canWater = 8; // a fresh can each morning

  const season = seasonOf(state.day);
  if (matured.length > 0) lines.push(`Ready to pick: ${[...new Set(matured)].join(', ')}.`);
  if (dried.length > 0) lines.push(`${dried.length} bed${dried.length > 1 ? 's are' : ' is'} thirsty — water them!`);
  if (weeds > 0) lines.push(`${weeds} weed${weeds > 1 ? 's' : ''} sprouted overnight.`);
  if (state.weather === 'rainy') lines.push('Rain fell — every bed drank deep.');
  if (festival) lines.push(`Harvest Festival! ${season.starName} sells DOUBLE today.`);
  if (dayInSeason(state.day) === 1) lines.push(`${season.name} begins — star crop: ${season.starName}.`);
  if (lines.length === 0) lines.push('A quiet night. The garden grew.');

  state.overnight = { day: state.day, lines };
  state.log.unshift(`Day ${state.day} — ${season.name}, ${state.weather}.`);
  if (state.day > totalDaysInYear()) {
    state.yearDone = true;
    state.yearRank = rankFor(state.earned);
  }
  return state.overnight;
}

/** Rank from a year's earnings: the score the player chases. */
export function rankFor(earned) {
  if (earned >= 500) return 'Master Gardener';
  if (earned >= 350) return 'Green Thumb';
  if (earned >= 200) return 'Steady Grower';
  if (earned >= 100) return 'Sprout Keeper';
  return 'First Seedling';
}

/** Dismiss the dawn report. */
export function dismissOvernight(state) {
  state.overnight = null;
}
