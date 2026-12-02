// Sunpatch Garden — tuning data: crops, seasons, weather, goal.
// Every number the rules use lives here, so balancing is one edit away.

export const DAYS_TOTAL = 28;
export const DAYS_PER_SEASON = 7;
export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;
export const GOAL_EARNED = 2000;
export const START_GOLD = 120;
export const START_SEEDS_EACH = 4;
export const WORLD_SEED = 20261201;
export const WITHER_AFTER_DAYS = 2;

// A crop's season is where it shines: one day faster to grow, +25% sale price.
// Cloudbean has no home season: it is the reliable crop that never disappoints.
export const CROPS = [
  {
    id: "carrot",
    name: "Ember Carrot",
    short: "Carrot",
    season: "Spring",
    cost: 10,
    sell: 26,
    days: 4,
    blurb: "Sweet roots that love the spring rain.",
    leaf: "#3f9142",
    leafDark: "#2c6b31",
    fruit: "#ff7a2f",
    fruitDark: "#e85d10",
  },
  {
    id: "sunberry",
    name: "Sunberry",
    short: "Sunberry",
    season: "Summer",
    cost: 6,
    sell: 15,
    days: 3,
    blurb: "Tiny red suns, quick to ripen in the heat.",
    leaf: "#4da24a",
    leafDark: "#357a36",
    fruit: "#e5383b",
    fruitDark: "#b51f22",
  },
  {
    id: "cloudbean",
    name: "Cloudbean",
    short: "Bean",
    season: "All",
    cost: 14,
    sell: 38,
    days: 5,
    blurb: "Climbs any trellis, in any season.",
    leaf: "#57a773",
    leafDark: "#3c7d55",
    fruit: "#f4f1de",
    fruitDark: "#d9d2ae",
  },
  {
    id: "moonmelon",
    name: "Moonmelon",
    short: "Melon",
    season: "Autumn",
    cost: 20,
    sell: 55,
    days: 6,
    blurb: "Pale and heavy; autumn nights sweeten it.",
    leaf: "#2e7d32",
    leafDark: "#1e5622",
    fruit: "#cfe8a8",
    fruitDark: "#a8c97e",
  },
  {
    id: "starleek",
    name: "Starleek",
    short: "Leek",
    season: "Winter",
    cost: 28,
    sell: 80,
    days: 7,
    blurb: "Frost makes it sweeter. Slow, but worth it.",
    leaf: "#7fb069",
    leafDark: "#5a8a48",
    fruit: "#eef6df",
    fruitDark: "#c9dba8",
  },
];

export const SEASONS = [
  {
    name: "Spring",
    color: "#7ec850",
    deep: "#4c8a2e",
    skyTop: "#aee2ff",
    skyBottom: "#e8f9d8",
    ground: "#69a84f",
    note: "Ember Carrot grows 1 day faster, sells +25%.",
  },
  {
    name: "Summer",
    color: "#f2b705",
    deep: "#c78d02",
    skyTop: "#7ecbf2",
    skyBottom: "#fdf3c0",
    ground: "#5da24a",
    note: "Sunberry grows 1 day faster, sells +25%.",
  },
  {
    name: "Autumn",
    color: "#e07b39",
    deep: "#b25a1e",
    skyTop: "#f7c873",
    skyBottom: "#fdeeda",
    ground: "#8a9a4b",
    note: "Moonmelon grows 1 day faster, sells +25%.",
  },
  {
    name: "Winter",
    color: "#7fb3d5",
    deep: "#4a7ba6",
    skyTop: "#b9cfe0",
    skyBottom: "#eef4f8",
    ground: "#7d9b76",
    note: "Starleek grows 1 day faster, sells +25%.",
  },
];

export const WEATHER = {
  sunny: { label: "Sunny", icon: "☀", water: false, weight: 55 },
  cloudy: { label: "Cloudy", icon: "☁", water: false, weight: 25 },
  rainy: { label: "Rainy", icon: "🌧", water: true, weight: 20 },
};

// Prices and growth for a crop on a given day (season bonus applied).
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

export function isInSeason(crop, day) {
  return crop.season === "All" || crop.season === seasonOf(day).name;
}

export function matureDays(crop, day) {
  if (crop.season !== "All" && crop.season === seasonOf(day).name) {
    return Math.max(2, crop.days - 1);
  }
  return crop.days;
}

export function sellPrice(crop, day) {
  if (crop.season !== "All" && crop.season === seasonOf(day).name) {
    return Math.round(crop.sell * 1.25);
  }
  return crop.sell;
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
