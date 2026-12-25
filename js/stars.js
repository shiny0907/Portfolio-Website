// The background: dots that look random, but some of them are the stars of real constellations. Point near one and its lines draw,
// star to star; leave and they dim. The dots stay on About, Portfolio and Contact, and hide inside a case study.
// Going up or down the projects on Portfolio, the sky drifts along: near dots a little more than far ones.
import { stage, clamp, lerp, reduceMotion } from './core.js';
import { page } from './pages.js';
import { state, dive } from './state.js';
import { grid } from './grid/grid.js';
import { cornerBand } from './grid/corners.js';
import { labelGeo, SIDE_LABELS, labelBounds, labelPx } from './grid/labels.js';
import { nameBounds } from './grid/name.js';
import { textWidth, LABEL_COLOR as INK, ACCENT } from './type.js';
import { carouselPos } from './portfolio.js';

// Real star places: [hours of right ascension, degrees of declination]
const SKY = [
  ['ORION', [[5.92, 7.4], [5.42, 6.35], [5.68, -1.94], [5.6, -1.2], [5.53, -0.3], [5.8, -9.67], [5.24, -8.2], [5.585, 9.93]], [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]]],
  ['BIG DIPPER', [[11.062, 61.75], [11.031, 56.38], [11.897, 53.69], [12.257, 57.03], [12.9, 55.96], [13.399, 54.93], [13.792, 49.31]], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]],
  ['CYGNUS', [[20.69, 45.28], [20.37, 40.26], [20.77, 33.97], [19.749, 45.13], [19.938, 35.08], [19.512, 27.96]], [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5]]],
  ['LEO', [[10.139, 11.97], [10.122, 16.76], [10.333, 19.84], [10.278, 23.42], [9.879, 26.01], [9.764, 23.77], [11.235, 20.52], [11.818, 14.57], [11.237, 15.43]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 7], [7, 8], [8, 0], [6, 8]]],
  ['CASSIOPEIA', [[0.153, 59.15], [0.675, 56.54], [0.945, 60.72], [1.43, 60.24], [1.907, 63.67]], [[0, 1], [1, 2], [2, 3], [3, 4]]],
  ['SCORPIUS', [[16.091, -19.81], [16.005, -22.62], [15.981, -26.11], [16.353, -25.59], [16.49, -26.43], [16.598, -28.22], [16.836, -34.29], [16.864, -38.05], [16.91, -42.36], [17.203, -43.24], [17.622, -43], [17.793, -40.13], [17.56, -37.1]], [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12]]],
  ['LYRA', [[18.616, 38.78], [18.746, 37.61], [18.835, 33.36], [18.982, 32.69], [18.908, 36.9]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]]],
  ['GEMINI', [[7.577, 31.89], [7.755, 28.03], [7.186, 30.25], [6.732, 25.13], [6.248, 22.51], [7.599, 26.9], [7.335, 21.98], [7.069, 20.57], [6.629, 16.4]], [[0, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [7, 8], [2, 5]]],
  ['AQUILA', [[19.846, 8.87], [19.771, 10.61], [19.922, 6.41], [19.425, 3.11], [19.104, -4.88], [19.09, 13.86], [20.188, -0.82]], [[5, 1], [1, 0], [0, 2], [2, 6], [0, 3], [3, 4]]],
  ['CORONA BOREALIS', [[15.549, 31.36], [15.464, 29.11], [15.578, 26.71], [15.712, 26.3], [15.827, 26.07], [15.96, 26.88], [16.024, 29.85]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]]
].map(function (c) {
  // Flat, east to the left as in the sky, centred, longest side 1
  const mid = c[1].reduce(function (s, p) { return s + p[1]; }, 0) / c[1].length, k = Math.cos(mid * Math.PI / 180) * 15;
  const p = c[1].map(function (q) { return [-q[0] * k, -q[1]]; }), xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; });
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.max(x1 - x0, y1 - y0);
  return { name: c[0], pts: p.map(function (q) { return [(q[0] - (x0 + x1) / 2) / s, (q[1] - (y0 + y1) / 2) / s]; }), lines: c[2] };
});

