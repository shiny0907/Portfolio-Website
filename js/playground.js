// The picture playground: a case study section's pictures scattered over a space you move round in any direction.
// Drag (mouse or finger) to look around; scroll, pinch or + and - to zoom. Clicking a picture flies to it and
// makes it large (a full page shows at a readable width from its top: scroll to read it to the end); the arrows go
// to the one before or after. SEE ALL zooms out over the whole set. Clicking empty space, Escape, BACK TO CASE
// STUDY or the browser's back button closes it (from a large picture, the first of those goes back to roaming).
// On a touchscreen, touching empty space never closes it: fingers land there all the time while pinching and moving.
// case.js opens it (openPlayground) from a picture on the strip, or from a section's EXPLORE ALL card.
// It stays light with a lot of pictures (a section can hold 200): each shows as a small copy (js/thumbs.js), a
// sharper one once it's on screen and large enough to need it, and the original only when it's opened large. While
// the view moves, the browser scales what it has already drawn (is-moving), and draws it again sharp when it stops.
import { reduceMotion, clamp } from './core.js';
import { cornerBand } from './grid/corners.js';
import { thumb, THUMB_W } from './thumbs.js';

const root = document.getElementById('playground');
const viewEl = root.querySelector('.pg-view');
const world = root.querySelector('.pg-world');
const bar = root.querySelector('.pg-bar');
const foot = root.querySelector('.pg-foot');
const backBtn = root.querySelector('.pg-back');
const allBtn = root.querySelector('.pg-all');
const prevBtn = root.querySelector('.pg-prev');
const nextBtn = root.querySelector('.pg-next');
const kickerEl = root.querySelector('.pg-kicker');
const capEl = root.querySelector('.pg-cap');

const Z_MAX = 3;
const pg = {
  open: false, title: '', items: [], figs: [], rects: [], box: null, focus: -1,
  cam: { x: 0, y: 0, z: 1 }, tgt: { x: 0, y: 0, z: 1 }, zMin: 0.3,
  ptrs: new Map(), drag: null, pinch: null, moved: false, press: null, touchAt: -1e9, pushed: false, returnFocus: null, applied: '', vw: 0, vh: 0
};
export function playgroundOpen() { return pg.open; }

