// render.js — every pixel of Sprout Hollow, drawn on one canvas.
// The garden beds are the hero: big soil plots with plants you can tell
// apart at every stage, under a season calendar and beside the inventory.

import { CROPS, cropById, growthStage, seasonFactor, sellValue } from './crops.js';
import { PLOT_COLS, PLOT_ROWS, seasonOf, dayInSeason, basketCount, isMature, CAN_CAPACITY, FESTIVAL_GOAL } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

const GARDEN = { x: 316, y: 84, w: 948, h: 600 };
const PANEL = { x: 0, y: 64, w: 300, h: 736 };

const SEASON_STYLE = [
  { sky: '#bfe8c9', ground: '#8fce7e', soil: '#6b4a2f', name: 'Spring' },
  { sky: '#ffe9a8', ground: '#a8d45e', soil: '#7a5233', name: 'Summer' },
  { sky: '#f7c98f', ground: '#c99a4a', soil: '#6e4526', name: 'Autumn' },
  { sky: '#dfe9f2', ground: '#cdd8c2', soil: '#5d4030', name: 'Winter' },
];

export function plotRect(col, row) {
  const gap = 14;
  const pw = (GARDEN.w - gap * (PLOT_COLS - 1)) / PLOT_COLS;
  const ph = (GARDEN.h - gap * (PLOT_ROWS - 1)) / PLOT_ROWS;
  return {
    x: GARDEN.x + col * (pw + gap),
    y: GARDEN.y + row * (ph + gap),
    w: pw,
    h: ph,
  };
}

