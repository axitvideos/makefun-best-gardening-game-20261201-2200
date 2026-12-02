// Sunpatch Garden — the interface around the garden: top bar, side panel
// (season calendar, seed and harvest inventory, tools), bottom hints,
// and the title / end-of-season overlays. All hit areas it draws are
// registered as hotspots, so input.js can answer clicks on them.

import {
  CROPS,
  DAYS_TOTAL,
  GOAL_EARNED,
  SEASONS,
  WEATHER,
  dayInSeason,
  isInSeason,
  matureDays,
  seasonOf,
  sellPrice,
} from "./config.js";
import { basketCount, basketValue, weatherToday, weatherTomorrow } from "./world.js";
import { LAYOUT } from "./render.js";

const INK = "#3a2f1d";
const PANEL = "rgba(255, 251, 235, 0.96)";
const PANEL_EDGE = "#d8c49a";
const ACCENT = "#2e7d32";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function button(ctx, hot, x, y, w, h, label, active, disabled) {
  ctx.fillStyle = disabled ? "#cfc8b8" : active ? "#2e7d32" : "#fffdf4";
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = active ? "#1b5e20" : PANEL_EDGE;
  ctx.lineWidth = active ? 3 : 2;
  ctx.stroke();
  ctx.fillStyle = disabled ? "#8a8272" : active ? "#ffffff" : INK;
  ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = "alphabetic";
  return hot;
}

export function drawTopBar(ctx, state, hot) {
  const season = seasonOf(state.day);
  const weather = WEATHER[weatherToday(state)];
  ctx.fillStyle = "rgba(28, 48, 24, 0.88)";
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.topH);
  ctx.fillStyle = season.color;
  ctx.fillRect(0, LAYOUT.topH - 5, LAYOUT.width, 5);

  ctx.textAlign = "left";
  ctx.fillStyle = "#fff8e1";
  ctx.font = "bold 26px 'Trebuchet MS', sans-serif";
  ctx.fillText("🌱 Sunpatch Garden", 20, 34);
  ctx.font = "15px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = "#d7e8c8";
  ctx.fillText(
    `Day ${state.day} / ${DAYS_TOTAL}  ·  ${season.name} (day ${dayInSeason(state.day)} of 7)  ·  ${weather.icon} ${weather.label}`,
    20,
    58,
  );

  // Gold and the road to 2,000: coin, then the earned line, then the bar
  // below it, so the bar never paints over its own label.
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffe98c";
  ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
  ctx.fillText(`🪙 ${state.gold}g`, 830, 30);
  ctx.fillStyle = "#fff8e1";
  ctx.font = "13px 'Trebuchet MS', sans-serif";
  ctx.fillText(`Earned ${state.earned}g / ${GOAL_EARNED}g`, 830, 52);
  const barX = 640;
  const barW = 180;
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  roundRect(ctx, barX, 58, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = "#f2b705";
  const fill = Math.min(1, state.earned / GOAL_EARNED);
  if (fill > 0) {
    roundRect(ctx, barX, 58, barW * fill, 8, 4);
    ctx.fill();
  }

  button(ctx, hot, 880, 14, 150, 40, "⏭  End Day  (Space)", false, false);
  hot.add(880, 14, 150, 40, { kind: "end-day" });
  button(ctx, hot, 1044, 14, 110, 40, state.muted ? "🔇 Muted" : "🔊 Sound", false, false);
  hot.add(1044, 14, 110, 40, { kind: "mute" });
}

