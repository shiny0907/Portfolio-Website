// Corner texts: the role on the left, the Washington DC clock on the right, OPEN TO WORK bottom left
import { reduceMotion, clamp, hint, stage } from '../core.js';
import { makeReveal, drawText, textWidth, LABEL_COLOR, ACCENT } from '../type.js';
import { grid } from './grid.js';
import { labelPx, labelGeo } from './labels.js';
import { page } from '../pages.js';

export const CLOCK_APPEAR = reduceMotion ? 0 : 1.1;
const CT = { weight: 400, track: 0.08, tabular: true };
const CORNER_LEFT = 'UI/UX DESIGNER';
const CLOCK_PLACE = 'WASHINGTON DC';
const CORNER_STATUS = 'OPEN TO WORK';
const scrLeft = makeReveal(CORNER_LEFT.length, CLOCK_APPEAR);
const scrRight = makeReveal(CLOCK_PLACE.length + 2 + 8, CLOCK_APPEAR);
const scrStatus = makeReveal(CORNER_STATUS.length, CLOCK_APPEAR + 0.2);
// Washington DC time (Eastern), whatever the visitor's own time zone is
let dcClock = null;
try {
  dcClock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
} catch (err) { dcClock = null; }
let dcCacheSec = -1, dcCache = '';
function dcTime() {
  const sec = Math.floor(Date.now() / 1000);
  if (sec !== dcCacheSec) { dcCacheSec = sec; dcCache = dcTimeNow(); }
  return dcCache;
}
function dcTimeNow() {
  const pad = (n) => (n < 10 ? '0' : '') + n;
  if (dcClock) {
    const parts = {};
    dcClock.formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    const hh = parts.hour === '24' ? '00' : parts.hour;
    return hh + ':' + parts.minute + ':' + parts.second;
  }
  const now = new Date();
  return pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
}

// Where the corner texts sit, in CSS px, for pages that lay out round them (the case study): the bottom of the
// top row(s), and the top and middle of the bottom row, and the right end of OPEN TO WORK
export const cornerBand = { top: 0, bottom: 0, bottomMid: 0, statusRight: 0 };
export function drawCorners(ctx, t) {
  // Corners: role on the left, Washington DC 24-hour clock on the right, its seconds in the accent colour
  const cpx = labelPx;
  const margin = Math.round(clamp(grid.w / grid.dpr * 0.03, 16, 48) * grid.dpr);
  drawText(ctx, CORNER_LEFT, margin, margin, cpx, function () { return LABEL_COLOR; }, scrLeft, t, CT);
  let str = CLOCK_PLACE + '  ' + dcTime();
  let scr = scrRight;
  const leftW = textWidth(CORNER_LEFT, cpx, CT), gap = 6 * cpx;
  let y = margin;
  // Narrow screens: shorten to "DC 12:34:56", and drop to a second line if it still doesn't fit
  if (margin + leftW + gap + textWidth(str, cpx, CT) > grid.w - margin) {
    str = 'DC  ' + dcTime();
    scr = scrRight.slice(CLOCK_PLACE.length - 2);
    if (margin + leftW + gap + textWidth(str, cpx, CT) > grid.w - margin) y = margin + 11 * cpx;
  }
  const x = grid.w - margin - textWidth(str, cpx, CT);
  drawText(ctx, str, x, y, cpx, function (k) {
    return k >= str.length - 2 ? ACCENT : LABEL_COLOR;
  }, scr, t, CT);

  // Bottom left: OPEN TO WORK behind an orange status dot that breathes once a second (steady with reduced motion)
  let by = grid.h - margin - 7 * cpx;
  // On narrow screens the hint line runs the full width along the bottom, so sit just above it
  if (grid.w / grid.dpr < 700 && hint && hint.offsetHeight) {
    const top = (hint.getBoundingClientRect().top - stage.getBoundingClientRect().top) * grid.dpr;
    by = Math.min(by, Math.round(top - 4 * cpx - 7 * cpx));
  }
  // On Contact the centerpiece parks at the bottom: where it would reach the label (phones, tablets), the label fades as it arrives
  const statusEnd = margin + 9 * cpx + textWidth(CORNER_STATUS, cpx, CT);
  const shown = statusEnd + 12 * grid.dpr > grid.w / 2 - labelGeo.R * 0.5 ? clamp(1 - page.q * 2.5, 0, 1) : 1;
  if (t >= CLOCK_APPEAR && shown) {
    const pulse = reduceMotion ? 1 : 0.55 + 0.45 * Math.cos((t % 1) * Math.PI * 2);
    ctx.globalAlpha = pulse * shown;
    ctx.fillStyle = ACCENT;
    ctx.beginPath(); ctx.arc(margin + 2.5 * cpx, by + 3.5 * cpx, 2.2 * cpx, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = shown;
  if (shown) drawText(ctx, CORNER_STATUS, margin + 9 * cpx, by, cpx, function () { return LABEL_COLOR; }, scrStatus, t, CT);
  ctx.globalAlpha = 1;
  const d = grid.dpr || 1;
  cornerBand.top = (y + 7 * cpx) / d;
  cornerBand.bottom = by / d;
  cornerBand.bottomMid = (by + 3.5 * cpx) / d;
  cornerBand.statusRight = statusEnd / d;
}
