// ABOUT ME / PORTFOLIO / CONTACT: letters set one by one along a ring round the centerpiece, fixed at 9, 3 and 12 o'clock
import { stage, reduceMotion, clamp, lerp, smoothstep, camBase } from '../core.js';
import { makeReveal, revealState, charWidth, drawChar, ACCENT } from '../type.js';
import { state, dive } from '../state.js';
import { grid, projectToGrid } from './grid.js';
import { placeName } from './name.js';

// Labels: letters along the ring. The side ones stack vertically (left and right); CONTACT reads left to right
// across the top. `shown` hides a label whose spot is cut in half by the parked centerpiece (CONTACT on
// About/Portfolio, the side labels on Contact).
const LOPTS = { weight: 500, track: 0 };
export const SIDE_LABELS = [
  { text: 'ABOUT ME', side: -1, h: 0, hovered: false, shown: true },
  { text: 'PORTFOLIO', side: 1, h: 0, hovered: false, shown: true },
  { text: 'CONTACT', side: 0, h: 0, hovered: false, shown: true }
];
// Show or hide a label; showing it again brings the word back in letter by letter
export function setLabelShown(lab, on, t) {
  if (lab.shown === on) return;
  lab.shown = on;
  if (!on) { lab.h = 0; lab.hovered = false; lab.lit = false; return; }
  labelGlyphs.forEach(function (g) {
    if (g.label !== lab) return;
    g.scr.start = reduceMotion ? 0 : t + g.index * 0.035;
    g.scr.end = reduceMotion ? 0 : g.scr.start + 0.2 + Math.random() * 0.2;
  });
}
// Hover warms a label from the text colour to the accent, in 9 steps
const LABEL_LEVELS = Array.from({ length: 9 }, function (_, k) {
  const f = k / 8, a = [242, 242, 242], b = [255, 107, 26];
  return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); }).join(',') + ')';
});
export let hoveredLabel = null;
const LABEL_RADIUS = 2.27;   // world units: the ring the letters sit on
export const LABEL_Z = -1.2;        // its depth (the labels' spacing and travel are measured there)
const labelGlyphs = [];      // { ch, ink, x, y } in device pixels, plus appear timing
export let labelPx = 3;
export const labelGeo = { cx: 0, cy: 0, cx0: 0, cy0: 0, ppu: 1, R: 0, dirty: true };
function pushLabelGlyphs(lab, startAt, spread) {
  for (let k = 0; k < lab.text.length; k++) {
    const ch = lab.text[k];
    const sc = makeReveal(1, 0)[0];
    sc.start = reduceMotion ? 0 : startAt + (spread ? k * 0.035 : Math.random() * 0.6);
    sc.end = reduceMotion ? 0 : sc.start + 0.2 + Math.random() * 0.3;
    labelGlyphs.push({
      label: lab, index: k, ch: ch, ink: ch !== ' ',
      x: 0, y: 0, along: 0, w: 0, a: 0, dirX: 1, dirY: 0, appearAt: 0, scr: sc
    });
  }
}
SIDE_LABELS.forEach(function (lab) { pushLabelGlyphs(lab, 0.7, false); });
// Swap a label's word (ABOUT ME <-> BACK), bringing the new word in
export function setLabelText(lab, text, startAt) {
  for (let k = labelGlyphs.length - 1; k >= 0; k--) if (labelGlyphs[k].label === lab) labelGlyphs.splice(k, 1);
  lab.text = text;
  pushLabelGlyphs(lab, startAt, true);
  layoutLabels();
}

export function layoutLabels() {
  placeName();
  const c = projectToGrid(0, 0, LABEL_Z);
  const e = projectToGrid(LABEL_RADIUS, 0, LABEL_Z);
  labelGeo.cx0 = c[0];
  labelGeo.cy0 = c[1];
  labelGeo.R = Math.abs(e[0] - c[0]);
  labelGeo.ppu = labelGeo.R / LABEL_RADIUS;   // device pixels per world unit at the rings' depth
  labelGeo.cx = labelGeo.cx0;   // placeLabels() follows the centerpiece from here
  labelGeo.cy = labelGeo.cy0;
  labelPx = Math.max(2, Math.round(labelGeo.R / 100));
  const glyphH = 7 * labelPx;
  SIDE_LABELS.forEach(function (lab) {
    // Spacing along the curve: stacked letters step by their height, the top label reads like normal text
    const step = lab.side === 0 ? 8 * labelPx : glyphH + labelPx * 2;
    const items = labelGlyphs.filter(function (g) { return g.label === lab; });
    const lens = items.map(function (g) { return g.ink ? step : step * 0.5; }); // spaces take half a step
    const total = lens.reduce(function (a, b) { return a + b; }, 0) - step;
    let along = -total / 2;
    items.forEach(function (g, k) {
      if (k > 0) along += (lens[k - 1] + lens[k]) / 2;
      g.along = along;
      g.w = g.ink ? charWidth(g.ch, labelPx, LOPTS) : 3 * labelPx;
    });
  });
  labelGeo.dirty = true;
}

