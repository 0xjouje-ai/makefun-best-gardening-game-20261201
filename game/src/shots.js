// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh garden for a fixed number of days, steered by a
// simple autopilot (plant a rotation, water everything, harvest ripe crops and
// sell them so the pouch stays stocked), so the frame is what a real game
// looks like and the same seed always gives the same frame. The last pass of
// every scene plants and waters but does not harvest, so the beds stand full
// at several stages of growth when the shot is taken.
import { CROPS } from './config.js';
import { makeRandom } from './random.js';
import { newGame } from './state.js';
import { endDay, harvest, plant, sellHarvest, water } from './world.js';

const START_DAYS = 3;
const PLAY_DAYS = 12;
const END_DAYS = 29;

/** Plant the next seed in the rotation into every empty bed. */
function autopilotPlant(state, day) {
  const order = ['radish', 'moonbean', 'melon', 'pumpkin'];
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    if (!bed.crop) {
      const crop = order[(day + i) % order.length];
      if (state.seeds[crop] > 0) plant(state, i, crop);
    }
  }
}

/** Water every planted bed to full, then pick every ripe crop. */
function autopilotTend(state) {
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].crop) {
      water(state, i);
      water(state, i);
    }
  }
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].crop && state.beds[i].stage >= 4) harvest(state, i);
  }
}

/** Buy one of each seed the autopilot can afford, so the pouch stays stocked. */
function autopilotShop(state) {
  for (const crop of CROPS) {
    if (state.coins >= crop.seedCost && state.seeds[crop.id] < 2) {
      state.coins -= crop.seedCost;
      state.seeds[crop.id] += 1;
    }
  }
}

/** One full autopilot day: shop, plant, tend, sell, then sleep till dawn. */
function autopilotDay(state, day, random) {
  autopilotShop(state);
  autopilotPlant(state, day);
  autopilotTend(state);
  sellHarvest(state);
  endDay(state, random);
}

/**
 * Set `state` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, state) {
  const fresh = newGame();
  Object.assign(state, fresh);
  const random = makeRandom(20261201);
  const days = name === 'play' ? PLAY_DAYS : name === 'end' ? END_DAYS : START_DAYS;
  state.screen = 'play';
  // A full pouch for the opening frame, so every seed shows in the inventory.
  state.seeds = { radish: 3, moonbean: 2, melon: 2, pumpkin: 1 };
  for (let day = 0; day < days; day += 1) {
    autopilotDay(state, day, random);
    if (state.screen === 'over') break;
  }
  // The closing pass: plant and water, but pick nothing, so ripe crops stand
  // in the beds beside younger ones when the shot is taken.
  autopilotShop(state);
  autopilotPlant(state, days);
  for (let i = 0; i < state.beds.length; i += 1) {
    if (state.beds[i].crop) {
      water(state, i);
      water(state, i);
    }
  }
  if (name === 'start') {
    state.tool = 'can';
    state.message = 'Welcome to Sprout Hollow! Pick a seed, plant it, water it, harvest it.';
    return { screen: 'play' };
  }
  if (name === 'end') {
    state.tool = 'hand';
    state.message = 'The last days of Autumn — harvest what is ripe before the frost.';
    return { screen: state.screen };
  }
  state.tool = 'can';
  state.message = 'Day 13 — Summer. The pumpkins love this heat; keep the beds wet.';
  return { screen: 'play' };
}
