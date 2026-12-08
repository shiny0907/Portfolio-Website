import { reduceMotion, clamp, nowSec } from './core.js';
import { makeReveal, drawText, textWidth, LABEL_COLOR, ACCENT } from './type.js';
import { grid } from './grid/grid.js';
import { drawCursor } from './cursor.js';

// ---------- Loading screen ----------
// Black, quiet: a counter runs 000 to 100 over a thin orange line that grows out from the middle, with one
// status line under it. When it's done the line runs out to both edges and the screen splits open along it,
// top half up and bottom half down, onto the site. Repeat visits in the same tab get a short version.
export function runLoader(startScene) {
  const loader = document.getElementById('loader');
  const cv = document.getElementById('loaderBg');
  const g = cv.getContext('2d');
  let quick = false;
  try {
    quick = sessionStorage.getItem('intro-seen') === '1';
    sessionStorage.setItem('intro-seen', '1');
  } catch (err) { /* storage is optional */ }

  const dpr = grid.dpr;
  const W = Math.round(window.innerWidth * dpr), H = Math.round(window.innerHeight * dpr);
  cv.width = W; cv.height = H;
  const midY = Math.round(H / 2);
  const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#000';
  const muted = getComputedStyle(document.documentElement).getPropertyValue('--ink-muted').trim() || '#8a8a8a';

  // Each frame of the boot screen is drawn here, then copied (whole, or split in two halves) to the visible canvas
  const frame = document.createElement('canvas');
  frame.width = W; frame.height = H;
  const f = frame.getContext('2d');

  const T = reduceMotion ? { count: 0.4, line: 0.4, split: 0.4, end: 0.75 }
    : quick ? { count: 0.55, line: 0.7, split: 0.8, end: 1.35 }
    : { count: 2.0, line: 2.25, split: 2.4, end: 3.05 };
  const STATUS = 'LOADING PORTFOLIO';
  const statusRev = makeReveal(STATUS.length, quick ? 0 : 0.15);

  const pxBig = Math.max(4, Math.round(clamp(Math.min(W, H) / dpr * 0.018, 5, 11) * dpr));
  const BIG = { display: true, weight: 500, tabular: true, track: 0.02 }, SMALL = { weight: 400, track: 0.14 };
  const pxSmall = Math.max(1, Math.round(1.6 * dpr));
  const easeIO = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const lw = Math.max(1, Math.round(dpr));
  const barHalf = Math.round(Math.min(W * 0.18, 180 * dpr));

  function drawBoot(lt) {
    f.fillStyle = bgColor;
    f.fillRect(0, 0, W, H);
    // Counter, sitting just above the line
    const prog = easeIO(clamp(lt / T.count, 0, 1));
    const value = Math.round(prog * 100);
    const str = (value < 10 ? '00' : value < 100 ? '0' : '') + value;
    const cw = textWidth('000', pxBig, BIG);
    drawText(f, str, Math.round((W - cw) / 2), Math.round(midY - 7 * pxBig - 6 * pxSmall), pxBig, function () { return LABEL_COLOR; }, null, 0, BIG);
    // The line: a faint track, the progress growing out from the middle, then running to both edges
    f.fillStyle = 'rgba(255,255,255,0.12)';
    f.fillRect(W / 2 - barHalf, midY, barHalf * 2, lw);
    const out = easeIO(clamp((lt - T.count) / Math.max(0.001, T.line - T.count), 0, 1));
    const half = prog * barHalf + out * (W / 2 - barHalf);
    f.fillStyle = ACCENT;
    f.fillRect(Math.round(W / 2 - half), midY, Math.round(half * 2), lw);
    // Status line under it
    const sw = textWidth(STATUS, pxSmall, SMALL);
    f.globalAlpha = 1 - out;
    drawText(f, STATUS, Math.round((W - sw) / 2), midY + 6 * pxSmall, pxSmall, function () { return muted; }, statusRev, lt, SMALL);
    f.globalAlpha = 1;
  }

  // Top half slides up and bottom half down along the line, each lip keeping a thin orange edge that fades
  function drawSplit(lt) {
    const s = clamp((lt - T.split) / (T.end - T.split), 0, 1);
    const e = s * s * (3 - 2 * s);
    const off = Math.round(e * (H / 2 + 4 * lw));
    g.clearRect(0, 0, W, H);
    g.drawImage(frame, 0, 0, W, midY, 0, -off, W, midY);
    g.drawImage(frame, 0, midY, W, H - midY, 0, midY + off, W, H - midY);
    g.globalAlpha = 1 - e;
    g.fillStyle = ACCENT;
    g.fillRect(0, midY - off - lw, W, lw);
    g.fillRect(0, midY + off, W, lw);
    g.globalAlpha = 1;
  }

  let started = false, t0 = 0;
  function step(now) {
    if (!t0) t0 = now;
    const lt = (now - t0) / 1000;
    if (lt < T.split) {
      drawBoot(lt);
      g.drawImage(frame, 0, 0);
      drawCursor(nowSec(), true);   // the custom cursor is there from the start (the scene's frame loop takes over below)
    } else {
      if (!started) { started = true; drawBoot(T.split); startScene(); }
      if (reduceMotion) {
        loader.classList.add('is-fading');
        setTimeout(function () { loader.remove(); }, 320);
        return;
      }
      drawSplit(lt);
    }
    if (lt < T.end) requestAnimationFrame(step);
    else loader.remove();
  }
  requestAnimationFrame(step);
}
