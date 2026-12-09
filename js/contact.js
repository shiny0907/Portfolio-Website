// Contact page (above the hero): a status line that opens the channel, the email in big type that copies
// on click, and social links
import { stage, reduceMotion, nowSec, clamp } from './core.js';
import { makeReveal, drawText, textWidth, fitTextCanvas, LABEL_COLOR, ACCENT } from './type.js';
import { state } from './state.js';
import { page } from './pages.js';
import { grid } from './grid/grid.js';
import { labelGeo, labelPx } from './grid/labels.js';

export const contactEl = document.getElementById('contact');
const EMAIL = 'shiningyu0907@gmail.com';
const EMAIL_OPTS = { weight: 400, track: 0.01 };
const STATUS_OPTS = { weight: 500, track: 0.08 };
const inner = contactEl.querySelector('.contact-inner');
const emailBtn = document.getElementById('ctEmail');
const emailCv = document.getElementById('ctEmailCv'), emailCtx = emailCv.getContext('2d');
const statusCv = document.getElementById('ctStatus'), statusCtx = statusCv.getContext('2d');
const note = document.getElementById('ctNote');
const copyBtn = document.getElementById('ctCopy');
// Hovering the address warms it from the text colour to the accent, in 9 steps
const LEVELS = Array.from({ length: 9 }, function (_, k) {
  const f = k / 8, a = [242, 242, 242], b = [255, 107, 26];
  return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); }).join(',') + ')';
});
const STATUS_WAIT = 'ESTABLISHING LINK', STATUS_OPEN = 'CHANNEL OPEN';
const ct = {
  enterAt: -10, lastT: 0, emailPx: 4, emailScr: null, statusText: '', statusScr: null,
  over: false, hover: 0, copiedAt: -10, noteUntil: 0
};

// Keep the content clear of the parked centerpiece: its top half and the BACK label sit along the bottom
export function layoutContact() {
  const d = grid.dpr || 1;
  const reserve = (labelGeo.R + 14 * labelPx) / d + 28;
  contactEl.style.setProperty('--ct-reserve', Math.round(reserve) + 'px');
  // The address is as big as fits, up to 7 px per pixel
  const cs = getComputedStyle(inner);
  const avail = inner.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 24;
  const units = textWidth(EMAIL, 1, EMAIL_OPTS) + 2;
  ct.emailPx = clamp(Math.floor(avail * d / units), 2, Math.round(7 * d));
}

// The page is opening: bring everything in
export function contactEnter(t) {
  ct.enterAt = t;
  ct.emailScr = makeReveal(EMAIL.length, t + 0.55);
  ct.statusText = '';
  note.textContent = '';
  ct.noteUntil = 0;
}

// ---- Copying the address ----
function copied(ok) {
  const t = nowSec();
  note.textContent = ok ? 'COPIED TO CLIPBOARD' : 'COPY BLOCKED. THE ADDRESS IS ABOVE';
  ct.noteUntil = t + 2.6;
  if (!ok) return;
  ct.copiedAt = t;
  // The address comes back in a fast wave
  if (!reduceMotion) ct.emailScr.forEach(function (c, i) { c.start = t + i * 0.012; c.end = c.start + 0.3; });
}
function copyEmail() {
  const fallback = function () {
    try {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      copied(ok);
    } catch (err) { copied(false); }
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(EMAIL).then(function () { copied(true); }, fallback);
  else fallback();
}
emailBtn.addEventListener('click', copyEmail);
copyBtn.addEventListener('click', copyEmail);

// ---- Drawing ----
// Status: an orange dot that blinks fast while the link is being made, then keeps a slow live pulse once the
// channel is open
function drawStatus(t) {
  const px = Math.max(2, Math.round(2 * grid.dpr));
  const text = t - ct.enterAt < 1.7 ? STATUS_WAIT : STATUS_OPEN;
  if (text !== ct.statusText) { ct.statusText = text; ct.statusScr = makeReveal(text.length, Math.max(t, ct.enterAt + 0.35)); }
  // The canvas is sized for the longer text (so the page layout never shifts); the dot and the words are drawn
  // as one group centred in it, so the dot always sits right beside whichever text is showing
  const up = fitTextCanvas(statusCv, STATUS_WAIT, px, STATUS_OPTS, grid.dpr || 1, 9 * px).ext.up;
  const g = statusCtx;
  g.clearRect(0, 0, statusCv.width, statusCv.height);
  const x0 = Math.round((textWidth(STATUS_WAIT, px, STATUS_OPTS) - textWidth(text, px, STATUS_OPTS)) / 2);
  const live = text === STATUS_OPEN;
  if (t > ct.enterAt + 0.35) {
    const rate = live ? 2 : 4;   // cos(t * PI * rate) pulses rate / 2 times a second: once open, like OPEN TO WORK
    g.globalAlpha = reduceMotion ? 1 : 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(t * Math.PI * rate));
    g.fillStyle = ACCENT;
    g.beginPath(); g.arc(x0 + 3.5 * px, up + 3.5 * px, 2.3 * px, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }
  drawText(g, text, x0 + 9 * px, up, px, function () { return LABEL_COLOR; }, ct.statusScr, t, STATUS_OPTS);
}
// The address: hover warms it to the accent colour; a copy flashes it
function drawEmail(t) {
  if (!ct.emailScr) return;
  const px = ct.emailPx;
  // Lowercase: the canvas makes room for the real ascenders and descenders (g, y, @), measured from the font
  const ext = fitTextCanvas(emailCv, EMAIL, px, EMAIL_OPTS, grid.dpr || 1, 2 * px).ext;
  const g = emailCtx;
  g.clearRect(0, 0, emailCv.width, emailCv.height);
  const hv = ct.hover;
  const flash = t - ct.copiedAt < 0.18;
  const col = flash ? '#ffffff' : LEVELS[Math.round(hv * 8)];
  drawText(g, EMAIL, 0, ext.up, px, function () { return col; }, ct.emailScr, t, EMAIL_OPTS);
}

export function updateContact(t) {
  const dt = Math.max(0, Math.min(0.1, t - ct.lastT));
  ct.lastT = t;
  const vis = page.q > 0.001;
  contactEl.style.visibility = vis ? 'visible' : 'hidden';
  if (!vis) { ct.over = false; ct.hover = 0; return; }
  // Rides the sweep line down from above, the same way About and Portfolio slide in from the sides
  const H = stage.clientHeight || window.innerHeight;
  contactEl.style.transform = 'translateY(' + (page.q * H - H).toFixed(1) + 'px)';
  // Hovering the address
  const r = emailBtn.getBoundingClientRect();
  const over = page.target === 'contact' && !page.moving && state.hasPointer &&
    state.clientX >= r.left && state.clientX <= r.right && state.clientY >= r.top && state.clientY <= r.bottom;
  ct.over = over;
  ct.hover += ((over ? 1 : 0) - ct.hover) * Math.min(1, dt * (over ? 10 : 6));
  if (ct.noteUntil && t > ct.noteUntil) { note.textContent = ''; ct.noteUntil = 0; }
  drawStatus(t);
  drawEmail(t);
}
