import { reduceMotion } from './core.js';
import { state } from './state.js';

// ---------- Loading screen ----------
// Just the dark background while the fonts load (main.js waits for them before loading this). Once the site is
// ready it starts the scene and fades away; the intro itself is the shape drawing itself in (blob.js) while the
// name and labels come in letter by letter. Repeat visits in the same tab get a quicker draw.
export function runLoader(startScene) {
  const loader = document.getElementById('loader');
  try {
    state.introQuick = sessionStorage.getItem('intro-seen') === '1';
    sessionStorage.setItem('intro-seen', '1');
  } catch (err) { /* storage is optional */ }
  requestAnimationFrame(function () {
    startScene();
    loader.classList.add('is-fading');
    setTimeout(function () { loader.remove(); }, reduceMotion ? 50 : 400);
  });
}
