// main.js — Sprout Hollow boot and game loop.
// Wires the canvas, the input handlers and the world together, and applies
// every player action: plant, water, pull, shoo, harvest, buy, sell, sleep.

import { cropById } from './crops.js';
import {
  newGame, plantSeed, waterPlot, pullWeed, shooAphid, harvestPlot,
  buySeed, sellBasket, endDay, isMature, canPlant,
} from './world.js';
import { render, VIEW_W, VIEW_H, plotAtPoint } from './render.js';
import { makeUI, toCanvas, toolbarButtons, handleClick, handleKey } from './input.js';
import { sfx } from './audio.js';
import { sceneFor } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// A ?scene=cover|sprouts|harvest|winter parameter stages a garden for
// screenshots; without it the game starts fresh on day 1 of Spring.
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
const state = scene ? sceneFor(scene) : newGame();
const ui = makeUI();

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function announce() {
  if (statusEl) statusEl.textContent = state.message;
}

/** What the selected tool does to a plot. */
function useToolOnPlot(plot) {
  if (!plot) return;
  if (plot.aphid) {
    if (shooAphid(state, plot)) sfx.weed();
    return;
  }
  if (plot.weed) {
    if (state.tool === 'hoe' || state.tool === 'hand') {
      if (pullWeed(state, plot)) sfx.weed();
    } else {
      state.message = 'Weeds first! Switch to the hand or hoe to pull them.';
      sfx.error();
    }
    return;
  }
  if (state.tool === 'water') {
    if (waterPlot(state, plot)) sfx.water();
    else sfx.error();
  } else if (state.tool === 'seed') {
    if (plantSeed(state, plot, state.selectedSeed)) sfx.plant();
    else sfx.error();
  } else if (state.tool === 'hand') {
    if (isMature(plot)) {
      if (harvestPlot(state, plot)) sfx.harvest();
    } else if (plot.crop) {
      state.message = 'Not ripe yet — watch the green growth bar fill up.';
      sfx.error();
    } else {
      state.message = 'An empty bed. Pick a seed (keys 1–7) and plant it!';
    }
  } else if (state.tool === 'hoe') {
    if (plot.crop) {
      state.message = 'The hoe is for weeds, not crops — use the hand to harvest.';
      sfx.error();
    } else {
      state.message = 'A tidy empty bed, ready for seeds.';
    }
  }
  announce();
}

function doAction(action) {
  if (!action || action.kind === 'none') return;
  if (action.kind === 'seed') {
    const crop = cropById(action.id);
    state.tool = 'seed';
    state.selectedSeed = action.id;
    state.message = (state.seeds[action.id] || 0) > 0
      ? `${crop.name} selected — click an empty bed to plant.`
      : `No ${crop.name} seeds left — buy some in the shop below.`;
    announce();
    return;
  }
  if (action.kind === 'buy') {
    if (buySeed(state, action.id)) sfx.coin();
    else sfx.error();
    announce();
    return;
  }
  if (action.kind === 'plot') {
    useToolOnPlot(action.plot);
    return;
  }
  if (action.kind === 'button') {
    if (action.id === 'water' || action.id === 'hand' || action.id === 'hoe') {
      state.tool = action.id;
      state.message = action.id === 'water'
        ? 'Watering can in hand — click a bed to water it.'
        : action.id === 'hand'
          ? 'Hand ready — click a ripe crop to harvest, a weed to pull.'
          : 'Hoe ready — click weeds to clear them.';
    } else if (action.id === 'sell') {
      if (sellBasket(state) > 0) sfx.coin();
      else sfx.error();
    } else if (action.id === 'sleep') {
      const before = Math.floor(((state.day - 1) % 28) / 7);
      endDay(state);
      const after = Math.floor(((state.day - 1) % 28) / 7);
      if (after !== before) sfx.season();
      else sfx.sleep();
    }
    announce();
  }
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(canvas, event);
  ui.mouse = p;
  ui.hoverPlot = plotAtPoint(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(canvas, event);
  doAction(handleClick(state, ui, p.x, p.y));
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  doAction(handleKey(state, event.key));
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

function frame() {
  ui.buttons = toolbarButtons(state);
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
