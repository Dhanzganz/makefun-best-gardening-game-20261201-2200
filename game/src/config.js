// Shared constants for Sunpatch Hollow: canvas size, garden layout and tuning.
// One job: the numbers every other module agrees on, so a layout tweak lands here.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const COLS = 5;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

// Garden bed geometry (canvas pixels).
export const GARDEN = { x: 214, y: 74, plotW: 158, plotH: 108, gapX: 14, gapY: 12 };
export const PANEL_LEFT = { x: 10, y: 64, w: 194, h: 492 };
export const PANEL_RIGHT = { x: 1072, y: 64, w: 198, h: 492 };
export const TOPBAR = { x: 0, y: 0, w: 1280, h: 56 };
export const CALENDAR = { x: 10, y: 566, w: 900, h: 144 };
export const ENDDAY = { x: 926, y: 596, w: 344, h: 84 };

// Tuning.
export const CAN_CAPACITY = 8; // waterings per full can
export const WATER_PER_USE = 45; // moisture added by one watering
export const MOISTURE_DECAY = 26; // moisture lost overnight
export const RAIN_MOISTURE = 70; // moisture a rainy day leaves behind
export const WEED_CHANCE = 0.10; // per plot, per night
export const MAX_WEEDS_PER_NIGHT = 3;
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const YEAR_GOAL_COINS = 500; // coins earned by the end of Winter

// Palette: the garden's own colours, warm soil and leafy greens.
export const PALETTE = {
  skyTop: '#bfe8d4',
  skyBottom: '#eaf7e4',
  grass: '#7fb069',
  grassDark: '#6a9a58',
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilWet: '#4a3220',
  bedEdge: '#8a6b45',
  wood: '#a9713f',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  ink: '#2e2a22',
  inkSoft: '#6d6353',
  accent: '#e07840',
  gold: '#f2b705',
  water: '#3fa7d6',
  red: '#c0392b',
};
