// Canvas typography: every bit of system text drawn on a canvas (labels, corners, headings, the name, readouts)
// goes through here, set in the site's fonts, plus the reveal that brings it in letter by letter.
//
// Sizes are given the way the old 5x7 pixel font gave them: `px` is one seventh of the cap height, and `y` is the
// top of the capitals. So a caller that drew 7 * px tall capitals before gets capitals exactly as tall now.
// Body text is Lexend Deca. Display text (the name, page headings) uses the --font-display CSS variable, so the
// display face can be swapped in one place in styles.css; its cap height is measured, not assumed.
import { reduceMotion } from './core.js';

// The site's two colours for canvas text and accents (styles.css has the same values as --ink and --accent)
export const LABEL_COLOR = '#f2f2f2';
export const ACCENT = '#ff6b1a';

const BODY_FAMILY = '"Lexend Deca", system-ui, -apple-system, "Segoe UI", sans-serif';
function displayFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim();
  return v || BODY_FAMILY;
}
const fam = { body: BODY_FAMILY, display: BODY_FAMILY };

// ---- Font loading ----
// Canvas text only uses a web font once it has loaded, so the site waits for both faces (briefly) before
// drawing anything. Called by main.js before the rest of the site loads.
export function loadFonts() {
  fam.display = displayFamily();
  // Body text in 400 and 500; the display face in 500 (headings) and 600 (the name)
  const want = ['400 32px ' + fam.body, '500 32px ' + fam.body, '500 32px ' + fam.display, '600 32px ' + fam.display];
  const load = document.fonts && document.fonts.load
    ? Promise.all(want.map(function (f) { return document.fonts.load(f).catch(function () { return null; }); }))
    : Promise.resolve();
  const timeout = new Promise(function (res) { setTimeout(res, 2500); });
  return Promise.race([load, timeout]).then(function () { metrics.clear(); advances.clear(); });
}

// ---- Measuring ----
const mctx = document.createElement('canvas').getContext('2d');
const metrics = new Map();    // font family + weight -> cap height as a share of the font size
const advances = new Map();   // font string + character -> advance width
function fontFor(px, opts) {
  const display = !!(opts && opts.display);
  const family = display ? fam.display : fam.body;
  const weight = (opts && opts.weight) || (display ? 500 : 400);
  const key = weight + '|' + family;
  let cap = metrics.get(key);
  if (cap === undefined) {
    mctx.font = weight + ' 100px ' + family;
    const m = mctx.measureText('H');
    cap = m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent / 100 : 0.7;
    metrics.set(key, cap);
  }
  const size = 7 * px / cap;
  return { css: weight + ' ' + size.toFixed(2) + 'px ' + family, size: size, track: size * ((opts && opts.track) || 0.04), tab: !!(opts && opts.tabular) };
}
function advance(font, ch) {
  const key = font.css + '|' + ch;
  let a = advances.get(key);
  if (a === undefined) {
    mctx.font = font.css;
    a = mctx.measureText(ch).width;
    advances.set(key, a);
  }
  return a;
}

// A character's slot: its own advance, or with { tabular: true } every digit as wide as a 0, so numbers that
// change (the clock, counters) never shift
const DIGIT = /[0-9]/;
function slot(font, ch) { return font.tab && DIGIT.test(ch) ? advance(font, '0') : advance(font, ch); }

// Width of a string at a size (same arguments as drawText)
export function textWidth(str, px, opts) {
  const font = fontFor(px, opts);
  let w = 0;
  for (let k = 0; k < str.length; k++) w += slot(font, str[k]) + (k < str.length - 1 ? font.track : 0);
  return w;
}
// Width of a single character's slot (used where letters are placed one at a time, like the nav labels)
export function charWidth(ch, px, opts) { return advance(fontFor(px, opts), ch); }

