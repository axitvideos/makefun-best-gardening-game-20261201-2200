// Sunpatch Garden — keyboard and mouse.
// The canvas is 1280x720 inside; this file converts page coordinates into
// garden coordinates, tracks the hover plot, and owns the hotspot list
// the HUD rebuilds every frame (hotspots are re-registered on each draw).

import { CROPS } from "./config.js";
import { LAYOUT, plotAt } from "./render.js";

export function makeHotspots() {
  const list = [];
  return {
    list,
    clear() {
      list.length = 0;
    },
    add(x, y, w, h, action) {
      list.push({ x, y, w, h, action });
    },
    // Last registered wins: overlays register after the panels beneath them.
    at(x, y) {
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const spot = list[i];
        if (x >= spot.x && x < spot.x + spot.w && y >= spot.y && y < spot.y + spot.h) {
          return spot.action;
        }
      }
      return null;
    },
  };
}

export function makeUi(canvas) {
  const ui = {
    mouse: { x: LAYOUT.width / 2, y: LAYOUT.height / 2, down: false, inside: false },
    hoverPlot: -1,
    hotspots: makeHotspots(),
  };

  function toGarden(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LAYOUT.width / rect.width;
    const scaleY = LAYOUT.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("mousemove", (event) => {
    const pos = toGarden(event);
    ui.mouse.x = pos.x;
    ui.mouse.y = pos.y;
    ui.mouse.inside = true;
    ui.hoverPlot = plotAt(pos.x, pos.y);
  });

  canvas.addEventListener("mousedown", (event) => {
    const pos = toGarden(event);
    ui.mouse.x = pos.x;
    ui.mouse.y = pos.y;
    ui.mouse.down = true;
    ui.mouse.inside = true;
    ui.hoverPlot = plotAt(pos.x, pos.y);
  });

  window.addEventListener("mouseup", () => {
    ui.mouse.down = false;
  });

  canvas.addEventListener("mouseleave", () => {
    ui.mouse.inside = false;
    ui.hoverPlot = -1;
  });

  return ui;
}

// One keyboard event -> a semantic action the game loop handles.
export function keyAction(event) {
  const key = event.key;
  if (key >= "1" && key <= "5") {
    return { kind: "seed", cropId: CROPS[Number(key) - 1].id };
  }
  switch (key.toLowerCase()) {
    case "h":
      return { kind: "tool", tool: "hoe" };
    case "w":
      return { kind: "tool", tool: "water" };
    case " ":
    case "n":
      return { kind: "end-day" };
    case "enter":
      return { kind: "confirm" };
    case "m":
      return { kind: "mute" };
    case "r":
      return { kind: "restart" };
    case "escape":
      return { kind: "escape" };
    default:
      return null;
  }
}
