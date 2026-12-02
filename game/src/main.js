// Sunpatch Garden — bootstrap and game loop.
// Wires input to the world rules, draws the scene every frame, and
// keeps the hotspot list fresh so clicks always land where the HUD drew.

import { LAYOUT, drawCursor, drawScene, plotAt } from "./render.js";
import {
  drawBottomBar,
  drawEndOverlay,
  drawSidePanel,
  drawTitleOverlay,
  drawTopBar,
} from "./hud.js";
import { keyAction, makeUi } from "./input.js";
import {
  buySeed,
  clearPlot,
  endDay,
  harvestPlot,
  isMature,
  newGame,
  plantPlot,
  sellBasket,
  tillPlot,
  waterPlot,
} from "./world.js";
import { applyShot, shotFromUrl } from "./shots.js";
import { setMuted, sfx, unlockAudio } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const ui = makeUi(canvas);
let state = newGame();
let framesDrawn = 0;

const shotName = shotFromUrl();
if (shotName) applyShot(state, ui, shotName);

function playSound(result, fallback) {
  if (!result) return;
  if (result.ok) {
    if (result.action === "plant") sfx.plant();
    else if (result.action === "till" || result.action === "clear") sfx.till();
    else if (result.action === "water") sfx.water();
    else if (result.action === "harvest") sfx.harvest();
    else if (result.action === "sell") sfx.coin();
    else if (result.action === "buy") sfx.buy();
    else if (result.action === "day") sfx.day();
  } else if (result.reason) {
    sfx.error();
  }
  void fallback;
}

function clickPlot(index) {
  const plot = state.plots[index];
  if (!plot) return;
  if (plot.withered || plot.weed) {
    playSound(clearPlot(state, index));
    return;
  }
  if (plot.cropId && isMature(state, plot)) {
    playSound(harvestPlot(state, index));
    return;
  }
  if (state.tool === "hoe") playSound(tillPlot(state, index));
  else if (state.tool === "water") playSound(waterPlot(state, index));
  else playSound(plantPlot(state, index));
}

function runAction(action) {
  if (!action) return;
  unlockAudio();
  switch (action.kind) {
    case "tool":
      state.tool = action.tool;
      sfx.click();
      break;
    case "seed":
      state.tool = "seed";
      state.selectedCrop = action.cropId;
      sfx.click();
      break;
    case "buy":
      playSound(buySeed(state, action.cropId));
      break;
    case "sell":
      playSound(sellBasket(state));
      break;
    case "end-day":
      if (state.phase !== "play") break;
      playSound(endDay(state));
      if (state.phase === "won") sfx.win();
      else if (state.phase === "lost") sfx.lose();
      break;
    case "mute":
      state.muted = !state.muted;
      setMuted(state.muted);
      break;
    case "start":
      state.phase = "play";
      sfx.day();
      break;
    case "restart":
      state = newGame();
      break;
    default:
      break;
  }
}

function onCanvasClick(event) {
  if (state.phase === "title") {
    runAction({ kind: "start" });
    return;
  }
  if (state.phase === "won" || state.phase === "lost") {
    runAction({ kind: "restart" });
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (LAYOUT.width / rect.width);
  const y = (event.clientY - rect.top) * (LAYOUT.height / rect.height);
  const spot = ui.hotspots.at(x, y);
  if (spot) {
    runAction(spot);
    return;
  }
  const index = plotAt(x, y);
  if (index >= 0) clickPlot(index);
}

canvas.addEventListener("click", onCanvasClick);

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key.startsWith("Arrow")) event.preventDefault();
  const action = keyAction(event);
  if (!action) return;
  if (state.phase === "title") {
    if (action.kind === "confirm" || action.kind === "end-day") runAction({ kind: "start" });
    return;
  }
  if (state.phase === "won" || state.phase === "lost") {
    if (action.kind === "restart" || action.kind === "confirm") runAction({ kind: "restart" });
    return;
  }
  if (action.kind === "confirm") {
    runAction({ kind: "sell" });
    return;
  }
  if (action.kind === "escape") {
    state.tool = "hoe";
    return;
  }
  runAction(action);
});

function drawFrame(time) {
  const now = state.shot ? state.shotTime : time;
  ctx.clearRect(0, 0, LAYOUT.width, LAYOUT.height);
  ui.hotspots.clear();
  drawScene(ctx, state, ui, now);
  drawTopBar(ctx, state, ui.hotspots);
  drawSidePanel(ctx, state, ui.hotspots);
  drawBottomBar(ctx, state);
  if (state.phase === "title") drawTitleOverlay(ctx, state, ui.hotspots, now);
  if (state.phase === "won" || state.phase === "lost") drawEndOverlay(ctx, state, ui.hotspots);
  drawCursor(ctx, state, ui, now);
  framesDrawn += 1;
  if (state.shot && framesDrawn === 2) window.__shotReady = true;
}

function loop(time) {
  drawFrame(time);
  requestAnimationFrame(loop);
}

canvas.style.cursor = "none";
requestAnimationFrame(loop);

// Handy for a quick smoke test from the console or a driver.
window.__sunpatch = {
  get state() {
    return state;
  },
  newGame() {
    state = newGame();
  },
};
