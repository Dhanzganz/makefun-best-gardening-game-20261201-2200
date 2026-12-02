// Crop catalogue for Sunpatch Hollow: every crop's schedule, price and look.
// One job: what can grow. Growth is measured in days of full watering; a dry
// plot grows slower, a composted plot grows faster and pays more.
export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Ember Radish',
    short: 'Radish',
    days: 1,
    seedPrice: 2,
    sellPrice: 6,
    leaf: '#3e9e4d',
    fruit: '#d94f3d',
    stem: '#2f7a38',
    blurb: 'Fast cash, one day.',
  },
  lettuce: {
    id: 'lettuce',
    name: 'Moon Lettuce',
    short: 'Lettuce',
    days: 2,
    seedPrice: 3,
    sellPrice: 10,
    leaf: '#8fce6e',
    fruit: '#c9e89a',
    stem: '#5da24a',
    blurb: 'Soft leaves, steady.',
  },
  carrot: {
    id: 'carrot',
    name: 'Golden Carrot',
    short: 'Carrot',
    days: 2,
    seedPrice: 4,
    sellPrice: 14,
    leaf: '#4c9a52',
    fruit: '#f08c1e',
    stem: '#3c7a3e',
    blurb: 'Loves a deep drink.',
  },
  tomato: {
    id: 'tomato',
    name: 'Sun Tomato',
    short: 'Tomato',
    days: 3,
    seedPrice: 6,
    sellPrice: 22,
    leaf: '#2f8f3a',
    fruit: '#e23b2e',
    stem: '#2a6e2f',
    blurb: 'Three days, big vine.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Hollow Pumpkin',
    short: 'Pumpkin',
    days: 4,
    seedPrice: 8,
    sellPrice: 34,
    leaf: '#3f9142',
    fruit: '#ef8f2a',
    stem: '#357a33',
    blurb: 'Slow, heavy, worth it.',
  },
  starberry: {
    id: 'starberry',
    name: 'Starberry',
    short: 'Starberry',
    days: 5,
    seedPrice: 12,
    sellPrice: 45,
    leaf: '#7a5fc0',
    fruit: '#b678e8',
    stem: '#5b4391',
    blurb: 'Rare, five days, star fruit.',
  },
};

/** The crop ids in the order the seed pouch lists them. */
export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'tomato', 'pumpkin', 'starberry'];

/** Growth stage from progress 0..1: seed, sprout, growing, mature. */
export function growthStage(progress) {
  if (progress <= 0.02) return 0;
  if (progress < 0.35) return 1;
  if (progress < 0.8) return 2;
  return 3;
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= 1;
}
