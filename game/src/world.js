// Sunpatch Garden — the garden itself: plots, days, money, weather.
// No drawing here, no DOM here: pure rules the interface calls into.

import {
  CROPS,
  DAYS_TOTAL,
  GOAL_EARNED,
  PLOT_COUNT,
  START_GOLD,
  START_SEEDS_EACH,
  WEATHER,
  WITHER_AFTER_DAYS,
  WORLD_SEED,
  cropById,
  matureDays,
  seasonOf,
  sellPrice,
} from "./config.js";
import { makeRng } from "./rng.js";

export function weatherForDay(day) {
  const rng = makeRng(WORLD_SEED + day * 7919);
  const roll = rng.next() * 100;
  if (roll < WEATHER.sunny.weight) return "sunny";
  if (roll < WEATHER.sunny.weight + WEATHER.cloudy.weight) return "cloudy";
  return "rainy";
}

export function newPlot() {
  return {
    tilled: false,
    cropId: null,
    growth: 0,
    water: 0,
    weed: false,
    withered: false,
    daysPastMature: 0,
  };
}

export function newGame() {
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = START_SEEDS_EACH;
    basket[crop.id] = 0;
  }
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(newPlot());
  return {
    seed: WORLD_SEED,
    day: 1,
    gold: START_GOLD,
    earned: 0,
    seeds,
    basket,
    plots,
    tool: "hoe",
    selectedCrop: "carrot",
    phase: "title",
    toast: "Welcome to Sunpatch Garden — till a plot, plant a seed, water it.",
    toastUntil: 0,
    muted: false,
    stats: { planted: 0, harvested: 0, sold: 0, watered: 0 },
    shot: null,
    shotTime: 0,
  };
}

export function weatherToday(state) {
  return weatherForDay(state.day);
}

export function weatherTomorrow(state) {
  if (state.day >= DAYS_TOTAL) return null;
  return weatherForDay(state.day + 1);
}

export function isMature(state, plot) {
  if (!plot.cropId) return false;
  const crop = cropById(plot.cropId);
  return plot.growth >= matureDays(crop, state.day);
}

export function growthStage(state, plot) {
  if (!plot.cropId) return -1;
  const crop = cropById(plot.cropId);
  const total = matureDays(crop, state.day);
  const ratio = Math.min(1, plot.growth / total);
  if (ratio <= 0) return 0;
  if (ratio < 0.45) return 1;
  if (ratio < 1) return 2;
  return 3;
}

export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) {
    total += state.basket[crop.id] * sellPrice(crop, state.day);
  }
  return total;
}

export function basketCount(state) {
  let total = 0;
  for (const crop of CROPS) total += state.basket[crop.id];
  return total;
}

function say(state, text) {
  state.toast = text;
  state.toastUntil = 999999;
}

export function tillPlot(state, index) {
  const plot = state.plots[index];
  if (plot.tilled) return { ok: false, reason: "Already tilled." };
  if (plot.weed) {
    plot.weed = false;
    plot.tilled = true;
    say(state, "Cleared the weeds and tilled the soil.");
    return { ok: true, action: "clear" };
  }
  plot.tilled = true;
  say(state, "Tilled a fresh bed. Ready for seeds.");
  return { ok: true, action: "till" };
}

