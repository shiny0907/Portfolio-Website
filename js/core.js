// Shared foundations: DOM refs, the camera, math helpers, and the clock
export const stage = document.getElementById('stage');
export const hint = document.getElementById('hint');
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Camera ----------
// The site is laid out in "world units" seen through a perspective camera: the nav label ring, the blob's
// resting spot and where it parks on the side pages are all measured this way (layout.js sets the numbers on
// resize, grid.js projectToGrid() turns world points into canvas pixels).
// There's no 3D library loaded: this is the same camera Three.js would use (30° vertical field of view,
// on the z axis looking at the origin). To bring Three.js back later, make a
// THREE.PerspectiveCamera(camera.fov, camera.aspect, 0.1, 100) at (0, 0, camBase.z) looking at the origin
// and anything it renders will line up with the labels and the blob.
export const camera = { fov: 30, aspect: 1 };
// The camera's resting position, set on resize
export const camBase = { x: 0, y: 0, z: 10 };
export const degToRad = (d) => d * Math.PI / 180;

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- Clock ----------
// Scene time in seconds, restarted when the scene starts after the loading screen
let clockStart = performance.now();
export const nowSec = () => (performance.now() - clockStart) / 1000;
export function resetClock() { clockStart = performance.now(); }
// Real wall-clock milliseconds, for anything locked to actual seconds
export const wallMs = () => performance.timeOrigin + performance.now();
