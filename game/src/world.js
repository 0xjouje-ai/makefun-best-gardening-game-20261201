// The garden's rules: planting, watering, harvesting, and what a dawn does.
// Every rule returns a short message for the status line; render.js never
// changes state and input.js never applies a rule on its own.
import { CROPS, MAX_MOISTURE, RAIN_CHANCE, SEASONS, SEASON_DAYS, TOTAL_DAYS, cropById } from './config.js';
import { emptyBed, seasonOf } from './state.js';

export const STAGES = 4; // 1 sprout, 2 growing, 3 nearly there, 4 ready to pick

/** A crop's growth speed: +1 stage a watered dawn, +1 more in its loved season. */
export function growthPerDay(crop, seasonName) {
  return crop.season === seasonName ? 2 : 1;
}

export function plant(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  const crop = cropById(cropId);
  if (!crop) return 'Pick a seed first.';
  if (bed.crop) return 'That bed is already planted.';
  if (state.seeds[cropId] <= 0) return `No ${crop.name} seeds left — buy more with coins (B).`;
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.stage = 1;
  bed.moisture = 0;
  bed.dryDays = 0;
  state.plantedCount += 1;
  return `Planted ${crop.name}. Water it so it grows by dawn.`;
}

export function water(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Nothing planted here to water.';
  if (bed.moisture >= MAX_MOISTURE) return 'This soil is soaked already.';
  bed.moisture += 1;
  state.wateredCount += 1;
  return bed.moisture >= MAX_MOISTURE ? 'Soil soaked — water will carry into tomorrow.' : 'Watered. The soil drinks it in.';
}

export function harvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Nothing to harvest here.';
  if (bed.stage < STAGES) {
    const crop = cropById(bed.crop);
    return `${crop.name} is not ripe yet (stage ${bed.stage} of ${STAGES}).`;
  }
  const crop = cropById(bed.crop);
  state.harvest[bed.crop] += 1;
  state.harvestedCount += 1;
  state.beds[bedIndex] = emptyBed();
  return `Harvested a ${crop.name}! Worth ${crop.sell} coins at market.`;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Pick a seed to buy.';
  if (state.coins < crop.seedCost) return `A ${crop.name} seed costs ${crop.seedCost} coins — not enough yet.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  return `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
}

export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n > 0) {
      earned += n * crop.sell;
      count += n;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return 'Nothing harvested to sell yet.';
  state.coins += earned;
  state.sold += earned;
  return `Sold ${count} crop${count === 1 ? '' : 's'} for ${earned} coins.`;
}

/**
 * End the day: rain may water every bed for free, watered crops grow, dry
 * soil stalls them (two dry dawns in a row withers the crop), moisture is
 * drunk down by one, and the season calendar moves on.
 */
export function endDay(state, random) {
  const season = seasonOf(state.day, SEASONS, SEASON_DAYS);
  const rain = random() < RAIN_CHANCE;
  state.rained = rain;
  state.weather = rain ? 'Rainy' : 'Sunny';
  let grown = 0;
  let withered = 0;
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.moisture = 0;
      continue;
    }
    if (rain) bed.moisture = MAX_MOISTURE;
    if (bed.moisture > 0) {
      const crop = cropById(bed.crop);
      bed.stage = Math.min(STAGES, bed.stage + growthPerDay(crop, season.name));
      bed.dryDays = 0;
      grown += 1;
    } else {
      bed.dryDays += 1;
      if (bed.dryDays >= 2) {
        bed.crop = null;
        bed.stage = 0;
        bed.dryDays = 0;
        withered += 1;
      }
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.screen = 'over';
    state.best = Math.max(state.best, state.coins + state.sold);
    return 'Autumn ends. The season is over — see how your garden did!';
  }
  const next = seasonOf(state.day, SEASONS, SEASON_DAYS);
  const bits = [];
  if (rain) bits.push('Rain watered every bed for free');
  if (grown > 0) bits.push(`${grown} crop${grown === 1 ? '' : 's'} grew`);
  if (withered > 0) bits.push(`${withered} withered from thirst`);
  if (bits.length === 0) bits.push('A quiet dawn — dry beds did not grow');
  return `Day ${state.day} — ${next.name}. ${bits.join('; ')}.`;
}
