// Rendering for Sunpatch Hollow: everything the player sees, drawn on one canvas.
// One job: turn the state into a picture. Hit zones are built here too, so the
// mouse code and the picture can never disagree about where a button is.
import {
  CALENDAR, CANVAS_HEIGHT, CANVAS_WIDTH, COLS, ENDDAY, GARDEN, PALETTE, PANEL_LEFT,
  PANEL_RIGHT, ROWS, TOPBAR,
} from './config.js';
import { CROPS, CROP_ORDER, growthStage, isMature } from './crops.js';
import { basketValue, currentStarCrop, seasonStars } from './economy.js';
import { drawPlant, drawWeed } from './plants.js';
import { dayInSeason, isFestivalDay, seasonOf, SEASONS, WEATHERS } from './seasons.js';

export function plotRect(row, col) {
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || '600'} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

/** Every clickable rectangle, rebuilt from the same numbers the drawing uses. */
export function hitZones() {
  const zones = { seeds: [], seedBuy: [], tools: {}, plots: [], well: null, sell: null, compostBuy: null, endDay: null, dismiss: null, keepPlaying: null, mute: null };
  const rowY0 = 100;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const y = rowY0 + i * 52;
    zones.seeds.push({ x: PANEL_LEFT.x + 8, y, w: 138, h: 46, crop: CROP_ORDER[i] });
    zones.seedBuy.push({ x: PANEL_LEFT.x + 150, y: y + 6, w: 36, h: 34, crop: CROP_ORDER[i] });
  }
  const toolY = 436;
  const toolNames = ['seed', 'can', 'hand', 'trowel', 'compost'];
  toolNames.forEach((name, i) => {
    zones.tools[name] = { x: PANEL_LEFT.x + 8 + i * 38, y: toolY, w: 34, h: 42 };
  });
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const p = plotRect(r, c);
      zones.plots.push({ ...p, index: r * COLS + c });
    }
  }
  zones.well = { x: PANEL_RIGHT.x + 10, y: 352, w: PANEL_RIGHT.w - 20, h: 58 };
  zones.sell = { x: PANEL_RIGHT.x + 10, y: 288, w: PANEL_RIGHT.w - 20, h: 40 };
  zones.compostBuy = { x: PANEL_LEFT.x + 8, y: 492, w: PANEL_LEFT.w - 16, h: 34 };
  zones.endDay = { ...ENDDAY };
  zones.dismiss = { x: 440, y: 452, w: 400, h: 48 };
  zones.keepPlaying = { x: 440, y: 452, w: 400, h: 48 };
  zones.mute = { x: CANVAS_WIDTH - 44, y: 10, w: 34, h: 34 };
  return zones;
}

function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export { pointIn };

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(TOPBAR.x, TOPBAR.y, TOPBAR.w, TOPBAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOPBAR.h - 2, TOPBAR.w, 2);
  text(ctx, '☀ Sunpatch Hollow', 16, 36, 24, PALETTE.ink, '800');
  const season = seasonOf(state.day);
  const weather = WEATHERS[state.weather];
  text(ctx, `${season.name} · Day ${dayInSeason(state.day)} of 7`, 300, 35, 20, PALETTE.ink, '700');
  text(ctx, `${weather.icon} ${weather.label}${isFestivalDay(state.day) ? ' · ★ Festival!' : ''}`, 560, 35, 18, PALETTE.inkSoft, '600');
  text(ctx, `🪙 ${state.coins}c`, 830, 36, 22, '#8a6d00', '800');
  text(ctx, `earned ${state.earned}c / ${500}c goal`, 930, 35, 16, PALETTE.inkSoft, '600');
  // Goal progress bar.
  const gx = 930;
  const gw = 250;
  rr(ctx, gx, 42, gw, 6, 3);
  ctx.fillStyle = '#e3d9bd';
  ctx.fill();
  rr(ctx, gx, 42, Math.min(gw, (gw * state.earned) / 500), 6, 3);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', 1240, 34, 18, PALETTE.inkSoft, '600');
}