const TAU = Math.PI * 2;
const cv = document.createElement('canvas'), g = cv.getContext('2d');
cv.className = 'stars';
stage.insertBefore(cv, stage.firstChild);
const canHover = matchMedia('(hover: hover)');
const smooth = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const inBox = function (b, x, y) { return x > b[0] && x < b[2] && y > b[1] && y < b[3]; };

export const sky = { dots: [], sets: [], on: -1 };
let sig = '', shown = 0, blocks = [], blockAt = -1, parX = 0, parY = 0, mx = 0, my = 0, lastPos = null;

const cssBox = function (b, px, py) { const d = grid.dpr; return [b.x / d - px, b.y / d - py, (b.x + b.w) / d + px, (b.y + b.h) / d + py]; };
function cornerBoxes(W, H) {
  const m = clamp(W * 0.03, 16, 48), top = cornerBand.top || 60, bot = cornerBand.bottom || H - 60, T = { weight: 400, track: 0.08, tabular: true };
  const w = function (s) { return textWidth(s, labelPx, T) / grid.dpr; };
  return [[0, 0, m + w('UI/UX DESIGNER') + 12, top + 8], [W - m - w(W < 1000 ? 'DC  00:00:00' : 'WASHINGTON DC  00:00:00') - 12, 0, W, top + 8],
    [0, bot - 12, (cornerBand.statusRight || 200) + 12, H], [W - m - w('X 0000  Y 0000') - 12, bot - 12, W, H], [W / 2 - 120, H - 34, W / 2 + 120, H]];
}
// Everything with words or pictures right now: dots under it are hidden
function readBlocks(W, H) {
  blocks = cornerBoxes(W, H);
  if (page.target === 'hero') blocks.push(cssBox(nameBounds(), 10, 8));
  SIDE_LABELS.forEach(function (l) { const b = l.shown && labelBounds(l); if (b) blocks.push(cssBox(b, 8, 8)); });
  if (page.target === 'hero') return;
  const root = document.querySelector(page.target === 'about' ? '.about' : page.target === 'portfolio' ? '.pf' : '.contact');
  if (root) root.querySelectorAll('*').forEach(function (e) {
    const solid = /^(IMG|VIDEO|CANVAS|svg|INPUT|LI)$/i.test(e.tagName);
    if (!solid && !Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); })) return;
    const r = e.getBoundingClientRect();
    if (r.width > 2 && r.height > 2 && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H) blocks.push([r.left - 8, r.top - 6, r.right + 8, r.bottom + 6]);
  });
}

