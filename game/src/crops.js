// crops.js — the crop catalogue for Sprout Hollow.
// Every crop is an original Sprout Hollow variety: its days to maturity,
// seed price, sale price, favourite season and the season it sulks in.
// Growth speed is a season factor: favourite 1.5x, disliked 0.5x, else 1x.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

export const CROPS = [
  {
    id: 'radish',
    name: 'Crimson Radish',
    short: 'Radish',
    days: 2,
    seedPrice: 3,
    sellPrice: 7,
    best: 0, // Spring
    worst: 3, // Winter
    leaf: '#3fae5a',
    fruit: '#d9394f',
    blurb: 'Fast and cheap. Two days from seed to supper.',
  },
  {
    id: 'lettuce',
    name: 'Moon Lettuce',
    short: 'Lettuce',
    days: 3,
    seedPrice: 5,
    sellPrice: 11,
    best: 0,
    worst: 1,
    leaf: '#7fce62',
    fruit: '#b8e986',
    blurb: 'Soft pale leaves. Loves a cool Spring morning.',
  },
  {
    id: 'carrot',
    name: 'Ember Carrot',
    short: 'Carrot',
    days: 4,
    seedPrice: 6,
    sellPrice: 14,
    best: 1,
    worst: 3,
    leaf: '#4c9a45',
    fruit: '#e88030',
    blurb: 'Sweetens in Summer sun. Dig it up whole.',
  },
  {
    id: 'tomato',
    name: 'Sun Tomato',
    short: 'Tomato',
    days: 5,
    seedPrice: 9,
    sellPrice: 22,
    best: 1,
    worst: 3,
    leaf: '#3d8b37',
    fruit: '#e23b2e',
    blurb: 'A tall vine heavy with red fruit. Worth the wait.',
  },
  {
    id: 'starberry',
    name: 'Starberry',
    short: 'Starberry',
    days: 6,
    seedPrice: 12,
    sellPrice: 18,
    best: 2,
    worst: 0,
    regrows: true, // a berry bush: picking it leaves the plant to fruit again
    leaf: '#2f7d4f',
    fruit: '#c86dd7',
    blurb: 'A berry bush that keeps giving: pick it and it regrows.',
  },
  {
    id: 'pumpkin',
    name: 'Harvest Pumpkin',
    short: 'Pumpkin',
    days: 7,
    seedPrice: 14,
    sellPrice: 34,
    best: 2,
    worst: 0,
    leaf: '#4a8f3c',
    fruit: '#e8862a',
    blurb: 'The Autumn prize. Slow, huge, and worth a fortune.',
  },
  {
    id: 'kale',
    name: 'Frost Kale',
    short: 'Kale',
    days: 5,
    seedPrice: 8,
    sellPrice: 20,
    best: 3,
    worst: 1,
    leaf: '#5a7d8a',
    fruit: '#8fb8c4',
    blurb: 'The only crop that laughs at Winter frost.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

/** Growth speed multiplier for a crop in a season (0 Spring .. 3 Winter). */
export function seasonFactor(crop, season) {
  let factor = 1;
  if (season === crop.best) factor = 1.5;
  else if (season === crop.worst) factor = 0.5;
  // Winter is harsh on everything except Frost Kale.
  if (season === 3 && crop.id !== 'kale') factor *= 0.6;
  return factor;
}

/** Coins a harvested crop sells for, with a bonus in its favourite season. */
export function sellValue(crop, season) {
  return season === crop.best ? Math.round(crop.sellPrice * 1.25) : crop.sellPrice;
}

/** Visible growth stage 0..3 from progress (0..days). */
export function growthStage(crop, progress) {
  if (progress >= crop.days) return 3;
  return Math.min(3, Math.floor((progress / crop.days) * 4));
}
