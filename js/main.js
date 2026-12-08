// Entry point: sets the hint, waits (briefly) for the fonts the canvas text needs, then loads the site.
// If a module fails to load, a short message replaces the stage instead of a broken page.
const stage = document.getElementById('stage');
const hint = document.getElementById('hint');
const noHover = window.matchMedia('(hover: none)').matches;
hint.textContent = noHover ? 'Drag to move it around.' : 'Move your cursor around.';

function fail() {
  hint.remove();
  const ld = document.getElementById('loader');
  if (ld) ld.remove();
  stage.innerHTML = '<div class="fallback"><p>Something went wrong loading this page. Try reloading, or open it in a recent version of Chrome, Safari, Firefox, or Edge.</p></div>';
}

import('./type.js')
  .then(function (type) { return type.loadFonts(); })
  .then(function () { return import('./app.js'); })
  .catch(function (err) { console.error(err); fail(); });