function build(W, H, cx, cy, R) {
  let seed = 23; const rnd = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };
  const small = W < 700, text = cornerBoxes(W, H).concat([cssBox(nameBounds(), 18, 16)], SIDE_LABELS.map(function (l) { const b = labelBounds(l); return b ? cssBox(b, 16, 14) : [0, 0, 0, 0]; }));
  const outer = function (x, y) { return Math.hypot(x - cx, y - cy) > R * 1.05; };
  const clear = function (x, y) { return !text.some(function (b) { return inBox(b, x, y); }); };
  const dots = [], sets = [], taken = [];
  // Each constellation: many tries, keep the place furthest from the others. The inner ones sit where the circle is, and only show on the pages
  const size = small ? 118 : clamp(Math.min(W, H) * 0.22, 120, 300), edge = 18;
  const place = function (c, inner) {
    let best = null, far = -1;
    for (let n = 0; n < 500; n++) {
      const s = size * (0.82 + rnd() * 0.36), a = (rnd() - 0.5) * 0.7, x = rnd() * W, y = rnd() * H, co = Math.cos(a) * s, si = Math.sin(a) * s;
      const p = c.pts.map(function (q) { return [x + q[0] * co - q[1] * si, y + q[0] * si + q[1] * co]; });
      let near = 1e9;
      const ok = c.lines.every(function (l) {
        for (let f = 0; f <= 1.001; f += 0.2) {
          const px = lerp(p[l[0]][0], p[l[1]][0], f), py = lerp(p[l[0]][1], p[l[1]][1], f);
          if (px < edge || px > W - edge || py < edge || py > H - edge || !clear(px, py)) return false;
          if (inner ? Math.hypot(px - cx, py - cy) > R * 0.92 : !outer(px, py)) return false;
          for (const t of taken) { const d = Math.hypot(t[0] - px, t[1] - py); if (d < near) near = d; }
        }
        return true;
      });
      if (ok && near > (small ? 26 : 44) && near > far) { far = near; best = p; if (near === 1e9) break; }
    }
    if (!best) return false;
    const set = { name: c.name, lines: c.lines, idx: [], amt: 0, glow: 0, inner: inner, order: [], cx: 0, cy: 0, off: 0, lost: false }, z = 0.35 + rnd() * 0.4;
    const ph = rnd() * TAU;
    best.forEach(function (q) { set.idx.push(dots.length); set.cx += q[0] / best.length; set.cy += q[1] / best.length; dots.push({ x0: q[0], y0: q[1], z: clamp(z + (rnd() - 0.5) * 0.7, 0.12, 1), par: z, f: ph, w: 0.3, inner: inner, star: true, show: 1, near: 0, x: 0, y: 0 }); });
    c.lines.forEach(function (l) { for (let f = 0; f <= 1.001; f += 0.1) taken.push([lerp(best[l[0]][0], best[l[1]][0], f), lerp(best[l[0]][1], best[l[1]][1], f)]); });
    // Its name goes under it, or above when there's no room
    const lo = Math.max(...best.map(function (q) { return q[1]; })), hi = Math.min(...best.map(function (q) { return q[1]; })), tw = c.name.length * 5;
    set.lo = lo; set.hi = hi;
    set.ny = [lo + 26, hi - 22].find(function (y) { return [-tw, 0, tw].every(function (o) { const x = set.cx + o; return x > 8 && x < W - 8 && y > 14 && y < H - 14 && clear(x, y - 6) && clear(x, y + 6) && (inner || outer(x, y)); }); });
    sets.push(set);
    return true;
  };
  let inner = 0;
  SKY.forEach(function (c, i) { if (!place(c, false) && inner < 2) inner += +place(c, true); });
  // The rest of the sky: random but evenly spread, a little past the edges so there's sky to pan to
  const n = Math.round(clamp(W * H / 7600, 70, 230)), have = taken.slice();
  for (let k = 0; k < n * 1.35; k++) {
    let best = null, bd = -1;
    for (let q = 0; q < 14; q++) {
      const x = lerp(-0.12, 1.12, rnd()) * W, y = lerp(-0.12, 1.05, rnd()) * H;
      if (!clear(x, y)) continue;
      let near = 1e9; have.forEach(function (p) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < near) near = d; });
      if (near < 14) continue;
      near *= 0.4 + rnd(); if (near > bd) { bd = near; best = [x, y]; }
    }
    if (!best) continue;
    have.push(best); const z = rnd();
    dots.push({ x0: best[0], y0: best[1], z: z, par: z, f: rnd() * TAU, w: 0.25 + rnd() * 0.3, inner: false, star: false, show: 1, near: 0, x: 0, y: 0 });
  }
  sky.dots = dots; sky.sets = sets; sky.on = -1;
}

const segDist = function (px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a.x + dx * k - px, a.y + dy * k - py); };
// Start from the star nearest the cursor (or where the ripple came from) and spread along the lines
function plan(set, x, y) {
  const d = sky.dots; let first = 0, bd = 1e9;
  set.idx.forEach(function (i, k) { const q = Math.hypot(d[i].x - x, d[i].y - y); if (q < bd) { bd = q; first = k; } });
  const step = {}; step[first] = 0; set.order = []; let left = set.lines.slice(), depth = 0;
  while (left.length) {
    const hit = left.filter(function (l) { return step[l[0]] === depth || step[l[1]] === depth; });
    hit.forEach(function (l) { const fwd = step[l[0]] === depth; const a = fwd ? l[0] : l[1], b = fwd ? l[1] : l[0]; set.order.push([a, b, depth]); if (step[b] === undefined) step[b] = depth + 1; });
    left = left.filter(function (l) { return !hit.includes(l); }); depth++; if (depth > 20) break;
  }
  set.step = step; set.deep = Math.max(1, depth);
}

