// Sizing on resize: the grid, the camera distance, and where the centerpiece parks on the side pages
import { stage, camera, camBase, degToRad } from './core.js';
import { resizeGrid } from './grid/grid.js';
import { layoutLabels } from './grid/labels.js';
import { layoutAbout } from './about.js';
import { layoutPortfolio } from './portfolio.js';
import { layoutContact } from './contact.js';

// How far the centerpiece travels to park at the screen edge with half of it showing (set on resize):
// sideways for About/Portfolio, down for Contact
export let PARK_X = 3;
export let PARK_Y = 2;

export function resize() {
  const w = stage.clientWidth || window.innerWidth;
  const h = stage.clientHeight || window.innerHeight;
  resizeGrid(w, h);
  camera.aspect = w / h;
  const subject = 3.0;  // the framing (in world units) the nav label ring and page parking are measured in
  const fill = 0.5;     // share of the shorter screen side that framing takes
  const visibleH = subject / (fill * Math.min(1, camera.aspect));
  const tanHalf = Math.tan(degToRad(camera.fov / 2));
  camBase.z = visibleH / (2 * tanHalf);
  // On the About page the centerpiece parks on the right edge with exactly half of it showing
  PARK_X = camBase.z * tanHalf * camera.aspect;
  PARK_Y = camBase.z * tanHalf;
  layoutLabels();
  layoutAbout();
  layoutPortfolio();
  layoutContact();
}
window.addEventListener('resize', resize);
