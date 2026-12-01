// Everything the player sees, drawn on one canvas: the beds and their crops
// at every stage, the watering can in hand, the seed and harvest pouches and
// the season calendar. Nothing here changes state.
import { CROPS, GARDEN, SEASONS, SEASON_DAYS, SIDEBAR, TOOL_LABELS, VIEW, cropById } from './config.js';
import { seasonOf } from './state.js';
import { STAGES } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const SKY = '#bfe3ec';
const GRASS = '#7ec850';
const GRASS_DARK = '#69b844';
const SOIL = '#8a5a33';
const SOIL_WET = '#5f3d22';
const PANEL = '#fff8e7';
const INK = '#2b2118';
const MUTED = '#6b5a44';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

/** One crop drawn at its growth stage: sprout, leaves, then its own fruit. */
function drawPlant(ctx, cx, baseY, crop, stage) {
  const s = stage;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  // Stem grows taller with the stage.
  const top = baseY - 8 - s * 12;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, top);
  ctx.stroke();
  // Leaves at every stage past the first.
  if (s >= 2) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 12, top + 10, 11, 6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, top + 14, 11, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s === 1) {
    ctx.fillStyle = '#7ed07e';
    ctx.beginPath();
    ctx.ellipse(cx - 6, baseY - 8, 7, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, baseY - 8, 7, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (s >= 3) {
    ctx.fillStyle = crop.color;
    if (crop.id === 'pumpkin') {
      ctx.beginPath();
      ctx.ellipse(cx, top - 6, 20, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a3541a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, top - 20);
      ctx.lineTo(cx, top - 26);
      ctx.stroke();
    } else if (crop.id === 'melon') {
      ctx.beginPath();
      ctx.arc(cx, top - 4, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 4, top - 8, 3, 0, Math.PI * 2);
      ctx.arc(cx + 5, top - 2, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'moonbean') {
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx + i * 10, top + 2 - Math.abs(i) * 4, 5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.arc(cx, top - 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx - 4, top - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (s >= STAGES) {
    // A ripe crop sparkles so the player can spot it at a glance.
    ctx.fillStyle = '#fff8b0';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx + 22, top - 14);
    ctx.fillText('✦', cx - 24, top + 2);
  }
}

function drawBed(ctx, bed, x, y, w, h) {
  ctx.fillStyle = bed.moisture > 0 ? SOIL_WET : SOIL;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const fy = y + (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x + 10, fy);
    ctx.lineTo(x + w - 10, fy);
    ctx.stroke();
  }
  if (bed.crop) {
    const crop = cropById(bed.crop);
    drawPlant(ctx, x + w / 2, y + h - 18, crop, bed.stage);
    if (bed.stage >= STAGES) {
      ctx.fillStyle = '#fff8b0';
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY', x + w / 2, y + 20);
    }
  }
  // Moisture drops: full means water carries into tomorrow.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < bed.moisture ? '#5db7e8' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(x + w - 16 - i * 18, y + 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The season calendar: three seasons of ten days, today ringed in gold. */
function drawCalendar(ctx, state) {
  const { x, y, width } = SIDEBAR;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, width, 150, 14);
  ctx.fill();
  text(ctx, 'Season Calendar', x + 16, y + 28, 17, INK, 'left', true);
  const season = seasonOf(state.day, SEASONS, SEASON_DAYS);
  text(ctx, `${season.name} · Day ${season.dayInSeason} of ${SEASON_DAYS}`, x + width - 16, y + 28, 14, MUTED, 'right');
  const cell = 30;
  const gap = 4;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const cy = y + 44 + s * 34;
    text(ctx, SEASONS[s].slice(0, 3), x + 16, cy + 20, 13, MUTED, 'left', true);
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const day = s * SEASON_DAYS + d + 1;
      const cx = x + 62 + d * (cell + gap);
      const done = day < state.day;
      const today = day === state.day;
      ctx.fillStyle = today ? '#f2c14e' : done ? '#b7e39a' : '#e8dfc8';
      roundRect(ctx, cx, cy, cell, 26, 7);
      ctx.fill();
      if (today) {
        ctx.strokeStyle = '#8a5a33';
        ctx.lineWidth = 2;
        roundRect(ctx, cx, cy, cell, 26, 7);
        ctx.stroke();
      }
      text(ctx, String(d + 1), cx + cell / 2, cy + 18, 12, INK, 'center');
    }
  }
}

/** Seed pouch and harvest basket, with the coins they are worth. */
function drawInventories(ctx, state) {
  const { x, y, width } = SIDEBAR;
  const top = y + 164;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, top, width, 196, 14);
  ctx.fill();
  text(ctx, 'Seed Pouch', x + 16, top + 28, 17, INK, 'left', true);
  text(ctx, `🪙 ${state.coins} coins`, x + width - 16, top + 28, 16, INK, 'right', true);
  CROPS.forEach((crop, i) => {
    const cy = top + 44 + i * 30;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 28, cy - 4, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 44, cy + 1, 14, INK);
    text(ctx, `${crop.days}d · sells ${crop.sell} · ${crop.season ? `loves ${crop.season}` : 'any season'}`, x + 180, cy + 1, 12, MUTED);
    text(ctx, `× ${state.seeds[crop.id]}`, x + width - 16, cy + 1, 14, INK, 'right', true);
  });
  const htop = top + 210;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, htop, width, 140, 14);
  ctx.fill();
  text(ctx, 'Harvest Basket', x + 16, htop + 28, 17, INK, 'left', true);
  text(ctx, 'press S to sell', x + width - 16, htop + 28, 13, MUTED, 'right');
  CROPS.forEach((crop, i) => {
    const cy = htop + 48 + i * 20;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 28, cy - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 44, cy, 13, INK);
    text(ctx, `× ${state.harvest[crop.id]}  (${state.harvest[crop.id] * crop.sell} coins)`, x + width - 16, cy, 13, INK, 'right');
  });
  text(ctx, `Harvested ${state.harvestedCount} · Sold ${state.sold} coins`, x + 16, htop + 130, 12, MUTED);
}