// ---- Opening and closing ----
// items: [{ src, alt, ratio? }], start: the picture to open on (large), or -1 for the whole set
export function openPlayground(title, items, start) {
  if (pg.open || !items.length) return;
  pg.open = true;
  pg.openedAt = performance.now();
  pg.title = title;
  pg.items = items;
  pg.focus = -1;
  pg.returnFocus = document.activeElement;
  world.innerHTML = items.map(function (it, i) {
    // Each starts as its smallest copy (loaded as you come near it); refreshTiers sharpens the ones that need it
    const small = thumb(it.src, 's');
    return '<button class="pg-fig" type="button" data-i="' + i + '" data-cursor="VIEW" aria-label="' + esc(it.alt || 'Picture ' + (i + 1)) + '">' +
      '<img src="' + esc(small) + '" data-tier="' + (small === it.src ? 'full' : 's') + '" alt="" draggable="false" decoding="async"' + (i === start ? '' : ' loading="lazy"') + '></button>';
  }).join('');
  pg.figs = Array.prototype.slice.call(world.children);
  pg.figs.forEach(function (f, i) {
    f.style.transitionDelay = reduceMotion ? '' : Math.min(i * 30, 420) + 'ms';
    // The real shape, once the original has loaded (only a picture without copies needs this: image-sizes.js
    // knows the rest)
    const img = f.querySelector('img');
    img.addEventListener('load', function () {
      if (!img.naturalWidth || img.dataset.tier !== 'full') return;
      const r = img.naturalWidth / img.naturalHeight;
      pg.items[i].nw = img.naturalWidth;
      if (!pg.items[i].ratio || Math.abs(r - pg.items[i].ratio) > 0.01) { pg.items[i].ratio = r; relayout(); }
    });
  });
  root.hidden = false;
  root.setAttribute('aria-label', title + ' pictures');
  layout();
  const c0 = start >= 0 ? centreOf(start) : { x: 0, y: 0 };
  pg.cam = { x: c0.x, y: c0.y, z: reduceMotion ? 1 : 0.82 };
  pg.tgt = { x: c0.x, y: c0.y, z: 1 };
  if (start >= 0) setFocus(start); else { showCaption(); refreshTiers(); }
  apply();
  // Only the pictures on screen fade and grow in: the rest (most of them, in a big set) simply appear, so opening
  // doesn't animate two hundred pictures nobody can see
  const near = viewBox(0.25);
  pg.figs.forEach(function (f, i) { if (!inBox(pg.rects[i], near)) f.style.transition = 'none'; });
  void root.offsetWidth;   // so the pictures fade and grow in
  root.classList.add('is-in');
  setTimeout(function () { pg.figs.forEach(function (f) { f.style.transitionDelay = ''; f.style.transition = ''; }); }, 900);
  try { history.pushState({ page: 'case', pg: true }, '', location.hash); pg.pushed = true; } catch (err) { pg.pushed = false; }
  try { backBtn.focus({ preventScroll: true }); } catch (err) { /* focus is a nicety */ }
}
function closePlayground(fromHistory) {
  if (!pg.open) return;
  if (!fromHistory && pg.pushed) { pg.pushed = false; try { history.back(); return; } catch (err) { /* fall through */ } }
  pg.pushed = false;
  pg.open = false;
  pg.ptrs.clear(); pg.drag = pg.pinch = null;
  root.classList.remove('is-in', 'is-focus');
  root.hidden = true;
  world.innerHTML = '';
  pg.figs = [];
  setMoving(false);
  const f = pg.returnFocus;
  if (f && f.focus && document.contains(f)) try { f.focus({ preventScroll: true }); } catch (err) { /* nicety */ }
}
// The case study closed under it (back, or a link): shut at once
export function shutPlayground() { if (pg.open) { pg.pushed = false; closePlayground(true); } }
// Back (the button, or the browser's) steps off the playground's own history entry. That's all it was: the case
// study and the pages behind it stay as they are, so they never hear of it. (This listener is added before
// pages.js's, as case.js, which pages.js imports, imports this module.)
window.addEventListener('popstate', function (e) {
  if (pg.open && !(history.state && history.state.pg)) { closePlayground(true); e.stopImmediatePropagation(); }
});
backBtn.addEventListener('click', function () { closePlayground(false); });
allBtn.addEventListener('click', seeAll);
prevBtn.addEventListener('click', function () { step(-1); });
nextBtn.addEventListener('click', function () { step(1); });

const esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

