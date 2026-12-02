// Market economy for Sunpatch Hollow: buying seeds and compost, selling harvests.
// One job: coins in, coins out. The season's star crop sells double during its
// season, so the real choice is plant-now cash versus waiting for the festival.
import { CROPS, CROP_ORDER } from './crops.js';
import { SEASONS, isFestivalDay, seasonOf } from './seasons.js';

export const COMPOST_PRICE = 4;

/** Price of one seed packet of a crop. */
export function seedPrice(cropId) {
  return CROPS[cropId].seedPrice;
}

/** Sale price of one harvested crop on the given day (festival doubles the star). */
export function salePrice(cropId, day) {
  const season = seasonOf(day);
  const base = CROPS[cropId].sellPrice;
  if (season.star === cropId) return base * 2;
  return base;
}

/** Buy one seed; returns true when the coins were there. */
export function buySeed(state, cropId) {
  const price = CROPS[cropId].seedPrice;
  if (state.coins < price) {
    state.log.unshift(`Not enough coins for ${CROPS[cropId].name} seeds (${price}c).`);
    return false;
  }
  state.coins -= price;
  state.seeds[cropId] = (state.seeds[cropId] | 0) + 1;
  state.log.unshift(`Bought a ${CROPS[cropId].name} seed for ${price}c.`);
  return true;
}

/** Buy one bag of compost; returns true when the coins were there. */
export function buyCompost(state) {
  if (state.coins < COMPOST_PRICE) {
    state.log.unshift(`Not enough coins for compost (${COMPOST_PRICE}c).`);
    return false;
  }
  state.coins -= COMPOST_PRICE;
  state.compost += 1;
  state.log.unshift(`Bought compost for ${COMPOST_PRICE}c.`);
  return true;
}

/** Sell the whole basket at today's prices. Returns coins gained. */
export function sellBasket(state) {
  let gained = 0;
  let count = 0;
  let starred = 0;
  for (const id of CROP_ORDER) {
    const n = state.basket[id] | 0;
    if (n === 0) continue;
    const price = salePrice(id, state.day);
    gained += n * price;
    count += n;
    if (seasonOf(state.day).star === id) starred += n;
    state.basket[id] = 0;
  }
  if (count === 0) {
    state.log.unshift('Basket is empty — harvest something first!');
    return 0;
  }
  state.coins += gained;
  state.earned += gained;
  const festival = isFestivalDay(state.day) && starred > 0;
  state.log.unshift(
    `Sold ${count} harvest${count > 1 ? 's' : ''} for ${gained}c${festival ? ' — festival double on the star crop!' : ''}.`,
  );
  return gained;
}

/** Total coins the basket would fetch if sold today. */
export function basketValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) total += (state.basket[id] | 0) * salePrice(id, state.day);
  return total;
}

/** The star crop of the current season, for the pouch highlight. */
export function currentStarCrop(day) {
  return seasonOf(day).star;
}

/** Season names for the market stall note. */
export function seasonStars() {
  return SEASONS.map((s) => `${s.name}: ${s.starName}`).join(' · ');
}
