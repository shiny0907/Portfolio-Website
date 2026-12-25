// Wires the modules together, runs the frame loop, and starts the loading screen
import { hint, nowSec, resetClock } from './core.js';
import { updateGrid } from './grid/grid.js';
import { page, updatePage, updateTravel } from './pages.js';
import { resize } from './layout.js';
import './input.js';
import { drawStars } from './stars.js';
import { updateBlob } from './blob.js';
import { updateAbout } from './about.js';
import { updatePortfolio } from './portfolio.js';
import { updateContact } from './contact.js';
import { updateCase } from './case.js';
import { runLoader } from './loader.js';
import { drawCursor } from './cursor.js';

resize();

// ---------- Frame loop ----------
let last = 0;
function frame() {
  requestAnimationFrame(frame);
  const t = nowSec();
  const dt = Math.min(1 / 30, Math.max(0.0001, t - last));
  last = t;

  updatePage(t);
  updateCase(t);
  updateTravel();

  updateGrid(t, dt);
  updateBlob(t);
  drawStars(t, dt);
  updateAbout(t);
  hint.style.visibility = Math.abs(page.p) > 0.01 || page.q > 0.01 ? 'hidden' : '';
  updatePortfolio(t, dt);
  updateContact(t);

  drawCursor(t);
}

function startScene() {
  resetClock();
  last = 0;
  requestAnimationFrame(frame);
}

runLoader(startScene);
