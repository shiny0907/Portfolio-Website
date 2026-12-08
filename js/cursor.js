// Custom cursor (mouse and trackpad only): the usual arrow and pointing hand, hollowed out and drawn like the
// centerpiece: thin white outlines with a dot on every corner. Over anything clickable the arrow turns into the
// hand and thin brackets lock onto the target, with a readout of what clicking does. Touch keeps the normal behaviour.
import { stage, reduceMotion, clamp, hint } from './core.js';
import { makeReveal, drawText, textWidth, LABEL_COLOR, ACCENT } from './type.js';
import { state } from './state.js';
import { page } from './pages.js';
import { grid, drawBrackets } from './grid/grid.js';
import { hoveredLabel, labelBounds, labelPx } from './grid/labels.js';
import { trackRowAt } from './portfolio.js';
import { CLOCK_APPEAR } from './grid/corners.js';

const root = document.documentElement;
const fine = window.matchMedia ? window.matchMedia('(pointer: fine)') : null;
const cv = document.createElement('canvas');
cv.className = 'cursor';
cv.setAttribute('aria-hidden', 'true');
stage.appendChild(cv);
const ctx = cv.getContext('2d');

const cur = {
  touch: false, lastDraw: 0, lastT: 0, lastTg: null, lastTgAt: -1, frameMs: 16, slow: false, lastFrame: 0,
  key: '', from: null, to: null, flyStart: -1,   // bracket frame and its fly-out tween
  label: '', labelScr: null, scrText: '',
  hand: 0, press: 0      // how far it has turned into the hand, and pressed down (0 to 1)
};
const FLY = 0.09;

// Touch never gets the custom cursor; a mouse or pen brings it back
window.addEventListener('pointermove', function (e) { cur.touch = e.pointerType === 'touch'; }, { passive: true });
window.addEventListener('pointerdown', function (e) { cur.touch = e.pointerType === 'touch'; }, { passive: true });
window.addEventListener('pointerover', function (e) { cur.touch = e.pointerType === 'touch'; }, { passive: true });
if (window.__ptr) cur.touch = window.__ptr.pointerType === 'touch';

// Safety net: the native cursor is only hidden while this one is actually drawing.
// If frames stop arriving (an error, a stalled loop) the system cursor comes straight back.
setInterval(function () {
  if (document.visibilityState === 'visible' && performance.now() - cur.lastDraw > 400) {
    root.classList.remove('cursor-on');
    cur.slow = true;   // and stays native until frames are smooth again
    cur.frameMs = Math.max(cur.frameMs, 120);
  }
}, 200);

// Mouse and trackpad only. Once the pointer has been seen, the cursor stays drawn where it was last, even
// after the pointer leaves the window or the window loses focus. (Browsers don't say where the pointer is
// until it first moves, so until then only the coordinate readout shows, with dashes.)
function mouseDevice() { return fine && fine.matches && !cur.touch; }
// A canvas cursor can only be as smooth as the frame loop. If frames get slow (under about 10 fps)
// hand back to the native cursor, and only take over again once things are smooth, so it never flickers.
function trackFrameRate() {
  const now = performance.now();
  if (cur.lastFrame) cur.frameMs += (Math.min(1000, now - cur.lastFrame) - cur.frameMs) * 0.2;
  cur.lastFrame = now;
  if (!cur.slow && cur.frameMs > 100) cur.slow = true;
  else if (cur.slow && cur.frameMs < 50) cur.slow = false;
}

// ---- Targets, as rects in grid-canvas device pixels ----
function domRect(el) {
  const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), d = grid.dpr;
  return { x: (r.left - sr.left) * d, y: (r.top - sr.top) * d, w: r.width * d, h: r.height * d };
}
const two = function (n) { return (n < 10 ? '0' : '') + n; };

// What the pointer is over right now: { key, rect, label } or null
function findTarget() {
  // Text targets already say what they are, so the readout says what clicking does
  if (hoveredLabel) return { key: 'lab:' + hoveredLabel.text, rect: labelBounds(hoveredLabel), side: true, label: hoveredLabel.text === 'BACK' ? 'EXIT' : 'OPEN' };
  const el = document.elementFromPoint(state.clientX, state.clientY);
  const hit = el && el.closest ? el.closest('[data-click], [data-cursor]') : null;
  if (!hit) return null;
  if (hit.dataset.click && page.target !== 'portfolio') return null;   // the portfolio controls only work on that page
  if (hit.dataset.click === 'track') {
    const row = trackRowAt(state.clientY);
    if (!row) return null;
    const sr = stage.getBoundingClientRect(), d = grid.dpr;
    return { key: 'track' + row.k, rect: { x: (row.x - sr.left) * d, y: (row.y - sr.top) * d, w: row.w * d, h: row.h * d }, label: 'TRACK ' + two(row.k + 1) };
  }
  if (hit.dataset.click === 'card') return { key: 'card' + hit.dataset.k, rect: domRect(hit), label: 'CARD ' + two(+hit.dataset.k + 1) };
  return { key: 'el:' + (hit.id || hit.dataset.click || hit.dataset.cursor), rect: domRect(hit), label: hit.dataset.cursor || '' };
}