// Position every label letter on its curve. The words stay put (ABOUT ME at 9 o'clock, PORTFOLIO at 3,
// CONTACT at 12) instead of turning with the brackets; only the ring's centre moves, travelling with the centerpiece.
function placeLabels() {
  const depth = labelGeo.ppu * (camBase.z - LABEL_Z) / camBase.z;
  const ncx = labelGeo.cx0 + state.rigX * depth, ncy = labelGeo.cy0 - state.rigY * depth;
  if (Math.abs(ncx - labelGeo.cx) > 0.25) { labelGeo.cx = ncx; labelGeo.dirty = true; }
  if (Math.abs(ncy - labelGeo.cy) > 0.25) { labelGeo.cy = ncy; labelGeo.dirty = true; }
  if (!labelGeo.dirty) return;
  labelGeo.dirty = false;
  const ang = 0;
  const R = labelGeo.R, lp = labelPx, glyphH = 7 * lp;
  for (let k = 0; k < labelGlyphs.length; k++) {
    const g = labelGlyphs[k];
    // Right side reads top to bottom with the angle decreasing; the left side mirrors it; the top reads left to right
    const a = g.label.side > 0 ? ang - g.along / R : g.label.side < 0 ? ang + Math.PI + g.along / R : Math.PI / 2 - g.along / R;
    // Just outside the curve: clear the letter's box in whatever direction the curve faces
    const r = R + lp * 3 + 0.5 * (Math.abs(Math.cos(a)) * g.w + Math.abs(Math.sin(a)) * glyphH);
    g.x = Math.round(labelGeo.cx + r * Math.cos(a) - g.w / 2);
    g.y = Math.round(labelGeo.cy - r * Math.sin(a) - glyphH / 2);
    g.a = a;
    g.dirX = Math.cos(a);
    g.dirY = -Math.sin(a);
  }
}

// Hover pushes letters outward in a staggered wave. Returns how far (0..1 eased) and the pixel offset.
function hoverPush(g) {
  const lab = g.label;
  const local = clamp(lab.h * 1.6 - (g.index / lab.text.length) * 0.6, 0, 1);
  const e = local * local * (3 - 2 * local);
  const off = e * labelPx * 2.5;
  return { e: e, dx: Math.round(g.dirX * off), dy: Math.round(g.dirY * off) };
}
// Where a label's letters are actually drawn right now (including the hover push), in grid-canvas pixels
export function labelBounds(lab) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  labelGlyphs.forEach(function (g) {
    if (g.label !== lab || !g.ink) return;
    const p = hoverPush(g);
    x0 = Math.min(x0, g.x + p.dx); y0 = Math.min(y0, g.y + p.dy);
    x1 = Math.max(x1, g.x + p.dx + g.w); y1 = Math.max(y1, g.y + p.dy + 7 * labelPx);
  });
  return x0 < x1 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

// Hover detection, the selection rail, then the letters themselves
// The faint ring and the hover rail sit this far in from the letters
function ringRadius() { return labelGeo.R - labelPx * 3; }