// ---- Where everything goes ----
// The bar and the caption sit round the corner texts, as the case study's do; the space between is the view.
function area() {
  const vw = root.clientWidth, vh = root.clientHeight;
  const top = bar.offsetTop + bar.offsetHeight + 16, bottom = foot.offsetTop - 16;
  return { vw: vw, vh: vh, top: top, bottom: bottom, w: vw, h: Math.max(160, bottom - top), cy: (top + bottom) / 2 };
}
function placeControls() {
  const vw = root.clientWidth, vh = root.clientHeight, cb = cornerBand;
  if (cb.top) bar.style.top = Math.round(cb.top + clamp(vh * 0.03, 14, 28)) + 'px';
  if (cb.bottom) foot.style.bottom = Math.round(vh - cb.bottom + 14) + 'px';
  // The pictures fade out under the bar and the caption
  const top = bar.offsetTop + bar.offsetHeight, bottom = foot.offsetTop;
  viewEl.style.setProperty('--fade-top', Math.round(top - 24) + 'px');
  viewEl.style.setProperty('--clear-top', Math.round(top + 14) + 'px');
  viewEl.style.setProperty('--clear-bottom', Math.round(vh - bottom + 14) + 'px');
  viewEl.style.setProperty('--fade-bottom', Math.round(vh - bottom - 10) + 'px');
  pg.vw = vw; pg.vh = vh;
}
// Scatter the pictures round the first one, each as near the middle as it fits without touching another, the
// cloud as wide as the screen is. Sizes: a square picture is U across. A tall one (a whole page) is narrower, and
// shows only its top in the cloud, shaped like a screen (a phone's for a phone page): opened large, it unrolls to its
// whole length to read.
function layout() {
  placeControls();
  const a = area(), narrow = a.vw < 700;
  const U = narrow ? a.vw * 0.62 : clamp(Math.min(a.vw, a.h * 1.4) * 0.34, 200, 480);
  const gap = Math.round(clamp(U * 0.14, 16, 52));
  const ex = Math.sqrt(narrow ? 0.85 : clamp(a.w / a.h, 1, 2.2));
  const rand = rng(pg.items.length * 7919 + 17);
  const rects = [];
  // The pictures placed so far, filed in a grid of cells, so each try checks only the ones near it
  const CELL = U * 1.5, cells = new Map();
  const key = function (cx, cy) { return (cx + 30000) * 60000 + cy + 30000; };
  const hits = function (x, y, w, h) {
    const cx1 = Math.floor((x + w + gap) / CELL), cy0 = Math.floor((y - gap) / CELL), cy1 = Math.floor((y + h + gap) / CELL);
    for (let cx = Math.floor((x - gap) / CELL); cx <= cx1; cx++) {
      for (let cy = cy0; cy <= cy1; cy++) {
        const list = cells.get(key(cx, cy));
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const o = list[k];
          if (x < o.x + o.w + gap && x + w + gap > o.x && y < o.y + o.h + gap && y + h + gap > o.y) return true;
        }
      }
    }
    return false;
  };
  const file = function (o) {
    for (let cx = Math.floor((o.x - gap) / CELL); cx <= Math.floor((o.x + o.w + gap) / CELL); cx++) {
      for (let cy = Math.floor((o.y - gap) / CELL); cy <= Math.floor((o.y + o.h + gap) / CELL); cy++) {
        const k = key(cx, cy);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(o);
      }
    }
  };
  // Each ring remembers the smallest picture that found no room on it: one at least as wide and as tall goes
  // straight past it (the rings fill from the middle out, so without this each picture would try them all again)
  const full = [];
  pg.items.forEach(function (it) {
    const r = it.ratio || 4 / 3, phone = r < 0.7 && (it.nw || 9999) <= 800;
    let w, h, whole;
    if (r < 0.7) { w = U * (phone ? 0.46 : 0.8); h = w / Math.max(r, phone ? 0.46 : 0.62); whole = w / r; }
    else { w = U * Math.sqrt(r); h = w / r; if (w > U * 2.1) { w = U * 2.1; h = w / r; } whole = h; }
    w = Math.round(w); h = Math.round(h); whole = Math.round(whole);
    let at = null;
    if (!rects.length) at = { x: -w / 2, y: -h / 2 };
    for (let ring = 0; !at && ring < 596; ring++) {
      const no = full[ring];
      if (no && no.some(function (f) { return w >= f[0] && h >= f[1]; })) continue;
      const rad = U * (0.4 + ring * 0.1);
      const steps = Math.max(8, Math.round(2 * Math.PI * rad / (U * 0.12)));
      const a0 = rand() * Math.PI * 2, ok = [];
      for (let s = 0; s < steps; s++) {
        const an = a0 + s / steps * Math.PI * 2;
        const x = Math.cos(an) * rad * ex - w / 2, y = Math.sin(an) * rad / ex - h / 2;
        if (!hits(x, y, w, h)) ok.push({ x: x, y: y });
      }
      if (ok.length) at = ok[Math.floor(rand() * ok.length)];
      else (full[ring] = full[ring] || []).push([w, h]);
    }
    const o = { x: Math.round(at.x), y: Math.round(at.y), w: w, h: h, full: whole };
    rects.push(o);
    file(o);
  });
  pg.rects = rects;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  rects.forEach(function (o, i) {
    x0 = Math.min(x0, o.x); y0 = Math.min(y0, o.y); x1 = Math.max(x1, o.x + o.w); y1 = Math.max(y1, o.y + o.h);
    const s = pg.figs[i].style;
    s.left = o.x + 'px'; s.top = o.y + 'px'; s.width = o.w + 'px'; s.height = (i === pg.focus ? o.full : o.h) + 'px';
  });
  pg.box = { x0: x0, y0: y0, x1: x1, y1: y1 };
  pg.zMin = Math.min(1, fitAll().z) * 0.85;
  pg.applied = '';
}
// A picture's shape changed, or the window did: lay out again and keep looking at the same picture
function relayout() {
  if (!pg.open) return;
  const keep = pg.focus >= 0 ? pg.focus : nearest();
  layout();
  if (pg.focus >= 0) { const f = frameOf(pg.focus); pg.tgt = f; pg.cam = { x: f.x, y: f.y, z: f.z }; }
  else if (keep >= 0) { const c = centreOf(keep); pg.tgt.x = pg.cam.x = c.x; pg.tgt.y = pg.cam.y = c.y; }
  refreshTiers();
}
new ResizeObserver(function () { if (pg.open && (root.clientWidth !== pg.vw || root.clientHeight !== pg.vh)) relayout(); }).observe(root);