export function plantPlot(state, index) {
  const plot = state.plots[index];
  const crop = cropById(state.selectedCrop);
  if (!plot.tilled) return { ok: false, reason: "Till the soil with the hoe first." };
  if (plot.weed) return { ok: false, reason: "Weeds! Clear them with the hoe first." };
  if (plot.cropId) return { ok: false, reason: "Something is already growing here." };
  if (state.seeds[crop.id] <= 0) {
    return { ok: false, reason: `No ${crop.name} seeds left — buy more below.` };
  }
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.growth = 0;
  plot.water = 0;
  plot.withered = false;
  plot.daysPastMature = 0;
  state.stats.planted += 1;
  say(state, `Planted ${crop.name}. Keep it watered!`);
  return { ok: true, action: "plant" };
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.tilled) return { ok: false, reason: "Nothing to water here — till it first." };
  if (!plot.cropId) return { ok: false, reason: "No crop here. Plant a seed first." };
  if (plot.withered) return { ok: false, reason: "It withered. Hoe the bed clear." };
  if (plot.water >= 2) return { ok: false, reason: "Already soaked. Come back tomorrow." };
  plot.water = 2;
  state.stats.watered += 1;
  say(state, "Watered. The soil drinks it in.");
  return { ok: true, action: "water" };
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.cropId) return { ok: false, reason: "Nothing growing here." };
  if (plot.withered) return { ok: false, reason: "Withered. Hoe the bed clear." };
  if (!isMature(state, plot)) {
    const crop = cropById(plot.cropId);
    const total = matureDays(crop, state.day);
    return { ok: false, reason: `${crop.name} needs ${total - plot.growth} more watered day(s).` };
  }
  const crop = cropById(plot.cropId);
  state.basket[crop.id] += 1;
  state.stats.harvested += 1;
  state.plots[index] = newPlot();
  state.plots[index].tilled = true;
  say(state, `Harvested a ${crop.name}! Sell it from the basket.`);
  return { ok: true, action: "harvest" };
}

export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (plot.withered || plot.weed) {
    state.plots[index] = newPlot();
    state.plots[index].tilled = true;
    say(state, "Cleared the bed.");
    return { ok: true, action: "clear" };
  }
  return { ok: false, reason: "Nothing to clear here." };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.gold < crop.cost) {
    return { ok: false, reason: `Not enough gold for ${crop.name} seeds.` };
  }
  state.gold -= crop.cost;
  state.seeds[crop.id] += 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.cost}g.`);
  return { ok: true, action: "buy" };
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return { ok: false, reason: "The basket is empty — harvest something first." };
  const count = basketCount(state);
  for (const crop of CROPS) state.basket[crop.id] = 0;
  state.gold += value;
  state.earned += value;
  state.stats.sold += count;
  say(state, `Sold ${count} crop(s) for ${value}g! Earned ${state.earned}g of ${GOAL_EARNED}g.`);
  return { ok: true, action: "sell", value };
}

// One night passes: crops drink, grow, weeds sprout, old fruit withers.
export function endDay(state) {
  const today = weatherToday(state);
  const rng = makeRng(WORLD_SEED * 31 + state.day * 131);
  let grew = 0;
  let withered = 0;
  let rained = false;

  if (today === "rainy") {
    rained = true;
    for (const plot of state.plots) {
      if (plot.tilled && plot.cropId && !plot.withered) plot.water = 2;
    }
  }

  for (const plot of state.plots) {
    if (!plot.cropId || plot.withered) continue;
    if (isMature(state, plot)) {
      plot.daysPastMature += 1;
      if (plot.daysPastMature > WITHER_AFTER_DAYS) {
        plot.withered = true;
        withered += 1;
      }
      continue;
    }
    if (plot.water > 0) {
      plot.growth += 1;
      plot.water -= 1;
      grew += 1;
    }
  }

  // Weeds creep onto empty tilled beds overnight.
  for (const plot of state.plots) {
    if (plot.tilled && !plot.cropId && !plot.weed && rng.chance(0.08)) {
      plot.weed = true;
    }
  }

  state.day += 1;
  if (state.day > DAYS_TOTAL) {
    state.phase = state.earned >= GOAL_EARNED ? "won" : "lost";
    return { ok: true, action: "season-over", grew, withered, rained };
  }
  const season = seasonOf(state.day);
  const weather = weatherToday(state);
  let line = `Day ${state.day} — ${season.name}. ${WEATHER[weather].label}`;
  if (rained) line += " — the rain watered every bed!";
  if (grew > 0) line += ` ${grew} crop(s) grew overnight.`;
  if (withered > 0) line += ` ${withered} crop(s) withered.`;
  say(state, line);
  return { ok: true, action: "day", grew, withered, rained };
}