// Frame a target, centred on it, with the same gap on every side (rounding frames up to whole grid squares
// left uneven gaps). The side labels (one letter wide) get half a square, everything else 0.35 of a square.
function frameFor(r, side) {
  const p = Math.round(grid.cell * (side ? 0.5 : 0.35));
  return { x: Math.round(r.x - p), y: Math.round(r.y - p), w: Math.round(r.w + 2 * p), h: Math.round(r.h + 2 * p) };
}


// Bottom-right corner: which grid square the cursor frame is on, counted from the centre square of the site (0, 0).
// Y counts up, like a graph. Locked onto a target, it reads the target's centre square.
// It comes in with the other corner texts.
let coordScr = null;
function drawCoords(fr, t) {
  if (t < CLOCK_APPEAR) return;
  const C = grid.cell, cpx = labelPx;
  const fmt = function (n) { const a = Math.abs(n); return (n < 0 ? '-' : '+') + (a < 10 ? '0' : '') + a; };
  let str = 'X ---  Y ---';   // pointer not seen yet
  if (fr) {
    const ci = Math.floor((fr.x + fr.w / 2 - grid.ox) / C), cj = Math.floor((fr.y + fr.h / 2 - grid.oy) / C);
    str = 'X ' + fmt(ci) + '  Y ' + fmt(-cj);
  }
  if (!coordScr || coordScr.length !== str.length) coordScr = makeReveal(str.length, coordScr ? t : CLOCK_APPEAR);
  const margin = Math.round(clamp(grid.w / grid.dpr * 0.03, 16, 48) * grid.dpr);   // same as the top corners
  const CO = { weight: 400, track: 0.08, tabular: true };
  let y = grid.h - margin - 7 * cpx;
  // On narrow screens the hint line runs the full width along the bottom, so sit just above it (as OPEN TO WORK does)
  if (grid.w / grid.dpr < 700 && hint && hint.offsetHeight) {
    const top = (hint.getBoundingClientRect().top - stage.getBoundingClientRect().top) * grid.dpr;
    y = Math.min(y, Math.round(top - 4 * cpx - 7 * cpx));
  }
  drawText(ctx, str, grid.w - margin - textWidth(str, cpx, CO), y, cpx, function (k) {
    return str[k] === 'X' || str[k] === 'Y' ? LABEL_COLOR : ACCENT;
  }, coordScr, t, CO);
}

