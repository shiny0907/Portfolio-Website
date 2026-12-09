// About page: layout, headings that come in letter by letter, and the photo
import { stage, camBase, reduceMotion, clamp, smoothstep } from './core.js';
import { drawText, fitTextCanvas, textWidth, LABEL_COLOR, ACCENT } from './type.js';
import { namePx, NAME_OPTS } from './grid/name.js';
import { page } from './pages.js';
import { grid, gctx } from './grid/grid.js';
import { labelGeo, LABEL_Z } from './grid/labels.js';
import { PARK_X } from './layout.js';
import { state } from './state.js';

export const aboutEl = document.getElementById('about');

// About text fills the space left of the parked centerpiece and its labels; on narrow screens it takes the full width
export function layoutAbout() {
  const w = stage.clientWidth || window.innerWidth;
  const ppuCss = labelGeo.ppu / grid.dpr;
  const right = labelGeo.cx0 / grid.dpr + (PARK_X * (camBase.z - LABEL_Z) / camBase.z - 2.75) * ppuCss;
  const narrow = right < w * 0.58;
  const aw = narrow ? w : Math.max(320, right);
  aboutEl.classList.toggle('is-narrow', narrow);
  wideRoom = !narrow;
  aboutEl.style.setProperty('--about-w', aw + 'px');
  fitAbout();
}

