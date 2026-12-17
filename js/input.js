// Pointer input: tracking the cursor, routing clicks to the nav labels and the portfolio controls, and
// dragging the blob round
import { stage, hint, nowSec } from './core.js';
import { state } from './state.js';
import { page, labelClicked } from './pages.js';
import { labelAt } from './grid/labels.js';
import { pfClick } from './portfolio.js';
import { pokeBlob, dragStart, dragMove, dragEnd } from './blob.js';

let pressedLabel = null, pressedEl = null;
// Where the press began: a press that travels is a drag or a swipe, never a click
const press = { x: 0, y: 0, touch: false };
const TAP_SLOP = 10;   // px a finger (or mouse) may wander and still count as a click
let hintDismissed = false;
function dismissHint() {
  if (hintDismissed) return;
  hintDismissed = true;
  hint.classList.add('is-hidden');
}

function setPointer(e) {
  state.clientX = e.clientX;
  state.clientY = e.clientY;
  const rect = stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  state.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  state.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  state.hasPointer = true;
  state.lastMove = nowSec();
}
let hintTimer = null;
window.addEventListener('pointermove', function (e) {
  setPointer(e);
  dragMove(e.clientX, e.clientY, nowSec());
  if (!hintTimer && !hintDismissed) hintTimer = setTimeout(dismissHint, 12000);
}, { passive: true });
// Browsers only report the mouse position through events. When the page loads (or the loading screen opens)
// under a resting mouse, the first one is pointerover, so the cursor shows up without having to move
window.addEventListener('pointerover', setPointer, { passive: true });
// ...and pick up anything that happened before this module loaded (recorded by the inline script in index.html)
if (window.__ptr && window.__ptr.pointerType !== 'touch') setPointer(window.__ptr);
window.addEventListener('pointerdown', function (e) {
  setPointer(e);
  if (e.button !== 0) return;
  if (state.booted) dismissHint();
  press.x = e.clientX; press.y = e.clientY; press.touch = e.pointerType !== 'mouse';
  const lab = labelAt(e.clientX, e.clientY, press.touch);
  if (lab) { pressedLabel = lab; return; }
  // A press on empty space (not a link, button or portfolio control) grabs the blob: drag it round, or let go
  // without moving for a click that ripples it
  const ui = e.target && e.target.closest ? e.target.closest('a, button, input, [data-click], .pf-carousel, .pf-details, .about, .case') : null;
  if (!ui) dragStart(e.clientX, e.clientY, nowSec());
  const clickable = e.target && e.target.closest ? e.target.closest('[data-click]') : null;
  if (clickable && page.target === 'portfolio') pressedEl = clickable;
});
// Double/triple clicks select a word. The hero's visible text is all canvas, so that word would be hidden
// screen-reader text (and it pops dictionary extensions). Only allow it where there is real text to copy.
const READABLE = '.about, .case, .pf-details, .contact-lead, .contact-note, input, textarea';
window.addEventListener('mousedown', function (e) {
  if (e.detail > 1 && !(e.target && e.target.closest && e.target.closest(READABLE))) e.preventDefault();
});
function releasePointer(e) {
  const moved = dragEnd(nowSec());
  if (moved >= 0 && moved < 6 && e && e.type === 'pointerup') pokeBlob(e.clientX, e.clientY, nowSec());
  const tap = !!(e && e.type === 'pointerup' && Math.hypot(e.clientX - press.x, e.clientY - press.y) <= TAP_SLOP);
  if (pressedLabel && tap && labelAt(e.clientX, e.clientY, press.touch) === pressedLabel) labelClicked(pressedLabel);
  pressedLabel = null;
  if (pressedEl) {
    const over = e && e.target && e.target.closest ? e.target.closest('[data-click]') : null;
    if (over === pressedEl && tap) pfClick(pressedEl);
    pressedEl = null;
  }
}
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);
document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) state.hasPointer = false; });
window.addEventListener('blur', function () { state.hasPointer = false; releasePointer(); });