function drawCalendar(ctx, state) {
  const px = LAYOUT.panel.x;
  const py = LAYOUT.panel.y;
  ctx.fillStyle = INK;
  ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("📅 Season Calendar", px + 14, py + 24);
  const cellW = 44;
  const cellH = 24;
  const gap = 4;
  const x0 = px + 16;
  const y0 = py + 36;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    ctx.fillStyle = season.color;
    ctx.font = "bold 11px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "left";
    const label = season.name.slice(0, 2).toUpperCase();
    ctx.fillText(label, px + 16, y0 + s * (cellH + gap) + 16);
    for (let d = 0; d < 7; d += 1) {
      const day = s * 7 + d + 1;
      const cx = x0 + 30 + d * (cellW + gap);
      const cy = y0 + s * (cellH + gap);
      ctx.fillStyle = day < state.day ? "rgba(0,0,0,0.10)" : season.color;
      if (day === state.day) ctx.fillStyle = "#f2b705";
      roundRect(ctx, cx, cy, cellW, cellH, 5);
      ctx.fill();
      if (day === state.day) {
        ctx.strokeStyle = "#7a5b00";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = day < state.day ? "#9a8f7a" : "#ffffff";
      ctx.font = "bold 12px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(day), cx + cellW / 2, cy + 16);
    }
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#6b5d43";
  ctx.font = "12px 'Trebuchet MS', sans-serif";
  ctx.fillText(seasonOf(state.day).note, px + 14, y0 + 4 * (cellH + gap) + 18);
}

function drawWeatherLine(ctx, state, y) {
  const px = LAYOUT.panel.x;
  const today = WEATHER[weatherToday(state)];
  const tomorrow = weatherTomorrow(state);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "14px 'Trebuchet MS', sans-serif";
  let todayLine = `Today: ${today.icon} ${today.label}`;
  if (today.water) todayLine += " — rain waters every bed!";
  ctx.fillText(todayLine, px + 14, y);
  if (tomorrow) {
    const next = WEATHER[tomorrow];
    ctx.fillStyle = "#6b5d43";
    ctx.fillText(`Tomorrow: ${next.icon} ${next.label}`, px + 14, y + 18);
  }
}

function drawTools(ctx, state, hot, y) {
  const px = LAYOUT.panel.x;
  ctx.fillStyle = INK;
  ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("🧰 Tools", px + 14, y);
  const tools = [
    { tool: "hoe", label: "⛏ Hoe  (H)", w: 108 },
    { tool: "water", label: "🚿 Water  (W)", w: 128 },
    { tool: "seed", label: "🌱 Seeds  (1–5)", w: 116 },
  ];
  let tx = px + 14;
  for (const entry of tools) {
    button(ctx, hot, tx, y + 10, entry.w, 38, entry.label, state.tool === entry.tool, false);
    hot.add(tx, y + 10, entry.w, 38, { kind: "tool", tool: entry.tool });
    tx += entry.w + 8;
  }
}

function drawSeeds(ctx, state, hot, y) {
  const px = LAYOUT.panel.x;
  ctx.fillStyle = INK;
  ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("🌾 Seed Inventory — click a row to plant it", px + 14, y);
  let ry = y + 10;
  for (let i = 0; i < CROPS.length; i += 1) {
    const crop = CROPS[i];
    const selected = state.tool === "seed" && state.selectedCrop === crop.id;
    const inSeason = isInSeason(crop, state.day);
    ctx.fillStyle = selected ? "#e3f2d5" : i % 2 === 0 ? "#fffdf4" : "#f7f0dc";
    roundRect(ctx, px + 10, ry, 356, 36, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(px + 28, ry + 18, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + 28, ry + 18, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(crop.name, px + 44, ry + 15);
    ctx.fillStyle = "#6b5d43";
    ctx.font = "12px 'Trebuchet MS', sans-serif";
    const days = matureDays(crop, state.day);
    ctx.fillText(
      `${crop.cost}g · ${days}d · ${crop.season === "All" ? "any season" : crop.season}${inSeason && crop.season !== "All" ? " ★" : ""} · sells ${sellPrice(crop, state.day)}g`,
      px + 44,
      ry + 30,
    );
    ctx.fillStyle = INK;
    ctx.font = "bold 15px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`×${state.seeds[crop.id]}`, px + 312, ry + 22);
    button(ctx, hot, px + 322, ry + 5, 36, 26, "+1", false, state.gold < crop.cost);
    hot.add(px + 322, ry + 5, 36, 26, { kind: "buy", cropId: crop.id });
    hot.add(px + 10, ry, 308, 36, { kind: "seed", cropId: crop.id });
    ry += 38;
  }
}

function drawBasket(ctx, state, hot, y) {
  const px = LAYOUT.panel.x;
  ctx.fillStyle = INK;
  ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("🧺 Harvest Basket", px + 14, y);
  const parts = [];
  for (const crop of CROPS) {
    const count = state.basket[crop.id];
    if (count > 0) parts.push(`${crop.short} ×${count}`);
  }
  ctx.fillStyle = "#6b5d43";
  ctx.font = "13px 'Trebuchet MS', sans-serif";
  ctx.fillText(parts.length > 0 ? parts.join("   ·   ") : "Nothing harvested yet — ripe crops glow gold.", px + 14, y + 22);
  const value = basketValue(state);
  const hasAny = basketCount(state) > 0;
  button(ctx, hot, px + 14, y + 32, 200, 38, `💰 Sell Basket — ${value}g  (Enter)`, false, !hasAny);
  hot.add(px + 14, y + 32, 200, 38, { kind: "sell" });
}

export function drawSidePanel(ctx, state, hot) {
  const p = LAYOUT.panel;
  ctx.fillStyle = PANEL;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawCalendar(ctx, state);
  drawWeatherLine(ctx, state, p.y + 176);
  drawTools(ctx, state, hot, p.y + 208);
  drawSeeds(ctx, state, hot, p.y + 272);
  drawBasket(ctx, state, hot, p.y + 490);
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = "rgba(28, 48, 24, 0.88)";
  ctx.fillRect(0, LAYOUT.bottomY, LAYOUT.width, LAYOUT.height - LAYOUT.bottomY);
  let hint = "";
  if (state.tool === "hoe") hint = "Hoe: click untilled soil to till it · click weeds or withered crops to clear them.";
  if (state.tool === "water") hint = "Watering can: click a planted bed to water it — wet soil grows the crop overnight.";
  if (state.tool === "seed") {
    const crop = CROPS.find((c) => c.id === state.selectedCrop);
    hint = `Seeds: click a tilled empty bed to plant ${crop.name} · buy more with +1 · ripe crops harvest on click.`;
  }
  ctx.fillStyle = "#e8f5d8";
  ctx.font = "14px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(hint, 20, LAYOUT.bottomY + 26);
  ctx.fillStyle = "#b9cba4";
  ctx.font = "13px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("1–5 seeds · H hoe · W water · Space end day · M mute", 1260, LAYOUT.bottomY + 26);
  if (state.toast) {
    ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
    const w = ctx.measureText(state.toast).width + 28;
    ctx.fillStyle = "rgba(20, 32, 16, 0.85)";
    roundRect(ctx, (LAYOUT.width - w) / 2, LAYOUT.bottomY - 44, w, 32, 16);
    ctx.fill();
    ctx.fillStyle = "#ffe98c";
    ctx.textAlign = "center";
    ctx.fillText(state.toast, LAYOUT.width / 2, LAYOUT.bottomY - 22);
  }
}

function overlayPanel(ctx, w, h) {
  ctx.fillStyle = "rgba(16, 28, 14, 0.55)";
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
  const x = (LAYOUT.width - w) / 2;
  const y = (LAYOUT.height - h) / 2;
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = "#b8934a";
  ctx.lineWidth = 3;
  ctx.stroke();
  return { x, y, w, h };
}

export function drawTitleOverlay(ctx, state, hot, time) {
  const p = overlayPanel(ctx, 680, 470);
  ctx.textAlign = "center";
  ctx.fillStyle = ACCENT;
  ctx.font = "bold 54px 'Trebuchet MS', sans-serif";
  ctx.fillText("🌻 Sunpatch Garden", LAYOUT.width / 2, p.y + 78);
  ctx.fillStyle = INK;
  ctx.font = "18px 'Trebuchet MS', sans-serif";
  ctx.fillText("A 28-day garden in four seasons.", LAYOUT.width / 2, p.y + 116);
  ctx.fillStyle = "#6b5d43";
  ctx.font = "15px 'Trebuchet MS', sans-serif";
  const lines = [
    "Till 24 beds, plant 5 original crops, and keep them watered.",
    "Each crop loves one season: there it grows faster and sells for more.",
    "Rain waters everything for free. Weeds creep in overnight.",
    "Ripe crops left too long wither — harvest in time!",
  ];
  lines.forEach((line, i) => ctx.fillText(line, LAYOUT.width / 2, p.y + 152 + i * 26));
  ctx.fillStyle = "#b25a1e";
  ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
  ctx.fillText("Goal: earn 2,000 gold before Day 28 ends.", LAYOUT.width / 2, p.y + 288);
  ctx.fillStyle = INK;
  ctx.font = "15px 'Trebuchet MS', sans-serif";
  ctx.fillText("Mouse to plant, water and harvest  ·  1–5 seeds  ·  H hoe  ·  W water  ·  Space end day", LAYOUT.width / 2, p.y + 330);
  const pulse = 0.6 + 0.4 * Math.sin(time / 350);
  ctx.fillStyle = `rgba(46, 125, 50, ${pulse})`;
  ctx.font = "bold 22px 'Trebuchet MS', sans-serif";
  ctx.fillText("▶  Click or press Enter to start  ◀", LAYOUT.width / 2, p.y + 396);
  ctx.fillStyle = "#6b5d43";
  ctx.font = "13px 'Trebuchet MS', sans-serif";
  ctx.fillText("Original game · art, sounds and names made for this garden · no network needed", LAYOUT.width / 2, p.y + 432);
  hot.add(0, 0, LAYOUT.width, LAYOUT.height, { kind: "start" });
}

export function drawEndOverlay(ctx, state, hot) {
  const won = state.phase === "won";
  const p = overlayPanel(ctx, 620, 400);
  ctx.textAlign = "center";
  ctx.fillStyle = won ? ACCENT : "#b25a1e";
  ctx.font = "bold 40px 'Trebuchet MS', sans-serif";
  ctx.fillText(won ? "🎉 Harvest Goal Reached!" : "🍂 The Season Is Over", LAYOUT.width / 2, p.y + 66);
  ctx.fillStyle = INK;
  ctx.font = "18px 'Trebuchet MS', sans-serif";
  ctx.fillText(
    won
      ? `You earned ${state.earned}g — the garden paid off!`
      : `You earned ${state.earned}g of the ${GOAL_EARNED}g goal. So close — the soil remembers.`,
    LAYOUT.width / 2,
    p.y + 108,
  );
  const rows = [
    ["Crops planted", state.stats.planted],
    ["Crops harvested", state.stats.harvested],
    ["Crops sold", state.stats.sold],
    ["Gold in hand", `${state.gold}g`],
  ];
  ctx.font = "16px 'Trebuchet MS', sans-serif";
  rows.forEach((row, i) => {
    const y = p.y + 152 + i * 30;
    ctx.textAlign = "right";
    ctx.fillStyle = "#6b5d43";
    ctx.fillText(row[0], LAYOUT.width / 2 - 20, y);
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
    ctx.fillText(String(row[1]), LAYOUT.width / 2 + 20, y);
    ctx.font = "16px 'Trebuchet MS', sans-serif";
  });
  ctx.fillStyle = "#6b5d43";
  ctx.font = "15px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Press R to plant a new garden.", LAYOUT.width / 2, p.y + 320);
  hot.add(0, 0, LAYOUT.width, LAYOUT.height, { kind: "restart" });
}
