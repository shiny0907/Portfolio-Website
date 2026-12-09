import { stage, camera, camBase, degToRad, clamp, reduceMotion } from '../core.js';
import { state } from '../state.js';
import { ACCENT } from '../type.js';
import { page } from '../pages.js';
import { NAME_COLS, drawName } from './name.js';
import { drawLabels } from './labels.js';
import { drawCorners } from './corners.js';
import { caseOverlay } from '../case.js';

// ---------- The grid universe behind everything ----------
// A lattice of squares that things are measured in (the name, the cursor readout). It's invisible except
// round the cursor, where a dot shows on each square's corner. The name, the page sweep line, the labels and
// the corner texts are drawn on this layer too.
const gridCanvas = document.createElement('canvas');
gridCanvas.className = 'grid';
gridCanvas.setAttribute('aria-hidden', 'true');
stage.insertBefore(gridCanvas, stage.firstChild);
gridCanvas.style.zIndex = '0';
// Exported for the About page's orange line to the cursor, drawn under the page's text
export const gctx = gridCanvas.getContext('2d');
export const grid = { dpr: 1, w: 0, h: 0, cell: 24, ox: 0, oy: 0, dirty: true, nameShift: 0, nameShiftY: 0 };
export function resizeGrid(w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  grid.dpr = dpr;
  grid.w = Math.round(w * dpr);
  grid.h = Math.round(h * dpr);
  gridCanvas.width = grid.w;
  gridCanvas.height = grid.h;
  // Square size is set by the name: 60% of the width on desktop, most of it on phones
  const share = w < 700 ? 0.9 : 0.6;
  grid.cell = Math.max(4, Math.floor(grid.w * share / NAME_COLS));
  const C = grid.cell;
  // Square (0, 0) sits exactly on the centre of the screen; indices are relative to it
  grid.ox = Math.round(grid.w / 2 - C / 2);
  grid.oy = Math.round(grid.h / 2 - C / 2);
  grid.dirty = true;
}

// Four thin corner brackets round a rectangle (the cursor's lock, the About photo, the portfolio cards).
// lw is the line width and L each arm's length, in canvas pixels; the lines sit just inside the rectangle.
export function drawBrackets(ctx, x, y, w, h, L, lw, col) {
  const k = lw / 2, x0 = Math.round(x) + k, y0 = Math.round(y) + k, x1 = Math.round(x + w) - k, y1 = Math.round(y + h) - k;
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
  ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
  ctx.moveTo(x1, y1 - L); ctx.lineTo(x1, y1); ctx.lineTo(x1 - L, y1);
  ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L);
  ctx.stroke();
}

// World point to grid-canvas pixels through the camera (core.js): on the z axis at camBase.z, looking at the origin
export function projectToGrid(x, y, z) {
  const tanHalf = Math.tan(degToRad(camera.fov / 2)), depth = camBase.z - z;
  const nx = x / (depth * tanHalf * camera.aspect), ny = y / (depth * tanHalf);
  return [(nx + 1) / 2 * grid.w, (1 - ny) / 2 * grid.h];
}

export function updateGrid(t, dt) {
  const ctx = gctx;
  ctx.clearRect(0, 0, grid.w, grid.h);

  // The lattice, round the cursor
  drawDots(ctx);

  // The name (slides off to the right when the About page opens)
  drawName(ctx, t);


  // Page transition: the sweep line
  drawSweep(ctx, t);


  // Labels
  drawLabels(ctx, t, dt);

  // Corners (inside a case study they go on the veil's canvas, above the case page, so nothing covers them)
  drawCorners(caseOverlay() || ctx, t);
}

// ---------- Dots: the grid shows round the cursor ----------
// A soft circle follows the pointer (a little behind it); inside it every square's corner gets a faint dot,
// brightest in the middle. Only with a mouse or trackpad, and it fades out when the pointer leaves.
const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const spot = { x: 0, y: 0, amt: 0, placed: false };
const SPOT_R = 230;   // CSS pixels
function drawDots(ctx) {
  const d = grid.dpr;
  const on = fineHover.matches && state.hasPointer && state.booted;
  const sr = stage.getBoundingClientRect();
  const mx = (state.clientX - sr.left) * d, my = (state.clientY - sr.top) * d;
  if (on && !spot.placed) { spot.x = mx; spot.y = my; spot.placed = true; }
  const follow = reduceMotion ? 1 : 0.16;
  spot.x += (mx - spot.x) * follow;
  spot.y += (my - spot.y) * follow;
  spot.amt += ((on ? 1 : 0) - spot.amt) * (reduceMotion ? 1 : 0.08);
  if (spot.amt < 0.01) return;
  const C = grid.cell, R = SPOT_R * d;
  const size = Math.max(1, Math.round(1.5 * d)), half = size / 2;
  const i0 = Math.ceil((spot.x - R - grid.ox) / C), i1 = Math.floor((spot.x + R - grid.ox) / C);
  const j0 = Math.ceil((spot.y - R - grid.oy) / C), j1 = Math.floor((spot.y + R - grid.oy) / C);
  ctx.fillStyle = '#ffffff';
  for (let j = j0; j <= j1; j++) {
    const y = grid.oy + j * C;
    for (let i = i0; i <= i1; i++) {
      const x = grid.ox + i * C;
      const k = 1 - Math.hypot(x - spot.x, y - spot.y) / R;
      if (k <= 0) continue;
      ctx.globalAlpha = 0.45 * k * k * spot.amt;
      ctx.fillRect(Math.round(x - half), Math.round(y - half), size, size);
    }
  }
  ctx.globalAlpha = 1;
}

// Page transition: a thin orange line sweeps across the screen with the page edge, a soft glow trailing behind it.
// Once the move ends it fades out where it stopped.
function drawSweep(ctx, t) {
  const fade = page.moving ? 0 : (page.endAt ? (t - page.endAt) / 0.45 : 1);
  if (!page.moving && fade >= 1) return;
  const a = 1 - clamp(fade, 0, 1);
  const lw = Math.max(1, Math.round(1.5 * grid.dpr)), glow = Math.round(70 * grid.dpr);
  let x0, y0, x1, y1, gx0, gy0, gx1, gy1;
  if (page.vertical) {
    // Contact comes down from above: the line runs across and sweeps down (or back up)
    const dir = page.toQ > page.fromQ ? 1 : -1;
    const y = page.q * grid.h;
    x0 = 0; x1 = grid.w; y0 = y - lw / 2; y1 = y + lw / 2;
    gx0 = 0; gx1 = 0; gy0 = y; gy1 = y - dir * glow;
    ctx.globalAlpha = a;
    const gr = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    gr.addColorStop(0, 'rgba(255,107,26,0.22)'); gr.addColorStop(1, 'rgba(255,107,26,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, Math.min(y, y - dir * glow), grid.w, glow);
  } else {
    const dir = page.to > page.from ? 1 : -1;
    const pfSide = page.to === -1 || page.from === -1;
    const x = (pfSide ? 1 + page.p : page.p) * grid.w;
    x0 = x - lw / 2; x1 = x + lw / 2; y0 = 0; y1 = grid.h;
    ctx.globalAlpha = a;
    const gr = ctx.createLinearGradient(x, 0, x - dir * glow, 0);
    gr.addColorStop(0, 'rgba(255,107,26,0.22)'); gr.addColorStop(1, 'rgba(255,107,26,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(Math.min(x, x - dir * glow), 0, glow, grid.h);
  }
  ctx.fillStyle = ACCENT;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.globalAlpha = 1;
}
