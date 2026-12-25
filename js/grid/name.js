// SHINING YU: the name under the centerpiece, set in the display face (the --font-display CSS variable)
import { hint, reduceMotion } from '../core.js';
import { makeReveal, drawText, textWidth, LABEL_COLOR } from '../type.js';
import { page } from '../pages.js';
import { grid, projectToGrid } from './grid.js';
import { LABEL_Z } from './labels.js';

const NAME_TEXT = 'SHINING YU';
const NAME_ROWS = 7;
// The name's footprint in grid squares. The grid's square size is derived from it (grid.js), so everything
// sized in squares scales with the name.
export const NAME_COLS = 51;
const OPTS = { display: true, weight: 600, track: 0.02 };
// Page titles (ABOUT ME) use the name's exact style and size
export const NAME_OPTS = OPTS;
const nameAt = { topRow: 0, firstCol: 0 };
// Comes in letter by letter as the intro plays, like the rest of the system text
const scr = makeReveal(NAME_TEXT.length, reduceMotion ? 0 : 0.35);

// Name sits low, with its top tucked under the lower edge of the label ring
export function placeName() {
  const C = grid.cell;
  const ringBottom = projectToGrid(0, -2.12, LABEL_Z)[1];
  const fromRing = Math.floor((ringBottom - grid.oy) / C) - 2;
  const lastAllowed = Math.floor((grid.h - 44 * grid.dpr - grid.oy) / C) - 1;
  nameAt.topRow = Math.min(fromRing, lastAllowed - (NAME_ROWS - 1));
  nameAt.firstCol = -Math.floor(NAME_COLS / 2);
  hint.style.bottom = '14px';
}

// The name's letter size in grid-canvas pixels: as wide as NAME_COLS squares, never taller than its 7 rows
export function namePx() {
  const C = grid.cell;
  return Math.min(C, NAME_COLS * C / textWidth(NAME_TEXT, 1, OPTS));
}

// Where the name sits when it's on screen, in grid-canvas pixels
export function nameBounds() {
  const C = grid.cell, px = namePx(), w = textWidth(NAME_TEXT, px, OPTS);
  return { x: grid.ox + nameAt.firstCol * C + (NAME_COLS * C - w) / 2, y: grid.oy + nameAt.topRow * C + (NAME_ROWS * C - 7 * px) / 2, w: w, h: 7 * px };
}

export function drawName(ctx, t) {
  const C = grid.cell;
  // The name slides smoothly off to the right when the About page opens, and down off the bottom
  // when Contact comes down from above
  grid.nameShift = page.p * (grid.w / C + NAME_COLS / 2 + 2);
  grid.nameShiftY = page.q * (grid.h / C + 2);
  // Filling the old footprint, centred in it
  const px = namePx();
  const w = textWidth(NAME_TEXT, px, OPTS);
  const left = grid.ox + (nameAt.firstCol + grid.nameShift) * C + (NAME_COLS * C - w) / 2;
  const top = grid.oy + (nameAt.topRow + grid.nameShiftY) * C + (NAME_ROWS * C - 7 * px) / 2;
  if (left > grid.w || left + w < 0 || top > grid.h) return;
  drawText(ctx, NAME_TEXT, left, top, px, function () { return LABEL_COLOR; }, scr, t, OPTS);
}