function drawSeedPouch(ctx, state) {
  const z = hitZones();
  panel(ctx, PANEL_LEFT.x, PANEL_LEFT.y, PANEL_LEFT.w, PANEL_LEFT.h);
  text(ctx, '🌱 Seed Pouch', PANEL_LEFT.x + 12, 90, 17, PALETTE.ink, '800');
  const star = currentStarCrop(state.day);
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const row = z.seeds[i];
    const buy = z.seedBuy[i];
    const selected = state.selectedTool === 'seed' && state.selectedSeed === id;
    rr(ctx, row.x, row.y, row.w + 40, row.h, 8);
    ctx.fillStyle = selected ? '#ffe9b8' : i % 2 === 0 ? '#fffdf4' : '#fbf3dd';
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Mini plant icon.
    drawPlant(ctx, id, 1, row.x + 20, row.y + 38, 34, 0);
    text(ctx, crop.short, row.x + 40, row.y + 20, 14, PALETTE.ink, '700');
    text(ctx, `${crop.seedPrice}c · ×${state.seeds[id] | 0}`, row.x + 40, row.y + 38, 12, PALETTE.inkSoft, '600');
    if (star === id) text(ctx, '★ 2×', row.x + 108, row.y + 20, 12, '#b8860b', '800');
    rr(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fillStyle = state.coins >= crop.seedPrice ? '#8fce6e' : '#cbbf9f';
    ctx.fill();
    text(ctx, '+1', buy.x + 18, buy.y + 22, 13, '#ffffff', '800', 'center');
  }
  text(ctx, 'Tools — click or press a key', PANEL_LEFT.x + 12, 430, 13, PALETTE.inkSoft, '700');
  const tools = [
    ['seed', '🌱', 'Seed'], ['can', '💧', 'Can'], ['hand', '✋', 'Hand'],
    ['trowel', '🥄', 'Dig'], ['compost', '🍂', 'Feed'],
  ];
  for (const [name, icon, label] of tools) {
    const b = z.tools[name];
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = state.selectedTool === name ? '#ffe9b8' : '#f3ead2';
    ctx.fill();
    if (state.selectedTool === name) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    text(ctx, icon, b.x + 17, b.y + 20, 15, PALETTE.ink, '700', 'center');
    text(ctx, label, b.x + 17, b.y + 36, 9, PALETTE.inkSoft, '700', 'center');
  }
  const cb = z.compostBuy;
  rr(ctx, cb.x, cb.y, cb.w, cb.h, 8);
  ctx.fillStyle = '#d9b380';
  ctx.fill();
  text(ctx, `🍂 Compost ×${state.compost} — buy 4c`, cb.x + 12, cb.y + 22, 13, '#5a3d1a', '700');
  text(ctx, '1–6 seeds · C can · H hand', PANEL_LEFT.x + 12, 548, 11, PALETTE.inkSoft, '600');
}