function centreOf(i) { const o = pg.rects[i]; return { x: o.x + o.w / 2, y: o.y + o.h / 2 }; }
// Picture i at its whole length (as it is when opened large)
function wholeOf(i) { const o = pg.rects[i]; return { x: o.x, y: o.y, w: o.w, h: o.full }; }
function nearest() {
  let best = -1, bd = Infinity;
  pg.rects.forEach(function (o, i) { const c = centreOf(i), d = Math.hypot(c.x - pg.cam.x, c.y - pg.cam.y); if (d < bd) { bd = d; best = i; } });
  return best;
}
// The camera that shows picture i large: the whole of it if it fits; a tall one at a readable width, from its top
function frameOf(i) {
  const o = wholeOf(i), a = area(), c = { x: o.x + o.w / 2, y: o.y + o.h / 2 };
  const res = (pg.items[i].nw || 1440) / o.w * 1.25;   // no further than its pixels allow (with a little to spare)
  const tall = o.h / o.w > 1.45;
  let z;
  if (tall) z = Math.min(Math.min(a.w * 0.9, 760) / o.w, res, Z_MAX);
  else z = Math.min(a.w * 0.9 / o.w, a.h * 0.92 / o.h, res, Z_MAX);
  let y = c.y;
  if (o.h * z > a.h * 0.92) y = o.y + (a.h * 0.5 - 8) / z;   // longer than the screen: start at its top
  return { x: c.x, y: y, z: Math.max(z, 0.2) };
}
function fitAll() {
  const b = pg.box, a = area();
  if (!b) return { x: 0, y: 0, z: 1 };
  const z = Math.min(a.w * 0.92 / (b.x1 - b.x0), a.h * 0.92 / (b.y1 - b.y0), 1);
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, z: z };
}

// ---- Looking at one picture ----
function setFocus(i, stay) {
  pg.focus = i;
  pg.figs.forEach(function (f, k) {
    f.classList.toggle('is-on', k === i);
    const o = pg.rects[k];
    if (o) f.style.height = (k === i ? o.full : o.h) + 'px';   // the one opened large unrolls; the rest roll back up
  });
  root.classList.toggle('is-focus', i >= 0);
  if (i >= 0 && !stay) pg.tgt = frameOf(i);
  showCaption();
  refreshTiers();
}