export function plotAtPoint(state, px, py) {
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        return { col, row, plot: state.plots[row * PLOT_COLS + col] };
      }
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop plant at a growth stage, rooted at (x, y) — the soil line. */
export function drawPlant(ctx, crop, stage, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const leafC = crop.leaf;
  const fruitC = crop.fruit;
  if (stage === 0) {
    // A pair of first leaves poking out of the soil.
    leaf(ctx, -6, -4, 16, -0.7, leafC);
    leaf(ctx, 6, -4, 16, 0.7, leafC);
    ctx.fillStyle = '#2f7d32';
    ctx.fillRect(-2, -8, 4, 8);
  } else if (stage === 1) {
    ctx.strokeStyle = '#2f7d32';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26);
    ctx.stroke();
    leaf(ctx, -8, -14, 22, -0.9, leafC);
    leaf(ctx, 8, -16, 22, 0.9, leafC);
    leaf(ctx, 0, -26, 20, 0, leafC);
  } else if (stage === 2) {
    if (crop.id === 'lettuce') {
      for (let i = 0; i < 5; i++) {
        leaf(ctx, (i - 2) * 7, -10 - Math.abs(i - 2) * -2, 26, (i - 2) * 0.35, leafC);
      }
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -16, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'pumpkin' || crop.id === 'tomato') {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6, -22, 0, -44);
      ctx.stroke();
      leaf(ctx, -14, -18, 26, -1.0, leafC);
      leaf(ctx, 14, -26, 26, 1.0, leafC);
      leaf(ctx, -6, -40, 22, -0.4, leafC);
      ctx.fillStyle = '#ffd54a';
      for (const [fx, fy] of [[-10, -34], [12, -40]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(8, -8, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34);
      ctx.stroke();
      leaf(ctx, -12, -18, 26, -1.1, leafC);
      leaf(ctx, 12, -20, 26, 1.1, leafC);
      leaf(ctx, 0, -34, 22, 0, leafC);
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -6, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mature: full plant, fruit on show, a little sparkle.
    if (crop.id === 'lettuce') {
      for (let i = 0; i < 7; i++) {
        leaf(ctx, (i - 3) * 9, -12, 34, (i - 3) * 0.3, leafC);
      }
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -20, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d7f0b0';
      ctx.beginPath();
      ctx.arc(-6, -26, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-18, -20, -8, -44);
      ctx.quadraticCurveTo(14, -30, 10, -52);
      ctx.stroke();
      leaf(ctx, -20, -22, 30, -1.1, leafC);
      leaf(ctx, 18, -34, 30, 1.0, leafC);
      leaf(ctx, -4, -52, 26, -0.3, leafC);
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.ellipse(6, -10, 20, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -24);
      ctx.lineTo(6, 4);
      ctx.stroke();
    } else if (crop.id === 'tomato') {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(8, -26, 2, -56);
      ctx.stroke();
      leaf(ctx, -16, -24, 28, -1.0, leafC);
      leaf(ctx, 16, -34, 28, 1.0, leafC);
      leaf(ctx, -8, -50, 24, -0.4, leafC);
      ctx.fillStyle = fruitC;
      for (const [fx, fy, fr] of [[-12, -14, 9], [14, -22, 9], [2, -40, 10], [-4, -58, 8]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'starberry') {
      for (let i = 0; i < 6; i++) {
        leaf(ctx, (i - 2.5) * 10, -14, 30, (i - 2.5) * 0.35, leafC);
      }
      ctx.fillStyle = fruitC;
      for (const [fx, fy] of [[-16, -18], [10, -26], [-2, -34], [18, -12]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f3e5f5';
        ctx.beginPath();
        ctx.arc(fx - 2, fy - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fruitC;
      }
    } else if (crop.id === 'kale') {
      for (let i = 0; i < 6; i++) {
        leaf(ctx, (i - 2.5) * 11, -12, 36, (i - 2.5) * 0.32, leafC);
      }
      ctx.fillStyle = '#e8f4f6';
      for (const [fx, fy] of [[-12, -30], [8, -36], [0, -22]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Radish and carrot: leafy tops with the root showing.
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -30);
      ctx.stroke();
      leaf(ctx, -12, -18, 28, -1.1, leafC);
      leaf(ctx, 12, -20, 28, 1.1, leafC);
      leaf(ctx, 0, -32, 24, 0, leafC);
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -2, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sparkle: ready to harvest.
    ctx.fillStyle = '#fff176';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', -26, -52);
    ctx.fillText('✦', 26, -60);
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -16, -14, 32, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#3572b0';
  ctx.fillRect(-16, -14, 32, 6);
  ctx.strokeStyle = '#3572b0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.lineTo(30, -18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.quadraticCurveTo(-28, -6, -26, 4);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(32 + i * 3, -14 + i * 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPlot(ctx, state, col, row, hover) {
  const r = plotRect(col, row);
  const plot = state.plots[row * PLOT_COLS + col];
  const season = seasonOf(state.day);
  const style = SEASON_STYLE[season];
  const moist = plot.moisture > 25;
  ctx.save();
  // Soil: dark when moist, pale and cracked when dry.
  ctx.fillStyle = moist ? style.soil : '#a98a68';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  if (!moist) {
    ctx.strokeStyle = 'rgba(60,40,20,0.5)';
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 20);
    ctx.lineTo(r.x + 60, r.y + 50);
    ctx.lineTo(r.x + 45, r.y + 80);
    ctx.moveTo(r.x + r.w - 40, r.y + 30);
    ctx.lineTo(r.x + r.w - 70, r.y + 70);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 34;
  if (plot.crop) {
    const crop = cropById(plot.crop);
    drawPlant(ctx, crop, growthStage(crop, plot.progress), cx, base, 1.15);
    // Growth bar.
    const pct = Math.min(1, plot.progress / crop.days);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 16, r.y + r.h - 16, r.w - 32, 8, 4);
    ctx.fill();
    ctx.fillStyle = isMature(plot) ? '#ffd54a' : '#8ee06a';
    roundRect(ctx, r.x + 16, r.y + r.h - 16, (r.w - 32) * pct, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isMature(plot) ? `${crop.short} — READY!` : crop.short, cx, r.y + 22);
  } else if (plot.weed) {
    ctx.fillStyle = '#5d8a3c';
    for (const [wx, wy] of [[-30, -6], [0, -12], [30, -4]]) {
      leaf(ctx, cx + wx, base + wy, 26, -0.5, '#6da344');
      leaf(ctx, cx + wx, base + wy, 26, 0.5, '#557f31');
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Weeds! Click to pull', cx, r.y + 22);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Empty bed — plant a seed', cx, r.y + r.h / 2);
  }
  if (plot.aphid && plot.crop) {
    ctx.fillStyle = '#222';
    for (const [ax, ay] of [[-18, -40], [6, -52], [20, -30]]) {
      ctx.beginPath();
      ctx.arc(cx + ax, base + ay, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Aphids! Click to shoo', cx, r.y + 40);
  }
  // Moisture marker: a droplet when moist, a plain DRY tag when parched
  // (drawn, never an emoji, so it renders the same in every browser).
  if (moist) {
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('💧', r.x + 10, r.y + 24);
  } else {
    ctx.fillStyle = '#ffcc80';
    roundRect(ctx, r.x + 8, r.y + 10, 42, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#7a3c00';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DRY', r.x + 29, r.y + 23);
  }
  if (hover && hover.col === col && hover.row === row) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  const x0 = 640;
  const y0 = 12;
  const cw = 21;
  const ch = 26;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, x0 - 8, y0 - 4, cw * 28 + 16, ch + 24, 8);
  ctx.fill();
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d4037';
  ctx.fillText('SEASON CALENDAR', x0 + (cw * 28) / 2, y0 + 8);
  for (let d = 1; d <= 28; d++) {
    const s = Math.floor((d - 1) / 7);
    const x = x0 + (d - 1) * cw;
    const y = y0 + 14;
    const isToday = d === state.day;
    ctx.fillStyle = isToday ? '#e23b2e' : ['#8fce7e', '#ffd54a', '#e8862a', '#8fb8c4'][s];
    roundRect(ctx, x + 1, y, cw - 2, ch - 4, 4);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = isToday ? '#fff' : '#333';
    ctx.font = (isToday ? 'bold ' : '') + '10px sans-serif';
    ctx.fillText(String(d), x + cw / 2, y + 14);
  }
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#5d4037';
  ctx.textAlign = 'left';
  ctx.fillText('Spring', x0, y0 + ch + 22);
  ctx.fillText('Summer', x0 + 7 * cw, y0 + ch + 22);
  ctx.fillText('Autumn', x0 + 14 * cw, y0 + ch + 22);
  ctx.fillText('Winter', x0 + 21 * cw, y0 + ch + 22);
  ctx.restore();
}

function drawPanel(ctx, state, ui) {
  ui.zones = [];
  const season = seasonOf(state.day);
  ctx.save();
  ctx.fillStyle = 'rgba(255,253,245,0.94)';
  roundRect(ctx, PANEL.x + 8, PANEL.y + 8, PANEL.w - 16, PANEL.h - 16, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();
  let y = PANEL.y + 34;
  ctx.fillStyle = '#4a3226';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🪙  ' + state.coins + ' coins', PANEL.x + 22, y);
  y += 26;
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#6d4c41';
  ctx.fillText(`Earned this year: ${state.earned} / ${FESTIVAL_GOAL} 🎪`, PANEL.x + 22, y);
  y += 22;
  ctx.fillStyle = state.earned >= FESTIVAL_GOAL ? '#2e7d32' : '#8d6e63';
  ctx.fillRect(PANEL.x + 22, y, (PANEL.w - 44) * Math.min(1, state.earned / FESTIVAL_GOAL), 8);
  ctx.strokeStyle = '#bcaaa4';
  ctx.strokeRect(PANEL.x + 22, y, PANEL.w - 44, 8);
  y += 34;
  // Watering can.
  ctx.fillStyle = '#4a3226';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Watering can', PANEL.x + 22, y);
  drawWateringCan(ctx, PANEL.x + 210, y - 6, 0.9);
  y += 10;
  ctx.fillStyle = '#e3f2fd';
  roundRect(ctx, PANEL.x + 22, y, PANEL.w - 44, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, PANEL.x + 22, y, (PANEL.w - 44) * (state.canWater / CAN_CAPACITY), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#6d4c41';
  ctx.font = '12px sans-serif';
  ctx.fillText(`${state.canWater} / ${CAN_CAPACITY} — refills each morning`, PANEL.x + 22, y + 28);
  y += 52;
  // Seed pouch.
  ctx.fillStyle = '#4a3226';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Seed pouch  (keys 1–7 to pick)', PANEL.x + 22, y);
  y += 8;
  for (const crop of CROPS) {
    y += 24;
    const selected = state.tool === 'seed' && state.selectedSeed === crop.id;
    ui.zones.push({ x: PANEL.x + 14, y: y - 17, w: PANEL.w - 28, h: 24, kind: 'seed', id: crop.id });
    if (selected) {
      ctx.fillStyle = '#fff3cd';
      roundRect(ctx, PANEL.x + 14, y - 17, PANEL.w - 28, 24, 6);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL.x + 34, y - 5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3226';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${CROPS.indexOf(crop) + 1}  ${crop.name} ×${state.seeds[crop.id] || 0}`, PANEL.x + 48, y);
    ctx.fillStyle = '#8d6e63';
    ctx.fillText(`${crop.days}d · ${crop.sellPrice}c`, PANEL.x + 200, y);
  }
  y += 30;
  // Shop.
  ctx.fillStyle = '#4a3226';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Seed shop  (click a price to buy)', PANEL.x + 22, y);
  y += 8;
  for (const crop of CROPS) {
    y += 24;
    ui.zones.push({ x: PANEL.x + 14, y: y - 17, w: PANEL.w - 28, h: 24, kind: 'buy', id: crop.id });
    const best = season === crop.best;
    ctx.fillStyle = best ? '#2e7d32' : '#6d4c41';
    ctx.font = '13px sans-serif';
    ctx.fillText(`${crop.name}`, PANEL.x + 22, y);
    ctx.fillStyle = best ? '#2e7d32' : '#8d6e63';
    ctx.fillText(best ? '★ in season!' : `${crop.seedPrice}c`, PANEL.x + 190, y);
  }
  y += 30;
  // Basket.
  ctx.fillStyle = '#4a3226';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Harvest basket  (${basketCount(state)} items)`, PANEL.x + 22, y);
  y += 8;
  const entries = Object.entries(state.basket).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    y += 20;
    ctx.fillStyle = '#8d6e63';
    ctx.font = '13px sans-serif';
    ctx.fillText('Empty — harvest a ripe crop!', PANEL.x + 22, y);
  } else {
    // Show at most 3 kinds, and leave room for the "+ more" line: when there
    // are more than 3 kinds, show 2 rows plus the line so nothing runs
    // under the toolbar.
    const shown = entries.length > 3 ? entries.slice(0, 2) : entries.slice(0, 3);
    for (const [id, n] of shown) {
      const crop = cropById(id);
      y += 22;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(PANEL.x + 34, y - 5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a3226';
      ctx.font = '13px sans-serif';
      ctx.fillText(`${crop.name} ×${n}  —  ${sellValue(crop, season)}c each`, PANEL.x + 48, y);
    }
    if (entries.length > shown.length) {
      y += 20;
      ctx.fillStyle = '#8d6e63';
      ctx.font = '13px sans-serif';
      ctx.fillText(`+ ${entries.length - shown.length} more kind(s) in the basket`, PANEL.x + 22, y);
    }
  }
  ctx.restore();
}

function drawToolbar(ctx, state, buttons) {
  ctx.save();
  ctx.fillStyle = 'rgba(60,40,20,0.92)';
  ctx.fillRect(0, VIEW_H - 64, VIEW_W, 64);
  let x = 330;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  for (const b of buttons) {
    const active = b.active;
    ctx.fillStyle = active ? '#ffd54a' : '#fff8e1';
    roundRect(ctx, x, VIEW_H - 52, b.w, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#4a3226';
    ctx.fillText(b.label, x + b.w / 2, VIEW_H - 27);
    b.x = x;
    b.y = VIEW_H - 52;
    x += b.w + 10;
  }
  // Message line.
  ctx.restore();
}

function drawMessageStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(46,32,18,0.88)';
  roundRect(ctx, GARDEN.x, VIEW_H - 108, GARDEN.w, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e1';
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, GARDEN.x + 14, VIEW_H - 86);
  ctx.restore();
}

export function render(ctx, state, ui) {
  const season = seasonOf(state.day);
  const style = SEASON_STYLE[season];
  // Sky and ground.
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, style.sky);
  grad.addColorStop(0.5, style.ground);
  grad.addColorStop(1, style.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (season === 3) {
    // Snow dusting on the garden.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 137) % VIEW_W);
      const sy = 90 + ((i * 89) % 620);
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Header.
  ctx.save();
  ctx.fillStyle = 'rgba(255,253,245,0.94)';
  roundRect(ctx, 8, 8, 300, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Sprout Hollow', 20, 42);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#3e2723';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${state.day} of 28  ·  ${style.name} (day ${dayInSeason(state.day)} of 7)`, 330, 42);
  ctx.restore();
  drawCalendar(ctx, state);
  drawPanel(ctx, state, ui);
  // Garden plots.
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      drawPlot(ctx, state, col, row, ui.hoverPlot);
    }
  }
  // Watering can follows the cursor when watering.
  if (state.tool === 'water' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1.1);
  }
  drawMessageStrip(ctx, state);
  drawToolbar(ctx, state, ui.buttons);
}
