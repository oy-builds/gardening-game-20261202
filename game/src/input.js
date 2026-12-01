// input.js — mouse and keyboard for Sprout Hollow.
// Clicks land on garden plots, shop rows, seed rows and toolbar buttons;
// the keyboard mirrors every action so the game plays either way.

import { CROPS } from './crops.js';
import { plotAtPoint } from './render.js';

export function makeUI() {
  return {
    mouse: null, // {x, y} in canvas coordinates, or null
    hoverPlot: null, // {col, row, plot} under the cursor
    buttons: [], // toolbar buttons, laid out by render.js
    zones: [], // clickable seed-pouch and shop rows, recorded by render.js
  };
}

/** Convert a pointer event to canvas coordinates (the canvas is scaled to fit). */
export function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

export function toolbarButtons(state) {
  return [
    { id: 'water', label: '💧 Water (W)', w: 130, active: state.tool === 'water' },
    { id: 'hand', label: '✋ Hand (H)', w: 120, active: state.tool === 'hand' },
    { id: 'hoe', label: '🪓 Hoe (X)', w: 110, active: state.tool === 'hoe' },
    { id: 'sell', label: '🧺 Sell basket (S)', w: 160, active: false },
    { id: 'sleep', label: '😴 Sleep — end day (Space)', w: 210, active: false },
  ];
}

/** Handle a click at canvas coordinates. Returns an action string for main.js. */
export function handleClick(state, ui, x, y) {
  // Toolbar buttons first.
  for (const b of ui.buttons) {
    if (b.x !== undefined && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + 40) {
      return { kind: 'button', id: b.id };
    }
  }
  // Seed pouch and shop rows: render.js records their exact zones each frame.
  for (const z of ui.zones || []) {
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return { kind: z.kind, id: z.id };
    }
  }
  // Garden plots.
  const hit = plotAtPoint(state, x, y);
  if (hit) return { kind: 'plot', col: hit.col, row: hit.row, plot: hit.plot };
  return { kind: 'none' };
}

/** Handle a key press. Returns an action string for main.js. */
export function handleKey(state, key) {
  if (key >= '1' && key <= '7') {
    const crop = CROPS[Number(key) - 1];
    if (crop) return { kind: 'seed', id: crop.id };
  }
  if (key === 'w' || key === 'W') return { kind: 'button', id: 'water' };
  if (key === 'h' || key === 'H') return { kind: 'button', id: 'hand' };
  if (key === 'x' || key === 'X') return { kind: 'button', id: 'hoe' };
  if (key === 's' || key === 'S') return { kind: 'button', id: 'sell' };
  if (key === ' ' || key === 'Enter') return { kind: 'button', id: 'sleep' };
  return { kind: 'none' };
}
