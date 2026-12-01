// Sprout Hollow tuning: every number the garden plays by lives here, so the
// balance can be read (and retuned) without touching the rules in world.js.
export const VIEW = { width: 1280, height: 800 };

// The garden: 4 columns by 3 rows of beds on the left, the sidebar on the right.
export const GARDEN = { x: 48, y: 110, cols: 4, rows: 3, bed: 168, gap: 18 };
export const SIDEBAR = { x: 830, y: 110, width: 402 };

// Four original crops. Each pays off on its own schedule: radishes are quick
// and cheap, pumpkins are slow and rich, and two crops love one season.
export const CROPS = [
  { id: 'radish', name: 'Dawn Radish', seedCost: 2, sell: 6, days: 3, season: null, color: '#e4576b', leaf: '#4d9e4d' },
  { id: 'moonbean', name: 'Moonbean', seedCost: 4, sell: 12, days: 4, season: null, color: '#f2d13d', leaf: '#3f8f5f' },
  { id: 'melon', name: 'Star Melon', seedCost: 8, sell: 20, days: 5, season: 'Spring', color: '#7ec850', leaf: '#2f7d4f' },
  { id: 'pumpkin', name: 'Ember Pumpkin', seedCost: 10, sell: 30, days: 6, season: 'Summer', color: '#ef8f2e', leaf: '#c96a1e' },
];

export const SEASON_DAYS = 10;
export const SEASONS = ['Spring', 'Summer', 'Autumn'];
export const TOTAL_DAYS = SEASON_DAYS * SEASONS.length;

// A bed's soil holds 0-2 water. Watering adds one; each dawn drinks one.
// Watered soil grows the crop; dry soil stalls it.
export const MAX_MOISTURE = 2;
export const RAIN_CHANCE = 0.25;

// Starting purse and seed pouch: enough to plant the first beds, never enough
// to plant them all — the first real choice is what to plant now.
export const START_COINS = 20;
export const START_SEEDS = { radish: 3, moonbean: 2, melon: 1, pumpkin: 0 };

export const TOOLS = ['radish', 'moonbean', 'melon', 'pumpkin', 'can', 'hand'];
export const TOOL_LABELS = { can: 'Watering Can', hand: 'Harvest Hand' };

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}