// Is the grid-canvas point (mx, my) on this label's letters? pad: how far round them still counts, in device px
function overLabel(lab, mx, my, pad) {
  for (let k = 0; k < labelGlyphs.length; k++) {
    const g = labelGlyphs[k];
    if (g.label !== lab || !g.ink) continue;
    if (mx > g.x - pad && mx < g.x + g.w + pad && my > g.y - pad && my < g.y + 7 * labelPx + pad) return true;
  }
  return false;
}
// The label under a point on screen, right now (not as of the last frame): a tap on a touch screen comes with no
// hover before it, so it has to be checked where it lands. A finger gets a bigger target than a mouse.
export function labelAt(clientX, clientY, touch) {
  if (!state.booted) return null;
  const rect = stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const mx = (clientX - rect.left) / rect.width * grid.w, my = (clientY - rect.top) / rect.height * grid.h;
  const pad = touch ? Math.max(labelPx * 3, Math.round(14 * grid.dpr)) : labelPx * 3;
  for (let i = 0; i < SIDE_LABELS.length; i++) if (SIDE_LABELS[i].shown && overLabel(SIDE_LABELS[i], mx, my, pad)) return SIDE_LABELS[i];
  return null;
}

export function drawLabels(ctx, t, dt) {
  placeLabels();
  ctx.globalAlpha = 1;
  const lp = labelPx;

  // Hover: which label (if any) is under the cursor
  const mx = (state.mouse.x + 1) / 2 * grid.w, my = (1 - state.mouse.y) / 2 * grid.h;
  hoveredLabel = null;
  SIDE_LABELS.forEach(function (lab) {
    const over = lab.shown && state.hasPointer && state.booted && overLabel(lab, mx, my, lp * 3);
    // Keyboard focus lights the label up exactly like hover (but it isn't the pointer, so it isn't hoveredLabel)
    const lit = over || (lab.focused && lab.shown);
    lab.lit = lit;
    lab.hovered = over;
    if (over) hoveredLabel = lab;
    lab.h += ((lit ? 1 : 0) - lab.h) * Math.min(1, dt * (lit ? 10 : 6));
    if (lab.h < 0.002) lab.h = 0;
  });
  stage.style.cursor = hoveredLabel ? 'pointer' : '';

  // The ring itself: a faint dashed circle a little inside the letters (the rail runs on it). It sweeps round
  // during the intro and then drifts slowly. It fades out while a case study is open (you're inside the shape).
  const ringIn = reduceMotion ? 1 : smoothstep(0.35, 1.35, t);
  const ringA = 1 - dive.fade;
  if (ringIn > 0 && ringA > 0.001) {
    const d = grid.dpr, rr = ringRadius();
    ctx.save();
    ctx.globalAlpha = 0.16 * ringA;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, d);
    ctx.setLineDash([2 * d, 7 * d]);
    ctx.lineDashOffset = reduceMotion ? 0 : -t * 6 * d;
    ctx.beginPath(); ctx.arc(labelGeo.cx, labelGeo.cy, rr, -Math.PI / 2, -Math.PI / 2 + ringIn * Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Selection rail: a thin orange arc that draws itself along the hovered word, with a dot at its leading end
  SIDE_LABELS.forEach(function (lab) {
    if (lab.h <= 0.01) return;
    const gs = labelGlyphs.filter(function (g) { return g.label === lab && g.ink; });
    const a0 = gs[0].a, a1 = gs[gs.length - 1].a;
    const rr = ringRadius();
    const k = Math.min(1, lab.h * 1.3), aEnd = lerp(a0, a1, k);
    ctx.globalAlpha = Math.min(1, lab.h * 1.5);
    ctx.strokeStyle = ACCENT;
    ctx.fillStyle = ACCENT;
    ctx.lineWidth = Math.max(1, grid.dpr);
    ctx.lineCap = 'round';
    // Canvas angles run clockwise (y down), the ring's run anticlockwise, hence the minus signs
    ctx.beginPath(); ctx.arc(labelGeo.cx, labelGeo.cy, rr, -a0, -aEnd, aEnd > a0); ctx.stroke();
    ctx.beginPath(); ctx.arc(labelGeo.cx + rr * Math.cos(aEnd), labelGeo.cy - rr * Math.sin(aEnd), 1.6 * grid.dpr, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  });

  for (let k = 0; k < labelGlyphs.length; k++) {
    const g = labelGlyphs[k];
    if (!g.ink || !g.label.shown) continue;
    const st = revealState(g.scr, t);
    if (st === 'hidden') continue;
    // Hover pushes letters outward in a wave and warms them to the accent
    const push = hoverPush(g), e = push.e;
    drawChar(ctx, g.ch, g.x + push.dx, g.y + push.dy, lp, LABEL_LEVELS[Math.round(e * 8)], LOPTS, st);
  }
}