// ---- Which copy each picture shows ----
// The one opened large: the original. The rest: the small copy, or the sharper one once it's on screen and shown
// wider than the small one can fill. A new copy is decoded before it goes in, so nothing flashes.
const UP = THUMB_W.s * 1.15, DOWN = THUMB_W.s * 0.8;
function setTier(i, tier) {
  const f = pg.figs[i], img = f && f.querySelector('img');
  if (!img || img.dataset.want === tier || (!img.dataset.want && img.dataset.tier === tier)) return;
  const src = pg.items[i].src, url = tier === 'full' ? src : thumb(src, tier);
  img.dataset.want = tier;
  if (url === img.getAttribute('src')) { img.dataset.tier = tier; return; }
  const pre = new Image();
  pre.src = url;
  const swap = function () {
    if (!pg.open || pg.figs[i] !== f || img.dataset.want !== tier) return;
    img.src = url;
    img.dataset.tier = tier;
  };
  (pre.decode ? pre.decode() : Promise.resolve()).then(swap, swap);
}
// What's on screen, in the world's units, with that much of a screen to spare round it
function viewBox(spare) {
  const a = area(), s = toScreen(a), c = pg.cam, hw = a.vw / c.z * spare, hh = a.vh / c.z * spare;
  return { x0: c.x - s.cx / c.z - hw, x1: c.x + (a.vw - s.cx) / c.z + hw, y0: c.y - s.cy / c.z - hh, y1: c.y + (a.vh - s.cy) / c.z + hh };
}
function inBox(o, b) { return o.x < b.x1 && o.x + o.w > b.x0 && o.y < b.y1 && o.y + o.h > b.y0; }
function refreshTiers() {
  if (!pg.open || !pg.rects.length) return;
  const c = pg.cam, dpr = Math.min(window.devicePixelRatio || 1, 2), seenBox = viewBox(0.5);
  pg.rects.forEach(function (o, i) {
    const img = pg.figs[i] && pg.figs[i].querySelector('img');
    if (!img) return;
    const now = img.dataset.want || img.dataset.tier;
    if (thumb(pg.items[i].src, 's') === pg.items[i].src) return;   // no copies: always the original
    if (i === pg.focus) { setTier(i, 'full'); return; }
    const seen = inBox(o, seenBox);
    const need = o.w * c.z * dpr;
    let tier = now === 'full' ? 'c' : now;
    if (need > UP && seen) tier = 'c';
    else if (need < DOWN) tier = 's';
    setTier(i, tier);
  });
}
// While the view moves, the pictures are scaled as drawn (fast), then drawn again sharp when it stops
function setMoving(on) {
  if (pg.moving === on) return;
  pg.moving = on;
  root.classList.toggle('is-moving', on);
  if (!on) refreshTiers();
}
function unfocus() {
  if (pg.focus < 0) return;
  const c = centreOf(pg.focus);
  setFocus(-1);
  pg.tgt = { x: c.x, y: c.y, z: 1 };
}
function step(d) {
  const n = pg.items.length;
  setFocus(((pg.focus < 0 ? (d > 0 ? -1 : 0) : pg.focus) + d + n) % n);
}
function seeAll() { setFocus(-1); pg.tgt = fitAll(); }
const two = function (n) { return (n < 10 ? '0' : '') + n; };
function showCaption() {
  const n = pg.items.length, i = pg.focus;
  const touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  kickerEl.innerHTML = esc(pg.title) + '<b>' + (i >= 0 ? two(i + 1) + ' / ' + two(n) : n + ' PICTURES') + '</b>';
  capEl.textContent = i >= 0 ? (pg.items[i].alt || '')
    : touch ? 'Drag to look around, pinch to zoom, tap a picture to see it large.'
      : 'Drag to look around, scroll to zoom. Click a picture to see it large.';
}

// ---- Moving round ----
function toScreen(a) { return { cx: a.vw / 2, cy: a.cy }; }
// Where the middle of the view may go: over the pictures; with one picture large, over that one only (a page
// longer than the screen scrolls from its top to its end and stops there)
function limits(z) {
  const b = pg.box;
  if (pg.focus < 0) return { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 };
  const o = wholeOf(pg.focus), a = area(), c = { x: o.x + o.w / 2, y: o.y + o.h / 2 };
  const hw = a.w / 2 / z, hh = a.h / 2 / z, pad = 8 / z;
  const xs = o.w * z > a.w ? [o.x + hw - pad, o.x + o.w - hw + pad] : [c.x, c.x];
  const ys = o.h * z > a.h ? [o.y + hh - pad, o.y + o.h - hh + pad] : [c.y, c.y];
  return { x0: xs[0], x1: xs[1], y0: ys[0], y1: ys[1] };
}
// Keep the view inside those (with a little give while dragging)
function bounded(c, soft) {
  if (!pg.box) return c;
  const L = limits(c.z);
  const lim = function (v, lo, hi) {
    if (v < lo) return soft ? lo - Math.pow(lo - v, 0.8) : lo;
    if (v > hi) return soft ? hi + Math.pow(v - hi, 0.8) : hi;
    return v;
  };
  return { x: lim(c.x, L.x0, L.x1), y: lim(c.y, L.y0, L.y1), z: c.z };
}
// Zoom by f round screen point (sx, sy), keeping the spot under it in place
function zoomAt(f, sx, sy, now) {
  const a = area(), s = toScreen(a), from = now ? pg.cam : pg.tgt;
  const z = clamp(from.z * f, pg.zMin, Z_MAX);
  // Zooming well out from a large picture lets go of it, back to roaming
  if (pg.focus >= 0 && z < frameOf(pg.focus).z * 0.6) setFocus(-1, true);
  const wx = (sx - s.cx) / from.z + from.x, wy = (sy - s.cy) / from.z + from.y;
  let c = { x: wx - (sx - s.cx) / z, y: wy - (sy - s.cy) / z, z: z };
  if (!now) c = bounded(c);
  pg.tgt = c;
  if (now) pg.cam = { x: c.x, y: c.y, z: c.z };
}

