// Mouse and keyboard: work out what the player meant and hand the rule to
// world.js. Nothing here draws, and nothing here mutates the garden itself.
import { CROPS, GARDEN } from './config.js';
import { buySeed, endDay, harvest, plant, sellHarvest, water } from './world.js';
import { newGame } from './state.js';

/** Which bed, if any, sits under canvas point (x, y). */
export function bedAt(x, y) {
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const bx = GARDEN.x + col * (GARDEN.bed + GARDEN.gap);
      const by = GARDEN.y + row * (GARDEN.bed * 0.82 + GARDEN.gap);
      if (x >= bx && x < bx + GARDEN.bed && y >= by && y < by + GARDEN.bed * 0.82) {
        return row * GARDEN.cols + col;
      }
    }
  }
  return -1;
}

/** Apply the tool in hand to a bed, and say what happened. */
export function useTool(state, bedIndex, sfx) {
  let message;
  if (state.tool === 'can') message = water(state, bedIndex);
  else if (state.tool === 'hand') message = harvest(state, bedIndex);
  else message = plant(state, bedIndex, state.tool);
  if (message.startsWith('Planted')) sfx('plant');
  else if (message.startsWith('Watered') || message.startsWith('Soil soaked')) sfx('water');
  else if (message.startsWith('Harvested')) sfx('harvest');
  state.message = message;
  state.messageAge = 0;
  return message;
}

/**
 * Handle one key. Returns 'restart' when the player starts a new season,
 * 'start' when they leave the title screen, else null.
 */
export function handleKey(state, key, random, sfx) {
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') return 'start';
    return null;
  }
  if (state.screen === 'over') {
    if (key === 'r' || key === 'R') return 'restart';
    return null;
  }
  if (key >= '1' && key <= '4') {
    state.tool = CROPS[Number(key) - 1].id;
    state.message = `In hand: ${CROPS[Number(key) - 1].name} seed. Click a bed to plant it.`;
    return null;
  }
  if (key === 'w' || key === 'W') {
    state.tool = 'can';
    state.message = 'In hand: Watering Can. Click a bed to water it.';
    return null;
  }
  if (key === 'h' || key === 'H') {
    state.tool = 'hand';
    state.message = 'In hand: Harvest Hand. Click a ripe crop to pick it.';
    return null;
  }
  if (key === 'b' || key === 'B') {
    const crop = state.tool && CROPS.find((c) => c.id === state.tool) ? state.tool : 'radish';
    state.message = buySeed(state, crop);
    return null;
  }
  if (key === 's' || key === 'S') {
    state.message = sellHarvest(state);
    sfx('sell');
    return null;
  }
  if (key === 'Enter') {
    state.message = endDay(state, random);
    sfx('day');
    return null;
  }
  return null;
}

/** Start a fresh season, keeping the best purse across seasons. */
export function restart(state) {
  const best = Math.max(state.best, state.coins);
  const fresh = newGame();
  fresh.best = best;
  return fresh;
}