/** The tool belt: seeds, the watering can, the harvest hand — and what is in hand now. */
function drawToolBelt(ctx, state) {
  const beltY = 690;
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  roundRect(ctx, 48, beltY, 734, 78, 14);
  ctx.fill();
  const tools = [
    ...CROPS.map((c) => ({ id: c.id, label: c.name, sub: `seed ×${state.seeds[c.id]}` })),
    { id: 'can', label: 'Watering Can', sub: 'key W' },
    { id: 'hand', label: 'Harvest Hand', sub: 'key H' },
  ];
  tools.forEach((tool, i) => {
    const bx = 64 + i * 120;
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#f2c14e' : 'rgba(255,255,255,0.12)';
    roundRect(ctx, bx, beltY + 10, 108, 58, 10);
    ctx.fill();
    if (tool.id === 'can') drawCan(ctx, bx + 54, beltY + 30, 1, '#7ec8e8');
    else if (tool.id === 'hand') {
      ctx.fillStyle = '#fff';
      ctx.font = '20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✋', bx + 54, beltY + 36);
    } else {
      const crop = cropById(tool.id);
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(bx + 54, beltY + 30, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, tool.label, bx + 54, beltY + 60, 11, selected ? INK : '#fff', 'center', selected);
  });
  const inHand = state.tool === 'can' ? 'Watering Can' : state.tool === 'hand' ? 'Harvest Hand' : `${cropById(state.tool).name} seed`;
  text(ctx, `In hand: ${inHand}`, 830, beltY + 40, 16, '#fff', 'left', true);
  text(ctx, 'Click a bed to use it · Enter ends the day · B buys a seed', 830, beltY + 62, 12, '#d8e8d0');
}

/** A little watering can, drawn at (x, y) and scaled — the tool in hand. */
export function drawCan(ctx, x, y, scale, color = '#5db7e8') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fillRect(-14, -8, 26, 16);
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -12);
  ctx.lineTo(26, 2);
  ctx.lineTo(12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-8, -12, 12, 5);
  ctx.restore();
}