viewEl.addEventListener('wheel', function (e) {
  e.preventDefault();
  e.stopPropagation();
  if (!pg.open) return;
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  let dx = e.deltaX * scale, dy = e.deltaY * scale;
  if (e.ctrlKey) { zoomAt(Math.exp(-dy * 0.01), e.clientX, e.clientY, false); return; }   // pinch on a trackpad
  if (e.shiftKey && !dx) { dx = dy; dy = 0; }
  // A large picture taller than the screen scrolls, to read it; anywhere else scrolling zooms round the pointer
  // (a sideways swipe still moves sideways)
  const o = pg.focus >= 0 ? wholeOf(pg.focus) : null;
  const reading = o && o.h * pg.tgt.z > area().h + 1;
  if (reading || Math.abs(dx) > Math.abs(dy)) {
    pg.tgt = bounded({ x: pg.tgt.x + dx / pg.tgt.z, y: pg.tgt.y + (reading ? dy : 0) / pg.tgt.z, z: pg.tgt.z });
    return;
  }
  zoomAt(Math.exp(-clamp(dy, -200, 200) * 0.0016), e.clientX, e.clientY, false);
}, { passive: false });

// Fingers on the pictures belong to the playground alone: no page zoom, no double-tap zoom, no swipe back from the
// edge of the screen (Safari's, which would close it). That also stops the browser's own click, so release() below
// works out a finger's tap itself.
viewEl.addEventListener('touchstart', function (e) { if (pg.open && e.cancelable) e.preventDefault(); }, { passive: false });

