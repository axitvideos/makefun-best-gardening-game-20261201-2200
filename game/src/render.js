// Sunpatch Garden — everything the garden itself looks like.
// Sky, soil, fences, crops at every stage, and the tool in the player's hand.
// Interface panels live in hud.js; this file only draws the world.

import { PLOT_COLS, PLOT_ROWS, cropById, seasonOf } from "./config.js";
import { hashString, makeRng } from "./rng.js";
import { growthStage } from "./world.js";

export const LAYOUT = {
  width: 1280,
  height: 720,
  topH: 72,
  bottomY: 656,
  garden: { x: 20, y: 84, w: 856, h: 564 },
  plot: { w: 128, h: 118, gapX: 14, gapY: 12, x0: 24, y0: 92 },
  panel: { x: 888, y: 84, w: 376, h: 564 },
};

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  const p = LAYOUT.plot;
  return {
    x: p.x0 + col * (p.w + p.gapX),
    y: p.y0 + row * (p.h + p.gapY),
    w: p.w,
    h: p.h,
  };
}

export function plotAt(x, y) {
  const p = LAYOUT.plot;
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function sparkle(ctx, x, y, size, time, phase) {
  const pulse = 0.55 + 0.45 * Math.sin(time / 350 + phase);
  const s = size * pulse;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = `rgba(255, 236, 140, ${0.65 + 0.35 * pulse})`;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

// One crop plant, drawn at (cx, baseY) on its plot, stage 0..3.
export function drawCrop(ctx, crop, stage, cx, baseY, scale, time, seedText) {
  const rng = makeRng(hashString(seedText || crop.id));
  const sway = Math.sin(time / 900 + rng.next() * 6) * 1.5;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  ctx.scale(scale, scale);
  const leafC = crop.leaf;
  const darkC = crop.leafDark;
  const fruitC = crop.fruit;
  if (stage === 0) {
    leaf(ctx, -5, -4, 12, -0.5, leafC);
    leaf(ctx, 5, -4, 12, 0.5, leafC);
  } else if (stage === 1) {
    leaf(ctx, -9, -6, 16, -0.7, leafC);
    leaf(ctx, 0, -9, 18, 0, darkC);
    leaf(ctx, 9, -6, 16, 0.7, leafC);
  } else if (stage === 2) {
    if (crop.id === "carrot") {
      for (let i = -2; i <= 2; i += 1) {
        leaf(ctx, i * 6, -14, 26, i * 0.28, i % 2 === 0 ? leafC : darkC);
      }
    } else if (crop.id === "moonmelon") {
      ctx.strokeStyle = darkC;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-14, -8, 16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.arc(14, -8, 16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      leaf(ctx, -16, -12, 18, -0.8, leafC);
      leaf(ctx, 16, -12, 18, 0.8, leafC);
      leaf(ctx, 0, -16, 20, 0, darkC);
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -4, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === "starleek") {
      for (let i = -2; i <= 2; i += 1) {
        leaf(ctx, i * 7, -18, 34, i * 0.16, i % 2 === 0 ? leafC : darkC);
      }
    } else if (crop.id === "cloudbean") {
      ctx.strokeStyle = darkC;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-16, -30);
      ctx.moveTo(12, 0);
      ctx.lineTo(16, -30);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34);
      ctx.stroke();
      leaf(ctx, -14, -18, 16, -0.6, leafC);
      leaf(ctx, 14, -18, 16, 0.6, leafC);
      leaf(ctx, 0, -22, 16, 0, leafC);
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(-8, -28, 3, 0, Math.PI * 2);
      ctx.arc(9, -30, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = leafC;
      ctx.beginPath();
      ctx.arc(-10, -10, 13, 0, Math.PI * 2);
      ctx.arc(10, -12, 13, 0, Math.PI * 2);
      ctx.arc(0, -18, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(-10, -12, 3, 0, Math.PI * 2);
      ctx.arc(11, -14, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mature: a golden ring on the soil, the full plant, visible fruit.
    ctx.strokeStyle = "rgba(242, 183, 5, 0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, 30, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (crop.id === "carrot") {
      for (let i = -3; i <= 3; i += 1) {
        leaf(ctx, i * 6, -18, 32, i * 0.24, i % 2 === 0 ? leafC : darkC);
      }
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(10, -2);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.arc(-16, -6, 4, 0, Math.PI * 2);
      ctx.arc(16, -6, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === "moonmelon") {
      ctx.strokeStyle = darkC;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-18, -10, 20, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(18, -10, 20, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      leaf(ctx, -20, -16, 22, -0.8, leafC);
      leaf(ctx, 20, -16, 22, 0.8, leafC);
      leaf(ctx, 0, -22, 24, 0, darkC);
      ctx.fillStyle = fruitC;
      ctx.strokeStyle = fruitC;
      ctx.beginPath();
      ctx.arc(0, -2, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(90, 120, 60, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, 10, 0, Math.PI * 2);
      ctx.stroke();
    } else if (crop.id === "starleek") {
      for (let i = -3; i <= 3; i += 1) {
        leaf(ctx, i * 7, -24, 44, i * 0.14, i % 2 === 0 ? leafC : darkC);
      }
      ctx.fillStyle = fruitC;
      ctx.beginPath();
      ctx.ellipse(0, -2, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === "cloudbean") {
      ctx.strokeStyle = darkC;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-22, -42);
      ctx.moveTo(16, 0);
      ctx.lineTo(22, -42);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -48);
      ctx.stroke();
      leaf(ctx, -18, -24, 20, -0.6, leafC);
      leaf(ctx, 18, -24, 20, 0.6, leafC);
      leaf(ctx, 0, -30, 20, 0, leafC);
      ctx.fillStyle = fruitC;
      for (const [px, py] of [[-14, -34], [14, -36], [-6, -44], [8, -42]]) {
        ctx.beginPath();
        ctx.ellipse(px, py, 4, 8, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = leafC;
      ctx.beginPath();
      ctx.arc(-14, -12, 16, 0, Math.PI * 2);
      ctx.arc(14, -14, 16, 0, Math.PI * 2);
      ctx.arc(0, -22, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruitC;
      for (const [px, py] of [[-14, -14], [13, -16], [0, -26], [-4, -8], [8, -6]]) {
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    sparkle(ctx, -26, -34, 7, time, 0);
    sparkle(ctx, 26, -28, 6, time, 2);
  }
  ctx.restore();
}

function drawWithered(ctx, cx, baseY) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = "#8a6b3f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-16, -16, -8, -26);
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2, -18, 8, -24);
  ctx.moveTo(12, 0);
  ctx.quadraticCurveTo(18, -14, 12, -22);
  ctx.stroke();
  ctx.restore();
}

function drawWeed(ctx, cx, baseY) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.strokeStyle = "#3f6b2f";
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, 0);
    ctx.quadraticCurveTo(i * 7, -16, i * 10, -24 - Math.abs(i));
    ctx.stroke();
  }
  ctx.fillStyle = "#9b59b6";
  ctx.beginPath();
  ctx.arc(0, -26, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWateringCan(ctx, x, y, scale, pouring, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(pouring ? -0.35 : -0.12);
  ctx.fillStyle = "#2e86ab";
  roundRect(ctx, -16, -12, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = "#256d8a";
  ctx.fillRect(-16, -12, 30, 6);
  ctx.strokeStyle = "#256d8a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -14);
  ctx.lineTo(34, -8);
  ctx.lineTo(16, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-28, -8, -26, 4);
  ctx.stroke();
  ctx.fillStyle = "#f2b705";
  ctx.beginPath();
  ctx.arc(34, -8, 4, 0, Math.PI * 2);
  ctx.fill();
  if (pouring) {
    ctx.fillStyle = "rgba(120, 190, 235, 0.9)";
    for (let i = 0; i < 5; i += 1) {
      const drop = ((time / 90 + i * 13) % 34);
      ctx.beginPath();
      ctx.arc(36 + i * 2, -2 + drop, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawHoe(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.5);
  ctx.strokeStyle = "#8a6b3f";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.fillStyle = "#b8c4cc";
  ctx.beginPath();
  ctx.moveTo(-2, -20);
  ctx.lineTo(16, -12);
  ctx.lineTo(14, -4);
  ctx.lineTo(-2, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSeedPacket(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.15);
  ctx.fillStyle = "#f7f3e3";
  roundRect(ctx, -13, -16, 26, 32, 4);
  ctx.fill();
  ctx.strokeStyle = "#c9b896";
  ctx.lineWidth = 2;
  roundRect(ctx, -13, -16, 26, 32, 4);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SEED", 0, 12);
  ctx.restore();
}

function drawSky(ctx, state, time) {
  const season = seasonOf(state.day);
  const g = LAYOUT.garden;
  const grad = ctx.createLinearGradient(0, 0, 0, LAYOUT.height);
  grad.addColorStop(0, season.skyTop);
  grad.addColorStop(0.55, season.skyBottom);
  grad.addColorStop(0.56, season.ground);
  grad.addColorStop(1, season.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);

  // Sun, high in the garden sky.
  ctx.fillStyle = season.name === "Winter" ? "#fff7d6" : "#ffd94a";
  ctx.beginPath();
  ctx.arc(820, 46, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 217, 74, 0.25)";
  ctx.beginPath();
  ctx.arc(820, 46, 34, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds.
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 3; i += 1) {
    const speed = 6 + i * 3;
    const baseX = 120 + i * 300;
    const cx = ((baseX + time / 1000 * speed) % 900) + 40;
    const cy = 30 + i * 14;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 30, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 28, cy + 5, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlot(ctx, state, index, time, ui) {
  const plot = state.plots[index];
  const r = plotRect(index);
  const rng = makeRng(hashString(`plot-${index}`));
  ctx.save();
  if (!plot.tilled) {
    ctx.fillStyle = "rgba(90, 140, 70, 0.55)";
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    for (let i = 0; i < 5; i += 1) {
      const gx = r.x + 14 + rng.next() * (r.w - 28);
      const gy = r.y + 16 + rng.next() * (r.h - 32);
      ctx.beginPath();
      ctx.arc(gx, gy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 9);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const wet = plot.water > 0;
    ctx.fillStyle = wet ? "#5d3a1e" : "#7a4a26";
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = wet ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.18)";
    ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f += 1) {
      const fy = r.y + (r.h / 4) * f;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    if (wet) {
      ctx.fillStyle = "rgba(140, 200, 240, 0.85)";
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16, r.y + 14, 3.5, 0, Math.PI * 2);
      ctx.arc(r.x + r.w - 26, r.y + 20, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 26;
  if (plot.weed) drawWeed(ctx, cx, baseY);
  if (plot.withered) {
    drawWithered(ctx, cx, baseY);
  } else if (plot.cropId) {
    const crop = cropById(plot.cropId);
    const stage = growthStage(state, plot);
    drawCrop(ctx, crop, stage, cx, baseY, 1, time, `crop-${index}`);
    if (stage === 3) {
      ctx.fillStyle = "rgba(60, 40, 10, 0.85)";
      roundRect(ctx, cx - 34, r.y + 8, 68, 18, 9);
      ctx.fill();
      ctx.fillStyle = "#ffe98c";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("READY!", cx, r.y + 21);
    }
  }

  // Hover ring for the plot under the cursor.
  if (ui && ui.hoverPlot === index) {
    ctx.strokeStyle = state.tool === "water" ? "#7ecbf2" : "#ffe98c";
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 13);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScene(ctx, state, ui, time) {
  drawSky(ctx, state, time);
  const g = LAYOUT.garden;

  // Wooden fence around the beds.
  ctx.fillStyle = "#8a6b3f";
  ctx.fillRect(g.x - 6, g.y - 10, g.w + 12, 8);
  ctx.fillRect(g.x - 6, g.y + g.h + 2, g.w + 12, 8);
  for (let i = 0; i <= 6; i += 1) {
    const fx = g.x - 6 + (i * (g.w + 12)) / 6;
    ctx.fillRect(fx - 4, g.y - 16, 8, 20);
    ctx.fillRect(fx - 4, g.y + g.h - 4, 8, 20);
  }

  for (let i = 0; i < state.plots.length; i += 1) {
    drawPlot(ctx, state, i, time, ui);
  }
}

function drawPointer(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#222222";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(5, 13);
  ctx.lineTo(8, 19);
  ctx.lineTo(11, 17);
  ctx.lineTo(8, 11);
  ctx.lineTo(13, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// The cursor, drawn last so it sits above every panel and overlay.
// Over the beds the player holds the active tool; anywhere else (panel,
// buttons, title screen) the hand is a plain pointer, so it never vanishes.
export function drawCursor(ctx, state, ui, time) {
  if (!ui || !ui.mouse || !ui.mouse.inside) return;
  const g = LAYOUT.garden;
  const { x, y } = ui.mouse;
  const overGarden = x > g.x && x < g.x + g.w && y > g.y && y < g.y + g.h;
  if (state.phase === "play" && overGarden) {
    if (state.tool === "water") {
      drawWateringCan(ctx, x, y - 18, 1.15, ui.mouse.down, time);
    } else if (state.tool === "seed") {
      const crop = cropById(state.selectedCrop);
      drawSeedPacket(ctx, x, y - 16, 1.1, crop.leaf);
    } else {
      drawHoe(ctx, x, y - 14, 1.1);
    }
    return;
  }
  drawPointer(ctx, x, y);
}
