// About page: layout, headings that come in letter by letter, and the photo
import { stage, camBase } from './core.js';
import { drawText, fitTextCanvas, textWidth, LABEL_COLOR, ACCENT } from './type.js';
import { namePx, NAME_OPTS } from './grid/name.js';
import { page } from './pages.js';
import { grid } from './grid/grid.js';
import { labelGeo, LABEL_Z } from './grid/labels.js';
import { PARK_X } from './layout.js';

export const aboutEl = document.getElementById('about');

// About text fills the space left of the parked centerpiece and its labels; on narrow screens it takes the full width
export function layoutAbout() {
  const w = stage.clientWidth || window.innerWidth;
  const ppuCss = labelGeo.ppu / grid.dpr;
  const right = labelGeo.cx0 / grid.dpr + (PARK_X * (camBase.z - LABEL_Z) / camBase.z - 2.75) * ppuCss;
  const narrow = right < w * 0.58;
  const aw = narrow ? w : Math.max(320, right);
  aboutEl.classList.toggle('is-narrow', narrow);
  aboutEl.classList.toggle('is-wide', !narrow && aw >= 900);
  aboutEl.style.setProperty('--about-w', aw + 'px');
  fitAbout();
}

// ---------- Wide layout: fit the window, never scroll ----------
// The gaps above and below shrink with the window's height, from edge + 96px down to edge + 56px (the least that
// keeps text clear of the fade under the corner texts). If the content still doesn't fit, the page scales down.
const aboutInner = aboutEl.querySelector('.about-inner');
const fitParts = {
  title: aboutEl.querySelector('.about-title-wrap'),
  intro: aboutEl.querySelector('.about-intro'),
  details: aboutEl.querySelector('.about-details')
};
const PAD_MIN = 56, PAD_MAX = 96, RESUME_GAP = 20, PHOTO_MIN = 300;
// The résumé's blocks as they stack on wide screens (Education and Tools come out of their two-column row)
function resumeBlocks() {
  const out = [];
  Array.prototype.forEach.call(fitParts.details.children, function (c) {
    if (c.classList.contains('about-cols')) Array.prototype.push.apply(out, c.children);
    else out.push(c);
  });
  return out;
}
function fitAbout() {
  if (!aboutInner) return;
  if (!aboutEl.classList.contains('is-wide')) {
    aboutInner.style.zoom = '';
    aboutInner.style.removeProperty('--about-pad');
    return;
  }
  aboutInner.style.zoom = '';   // measure at full size
  const cs = getComputedStyle(aboutInner);
  const edge = parseFloat(cs.paddingLeft) || 0, rowGap = parseFloat(cs.rowGap) || 0;
  const left = fitParts.title.offsetHeight + rowGap + fitParts.intro.offsetHeight;
  const blocks = resumeBlocks();
  let right = RESUME_GAP * Math.max(0, blocks.length - 1);
  blocks.forEach(function (b) { right += b.offsetHeight; });
  const need = Math.max(left, right, PHOTO_MIN);
  const avail = aboutEl.clientHeight;
  const pad = Math.min(edge + PAD_MAX, Math.max(edge + PAD_MIN, (avail - need) / 2));
  aboutInner.style.setProperty('--about-pad', pad.toFixed(1) + 'px');
  const zoom = avail / (need + 2 * pad);
  aboutInner.style.zoom = zoom < 1 ? zoom.toFixed(4) : '';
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
  const dpr = grid.dpr;
  pxHeadings.forEach(function (h) {
    let pxD = Math.max(1, Math.round(h.px * dpr));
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
  const d = grid.dpr || 1;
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
}

// The About page is opening: scroll back to the top
export function aboutEnter(t) {
  aboutEl.scrollTop = 0;
}