// ---- Text reveal ----
// Text arrives letter by letter, left to right: each character fades in while rising a touch into place.
// A character is hidden (before `start`), arriving (until `end`) or settled. Optional c.outAt / c.gone
// play it backwards: fading out from outAt, hidden from gone.
export function makeReveal(len, appear) {
  const out = [];
  for (let i = 0; i < len; i++) {
    const start = reduceMotion ? 0 : appear + i * 0.028 + Math.random() * 0.04;
    out.push({ start: start, end: reduceMotion ? 0 : start + 0.38 });
  }
  return out;
}
// Returns 'hidden', null (fully shown), or how far it has arrived (0 to 1)
export function revealState(c, t) {
  if (t < c.start || t >= c.gone) return 'hidden';
  if (t >= c.outAt) return 1 - (t - c.outAt) / Math.max(0.001, c.gone - c.outAt);
  if (t >= c.end) return null;
  return (t - c.start) / Math.max(0.001, c.end - c.start);
}
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
// How far a character rises as it arrives: a third of its cap height, but never more than a few pixels,
// so big type (the name) settles as gently as small type
const rise = (px) => Math.min(2.5 * px, 6 * (window.devicePixelRatio || 1));

// ---- Drawing ----
// Draw one character with its top-of-capitals at y. p (optional, 0 to 1) is how far it has arrived.
export function drawChar(ctx, ch, x, y, px, color, opts, p) {
  const font = fontFor(px, opts);
  ctx.font = font.css;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  if (p != null) {
    const e = easeOut(p), a = ctx.globalAlpha;
    ctx.globalAlpha = a * e;
    ctx.fillText(ch, x, y + 7 * px + (1 - e) * rise(px));
    ctx.globalAlpha = a;
  } else ctx.fillText(ch, x, y + 7 * px);
}
// Draw a string. colorAt(index) picks each character's colour; rev is optional reveal state (makeReveal).
// opts: { display: true } for the display face, { weight }, { track } (letter spacing in em), { tabular: true }.
export function drawText(ctx, str, x, y, px, colorAt, rev, t, opts) {
  const font = fontFor(px, opts);
  ctx.font = font.css;
  ctx.textBaseline = 'alphabetic';
  const base = y + 7 * px, a0 = ctx.globalAlpha;
  let cx = x;
  for (let k = 0; k < str.length; k++) {
    const ch = str[k], adv = slot(font, ch);
    let dy = 0;
    if (rev && rev[k]) {
      const st = revealState(rev[k], t);
      if (st === 'hidden') { cx += adv + font.track; continue; }
      if (st !== null) { const e = easeOut(st); ctx.globalAlpha = a0 * e; dy = (1 - e) * rise(px); }
    }
    if (ch !== ' ') {
      ctx.fillStyle = colorAt(k);
      ctx.fillText(ch, cx + (adv - advance(font, ch)) / 2, base + dy);
    }
    ctx.globalAlpha = a0;
    cx += adv + font.track;
  }
}
// How far a string's real glyphs reach outside the capitals, in canvas pixels: up (ascenders and accents above
// the cap top) and down (descenders below the baseline, plus room for the reveal's rise). Measured from the font,
// so canvases holding lowercase text (the Contact email) never clip a g, y or @.
export function textExtent(str, px, opts) {
  const font = fontFor(px, opts);
  mctx.font = font.css;
  const m = mctx.measureText(str);
  return {
    up: Math.ceil(Math.max(0, m.actualBoundingBoxAscent - 7 * px)) + 1,
    down: Math.ceil(Math.max(0, m.actualBoundingBoxDescent) + rise(px)) + 1
  };
}
// Size a canvas that holds one line of text: as wide as the text (plus extraW), as tall as its real glyphs
// including the overhang above and below the capitals. The overhang is taken back off the canvas's own margins
// (whatever styles.css gives it), so the page lays out exactly as if the canvas were cap height.
// Draw the text at y = the returned ext.up.
// Returns { ext, resized }.
export function fitTextCanvas(cv, str, px, opts, dpr, extraW) {
  const ext = textExtent(str, px, opts);
  const W = Math.ceil(textWidth(str, px, opts) + (extraW || 0)), H = ext.up + 7 * px + ext.down;
  let resized = false;
  if (cv.width !== W || cv.height !== H) {
    cv.width = W; cv.height = H;
    cv.style.width = (W / dpr) + 'px'; cv.style.height = (H / dpr) + 'px';
    // The stylesheet's margins, read once before any inline margin hides them
    if (!cv._margins) {
      const cs = getComputedStyle(cv);
      cv._margins = [parseFloat(cs.marginTop) || 0, parseFloat(cs.marginBottom) || 0];
    }
    cv.style.marginTop = (cv._margins[0] - ext.up / dpr) + 'px';
    cv.style.marginBottom = (cv._margins[1] - ext.down / dpr) + 'px';
    resized = true;
  }
  return { ext: ext, resized: resized };
}