// ---------- Wide layout (three columns): fit the window, never scroll ----------
// ABOUT ME over the intro on the left, the photo in the middle, the résumé on the right, all ending on one line.
// The photo keeps one pill shape (PHOTO_RATIO) at every size: its height is the content's height, its width follows.
// That height is what the text needs (the taller of the left column and the résumé), with a little slack so the
// résumé's blocks breathe. The gaps above and below take the rest, at least edge + 56px (clear of the fade under
// the corner texts).
// The whole layout is then scaled (CSS zoom) to suit the window: the largest scale at which the text columns keep a
// comfortable width and everything fits the height. Short or narrower windows scale it down a little rather than
// squeezing the columns; big screens scale it up, until the content fills about FILL of the window's height. If even
// ZOOM_MIN doesn't fit, the stacked layout is used instead, which may scroll.
const aboutInner = aboutEl.querySelector('.about-inner');
const fitParts = {
  title: aboutEl.querySelector('.about-title-wrap'),
  intro: aboutEl.querySelector('.about-intro'),
  details: aboutEl.querySelector('.about-details'),
  photo: aboutEl.querySelector('.about-photo canvas')
};
const PHOTO_RATIO = 0.56, SLACK = 1.12, ZOOM_MIN = 0.8, ZOOM_MAX = 1.3, FILL = 0.62;
const PAD_MIN = 56, PAD_MAX = 96, RESUME_GAP = 20, PHOTO_MIN = 300, INTRO_MIN = 300, RESUME_MIN = 400;
let wideRoom = false;
export let aboutZoom = 1;   // the canvases draw at this scale too, so they stay sharp
// The résumé's blocks as they stack on wide screens (Education and Tools come out of their two-column row)
function resumeBlocks() {
  const out = [];
  Array.prototype.forEach.call(fitParts.details.children, function (c) {
    if (c.classList.contains('about-cols')) Array.prototype.push.apply(out, c.children);
    else out.push(c);
  });
  return out;
}
function setPhotoHeight(h) {
  aboutInner.style.setProperty('--photo-h', Math.round(h) + 'px');
  aboutInner.style.setProperty('--photo-w', Math.round(h * PHOTO_RATIO) + 'px');
}
// Height the text needs at the current column widths (fractional, so rounding never leaves the text a pixel taller)
const heightOf = function (el) { return el.getBoundingClientRect().height; };
function textHeight(rowGap) {
  const left = heightOf(fitParts.title) + rowGap + heightOf(fitParts.intro);
  const blocks = resumeBlocks();
  let right = RESUME_GAP * Math.max(0, blocks.length - 1);
  blocks.forEach(function (b) { right += heightOf(b); });
  return Math.ceil(Math.max(left, right));
}
function clearFit() {
  aboutInner.style.zoom = '';
  aboutInner.style.width = '';
  ['--about-pad', '--about-side', '--photo-h', '--photo-w'].forEach(function (p) { aboutInner.style.removeProperty(p); });
  aboutZoom = 1;
}
// Lay the page out as it would be at scale z (measured unscaled, at the width it will have before scaling down or
// up), and say whether it fits. Returns the content height in unscaled px.
function layoutAt(z, m) {
  aboutInner.style.width = (m.width / z).toFixed(2) + 'px';
  aboutInner.style.setProperty('--about-side', (m.edge / z).toFixed(2) + 'px');
  const roomMax = (m.avail - 2 * (m.edge + PAD_MAX)) / z;
  // The photo's width changes the résumé's width and so its height: settle in a few rounds
  let h = Math.max(PHOTO_MIN, roomMax);
  for (let i = 0; i < 5; i++) {
    setPhotoHeight(h);
    const need = textHeight(m.rowGap);
    const next = Math.max(PHOTO_MIN, need, Math.min(roomMax, need * SLACK));
    if (Math.abs(next - h) < 1) break;
    h = next;
  }
  h = Math.ceil(Math.max(h, textHeight(m.rowGap)));
  setPhotoHeight(h);
  // The columns fit across (nothing spills off the side) and the content fits the height
  const ok = aboutInner.scrollWidth <= aboutInner.clientWidth + 1 &&
    fitParts.intro.offsetWidth >= INTRO_MIN && fitParts.details.offsetWidth >= RESUME_MIN &&
    h * z + 2 * (m.edge + PAD_MIN) <= m.avail - 2 && (z <= 1 || h * z <= m.avail * FILL);
  return { h: h, ok: ok };
}
function fitAbout() {
  if (!aboutInner) return;
  clearFit();   // measure from scratch, unscaled
  aboutEl.classList.toggle('is-wide', wideRoom);
  if (!wideRoom) return;
  const cs = getComputedStyle(aboutInner);
  const m = { edge: parseFloat(cs.paddingLeft) || 0, rowGap: parseFloat(cs.rowGap) || 0,
    width: aboutEl.clientWidth, avail: aboutEl.clientHeight };
  // The largest scale that fits (fitting only gets harder as the scale grows)
  let z, res, lo, hi;
  if (layoutAt(1, m).ok) { lo = 1; hi = ZOOM_MAX; }
  else if (layoutAt(ZOOM_MIN, m).ok) { lo = ZOOM_MIN; hi = 1; }
  else { aboutEl.classList.remove('is-wide'); clearFit(); return; }
  if (lo === 1 && layoutAt(ZOOM_MAX, m).ok) z = ZOOM_MAX;
  else {
    for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (layoutAt(mid, m).ok) lo = mid; else hi = mid; }
    z = Math.floor(lo * 1000) / 1000;
  }
  res = layoutAt(z, m);
  aboutInner.style.zoom = z === 1 ? '' : String(z);
  aboutZoom = z;
  // Scaled text rounds a little differently from the unscaled measure: grow the photo until the columns end together
  let h = res.h;
  for (let i = 0; i < 3; i++) {
    setPad(h, z, m);
    const over = fitParts.details.getBoundingClientRect().bottom - fitParts.photo.getBoundingClientRect().bottom;
    if (over < 0.5) break;
    h += Math.ceil(over / z);
    setPhotoHeight(h);
  }
}
// Gaps above and below, centring the content; in unscaled px, so they come out right once scaled
function setPad(h, z, m) {
  const pad = Math.max((m.edge + PAD_MIN) / z, Math.floor((m.avail / z - h) / 2 - 1));
  aboutInner.style.setProperty('--about-pad', pad.toFixed(2) + 'px');
}
// Refit whenever the window or any measured part changes size (fonts loading, headings drawn, text rewrapping)
if (aboutInner && typeof ResizeObserver === 'function') {
  const ro = new ResizeObserver(function () { fitAbout(); });
  ro.observe(aboutEl);
  ro.observe(fitParts.title);
  ro.observe(fitParts.intro);
  resumeBlocks().forEach(function (b) { ro.observe(b); });
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAbout);

