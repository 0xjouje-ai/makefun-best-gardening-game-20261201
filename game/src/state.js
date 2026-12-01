// The garden's state: one plain object, built fresh by newGame and mutated
// only by the rules in world.js. Nothing here draws or reads input.
import { GARDEN, START_COINS, START_SEEDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A bed: an empty patch of soil, or one crop growing in it. */
export function emptyBed() {
  return { crop: null, stage: 0, moisture: 0, dryDays: 0 };
}

export function newGame() {
  const beds = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) beds.push(emptyBed());
  }
  return {
    screen: SCREEN_TITLE,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, moonbean: 0, melon: 0, pumpkin: 0 },
    sold: 0,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    beds,
    tool: 'can',
    weather: 'Sunny',
    rained: false,
    message: 'Welcome to Sprout Hollow! Pick a seed, plant it, water it, harvest it.',
    messageAge: 0,
    best: 0,
  };
}

/** The season name and day-within-season for an absolute day number. */
export function seasonOf(day, seasons, seasonDays) {
  const index = Math.min(seasons.length - 1, Math.floor((day - 1) / seasonDays));
  return { name: seasons[index], dayInSeason: ((day - 1) % seasonDays) + 1, index };
}