const READ = { weight: 500, track: 0.08 };
export function drawCursor(t) {
  if (cv.width !== grid.w || cv.height !== grid.h) { cv.width = grid.w; cv.height = grid.h; }
  ctx.clearRect(0, 0, cv.width, cv.height);
  trackFrameRate();
  // The scene clock restarts when the scene starts; drop anything timed on the old clock
  if (t < cur.lastT - 0.05) { cur.flyStart = -1; cur.scrText = ''; cur.labelScr = null; coordScr = null; }
  cur.lastT = t;
  cur.lastDraw = performance.now();   // the loop is alive
  if (!mouseDevice()) { root.classList.remove('cursor-on'); return; }
  if (state.hasPointer) cur.seen = true;
  if (!cur.seen) { root.classList.remove('cursor-on'); drawCoords(null, t); return; }

  const C = grid.cell, d = grid.dpr;
  const u = Math.max(2, Math.round(1.5 * d));                 // the cursor's unit size
  const mx = (state.mouse.x + 1) / 2 * grid.w, my = (1 - state.mouse.y) / 2 * grid.h;
  const ci = Math.floor((mx - grid.ox) / C), cj = Math.floor((my - grid.oy) / C);
  // Slow frames: the system cursor takes over (a canvas cursor would lag), but the readout keeps counting
  if (cur.slow) { root.classList.remove('cursor-on'); drawCoords({ x: grid.ox + ci * C, y: grid.oy + cj * C, w: C, h: C }, t); return; }
  root.classList.add('cursor-on');

  // Resting frame: the grid square under the pointer (jumps in whole squares). Locked: the target, snapped out to the grid.
  // A lock holds for a moment after the pointer slips off a target's edge, so edges don't flicker the frame
  let tg = findTarget();
  if (tg) { cur.lastTg = tg; cur.lastTgAt = t; }
  else if (cur.lastTg && t - cur.lastTgAt < 0.15) tg = cur.lastTg;
  const cell = { x: grid.ox + ci * C, y: grid.oy + cj * C, w: C, h: C };
  const key = tg && tg.rect ? tg.key : 'cell';
  const goal = tg && tg.rect ? frameFor(tg.rect, tg.side) : cell;
  if (key !== cur.key) {
    // Fly between the old frame and the new one (rest -> lock, lock -> lock, lock -> rest)
    cur.from = cur.to ? cur.to : goal;
    cur.flyStart = (reduceMotion || (key === 'cell' && cur.key === 'cell')) ? -1 : t;
    cur.key = key;
    cur.label = tg && tg.rect ? tg.label : '';
  }
  cur.to = goal;
  let fr = goal;
  if (cur.flyStart >= 0 && t - cur.flyStart < FLY) {
    const k = (t - cur.flyStart) / FLY, e = 1 - (1 - k) * (1 - k);
    fr = { x: cur.from.x + (goal.x - cur.from.x) * e, y: cur.from.y + (goal.y - cur.from.y) * e,
      w: cur.from.w + (goal.w - cur.from.w) * e, h: cur.from.h + (goal.h - cur.from.h) * e };
  }

  // At rest the dot is the whole cursor; the brackets only show when locked onto something
  if (cur.key !== 'cell') {
    const L = Math.max(3 * u, Math.round(Math.min(fr.w, fr.h) * 0.3));
    drawBrackets(ctx, fr.x, fr.y, fr.w, fr.h, Math.min(L, 8 * u), Math.max(1, Math.round(d)), ACCENT);
  }

  // Readout beside a locked target, coming in letter by letter (again whenever the text changes)
  const readout = cur.key !== 'cell' ? cur.label : '';
  if (readout !== cur.scrText) { cur.scrText = readout; cur.labelScr = readout ? makeReveal(readout.length, t) : null; }
  if (readout) {
    const px = u;
    const w = textWidth(readout, px, READ);
    // Right of the frame if it fits, else left of it; when the frame fills the width (the Contact email on a
    // narrow screen), above it, kept on screen
    const edge = 4 * u;
    let lx = Math.round(fr.x + fr.w + 3 * u), ly = Math.round(fr.y);
    if (lx + w > grid.w - edge) {
      lx = Math.round(fr.x - 3 * u - w);
      if (lx < edge) {
        lx = Math.round(clamp(fr.x + fr.w - w, edge, grid.w - edge - w));
        ly = Math.round(fr.y - 3 * u - 7 * px);
        if (ly < 2 * u) ly = Math.round(fr.y + fr.h + 3 * u);
      }
    }
    if (ly < 2 * u) ly = Math.round(fr.y + fr.h - 7 * px);
    drawText(ctx, readout, lx, ly, px, function () { return ACCENT; }, cur.labelScr, t, READ);
  }

  drawCoords(fr, t);

  drawPointer(mx, my, d);
}

// ---------- The pointer shapes ----------
// Outlines in CSS pixels with the click point at (0, 0)
const ARROW = {
  pts: [[0, 0], [0, 17], [4, 13], [7, 20], [9.5, 19], [6.5, 12.5], [11.5, 12.5]]
};
const HAND = {
  pts: [[0, 0], [1.7, 1.2], [1.7, 7.4], [3.5, 6.6], [5.2, 7.6], [6.9, 7], [8.6, 8.2], [10.1, 7.9], [11.4, 9.2],
    [11.4, 14.2], [9.4, 18.6], [2.4, 18.6], [-1.2, 14], [-4.1, 10.6], [-3.9, 9.1], [-2.5, 8.8], [-1.7, 10.2], [-1.7, 1.2]],
  size: 1.2
};
// Pressed while the mouse button is down
window.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'touch') cur.pressed = true; }, { passive: true });
window.addEventListener('pointerup', function () { cur.pressed = false; }, { passive: true });

function drawPointer(mx, my, d) {
  const ease = reduceMotion ? 1 : 0.28;
  cur.hand += ((cur.key !== 'cell' ? 1 : 0) - cur.hand) * ease;
  cur.press += ((cur.pressed ? 1 : 0) - cur.press) * (reduceMotion ? 1 : 0.35);
  const scale = d * (1 - 0.12 * cur.press);
  // Arrow and hand cross-fade, the incoming one popping up a little from smaller
  [[ARROW, 1 - cur.hand], [HAND, cur.hand]].forEach(function (pair) {
    const shape = pair[0], a = pair[1];
    if (a < 0.02) return;
    const s = scale * (shape.size || 1) * (0.85 + 0.15 * a);
    const P = shape.pts.map(function (p) { return [mx + p[0] * s, my + p[1] * s]; });
    const path = function () {
      ctx.beginPath();
      P.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // A dark halo under the outline so it reads over the white type
    ctx.globalAlpha = a * 0.6;
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = Math.max(3, 3.2 * d);
    path(); ctx.stroke();
    // The outline
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, 1.3 * d);
    path(); ctx.stroke();
    // A dot on every corner
    ctx.fillStyle = '#ffffff';
    P.forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.05 * d, 0, Math.PI * 2); ctx.fill(); });
  });
  ctx.globalAlpha = 1;
}