// ---------- About page: headings, and the photo ----------
const pxHeadings = Array.prototype.map.call(document.querySelectorAll('.px-heading'), function (cv) {
  // data-px 4 is the page title, set like SHINING YU on the hero; the small orange ones are section headings
  const big = (+cv.dataset.px || 2) >= 4;
  return { cv: cv, ctx: cv.getContext('2d'), text: cv.dataset.text, px: +cv.dataset.px || 2, red: !!cv.dataset.red, scr: null, drawn: false,
    big: big, opts: big ? NAME_OPTS : { weight: 500, track: 0.08 } };
});
function drawHeadings(t) {
  // Drawn at the page's scale too (aboutZoom), so they stay sharp when the wide layout is scaled
  const dpr = grid.dpr * aboutZoom;
  pxHeadings.forEach(function (h) {
    if (h.dpr !== dpr) { h.dpr = dpr; h.cv.width = 0; }   // force a resize and redraw at the new scale
    // Whole canvas pixels at normal scale; exact when the page is scaled, so they shrink and grow with the text
    let pxD = Math.max(1, aboutZoom === 1 ? Math.round(h.px * dpr) : h.px * dpr);
    // The title matches the hero name's size, shrinking only if it wouldn't fit across the page
    if (h.big) {
      const room = (h.cv.parentElement.clientWidth || 300) * dpr;
      pxD = Math.max(1, Math.min(namePx(), room / textWidth(h.text, 1, h.opts)));
    }
    const fit = fitTextCanvas(h.cv, h.text, pxD, h.opts, dpr);
    if (fit.resized) h.drawn = false;
    const busy = h.scr && h.scr.some(function (c) { return t < c.end; });
    if (h.drawn && !busy) return;
    h.ctx.clearRect(0, 0, h.cv.width, h.cv.height);
    drawText(h.ctx, h.text, 0, fit.ext.up, pxD, function () { return h.red ? ACCENT : LABEL_COLOR; }, h.scr, t, h.opts);
    h.drawn = !busy;
  });
}
const photoCanvas = document.getElementById('aboutPhoto');
const photoImg = new Image();
let photoReady = false, photoDrawn = '';
photoImg.onload = function () { photoReady = true; };
photoImg.src = 'assets/images/shining-yu.webp';
// The photo is drawn into its own canvas on the About page, so it slides in with the text. Cropped to fill
// the frame without stretching; the stylesheet rounds its corners. Redrawn only when its size changes.
function drawPhoto() {
  if (!photoReady) return;
  const d = (grid.dpr || 1) * aboutZoom;
  const W = Math.round(photoCanvas.clientWidth * d), H = Math.round(photoCanvas.clientHeight * d);
  if (!W || !H || photoDrawn === W + 'x' + H) return;
  photoDrawn = W + 'x' + H;
  photoCanvas.width = W; photoCanvas.height = H;
  const ctx = photoCanvas.getContext('2d');
  const ia = photoImg.width / photoImg.height, ra = W / H;
  let sx = 0, sy = 0, sw = photoImg.width, sh = photoImg.height;
  if (ra > ia) { sh = sw / ra; sy = (photoImg.height - sh) / 2; } else { sw = sh * ra; sx = (photoImg.width - sw) / 2; }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photoImg, sx, sy, sw, sh, 0, 0, W, H);
}

export function updateAbout(t) {
  const vis = page.p > 0.001;
  aboutEl.style.visibility = vis ? 'visible' : 'hidden';
  if (!vis) return;
  // The page rides the sweep line: it slides in behind it and slides back out ahead of it,
  // always keeping the same gap to the centerpiece, so it never passes behind the text
  const W = stage.clientWidth || window.innerWidth;
  aboutEl.style.transform = 'translateX(' + (page.p * W - W).toFixed(1) + 'px)';
  drawHeadings(t);
  drawPhoto();
  drawPull();
}

