// world.js — the garden state: plots, seasons, the day cycle and the economy.
// One year is 28 days, 7 days per season. Water and soil moisture carry
// between days; crops only grow while their soil is moist.

import { CROPS, cropById, seasonFactor, sellValue } from './crops.js';

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const CAN_CAPACITY = 100;
export const WATER_PER_USE = 45;
export const FESTIVAL_GOAL = 250;

export function seasonOf(day) {
  return Math.floor(((day - 1) % 28) / DAYS_PER_SEASON);
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function newPlot() {
  return { crop: null, progress: 0, moisture: 40, weed: false, aphid: false };
}

export function newGame() {
  const plots = [];
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) plots.push(newPlot());
  return {
    day: 1,
    coins: 40,
    earned: 0,
    canWater: CAN_CAPACITY,
    seeds: { radish: 3, lettuce: 2, carrot: 2, tomato: 1, starberry: 1, pumpkin: 0, kale: 0 },
    basket: {},
    plots,
    tool: 'water',
    selectedSeed: 'radish',
    message: 'Welcome to Sprout Hollow! Plant a seed, water it, and watch it grow.',
    log: [],
    festivalWon: false,
    over: false,
  };
}

export function seasonName(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][seasonOf(state.day)];
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= PLOT_COLS || row < 0 || row >= PLOT_ROWS) return null;
  return state.plots[row * PLOT_COLS + col];
}

export function canPlant(state, plot) {
  return plot && !plot.crop && !plot.weed;
}

export function plantSeed(state, plot, cropId) {
  const crop = cropById(cropId);
  if (!crop || !canPlant(state, plot)) return false;
  if ((state.seeds[cropId] || 0) <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the shop.`;
    return false;
  }
  state.seeds[cropId]--;
  plot.crop = cropId;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 30);
  state.message = `Planted ${crop.name}. Water it so it can grow!`;
  return true;
}

export function waterPlot(state, plot) {
  if (!plot) return false;
  if (state.canWater < WATER_PER_USE) {
    state.message = 'The watering can is empty — it refills tomorrow morning.';
    return false;
  }
  state.canWater -= WATER_PER_USE;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_USE);
  state.message = 'Splish! The soil drinks it up.';
  return true;
}

export function pullWeed(state, plot) {
  if (!plot || !plot.weed) return false;
  plot.weed = false;
  state.message = 'Weed pulled. The bed breathes again.';
  return true;
}

export function shooAphid(state, plot) {
  if (!plot || !plot.aphid) return false;
  plot.aphid = false;
  state.message = 'Aphids shooed away!';
  return true;
}

export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.progress >= cropById(plot.crop).days;
}

export function harvestPlot(state, plot) {
  if (!plot || !isMature(plot)) return false;
  const crop = cropById(plot.crop);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
  if (crop.regrows) {
    // A regrowing crop keeps its plant: it fruits again instead of dying.
    plot.progress = crop.days * 0.55;
    state.message = `Picked a ${crop.name}! The plant will fruit again soon.`;
  } else {
    plot.crop = null;
    plot.progress = 0;
    state.message = `Harvested a ${crop.name}! It is in your basket.`;
  }
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedPrice) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

export function sellBasket(state) {
  const season = seasonOf(state.day);
  let total = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.basket)) {
    const crop = cropById(id);
    if (!crop || n <= 0) continue;
    total += sellValue(crop, season) * n;
    count += n;
  }
  if (count === 0) {
    state.message = 'Your basket is empty — harvest something first!';
    return 0;
  }
  state.basket = {};
  state.coins += total;
  state.earned += total;
  state.message = `Sold ${count} harvest for ${total} coins!`;
  if (!state.festivalWon && state.earned >= FESTIVAL_GOAL) {
    state.festivalWon = true;
    state.message += ' 🎉 Festival goal reached — you are the pride of Sprout Hollow!';
  }
  return total;
}

/** End the day: grow crops, dry the soil, sprout weeds, invite aphids. */
export function endDay(state) {
  const season = seasonOf(state.day);
  const notes = [];
  for (const plot of state.plots) {
    // Soil dries overnight.
    plot.moisture = Math.max(0, plot.moisture - 35);
    if (plot.crop) {
      const crop = cropById(plot.crop);
      let rate = seasonFactor(crop, season);
      if (plot.weed) rate *= 0.6;
      if (plot.aphid) rate *= 0.5;
      if (plot.moisture > 25) {
        plot.progress = Math.min(crop.days, plot.progress + rate);
      } else if (plot.progress < crop.days) {
        notes.push('thirsty');
      }
    } else if (!plot.weed && Math.random() < 0.15) {
      plot.weed = true;
    }
  }
  // Aphids visit a random planted plot.
  const planted = state.plots.filter((p) => p.crop && !p.aphid);
  if (planted.length > 0 && Math.random() < 0.35) {
    planted[Math.floor(Math.random() * planted.length)].aphid = true;
    notes.push('aphids');
  }
  state.canWater = CAN_CAPACITY;
  const oldSeason = season;
  state.day += 1;
  if (state.day > 28) {
    state.day = 1;
    state.message = 'A new year dawns on Sprout Hollow! The seasons turn again.';
  } else if (seasonOf(state.day) !== oldSeason) {
    state.message = `A new season begins: ${seasonName(state)}! Crops love different seasons — check the shop.`;
  } else if (notes.includes('aphids')) {
    state.message = 'Morning! Aphids have moved onto a crop — click them to shoo them off.';
  } else if (notes.includes('thirsty')) {
    state.message = 'Morning! Some crops went thirsty — water them today.';
  } else {
    state.message = `Day ${state.day} — ${seasonName(state)}. The garden awaits.`;
  }
  state.log.push(state.message);
  if (state.log.length > 4) state.log.shift();
}
