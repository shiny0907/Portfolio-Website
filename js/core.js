// Shared foundations: DOM refs, the camera, math helpers, and the clock
export const stage = document.getElementById('stage');
export const hint = document.getElementById('hint');
export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Videos: only where the device can afford them ----------
// The project recordings play on the Portfolio cards and in the case studies, but not with reduced motion, data
// saving, a 2G/3G connection, a device with 2 GB of memory or less or 2 cores or fewer, or a browser that can't
// play WebM. Those keep the still covers. Phones that don't say (iPhones report neither memory nor
// cores) are watched instead: if the frame rate drops while a video plays, videosTooSlow() turns them off for the
// rest of the visit, and the card or case study stays on the frame it was showing.
const net = navigator.connection || {};
const canWebm = (function () { try { return !!document.createElement('video').canPlayType('video/webm; codecs="vp9"'); } catch (err) { return false; } })();
let slowSession = false;
try { slowSession = sessionStorage.getItem('videos-off') === '1'; } catch (err) { /* private mode */ }
export const media = {
  videos: !reduceMotion && canWebm && !slowSession && !net.saveData && !/(^|-)(2g|3g)$/.test(net.effectiveType || '') &&
    !(navigator.deviceMemory && navigator.deviceMemory <= 2) && !(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2),
};
export function videosTooSlow() {
  if (!media.videos) return;
  media.videos = false;
  try { sessionStorage.setItem('videos-off', '1'); } catch (err) { /* private mode */ }
}
// A frame-rate watch for wherever videos can play (the Portfolio page, a case study): feed it each frame's length.
// When most of two 2-second stretches in a row ran below about 24 frames a second, it calls videosTooSlow(): a
// device that slow is better off with stills (one slow moment, like the page loading, isn't enough). Background
// tabs (very long frames) are ignored.
const fw = { t: 0, slow: 0, strikes: 0 };
export function watchFrame(dt) {
  if (!media.videos || dt > 0.25 || dt <= 0) return;
  fw.t += dt; if (dt > 1 / 24) fw.slow += dt;
  if (fw.t >= 2) {
    fw.strikes = fw.slow > fw.t * 0.6 ? fw.strikes + 1 : 0;
    if (fw.strikes >= 2) videosTooSlow();
    fw.t = fw.slow = 0;
  }
}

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

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => { const x = clamp((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---------- Clock ----------
// Scene time in seconds, restarted when the scene starts
let clockStart = performance.now();
export const nowSec = () => (performance.now() - clockStart) / 1000;
export function resetClock() { clockStart = performance.now(); }