// ---------- The ring round the photo: it leans toward a nearby cursor, tied to it by a thin orange line ----------
// The ring is a pill (a stadium: a rectangle with round ends) just outside the photo. Within PULL_RANGE px of it,
// the ring drifts up to PULL_MAX px toward the cursor, and an orange line runs from the ring's nearest point to the
// cursor, fading in as you come closer and out again as you reach the ring. Mouse and trackpad only (no hover on
// touch screens), and still with reduced motion.
const ring = document.getElementById('aboutRing');
const PULL_RANGE = 150, PULL_MAX = 3.5, RING_OUT = 5.5;   // RING_OUT: the ring line's distance outside the photo
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
const pull = { x: 0, y: 0, a: 0 };
function drawPull() {
  if (!ring) return;
  const r = photoCanvas.getBoundingClientRect();
  const on = state.hasPointer && canHover.matches && !reduceMotion && r.width > 0 && page.p > 0.99;
  // The stadium the ring draws, in screen px: its centre line runs down the middle between the two round ends
  const rad = r.width / 2 + RING_OUT;
  const cx = r.left + r.width / 2;
  const top = r.top + r.width / 2, bottom = r.bottom - r.width / 2;
  const px = state.clientX, py = state.clientY;
  const cy = clamp(py, Math.min(top, bottom), Math.max(top, bottom));
  const dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1;
  const d = len - rad;   // how far the cursor is outside the ring (negative inside)
  // Pull: strongest at the ring, nothing past PULL_RANGE; inside, it leans toward the cursor's side
  const amt = !on ? 0 : d > 0 ? 1 - smoothstep(0, PULL_RANGE, d) : clamp(len / rad, 0, 1);
  const tx = dx / len * PULL_MAX * amt, ty = dy / len * PULL_MAX * amt;
  // The line: only outside the ring, fading in from the edge of the range and out as the cursor reaches the ring
  const ta = !on || d <= 0 ? 0 : smoothstep(0, 14, d) * (1 - smoothstep(PULL_RANGE * 0.55, PULL_RANGE, d));
  pull.x += (tx - pull.x) * 0.14; pull.y += (ty - pull.y) * 0.14; pull.a += (ta - pull.a) * 0.14;
  if (!on && Math.abs(pull.x) < 0.01 && Math.abs(pull.y) < 0.01) pull.x = pull.y = 0;
  const z = aboutZoom || 1;   // the ring lives inside the scaled page, so its own px are scaled by the page zoom
  ring.style.transform = 'translate(' + (pull.x / z).toFixed(2) + 'px,' + (pull.y / z).toFixed(2) + 'px)';
  if (pull.a < 0.01) return;
  // On the grid's canvas, under the page (so text stays on top of it); it's cleared at the start of every frame
  // and this runs after the grid has drawn. From the ring's nearest point (where the ring is now) to the cursor.
  const ctx = gctx;
  const sr = stage.getBoundingClientRect(), dpr = grid.dpr;
  const ax = (cx + pull.x + dx / len * rad - sr.left) * dpr, ay = (cy + pull.y + dy / len * rad - sr.top) * dpr;
  const bx = (px - sr.left) * dpr, by = (py - sr.top) * dpr;
  // Drawn like the blob's lines to a hovered nav label: thin dashed orange, from an orange dot, ending just short
  const lx = bx - ax, ly = by - ay, l = Math.hypot(lx, ly);
  if (l < 8 * dpr) return;
  const end = 1 - 6 * dpr / l;
  ctx.save();
  ctx.globalAlpha = pull.a;
  ctx.strokeStyle = ACCENT; ctx.fillStyle = ACCENT;
  ctx.lineWidth = dpr;
  ctx.setLineDash([2 * dpr, 4 * dpr]);
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + lx * end, ay + ly * end); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(ax, ay, 2.5 * dpr, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The About page is opening: scroll back to the top
export function aboutEnter(t) {
  aboutEl.scrollTop = 0;
}