// Dragging (one pointer) and pinching (two). The listeners for the rest of a drag go on the window, so a press
// that ends where it began is still an ordinary click on that picture.
viewEl.addEventListener('pointerdown', function (e) {
  if (!pg.open || (e.pointerType === 'mouse' && e.button !== 0)) return;
  pg.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pg.ptrs.size === 1) {
    pg.moved = false;
    // Remember what the press began on: the click that follows belongs to it, even if the hand drifts a
    // few pixels off a picture's edge before letting go (the browser would send that click to empty space)
    const fig = e.target.closest ? e.target.closest('.pg-fig') : null;
    pg.press = fig ? +fig.dataset.i : -1;
    // Catch the view where it is: a glide still running from a throw would otherwise jump on the first move
    pg.tgt = { x: pg.cam.x, y: pg.cam.y, z: pg.cam.z };
    pg.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, cam0: { x: pg.cam.x, y: pg.cam.y, z: pg.cam.z }, vx: 0, vy: 0, at: performance.now(), t0: performance.now(), lx: e.clientX, ly: e.clientY };
  } else if (pg.ptrs.size === 2) {
    const p = Array.from(pg.ptrs.values());
    pg.drag = null;
    pg.moved = true;
    pg.pinch = { d0: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, z0: pg.cam.z, mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2 };
  }
});
window.addEventListener('pointermove', function (e) {
  if (!pg.open || !pg.ptrs.has(e.pointerId)) return;
  pg.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pg.pinch && pg.ptrs.size >= 2) {
    const p = Array.from(pg.ptrs.values()), k = pg.pinch;
    const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
    zoomAt(clamp(k.z0 * d / k.d0, pg.zMin, Z_MAX) / pg.cam.z, mx, my, true);
    pg.cam.x -= (mx - k.mx) / pg.cam.z; pg.cam.y -= (my - k.my) / pg.cam.z;
    pg.tgt = { x: pg.cam.x, y: pg.cam.y, z: pg.cam.z };
    k.mx = mx; k.my = my;
    return;
  }
  const g = pg.drag;
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
  if (!pg.moved && Math.hypot(dx, dy) > 8) { pg.moved = true; root.classList.add('is-dragging'); }
  if (!pg.moved) return;
  const now = performance.now(), dt = Math.max(1, now - g.at);
  g.vx += ((e.clientX - g.lx) / dt - g.vx) * 0.4; g.vy += ((e.clientY - g.ly) / dt - g.vy) * 0.4;
  g.at = now; g.lx = e.clientX; g.ly = e.clientY;
  const c = bounded({ x: g.cam0.x - dx / g.cam0.z, y: g.cam0.y - dy / g.cam0.z, z: g.cam0.z }, true);
  pg.cam = c;
  pg.tgt = { x: c.x, y: c.y, z: c.z };
});
function release(e) {
  if (!pg.ptrs.has(e.pointerId)) return;
  pg.ptrs.delete(e.pointerId);
  const touch = e.pointerType !== 'mouse';
  if (touch) pg.touchAt = performance.now();
  const g = pg.drag;
  if (pg.pinch) { if (pg.ptrs.size < 2) pg.pinch = null; if (!pg.ptrs.size) pg.tgt = bounded(pg.tgt); return; }
  pg.drag = null;
  root.classList.remove('is-dragging');
  if (!g || e.pointerId !== g.id) return;
  if (pg.moved) {
    // With a picture large, a swipe off its side goes to the next one (or the one before)
    if (pg.focus >= 0) {
      const over = (pg.cam.x - bounded(pg.cam).x) * pg.cam.z, dy = Math.abs(e.clientY - g.y0), dx = e.clientX - g.x0;
      if (Math.abs(over) > 1 && Math.abs(dx) > Math.max(60, dy) && (Math.abs(over) > 40 || Math.abs(g.vx) > 0.5)) {
        step(dx < 0 ? 1 : -1);
        setTimeout(function () { pg.moved = false; }, 0);
        return;
      }
    }
    // A little throw when you let go
    const fresh = performance.now() - g.at < 80;
    const vx = fresh ? clamp(g.vx, -4, 4) : 0, vy = fresh ? clamp(g.vy, -4, 4) : 0;
    pg.tgt = bounded({ x: pg.cam.x - vx * 220 / pg.cam.z, y: pg.cam.y - vy * 220 / pg.cam.z, z: pg.cam.z });
    // and no click from the end of the drag
    setTimeout(function () { pg.moved = false; }, 0);
  } else if (touch && e.type === 'pointerup' && performance.now() - g.t0 < 600 && performance.now() - pg.openedAt >= 450) {
    // A finger's tap: a picture opens large (or lets go); empty space only lets go of a large one
    if (pg.press >= 0 && pg.press !== pg.focus) setFocus(pg.press); else if (pg.focus >= 0) unfocus();
  }
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);

// A click: a picture flies up large (or, already large, back into the cloud); empty space lets go of it
root.addEventListener('click', function (e) {
  // (not the click that comes from the tap that opened it, landing on whatever is now under the finger)
  const press = pg.press;
  pg.press = null;
  if (!pg.open || pg.moved || performance.now() - pg.openedAt < 450) return;
  if (!viewEl.contains(e.target)) return; // the bar and the caption have their own buttons
  if (e.detail > 0 && performance.now() - pg.touchAt < 800) return;   // a finger's tap: release() has dealt with it
  // A mouse or touch click goes to whatever the press began on; a keyboard click to the focused picture
  let i = -1;
  if (e.detail > 0 && press !== null) i = press;
  else { const fig = e.target.closest ? e.target.closest('.pg-fig') : null; if (fig) i = +fig.dataset.i; }
  if (i >= 0) { if (i === pg.focus) unfocus(); else setFocus(i); return; }
  // Empty space: back to roaming from a large picture, otherwise back to the case study
  if (pg.focus >= 0) unfocus(); else closePlayground(false);
});
// Tabbing to a picture brings it into view (and nothing scrolls the playground itself)
world.addEventListener('focusin', function (e) {
  const fig = e.target.closest ? e.target.closest('.pg-fig') : null;
  // (only from the keyboard: pressing a picture with the mouse focuses it too, and mustn't move the view)
  if (!fig || pg.focus >= 0 || !fig.matches(':focus-visible')) return;
  const c = centreOf(+fig.dataset.i);
  pg.tgt = bounded({ x: c.x, y: c.y, z: Math.max(pg.tgt.z, 0.7) });
});
root.addEventListener('scroll', function () { root.scrollTop = root.scrollLeft = 0; });
viewEl.addEventListener('scroll', function () { viewEl.scrollTop = viewEl.scrollLeft = 0; });