// The sky's drift along with the project list, in pixels. Loose dots leave at one edge and come back at the other; a constellation does
// it as a whole. Off Portfolio the constellations go back to their own places, where they are clear of the text: they dim, move, and return
function drift(W, H) {
  const on = page.target === 'portfolio', pos = carouselPos();
  const by = on && lastPos !== null && !reduceMotion ? clamp(pos - lastPos, -0.5, 0.5) * clamp(H / 900, 0.6, 1.2) : 0;
  lastPos = on ? pos : null;
  const step = function (par) { return -by * lerp(18, 80, par); };
  if (by) sky.dots.forEach(function (p) { if (p.star) return; p.y0 += step(p.par); if (p.y0 < -0.12 * H) p.y0 += 1.2 * H; else if (p.y0 > 1.08 * H) p.y0 -= 1.2 * H; });
  sky.sets.forEach(function (s) {
    if (on) {
      s.off += step(sky.dots[s.idx[0]].par); const span = H + s.lo - s.hi + 80;
      if (s.lo + s.off < -40) s.off += span; else if (s.hi + s.off > H + 40) s.off -= span;
    }
    s.lost = !on && Math.abs(s.off) > 0.5;
    if (s.lost && s.idx.every(function (i) { return sky.dots[i].show < 0.03; })) { s.off = 0; s.lost = false; }
    s.idx.forEach(function (i) { sky.dots[i].off = s.off; sky.dots[i].lost = s.lost; });
  });
}

// Every so often a slow ripple crosses the home sky. Dots brighten and shift a little as it passes, and it wakes one constellation on its way
const SPEED = 230, WIDE = 95;
const wave = { on: false, x: 0, y: 0, r: 0, end: 1, set: -1, hold: 0, wait: 4 };
function ripple(dt, W, H, quiet, ok) {
  if (quiet) { wave.on = false; wave.hold = 0; wave.wait = Math.max(wave.wait, 5); return; }
  wave.hold = Math.max(0, wave.hold - dt);
  if (wave.on) {
    wave.r += SPEED * dt; const s = sky.sets[wave.set];
    if (s && !s.woken && wave.r > Math.hypot(s.cx - wave.x, s.cy - wave.y)) { s.woken = true; wave.hold = 4.2; }
    if (wave.r > wave.end) { wave.on = false; wave.wait = 9 + Math.random() * 8; }
    return;
  }
  if (wave.hold || (wave.wait -= dt) > 0) return;
  const can = sky.sets.map(function (s, k) { return k !== wave.set && ok(s) ? k : -1; }).filter(function (k) { return k >= 0; });
  if (!can.length) { wave.wait = 2; return; }
  wave.set = can[Math.floor(Math.random() * can.length)]; const s = sky.sets[wave.set]; s.woken = false;
  // It starts off to one side of the constellation, inside the window
  let best = 1e9; const far = Math.min(W, H) * 0.42;
  for (let k = 0; k < 24; k++) { const x = Math.random() * W, y = Math.random() * H, d = Math.abs(Math.hypot(x - s.cx, y - s.cy) - far); if (d < best) { best = d; wave.x = x; wave.y = y; } }
  wave.r = 0; wave.end = Math.hypot(W, H) * 0.75; wave.on = true;
}
// How strongly the ripple is passing a point, 0 to 1: it softens as it spreads
const passing = function (r) { const k = (r - wave.r) / WIDE; return Math.exp(-k * k) * smooth(wave.r / 140) * (1 - smooth(wave.r / wave.end)); };

