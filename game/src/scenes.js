// scenes.js — staged gardens for screenshots.
// A ?scene= URL parameter seeds a garden at a photogenic moment so the
// screenshots show real renders of the game at its best. The game itself
// draws every pixel; these presets only set the starting state.

import { newGame } from './world.js';

function setPlot(state, index, crop, progress, moisture, opts = {}) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.weed = !!opts.weed;
  plot.aphid = !!opts.aphid;
}

/** A lush Summer garden: crops at every stage, can in hand. */
export function sceneCover() {
  const s = newGame();
  s.day = 12;
  s.coins = 86;
  s.earned = 132;
  s.canWater = 55;
  s.seeds = { radish: 4, lettuce: 3, carrot: 2, tomato: 2, starberry: 1, pumpkin: 1, kale: 0 };
  s.basket = { radish: 3, carrot: 2, lettuce: 1 };
  setPlot(s, 0, 'radish', 2, 80);
  setPlot(s, 1, 'carrot', 2.5, 70);
  setPlot(s, 2, 'tomato', 5, 90);
  setPlot(s, 3, 'lettuce', 3, 60);
  setPlot(s, 4, 'pumpkin', 4, 85);
  setPlot(s, 5, 'starberry', 3.5, 75);
  setPlot(s, 6, 'radish', 0.6, 45);
  setPlot(s, 7, 'tomato', 2.2, 65);
  setPlot(s, 8, 'carrot', 4, 95);
  setPlot(s, 9, null, 0, 15, { weed: true });
  setPlot(s, 10, 'lettuce', 1.2, 50);
  setPlot(s, 11, 'pumpkin', 6.2, 80);
  s.tool = 'water';
  s.message = 'Summer, day 12 — the tomatoes are ripe and the pumpkins are swelling!';
  return s;
}

/** Early Spring: fresh sprouts and first leaves. */
export function sceneSprouts() {
  const s = newGame();
  s.day = 3;
  s.coins = 28;
  s.earned = 12;
  s.canWater = 100;
  s.seeds = { radish: 2, lettuce: 1, carrot: 3, tomato: 2, starberry: 1, pumpkin: 0, kale: 0 };
  s.basket = {};
  setPlot(s, 0, 'radish', 0.8, 85);
  setPlot(s, 1, 'lettuce', 0.5, 80);
  setPlot(s, 2, 'carrot', 1.1, 90);
  setPlot(s, 3, 'tomato', 0.4, 70);
  setPlot(s, 4, 'radish', 1.6, 60);
  setPlot(s, 5, null, 0, 40);
  setPlot(s, 6, 'carrot', 0.3, 75);
  setPlot(s, 7, 'lettuce', 1.4, 65);
  setPlot(s, 8, null, 0, 35, { weed: true });
  setPlot(s, 9, 'tomato', 0.9, 80);
  setPlot(s, 10, null, 0, 45);
  setPlot(s, 11, 'radish', 0.2, 70);
  s.tool = 'seed';
  s.selectedSeed = 'carrot';
  s.message = 'Spring, day 3 — the first sprouts are up! Keep the soil moist.';
  return s;
}

/** Autumn harvest: ripe pumpkins, a full basket, festival goal in sight. */
export function sceneHarvest() {
  const s = newGame();
  s.day = 19;
  s.coins = 214;
  s.earned = 238;
  s.canWater = 100;
  s.seeds = { radish: 1, lettuce: 0, carrot: 1, tomato: 0, starberry: 2, pumpkin: 1, kale: 1 };
  s.basket = { pumpkin: 2, tomato: 4, starberry: 3, carrot: 5, radish: 2 };
  setPlot(s, 0, 'pumpkin', 7, 70);
  setPlot(s, 1, 'tomato', 5, 80);
  setPlot(s, 2, 'starberry', 6, 75);
  setPlot(s, 3, 'carrot', 4, 60);
  setPlot(s, 4, 'pumpkin', 5.5, 85);
  setPlot(s, 5, 'lettuce', 3, 55);
  setPlot(s, 6, 'tomato', 5, 90);
  setPlot(s, 7, 'starberry', 4.2, 65);
  setPlot(s, 8, 'radish', 2, 50);
  setPlot(s, 9, 'kale', 3.1, 70);
  setPlot(s, 10, null, 0, 40);
  setPlot(s, 11, 'pumpkin', 7, 80);
  s.tool = 'hand';
  s.message = 'Autumn, day 19 — harvest time! The pumpkins are ready. Sell the basket!';
  return s;
}

/** Deep Winter: snow on the beds, only Frost Kale thriving. */
export function sceneWinter() {
  const s = newGame();
  s.day = 26;
  s.coins = 167;
  s.earned = 201;
  s.canWater = 100;
  s.seeds = { radish: 0, lettuce: 0, carrot: 0, tomato: 0, starberry: 0, pumpkin: 0, kale: 3 };
  s.basket = { kale: 4, carrot: 1 };
  setPlot(s, 0, 'kale', 5, 60);
  setPlot(s, 1, 'kale', 3.4, 55);
  setPlot(s, 2, 'carrot', 2.1, 40);
  setPlot(s, 3, null, 0, 30);
  setPlot(s, 4, 'kale', 4.6, 70);
  setPlot(s, 5, null, 0, 25, { weed: true });
  setPlot(s, 6, 'kale', 1.8, 65);
  setPlot(s, 7, 'tomato', 3.2, 35);
  setPlot(s, 8, null, 0, 30);
  setPlot(s, 9, 'kale', 5, 75);
  setPlot(s, 10, 'carrot', 1.2, 45);
  setPlot(s, 11, null, 0, 20);
  s.tool = 'hand';
  s.message = 'Winter, day 26 — snow on the beds. Only Frost Kale laughs at the cold.';
  return s;
}

export function sceneFor(name) {
  if (name === 'sprouts') return sceneSprouts();
  if (name === 'harvest') return sceneHarvest();
  if (name === 'winter') return sceneWinter();
  return sceneCover();
}