// Keys (taken here before the case study or the pages see them)
window.addEventListener('keydown', function (e) {
  if (!pg.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const k = e.key, onControl = e.target && e.target.closest && e.target.closest('button, a');
  let used = true;
  const pan = 140 / pg.tgt.z;
  if (k === 'Escape') { if (pg.focus >= 0) unfocus(); else closePlayground(false); }
  else if (k === 'ArrowRight' && pg.focus >= 0) step(1);
  else if (k === 'ArrowLeft' && pg.focus >= 0) step(-1);
  else if (k === 'ArrowRight') pg.tgt = bounded({ x: pg.tgt.x + pan, y: pg.tgt.y, z: pg.tgt.z });
  else if (k === 'ArrowLeft') pg.tgt = bounded({ x: pg.tgt.x - pan, y: pg.tgt.y, z: pg.tgt.z });
  else if (k === 'ArrowDown') pg.tgt = bounded({ x: pg.tgt.x, y: pg.tgt.y + pan, z: pg.tgt.z });
  else if (k === 'ArrowUp') pg.tgt = bounded({ x: pg.tgt.x, y: pg.tgt.y - pan, z: pg.tgt.z });
  else if (k === '+' || k === '=') { const a = area(); zoomAt(1.25, a.vw / 2, a.cy, false); }
  else if (k === '-' || k === '_') { const a = area(); zoomAt(0.8, a.vw / 2, a.cy, false); }
  else if (k === ' ' && !onControl) { const a = area(); pg.tgt = bounded({ x: pg.tgt.x, y: pg.tgt.y + (e.shiftKey ? -1 : 1) * a.h * 0.8 / pg.tgt.z, z: pg.tgt.z }); }
  else if (k === 'Tab') {
    // Focus stays inside while it's open
    const all = Array.prototype.slice.call(root.querySelectorAll('button:not([hidden])'));
    const at = all.indexOf(document.activeElement);
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) { const to = all[e.shiftKey ? all.length - 1 : 0]; if (to) to.focus({ preventScroll: true }); }
    else used = false;
  } else used = false;
  if (!used) return;
  e.preventDefault();
  e.stopImmediatePropagation();
});

// ---- Per frame (case.js calls this) ----
function apply() {
  const a = area(), s = toScreen(a), c = pg.cam;
  const tf = 'translate(' + (s.cx - c.x * c.z).toFixed(2) + 'px, ' + (s.cy - c.y * c.z).toFixed(2) + 'px) scale(' + c.z.toFixed(4) + ')';
  if (tf !== pg.applied) { world.style.transform = tf; pg.applied = tf; }
}
export function updatePlayground() {
  if (!pg.open) return;
  if (cornerBand.top && (Math.abs(parseFloat(bar.style.top) - Math.round(cornerBand.top + clamp(pg.vh * 0.03, 14, 28))) > 0.5)) placeControls();
  if (!pg.drag || !pg.moved) {
    if (!pg.pinch) {
      const k = reduceMotion ? 1 : 0.16, c = pg.cam, t = pg.tgt;
      // Zoom eases on a log scale, so zooming in and out feel the same
      const lz = Math.log(c.z) + (Math.log(t.z) - Math.log(c.z)) * k;
      c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; c.z = Math.exp(lz);
      if (Math.abs(t.x - c.x) < 0.05 && Math.abs(t.y - c.y) < 0.05 && Math.abs(t.z - c.z) < 0.0005) { c.x = t.x; c.y = t.y; c.z = t.z; }
    }
  }
  const t = pg.tgt, c = pg.cam;
  // (a slow glide's last stretch counts as still, so the pictures sharpen as it lands)
  setMoving(!!(pg.drag && pg.moved) || !!pg.pinch || Math.abs(t.x - c.x) * c.z > 2 || Math.abs(t.y - c.y) * c.z > 2 || Math.abs(Math.log(t.z / c.z)) > 0.004);
  apply();
}
