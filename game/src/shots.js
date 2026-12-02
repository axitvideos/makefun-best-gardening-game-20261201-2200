// Sunpatch Garden — staged scenes for the screenshots.
// ?shot=garden | planting | harvest | title builds one fixed, lively
// garden state so a screenshot always shows the game at its best.
// This is only staging: the game itself never reads these states.

import { plotRect } from "./render.js";

function setPlot(state, index, patch) {
  const plot = state.plots[index];
  Object.assign(plot, {
    tilled: false,
    cropId: null,
    growth: 0,
    water: 0,
    weed: false,
    withered: false,
    daysPastMature: 0,
  }, patch);
}

function setSeeds(state, counts) {
  for (const [id, count] of Object.entries(counts)) state.seeds[id] = count;
}

function setBasket(state, counts) {
  for (const [id, count] of Object.entries(counts)) state.basket[id] = count;
}

function mouseOnPlot(ui, index) {
  const r = plotRect(index);
  ui.mouse.x = r.x + r.w / 2;
  ui.mouse.y = r.y + r.h / 2;
  ui.mouse.inside = true;
  ui.hoverPlot = index;
}

const SHOTS = {
  garden(state, ui) {
    state.day = 10;
    state.gold = 486;
    state.earned = 512;
    state.tool = "water";
    state.selectedCrop = "sunberry";
    setSeeds(state, { carrot: 3, sunberry: 5, cloudbean: 2, moonmelon: 1, starleek: 2 });
    setBasket(state, { sunberry: 2, carrot: 1 });
    setPlot(state, 0, { tilled: true, cropId: "sunberry", growth: 2, water: 1 });
    setPlot(state, 1, { tilled: true, cropId: "sunberry", growth: 1, water: 2 });
    setPlot(state, 2, { tilled: true, cropId: "carrot", growth: 2, water: 2 });
    setPlot(state, 3, { tilled: true, cropId: "carrot", growth: 3, water: 1 });
    setPlot(state, 4, { tilled: true, cropId: "sunberry", growth: 2, water: 0 });
    setPlot(state, 5, { tilled: true });
    setPlot(state, 6, { tilled: true });
    setPlot(state, 7, { tilled: true, cropId: "moonmelon", growth: 3, water: 2 });
    setPlot(state, 8, { tilled: true, cropId: "cloudbean", growth: 3, water: 2 });
    setPlot(state, 9, { tilled: true, cropId: "cloudbean", growth: 4, water: 1 });
    setPlot(state, 10, { tilled: true, weed: true });
    setPlot(state, 12, { tilled: true, cropId: "starleek", growth: 4, water: 2 });
    setPlot(state, 13, { tilled: true, cropId: "starleek", growth: 2, water: 1 });
    setPlot(state, 14, { tilled: true });
    setPlot(state, 15, { tilled: true, cropId: "sunberry", growth: 0, water: 2 });
    setPlot(state, 16, { tilled: true, cropId: "carrot", growth: 1, water: 0 });
    setPlot(state, 18, { tilled: true, cropId: "moonmelon", growth: 5, water: 2 });
    setPlot(state, 19, { tilled: true });
    setPlot(state, 20, { tilled: true, cropId: "cloudbean", growth: 2, water: 2 });
    setPlot(state, 23, { tilled: true, weed: true });
    state.toast = "Summer — Sunberry grows faster and sells for more!";
    mouseOnPlot(ui, 8);
  },

  planting(state, ui) {
    state.day = 3;
    state.gold = 96;
    state.earned = 24;
    state.tool = "seed";
    state.selectedCrop = "carrot";
    setSeeds(state, { carrot: 6, sunberry: 4, cloudbean: 4, moonmelon: 4, starleek: 4 });
    setBasket(state, {});
    setPlot(state, 0, { tilled: true, cropId: "carrot", growth: 1, water: 2 });
    setPlot(state, 1, { tilled: true, cropId: "carrot", growth: 0, water: 1 });
    setPlot(state, 2, { tilled: true });
    setPlot(state, 3, { tilled: true });
    setPlot(state, 4, { tilled: true });
    setPlot(state, 6, { tilled: true, cropId: "carrot", growth: 2, water: 2 });
    setPlot(state, 7, { tilled: true });
    state.toast = "Spring — Ember Carrot loves this season. Plant away!";
    mouseOnPlot(ui, 2);
  },

  harvest(state, ui) {
    state.day = 16;
    state.gold = 742;
    state.earned = 1180;
    state.tool = "water";
    state.selectedCrop = "moonmelon";
    setSeeds(state, { carrot: 2, sunberry: 3, cloudbean: 2, moonmelon: 4, starleek: 1 });
    setBasket(state, { moonmelon: 3, carrot: 2, sunberry: 4, cloudbean: 1 });
    setPlot(state, 0, { tilled: true, cropId: "moonmelon", growth: 5, water: 1 });
    setPlot(state, 1, { tilled: true, cropId: "moonmelon", growth: 5, water: 0 });
    setPlot(state, 2, { tilled: true, cropId: "carrot", growth: 4, water: 1 });
    setPlot(state, 3, { tilled: true, cropId: "sunberry", growth: 3, water: 2 });
    setPlot(state, 4, { tilled: true, cropId: "cloudbean", growth: 5, water: 1 });
    setPlot(state, 5, { tilled: true, cropId: "starleek", growth: 6, water: 2 });
    setPlot(state, 6, { tilled: true, cropId: "moonmelon", growth: 4, water: 2 });
    setPlot(state, 7, { tilled: true, cropId: "carrot", growth: 2, water: 1 });
    setPlot(state, 8, { tilled: true, cropId: "sunberry", growth: 1, water: 2 });
    setPlot(state, 9, { tilled: true });
    setPlot(state, 10, { tilled: true, weed: true });
    setPlot(state, 12, { tilled: true, cropId: "moonmelon", growth: 5, water: 2 });
    setPlot(state, 13, { tilled: true, cropId: "cloudbean", growth: 3, water: 2 });
    setPlot(state, 14, { tilled: true, cropId: "carrot", growth: 4, water: 1 });
    setPlot(state, 15, { tilled: true });
    setPlot(state, 16, { tilled: true, cropId: "starleek", growth: 3, water: 1 });
    setPlot(state, 18, { tilled: true, cropId: "sunberry", growth: 3, water: 2 });
    setPlot(state, 19, { tilled: true, cropId: "moonmelon", growth: 5, water: 1 });
    setPlot(state, 20, { tilled: true });
    state.toast = "Autumn — the Moonmelons are ripe! Click one to harvest.";
    ui.mouse.x = 1002;
    ui.mouse.y = 631;
    ui.mouse.inside = true;
    ui.hoverPlot = -1;
  },

  title(state, ui) {
    state.day = 1;
    state.gold = 120;
    state.earned = 0;
    state.tool = "hoe";
    state.phase = "title";
    setSeeds(state, { carrot: 4, sunberry: 4, cloudbean: 4, moonmelon: 4, starleek: 4 });
    setPlot(state, 0, { tilled: true, cropId: "carrot", growth: 0, water: 2 });
    setPlot(state, 1, { tilled: true, cropId: "sunberry", growth: 0, water: 1 });
    setPlot(state, 7, { tilled: true, cropId: "cloudbean", growth: 1, water: 2 });
    setPlot(state, 13, { tilled: true });
    ui.mouse.x = 640;
    ui.mouse.y = 620;
    ui.mouse.inside = true;
    ui.hoverPlot = -1;
  },
};

export function shotFromUrl() {
  try {
    const name = new URLSearchParams(window.location.search).get("shot");
    return name && SHOTS[name] ? name : null;
  } catch (error) {
    return null;
  }
}

export function applyShot(state, ui, name) {
  const build = SHOTS[name];
  if (!build) return false;
  build(state, ui);
  state.shot = name;
  // Frozen ambient time: clouds and sparkles sit still, and the title's
  // "press Enter" pulse is at full brightness (sin(550/350) is ~1).
  state.shotTime = 550;
  state.phase = name === "title" ? "title" : "play";
  return true;
}