function drawHeader(ctx, state) {
  ctx.fillStyle = '#3f7d3a';
  ctx.fillRect(0, 0, VIEW.width, 84);
  text(ctx, '🌻 Sprout Hollow', 48, 52, 34, '#fff', 'left', true);
  const season = seasonOf(state.day, SEASONS, SEASON_DAYS);
  text(ctx, `Day ${state.day} of ${SEASONS.length * SEASON_DAYS} · ${season.name} · ${state.weather}`, 1232, 36, 17, '#eaf7df', 'right');
  text(ctx, `🪙 ${state.coins} coins`, 1232, 62, 17, '#ffe9a8', 'right', true);
}

function drawMessage(ctx, state) {
  ctx.fillStyle = 'rgba(43,33,24,0.8)';
  roundRect(ctx, 48, 648, 734, 32, 9);
  ctx.fill();
  text(ctx, state.message, 64, 669, 14, '#fff');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 520, VIEW.width, 280);
  // A sunny title garden: beds at several stages, the can in hand.
  const demo = [
    { crop: 'radish', stage: 1 }, { crop: 'moonbean', stage: 2 }, { crop: 'pumpkin', stage: 3 }, { crop: 'melon', stage: 4 },
  ];
  demo.forEach((d, i) => {
    const bx = 180 + i * 240;
    ctx.fillStyle = SOIL;
    roundRect(ctx, bx, 560, 180, 110, 12);
    ctx.fill();
    drawPlant(ctx, bx + 90, 650, cropById(d.crop), d.stage);
  });
  drawCan(ctx, 1080, 600, 2.2);
  text(ctx, '🌻 Sprout Hollow', 640, 220, 72, INK, 'center', true);
  text(ctx, 'A tiny garden of choices: plant, water, harvest — and mind the seasons.', 640, 270, 22, MUTED, 'center');
  text(ctx, 'Plant seeds with keys 1–4 · Water with the can (W) · Harvest ripe crops (H)', 640, 330, 19, INK, 'center');
  text(ctx, 'End the day with Enter. Rain waters for free; dry beds do not grow.', 640, 362, 19, INK, 'center');
  text(ctx, 'Click or press Enter to start your first Spring', 640, 440, 22, '#3f7d3a', 'center', true);
  text(ctx, `Best garden so far: ${state.best} coins`, 640, 480, 15, MUTED, 'center');
}

function drawOver(ctx, state) {
  ctx.fillStyle = 'rgba(43,33,24,0.88)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, '🍂 The season ends', 640, 300, 54, '#ffe9a8', 'center', true);
  text(ctx, `You harvested ${state.harvestedCount} crops and sold ${state.sold} coins' worth.`, 640, 360, 22, '#fff', 'center');
  text(ctx, `Final purse: ${state.coins} coins · Best: ${Math.max(state.best, state.coins)} coins`, 640, 400, 22, '#fff', 'center');
  text(ctx, 'Press R to plant a new season', 640, 470, 20, '#f2c14e', 'center', true);
}

export function draw(ctx, state, mouse) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, state);
    return;
  }
  if (state.screen === SCREEN_OVER) {
    drawOver(ctx, state);
    return;
  }
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 84, VIEW.width, VIEW.height - 84);
  ctx.fillStyle = GRASS_DARK;
  for (let y = 120; y < VIEW.height; y += 56) ctx.fillRect(0, y, VIEW.width, 4);
  drawHeader(ctx, state);
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const index = row * GARDEN.cols + col;
      const x = GARDEN.x + col * (GARDEN.bed + GARDEN.gap);
      const y = GARDEN.y + row * (GARDEN.bed * 0.82 + GARDEN.gap);
      drawBed(ctx, state.beds[index], x, y, GARDEN.bed, GARDEN.bed * 0.82);
    }
  }
  drawCalendar(ctx, state);
  drawInventories(ctx, state);
  drawToolBelt(ctx, state);
  drawMessage(ctx, state);
  // The watering can in hand follows the mouse over the garden.
  if (mouse && state.tool === 'can' && mouse.y > 84 && mouse.y < 640 && mouse.x < 800) {
    drawCan(ctx, mouse.x, mouse.y - 10, 1.4);
    ctx.fillStyle = 'rgba(93,183,232,0.5)';
    ctx.beginPath();
    ctx.arc(mouse.x + 18, mouse.y + 8, 3, 0, Math.PI * 2);
    ctx.arc(mouse.x + 24, mouse.y + 16, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