function drawGarden(ctx, state, time) {
  // Lawn behind the beds.
  rr(ctx, GARDEN.x - 10, GARDEN.y - 10, 866, 488, 16);
  ctx.fillStyle = PALETTE.grass;
  ctx.fill();
  ctx.strokeStyle = PALETTE.grassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  const z = hitZones();
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const index = r * COLS + c;
      const plot = state.plots[index];
      const p = z.plots[index];
      // Bed soil, darker when wet.
      rr(ctx, p.x, p.y, p.w, p.h, 10);
      ctx.fillStyle = plot.moisture >= 45 ? PALETTE.soilWet : PALETTE.soil;
      ctx.fill();
      ctx.strokeStyle = PALETTE.bedEdge;
      ctx.lineWidth = 2;
      ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (const fy of [p.y + 30, p.y + 56, p.y + 82]) {
        ctx.beginPath();
        ctx.moveTo(p.x + 10, fy);
        ctx.lineTo(p.x + p.w - 10, fy);
        ctx.stroke();
      }
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h - 26;
      if (plot.crop !== null) {
        drawPlant(ctx, plot.crop, plot.growth, cx, cy, 92, time / 900);
        if (isMature(plot)) {
          // Golden shimmer on a ready crop.
          ctx.strokeStyle = `rgba(242,183,5,${0.55 + 0.35 * Math.sin(time / 240)})`;
          ctx.lineWidth = 3;
          rr(ctx, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 9);
          ctx.stroke();
          text(ctx, '✓ ready', cx, p.y + 20, 12, '#ffe9a8', '800', 'center');
        }
      }
      if (plot.weed) drawWeed(ctx, p.x + 26, p.y + p.h - 18, 70);
      // Fertility dots.
      for (let f = 0; f < plot.fertility; f += 1) {
        ctx.fillStyle = '#d9b380';
        ctx.beginPath();
        ctx.arc(p.x + 14 + f * 12, p.y + 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Moisture bar.
      const bw = p.w - 20;
      rr(ctx, p.x + 10, p.y + p.h - 12, bw, 6, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fill();
      rr(ctx, p.x + 10, p.y + p.h - 12, (bw * plot.moisture) / 100, 6, 3);
      ctx.fillStyle = PALETTE.water;
      ctx.fill();
      // Hover highlight.
      if (state.hoverPlot === index) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        rr(ctx, p.x + 1, p.y + 1, p.w - 2, p.h - 2, 9);
        ctx.stroke();
      }
    }
  }
  // Water droplets in flight.
  for (const d of state.droplets) {
    ctx.fillStyle = `rgba(63,167,214,${Math.max(0, d.life)})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Harvest sparkles.
  for (const s of state.sparkles) {
    ctx.fillStyle = `rgba(242,183,5,${Math.max(0, s.life)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3 + 3 * (1 - s.life), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRightPanel(ctx, state) {
  const z = hitZones();
  panel(ctx, PANEL_RIGHT.x, PANEL_RIGHT.y, PANEL_RIGHT.w, PANEL_RIGHT.h);
  text(ctx, '🧺 Harvest Basket', PANEL_RIGHT.x + 12, 90, 17, PALETTE.ink, '800');
  let y = 116;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const n = state.basket[id] | 0;
    text(ctx, crop.short, PANEL_RIGHT.x + 14, y, 14, PALETTE.ink, '600');
    text(ctx, `×${n}`, PANEL_RIGHT.x + 150, y, 14, n > 0 ? PALETTE.ink : PALETTE.inkSoft, '700', 'right');
    y += 28;
  }
  const sell = z.sell;
  rr(ctx, sell.x, sell.y, sell.w, sell.h, 9);
  ctx.fillStyle = basketValue(state) > 0 ? PALETTE.accent : '#cbbf9f';
  ctx.fill();
  text(ctx, `Sell all — ${basketValue(state)}c`, sell.x + sell.w / 2, sell.y + 26, 15, '#ffffff', '800', 'center');
  // Well.
  const well = z.well;
  text(ctx, '💧 Well — click to refill can', PANEL_RIGHT.x + 12, 348, 13, PALETTE.inkSoft, '700');
  rr(ctx, well.x, well.y, well.w, well.h, 9);
  ctx.fillStyle = '#cfe8f5';
  ctx.fill();
  ctx.strokeStyle = '#7fb3d5';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i < state.canWater ? PALETTE.water : '#e8e2d2';
    ctx.beginPath();
    ctx.arc(well.x + 18 + i * 20, well.y + 29, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, `Can: ${state.canWater}/8 waterings`, well.x + 10, well.y + 52, 12, '#2f5d7a', '700');
  // Season stars.
  text(ctx, '⭐ Season star crops', PANEL_RIGHT.x + 12, 442, 13, PALETTE.ink, '800');
  const lines = seasonStars().split(' · ');
  let sy = 462;
  for (const line of lines) {
    text(ctx, line, PANEL_RIGHT.x + 14, sy, 12, PALETTE.inkSoft, '600');
    sy += 19;
  }
  text(ctx, 'Star crop sells 2× in its season.', PANEL_RIGHT.x + 12, 546, 11, PALETTE.inkSoft, '600');
}

function drawCalendar(ctx, state) {
  panel(ctx, CALENDAR.x, CALENDAR.y, CALENDAR.w, CALENDAR.h);
  text(ctx, "📅 Season's Calendar", CALENDAR.x + 12, CALENDAR.y + 24, 16, PALETTE.ink, '800');
  const cellW = 30;
  const cellH = 30;
  const x0 = CALENDAR.x + 12;
  const y0 = CALENDAR.y + 36;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const season = SEASONS[s];
    const sx = x0 + s * (7 * cellW + 14);
    text(ctx, season.name, sx, y0 - 4, 12, season.color === '#f2b705' ? '#8a6d00' : PALETTE.inkSoft, '800');
    for (let d = 1; d <= 7; d += 1) {
      const day = s * 7 + d;
      const cx = sx + (d - 1) * cellW;
      const isToday = day === state.day;
      const festival = d === 7;
      rr(ctx, cx, y0, cellW - 4, cellH, 6);
      ctx.fillStyle = isToday ? season.color : festival ? '#ffe9b8' : '#f3ead2';
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      text(ctx, festival ? '★' : String(d), cx + 13, y0 + 21, 14, isToday ? '#ffffff' : PALETTE.ink, '800', 'center');
    }
    // Star crop under each season.
    text(ctx, `★ ${season.starName}`, sx, y0 + cellH + 20, 11, PALETTE.inkSoft, '700');
  }
  text(ctx, '★ = Harvest Festival day — star crop sells double', CALENDAR.x + 12, CALENDAR.y + 118, 12, PALETTE.inkSoft, '600');
  text(ctx, `Year day ${Math.min(state.day, 28)} of 28`, CALENDAR.x + 12, CALENDAR.y + 136, 12, PALETTE.inkSoft, '600');
}

function drawBottomRight(ctx, state) {
  const z = hitZones();
  const b = z.endDay;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = '#5b7c4a';
  ctx.fill();
  ctx.strokeStyle = '#425c36';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌙 End Day  (Space)', b.x + b.w / 2, b.y + 36, 22, '#ffffff', '800', 'center');
  text(ctx, 'Grow the garden overnight', b.x + b.w / 2, b.y + 62, 13, '#dcead2', '600', 'center');
  // Latest log lines.
  const log = state.log.slice(0, 2);
  let ly = b.y + 108;
  for (const line of log) {
    text(ctx, line.length > 52 ? `${line.slice(0, 52)}…` : line, b.x + 4, ly, 13, PALETTE.inkSoft, '600');
    ly += 20;
  }
}

function drawWateringCanCursor(ctx, state) {
  if (state.selectedTool !== 'can' || !state.mouse.inside) return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  // Can body.
  ctx.fillStyle = '#5b8c5a';
  rr(ctx, -16, -12, 34, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#3c5f3b';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout.
  ctx.strokeStyle = '#5b8c5a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(30, 6);
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#3c5f3b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  // Water drops from the spout.
  ctx.fillStyle = PALETTE.water;
  for (const [dx, dy] of [[30, 12], [34, 20], [28, 26]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  text(ctx, 'Watering can — click a bed', x + 36, y + 8, 12, PALETTE.ink, '700');
}

function drawTooltip(ctx, state) {
  if (state.hoverPlot < 0 || !state.mouse.inside) return;
  const plot = state.plots[state.hoverPlot];
  const lines = [];
  if (plot.crop === null) {
    lines.push('Empty bed — plant a seed!');
    lines.push(`Moisture ${plot.moisture}% · Compost ${'●'.repeat(plot.fertility)}${'○'.repeat(3 - plot.fertility)}`);
  } else {
    const crop = CROPS[plot.crop];
    lines.push(`${crop.name} — ${Math.floor(plot.growth * 100)}% grown (stage ${growthStage(plot.growth) + 1}/4)`);
    lines.push(`Moisture ${plot.moisture}% · Compost ${'●'.repeat(plot.fertility)}${'○'.repeat(3 - plot.fertility)}`);
    if (isMature(plot)) lines.push('Ready! Click with ✋ Hand to harvest.');
    else if (plot.moisture < 20) lines.push('Thirsty — water it with the can.');
  }
  if (plot.weed) lines.push('⚠ Weed! Pull it with Hand or Dig.');
  const w = 268;
  const h = 20 + lines.length * 20;
  let x = state.mouse.x + 18;
  let y = state.mouse.y + 14;
  if (x + w > CANVAS_WIDTH - 8) x = state.mouse.x - w - 18;
  if (y + h > CANVAS_HEIGHT - 8) y = state.mouse.y - h - 14;
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(46,42,34,0.92)';
  ctx.fill();
  lines.forEach((line, i) => text(ctx, line, x + 10, y + 24 + i * 20, 13, '#fff8e7', '600'));
}

function drawOvernight(ctx, state) {
  const rep = state.overnight;
  ctx.fillStyle = 'rgba(30,40,25,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  rr(ctx, 400, 130, 480, 370, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `☀ Dawn of Day ${rep.day}`, 640, 176, 26, PALETTE.ink, '800', 'center');
  text(ctx, `${seasonOf(rep.day).name} · ${WEATHERS[state.weather].icon} ${WEATHERS[state.weather].label}`, 640, 206, 16, PALETTE.inkSoft, '700', 'center');
  let y = 248;
  for (const line of rep.lines) {
    text(ctx, `• ${line}`, 440, y, 15, PALETTE.ink, '600');
    y += 28;
  }
  const b = hitZones().dismiss;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = PALETTE.accent;
  ctx.fill();
  text(ctx, 'Start the day', 640, b.y + 31, 18, '#ffffff', '800', 'center');
}

function drawYearDone(ctx, state) {
  ctx.fillStyle = 'rgba(30,40,25,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  rr(ctx, 400, 130, 480, 370, 16);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '🎉 A Year in the Garden!', 640, 176, 26, PALETTE.ink, '800', 'center');
  text(ctx, `You earned ${state.earned} coins in 28 days.`, 640, 216, 17, PALETTE.inkSoft, '700', 'center');
  text(ctx, `Rank: ${state.yearRank}`, 640, 258, 22, '#8a6d00', '800', 'center');
  text(ctx, state.earned >= 500 ? 'The hollow blooms because of you.' : 'Keep gardening — next year, more!', 640, 296, 15, PALETTE.ink, '600', 'center');
  const b = hitZones().keepPlaying;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = '#5b7c4a';
  ctx.fill();
  text(ctx, 'Keep gardening', 640, b.y + 31, 18, '#ffffff', '800', 'center');
}

/** Draw the whole game. `time` is a millisecond clock for sway and shimmer. */
export function render(ctx, state, time) {
  // Sky + lawn.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawTopBar(ctx, state);
  drawSeedPouch(ctx, state);
  drawGarden(ctx, state, time);
  drawRightPanel(ctx, state);
  drawCalendar(ctx, state);
  drawBottomRight(ctx, state);
  drawWateringCanCursor(ctx, state);
  drawTooltip(ctx, state);
  if (state.overnight) drawOvernight(ctx, state);
  else if (state.yearDone) drawYearDone(ctx, state);
}