export function drawStars(t, dt) {
  const d = grid.dpr, W = grid.w / d, H = grid.h / d;
  if (cv.width !== grid.w || cv.height !== grid.h) { cv.width = grid.w; cv.height = grid.h; }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  const cx = labelGeo.cx0 / d, cy = labelGeo.cy0 / d, R = labelGeo.R / d, key = [W, H, R | 0, cornerBand.top | 0, cornerBand.statusRight | 0].join();
  if (key !== sig && R && cornerBand.top && nameBounds().w && (page.target === 'hero' || !sig)) { sig = key; build(W, H, cx, cy, R); blockAt = -1; }
  const hide = dive.open || dive.dir !== 0;
  shown = reduceMotion ? +!hide : clamp(shown + (hide ? -dt / 0.35 : dt / 0.6), 0, 1);
  if (!page.moving && !hide && t - blockAt > 0.3 && sky.dots.length) { blockAt = t; readBlocks(W, H); }
  if (!shown || !sky.dots.length) { sky.on = -1; return; }

  const away = clamp(Math.max(Math.abs(page.p), page.q), 0, 1), still = reduceMotion ? 0 : 1, mouse = state.hasPointer && state.booted && !hide;
  if (mouse) { mx = state.clientX; my = state.clientY; }
  const ease = 1 - Math.exp(-dt * 3.2); parX += ((mouse ? mx / W - 0.5 : 0) - parX) * ease; parY += ((mouse ? my / H - 0.5 : 0) - parY) * ease;

  const near = 1 - Math.exp(-dt * 9), slow = 1 - Math.exp(-dt * 6);
  drift(W, H);
  sky.dots.forEach(function (p) {
    const far = 8 + 26 * p.par;
    p.x = p.x0 + (Math.sin(t * p.w + p.f) * 5 - parX * far) * still + page.p * W * (0.03 + 0.07 * p.par);
    p.y = p.y0 + (p.off || 0) + (Math.cos(t * p.w * 0.8 + p.f * 1.7) * 5 - parY * far) * still + page.q * H * (0.03 + 0.07 * p.par);
    // Loose dots shy a little away from the cursor
    const dx = p.x - mx, dy = p.y - my, q = Math.hypot(dx, dy) || 1, n = mouse ? smooth(1 - q / 130) : 0;
    p.near += (n - p.near) * near;
    if (!p.star && still) { p.x += dx / q * 12 * p.near; p.y += dy / q * 12 * p.near; }
    const covered = !page.moving && blocks.some(function (b) { return inBox(b, p.x, p.y); });
    p.wave = 0;
    if (wave.on) { const wx = p.x - wave.x, wy = p.y - wave.y, wr = Math.hypot(wx, wy) || 1; p.wave = passing(wr); p.x += wx / wr * 10 * p.wave; p.y += wy / wr * 10 * p.wave; }
    p.show += ((covered || p.lost ? 0 : p.inner ? away : 1) - p.show) * slow;
  });

  // Which constellation: the closest one within reach. Touch screens: under the finger, else one after another
  const narrow = away > 0 && document.documentElement.classList.contains('narrow-ui');
  const open = function (x, y) { return !blocks.some(function (b) { return inBox(b, x, y); }); };
  const lineOpen = function (s) { return s.lines.every(function (l) { const a = sky.dots[s.idx[l[0]]], b = sky.dots[s.idx[l[1]]]; return [0.2, 0.4, 0.6, 0.8].every(function (f) { return open(lerp(a.x, b.x, f), lerp(a.y, b.y, f)); }); }); };
  const ok = function (s) { return !page.moving && !narrow && s.idx.every(function (i) { const p = sky.dots[i]; return p.show > 0.6 && p.x > 0 && p.x < W && p.y > 0 && p.y < H; }) && lineOpen(s); };
  const home = page.target === 'hero' && !reduceMotion;
  ripple(dt, W, H, !home || page.moving || hide || !state.booted, ok);
  let pick = -1, bd = 1e9;
  if (mouse && (canHover.matches || t - state.lastMove < 2.5)) sky.sets.forEach(function (s, k) {
    if (!ok(s)) return;
    let q = 1e9; s.lines.forEach(function (l) { q = Math.min(q, segDist(mx, my, sky.dots[s.idx[l[0]]], sky.dots[s.idx[l[1]]])); });
    if (q < (sky.on === k ? 85 : 60) && q < bd) { bd = q; pick = k; }
  });
  else if (!canHover.matches && !home && !reduceMotion && t > 3) { const can = sky.sets.map(function (s, k) { return ok(s) ? k : -1; }).filter(function (k) { return k >= 0; }), beat = (t - 3) / 4.5; if (can.length && beat % 1 < 0.72) pick = can[(Math.floor(beat) * 2) % can.length]; }
  const woken = pick < 0 && wave.hold > 0 && (sky.on === wave.set || ok(sky.sets[wave.set]));
  if (woken) pick = wave.set;
  if (pick !== sky.on && pick >= 0 && sky.sets[pick].glow === 0) woken ? plan(sky.sets[pick], wave.x, wave.y) : plan(sky.sets[pick], mx, my);
  sky.on = pick;

  sky.sets.forEach(function (s, k) {
    const on = k === sky.on;
    s.glow = reduceMotion ? +on : clamp(s.glow + (on ? dt / 0.3 : -dt / 0.6), 0, 1);
    if (on) s.amt = reduceMotion ? 1 : Math.min(1, s.amt + dt / (0.45 + s.deep * 0.09)); else if (!s.glow) s.amt = 0;
    if (!s.glow) return;
    const a = smooth(s.glow) * shown, at = s.amt * (s.deep + 0.6);
    g.strokeStyle = INK; g.lineWidth = 1;
    s.order.forEach(function (o) {
      const v = smooth((at - o[2]) / 1.4); if (!v) return;
      const p = sky.dots[s.idx[o[0]]], q = sky.dots[s.idx[o[1]]], len = Math.hypot(q.x - p.x, q.y - p.y) || 1, gap = Math.min(7, len * 0.2), e = gap + (len - 2 * gap) * v, ux = (q.x - p.x) / len, uy = (q.y - p.y) / len;
      g.globalAlpha = 0.5 * a; g.beginPath(); g.moveTo(p.x + ux * gap, p.y + uy * gap); g.lineTo(p.x + ux * e, p.y + uy * e); g.stroke();
    });
    s.idx.forEach(function (i, n) { sky.dots[i].lift = smooth((at - s.step[n] + 0.3) / 0.8) * a; });
    const c = sky.dots[s.idx[0]], nx = s.cx + c.x - c.x0, ny = s.ny + c.y - c.y0;
    if (s.ny !== undefined && [-1, 0, 1].every(function (o) { return open(nx + o * s.name.length * 5, ny); })) { g.globalAlpha = 0.72 * a * smooth((s.amt - 0.6) / 0.4); g.fillStyle = INK; g.font = '400 12px "Lexend Deca", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '1.4px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.name, nx, ny); }
  });

  sky.dots.forEach(function (p, i) {
    const born = reduceMotion ? 1 : smooth((t - 0.5 - ((i * 0.618) % 1) * 0.9) / 0.5), lift = p.lift || 0; p.lift = 0;
    const al = born * p.show * shown; if (al < 0.01) return;
    g.fillStyle = INK; g.globalAlpha = al * clamp(lerp(0.16 + 0.44 * p.z, 1, Math.max(lift, p.near * 0.5, p.wave * 0.85)), 0, 1);
    g.beginPath(); g.arc(p.x, p.y, 0.9 + 1.5 * p.z + 1.1 * lift + 0.4 * p.near + 0.7 * p.wave, 0, TAU); g.fill();
    if (lift > 0.01) { g.globalAlpha = al * lift; g.fillStyle = ACCENT; g.fill(); }
  });
  g.globalAlpha = 1;
}
