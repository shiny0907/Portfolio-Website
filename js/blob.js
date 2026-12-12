// The centerpiece: a 3D wireframe solid drawn on its own 2D canvas. Its mesh is an icosahedron subdivided once
// (42 vertices, 120 edges) whose points are moved onto the surface of a solid, with the solid's own edges drawn
// as a brighter frame. Thin lines and vertex dots in the text colour, no fills or glow. It follows the cursor as a whole inside an invisible round
// wall, leans a little toward it, and reaches toward a nav label when you hover or focus one.
// It sits centred on the hero, parked at the screen edge on About, Portfolio and Contact (pages.js moves
// state.rigX / rigY), and keeps the same shape and behaviour there as on the hero. A click ripples it
// and spins it; dragging spins it the way you drag, and it keeps turning when you let go. On every page it turns into a different shape, picked at random, every 5 seconds or when you
// click it (the five Platonic solids, prisms, a pyramid, an antiprism, a bipyramid, a cuboctahedron, a truncated
// tetrahedron, a rhombic dodecahedron). On a case study the camera flies inside it and stays at its centre, with
// the shape turning slowly round you (case.js drives dive).
import { stage, reduceMotion, clamp, lerp, smoothstep } from './core.js';
import { state, dive } from './state.js';
import { grid, projectToGrid } from './grid/grid.js';
import { SIDE_LABELS, labelBounds, labelGeo } from './grid/labels.js';
import { ACCENT } from './type.js';
import { page } from './pages.js';

const PERSPECTIVE = 900;
const BOOT_DONE = 1.3;    // seconds into the scene: the intro is over and the site takes input

const cv = document.createElement('canvas');
cv.className = 'blob';
cv.setAttribute('aria-hidden', 'true');
stage.appendChild(cv);
const ctx = cv.getContext('2d');
const ink = (getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()) || '#f2f2f2';

// ---------- Geometry ----------
// Seeded hash: the same "random" shape on every load
const verts = [], edges = [];
(function build() {
  const p = (1 + Math.sqrt(5)) / 2;
  const base = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p],
    [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]];
  const faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6],
    [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const pts = base.map(function (v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
  const mid = new Map();
  function midpoint(a, b) {
    const key = a < b ? a + '_' + b : b + '_' + a;
    if (mid.has(key)) return mid.get(key);
    const x = pts[a][0] + pts[b][0], y = pts[a][1] + pts[b][1], z = pts[a][2] + pts[b][2], l = Math.hypot(x, y, z);
    pts.push([x / l, y / l, z / l]);
    mid.set(key, pts.length - 1);
    return pts.length - 1;
  }
  const edgeSet = new Set();
  function edge(a, b) { const key = a < b ? a + '_' + b : b + '_' + a; if (!edgeSet.has(key)) { edgeSet.add(key); edges.push([a, b]); } }
  faces.forEach(function (f) {
    const ab = midpoint(f[0], f[1]), bc = midpoint(f[1], f[2]), ca = midpoint(f[2], f[0]);
    [[f[0], ab, ca], [f[1], bc, ab], [f[2], ca, bc], [ab, bc, ca]].forEach(function (s) { edge(s[0], s[1]); edge(s[1], s[2]); edge(s[2], s[0]); });
  });
  pts.forEach(function (v) {
    verts.push({
      u: v,                                    // unit direction
      x: 0, y: 0, z: 0,                        // rotated unit-ish position (for depth)
      tx: 0, ty: 0, sx: 0, sy: 0, placed: false,
      shape: []                                // its spot on each page shape (SHAPES below)
    });
  });
})();

// ---------- Shapes ----------
// The blob is always one of these solids (or a blend while it changes). It's the same 42 points: each one moves to where its direction
// meets the solid's surface, and the vertex nearest each corner moves exactly onto it, so the corners are sharp.
// The solid's own edges are drawn as its bright frame. Any convex solid works: give its corners and the faces
// and edges are worked out here.
const dot3 = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
function solid(name, cornersIn, scale) {
  // Corners scaled so the furthest sits at radius 1
  const maxL = Math.max.apply(null, cornersIn.map(function (c) { return Math.hypot(c[0], c[1], c[2]); }));
  const cs = cornersIn.map(function (c) { return [c[0] / maxL, c[1] / maxL, c[2] / maxL]; });
  // Faces: every plane through three corners with all the others on one side (the convex hull)
  const planes = [];
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) for (let k = j + 1; k < cs.length; k++) {
    const A = cs[i], B = cs[j], C = cs[k];
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(n[0], n[1], n[2]);
    if (l < 1e-9) continue;
    n = [n[0] / l, n[1] / l, n[2] / l];
    let d = dot3(n, A);
    if (d < 0) { n = [-n[0], -n[1], -n[2]]; d = -d; }
    if (!cs.every(function (c) { return dot3(n, c) <= d + 1e-6; })) continue;
    if (planes.some(function (p) { return dot3(p.n, n) > 1 - 1e-6; })) continue;
    planes.push({ n: n, d: d });
  }
  // Each vertex onto the surface: the nearest face plane along its direction
  const pts = verts.map(function (v) {
    let r = Infinity;
    planes.forEach(function (p) { const k = dot3(v.u, p.n); if (k > 1e-6) r = Math.min(r, p.d / k); });
    return [v.u[0] * r * scale, v.u[1] * r * scale, v.u[2] * r * scale];
  });
  // Snap the nearest free vertex onto each corner
  const cornerVert = [], taken = new Set();
  cs.forEach(function (c) {
    const l = Math.hypot(c[0], c[1], c[2]), dir = [c[0] / l, c[1] / l, c[2] / l];
    let best = -1, bd = -2;
    verts.forEach(function (v, i) { const k = dot3(v.u, dir); if (!taken.has(i) && k > bd) { bd = k; best = i; } });
    taken.add(best); cornerVert.push(best);
    pts[best] = [c[0] * scale, c[1] * scale, c[2] * scale];
  });
  // Edges: two corners that share two faces
  const sEdges = [];
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    let shared = 0;
    planes.forEach(function (p) { if (Math.abs(dot3(p.n, cs[i]) - p.d) < 1e-6 && Math.abs(dot3(p.n, cs[j]) - p.d) < 1e-6) shared++; });
    if (shared >= 2) sEdges.push([cornerVert[i], cornerVert[j]]);
  }
  const idx = verts[0].shape.length;
  pts.forEach(function (p, i) { verts[i].shape.push(p); });
  return { name: name, idx: idx, edges: sEdges, w: 0, hero: 0 };
}
const PHI = (1 + Math.sqrt(5)) / 2;
const corners = {
  tetra: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  cube: [], octa: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]],
  icosa: [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
    [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]],
  dodeca: [], prism: [], pyramid: [[0, 1, 0], [0.63, -0.45, 0.63], [-0.63, -0.45, 0.63], [0.63, -0.45, -0.63], [-0.63, -0.45, -0.63]],
  hexPrism: [], antiprism: [], bipyramid: [[0, 1, 0], [0, -1, 0]], pentPrism: [], truncTetra: [],
  // a cube's corners plus a point out over each face: 12 diamond faces
  rhombic: [[2, 0, 0], [-2, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 2], [0, 0, -2]],
  cubocta: [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1],
    [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]]
};
[-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (c) { corners.cube.push([a, b, c]); corners.dodeca.push([a, b, c]); }); }); });
[-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) {
  corners.dodeca.push([0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [a * PHI, 0, b / PHI]);
}); });
[0, 1, 2].forEach(function (k) {
  const ang = k * Math.PI * 2 / 3;
  corners.prism.push([0.8 * Math.cos(ang), 0.6, 0.8 * Math.sin(ang)], [0.8 * Math.cos(ang), -0.6, 0.8 * Math.sin(ang)]);
});
for (let k = 0; k < 6; k++) {
  const ang = k * Math.PI / 3;
  corners.hexPrism.push([0.85 * Math.cos(ang), 0.5, 0.85 * Math.sin(ang)], [0.85 * Math.cos(ang), -0.5, 0.85 * Math.sin(ang)]);
}
for (let k = 0; k < 4; k++) {   // two squares, the bottom one turned 45°
  const a = k * Math.PI / 2, b = a + Math.PI / 4;
  corners.antiprism.push([0.8 * Math.cos(a), 0.5, 0.8 * Math.sin(a)], [0.8 * Math.cos(b), -0.5, 0.8 * Math.sin(b)]);
}
for (let k = 0; k < 5; k++) {
  const a = k * Math.PI * 2 / 5;
  corners.bipyramid.push([0.75 * Math.cos(a), 0, 0.75 * Math.sin(a)]);
}
for (let k = 0; k < 5; k++) {
  const ang = k * Math.PI * 2 / 5;
  corners.pentPrism.push([0.85 * Math.cos(ang), 0.55, 0.85 * Math.sin(ang)], [0.85 * Math.cos(ang), -0.55, 0.85 * Math.sin(ang)]);
}
// Truncated tetrahedron: (3, 1, 1) in every order, with an even number of minus signs
[[3, 1, 1], [1, 3, 1], [1, 1, 3]].forEach(function (c) {
  [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].forEach(function (m) { corners.truncTetra.push([c[0] * m[0], c[1] * m[1], c[2] * m[2]]); });
});
[-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { [-1, 1].forEach(function (c) { corners.rhombic.push([a, b, c]); }); }); });
// Scales even out how big each one looks
const SHAPES = {
  tetra: solid('tetra', corners.tetra, 1.3), cube: solid('cube', corners.cube, 1.12), octa: solid('octa', corners.octa, 1.18),
  icosa: solid('icosa', corners.icosa, 1.05), dodeca: solid('dodeca', corners.dodeca, 1.05),
  prism: solid('prism', corners.prism, 1.12), pyramid: solid('pyramid', corners.pyramid, 1.15),
  hexPrism: solid('hexPrism', corners.hexPrism, 1.08), antiprism: solid('antiprism', corners.antiprism, 1.1),
  bipyramid: solid('bipyramid', corners.bipyramid, 1.15), cubocta: solid('cubocta', corners.cubocta, 1.05),
  pentPrism: solid('pentPrism', corners.pentPrism, 1.08), truncTetra: solid('truncTetra', corners.truncTetra, 1.12),
  rhombic: solid('rhombic', corners.rhombic, 1.05)
};
const SHAPE_LIST = Object.keys(SHAPES).map(function (k) { return SHAPES[k]; });
// The same cycle on every page: the side pages keep whatever shape the hero had, and it carries on changing
const HERO_CYCLE = SHAPE_LIST;
const SWITCH_EVERY = 5;   // seconds
let heroIdx = SHAPE_LIST.indexOf(SHAPES.icosa), nextSwitch = -1;
HERO_CYCLE[heroIdx].hero = 1;
// A random shape other than the current one
function nextShape() {
  const k = Math.floor(Math.random() * (HERO_CYCLE.length - 1));
  heroIdx = k >= heroIdx ? k + 1 : k;
}

// ---------- Clicks ----------
// A click sends a wave through the vertices from the point nearest the click and gives the spin a kick.
// A click on the blob itself also turns it into the next shape.
const ripples = [];
let spinV = 0, spin = 0, lastT = 0, autoTurn = 0;
let tiltV = 0, tilt = 0;   // the same, around the horizontal axis (only a drag turns it that way)
// Whether a press at this point can reach the blob: anywhere on the hero, near the parked shape on the side pages
function reachable(x, y) {
  if (!state.booted || dive.dir !== 0 || dive.open || !blob.r0) return false;
  return page.target === 'hero' || Math.hypot(x - blob.cx, y - blob.cy) <= blob.R * 1.6;
}
export function pokeBlob(clientX, clientY, t) {
  const sr = stage.getBoundingClientRect();
  const x = clientX - sr.left, y = clientY - sr.top;
  if (!reachable(x, y)) return;
  const dist = Math.hypot(x - blob.cx, y - blob.cy);
  const onBlob = Math.hypot(x - blob.cx - blob.offX, y - blob.cy - blob.offY) < blob.r0 * 1.15;
  if (onBlob) { nextShape(); nextSwitch = t + SWITCH_EVERY; }
  if (reduceMotion) return;
  const k = onBlob ? 1 : clamp(1.4 - dist / (2.5 * blob.r0), 0.4, 1);
  ripples.push({ t0: t, x: x, y: y, k: k });
  if (ripples.length > 4) ripples.shift();
  spinV += (x < blob.cx + blob.offX ? -1 : 1) * 1.2 * k;
}

// ---------- Dragging ----------
// Press and drag: it turns with the pointer (sideways drags spin it round, up and down tip it over) and stays
// put instead of following the cursor. Let go and it keeps the speed it had, slowing down on its own.
const DRAG_TURN = 0.006;   // radians per CSS pixel dragged
const drag = { on: false, x: 0, y: 0, at: 0, moved: 0 };
export function dragStart(clientX, clientY, t) {
  const sr = stage.getBoundingClientRect();
  if (!reachable(clientX - sr.left, clientY - sr.top)) return false;
  drag.on = true; drag.x = clientX; drag.y = clientY; drag.at = t; drag.moved = 0;
  return true;
}
export function dragMove(clientX, clientY, t) {
  if (!drag.on) return;
  const dx = clientX - drag.x, dy = clientY - drag.y, dt = Math.max(0.008, t - drag.at);
  drag.x = clientX; drag.y = clientY; drag.at = t;
  drag.moved += Math.abs(dx) + Math.abs(dy);
  if (reduceMotion) return;
  spin += dx * DRAG_TURN;
  tilt += dy * DRAG_TURN;
  // Speed for the throw, smoothed over the last few moves
  spinV += (dx * DRAG_TURN / dt - spinV) * 0.5;
  tiltV += (dy * DRAG_TURN / dt - tiltV) * 0.5;
}
// Ends the drag; returns how far it moved in total (a tiny one counts as a click), or -1 if there was none
export function dragEnd(t) {
  if (!drag.on) return -1;
  drag.on = false;
  if (t - drag.at > 0.08) { spinV = 0; tiltV = 0; }   // held still before letting go: no throw
  spinV = clamp(spinV, -5, 5); tiltV = clamp(tiltV, -5, 5);
  return drag.moved;
}
export function dragging() { return drag.on && drag.moved > 4; }
// ---------- Motion state ----------
const blob = { offX: 0, offY: 0, ease: 0, dirX: 1, dirY: 0, R: 120, r0: 0, alpha: 0, cx: 0, cy: 0, build: 0,
  inside: 0, F: PERSPECTIVE, ocx: 0, ocy: 0, grow: 1, lookX: 0, lookY: 0 };
const NEAR = 0.06;   // the closest the camera sees, in units of the shape's radius
const hover = SIDE_LABELS.map(function () { return { amt: 0, cx: 0, cy: 0 }; });

// R is the invisible wall the blob moves inside, r0 its body radius. It's as big as the screen allows, but the
// wall always stays inside the nav label ring (85% of its radius), so the blob can never touch a label.
function sizes() {
  const vw = stage.clientWidth || window.innerWidth, vh = stage.clientHeight || window.innerHeight;
  const ring = labelGeo.R / (grid.dpr || 1);
  let R = Math.min(clamp(Math.min(vw * 0.32, vh * 0.3), 90, 300), ring > 0 ? ring * 0.85 : Infinity);
  // On a phone the Contact page parks it at the bottom, between OPEN TO WORK and the cursor readout: smaller there
  if (vw < 700) R *= 1 - 0.6 * clamp(page.q, 0, 1);
  return { R: R, r0: 0.52 * R };
}

export function updateBlob(t) {
  const d = grid.dpr || 1;
  if (cv.width !== grid.w || cv.height !== grid.h) { cv.width = grid.w; cv.height = grid.h; }
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (!state.booted && t >= BOOT_DONE) state.booted = true;

  // Centre: the centerpiece's spot (it travels with the pages, pages.js), in CSS pixels
  const c = projectToGrid(state.rigX, state.rigY, 0);
  const cx = c[0] / d, cy = c[1] / d;
  blob.cx = cx; blob.cy = cy;
  const sz = sizes();
  const R = sz.R, r0 = sz.r0;
  blob.R = R; blob.r0 = r0;
  // The camera, in units of the shape's radius: its distance from the centre (D) and its focal length in px (F).
  // Resting, it's far off (D = PERSPECTIVE / r0, F = PERSPECTIVE). On a case study it flies in to the centre
  // (D = 0), with a wide view there; anything behind or right beside the camera is cut off (see line()).
  const vw = stage.clientWidth || window.innerWidth, vh = stage.clientHeight || window.innerHeight;
  const inside = dive.z;
  const D = (PERSPECTIVE / r0) * (1 - inside);
  const F = lerp(PERSPECTIVE, Math.hypot(vw, vh) / 2 / Math.tan(1.12), inside);
  blob.inside = inside; blob.F = F;

  // Follow the cursor as a whole: a nudge near the middle, the edge of the wall only when the cursor is far away.
  // Idle (no move for 4 s), pointer gone, or mid-dive: glide back to the centre.
  const sr = stage.getBoundingClientRect();
  const mx = state.clientX - sr.left, my = state.clientY - sr.top;
  const active = state.hasPointer && state.booted && t - state.lastMove < 4 && dive.dir === 0 && !dive.open;
  let tx = 0, ty = 0, easeTarget = 0;
  if (active) {
    const rx = mx - cx, ry = my - cy, dist = Math.hypot(rx, ry);
    if (dist > 1e-3) { blob.dirX = rx / dist; blob.dirY = ry / dist; }
    const e = smoothstep(0, 1, Math.min(1, dist / (2 * sz.R)));
    tx = blob.dirX * (sz.R - 1.05 * sz.r0) * e;
    ty = blob.dirY * (sz.R - 1.05 * sz.r0) * e;
    easeTarget = e;
  }
  // While it's being dragged round it holds its place
  if (!dragging()) {
    blob.offX += (tx - blob.offX) * 0.06;
    blob.offY += (ty - blob.offY) * 0.06;
    blob.ease += (easeTarget - blob.ease) * 0.06;
  }

  // The intro: it draws itself in, edge by edge from the top down, growing slightly into place (blob.build 0 to 1)
  blob.build = reduceMotion ? 1 : clamp((t - 0.1) / (state.introQuick ? 0.7 : 1.3), 0, 1);
  const grow = lerp(0.86, 1, 1 - Math.pow(1 - blob.build, 3));
  blob.alpha = reduceMotion ? 1 : smoothstep(0.02, 0.15, t);
  if (blob.alpha <= 0) return;

  // Rotation: a slow turn, tilting toward the cursor, plus any spin a click gave it (eases off)
  const dt = clamp(t - lastT, 0, 0.1);
  lastT = t;
  if (!drag.on) {
    spin += spinV * dt; tilt += tiltV * dt;
    spinV *= Math.pow(0.12, dt); tiltV *= Math.pow(0.12, dt);
  }
  // Inside a case study it turns slower, and looks a little toward the cursor
  if (!reduceMotion) autoTurn += dt * lerp(0.16, 0.05, inside);
  const look = inside > 0 && state.hasPointer && !reduceMotion;
  blob.lookX += ((look ? (mx / vw - 0.5) * 0.35 * inside : 0) - blob.lookX) * 0.05;
  blob.lookY += ((look ? (my / vh - 0.5) * 0.25 * inside : 0) - blob.lookY) * 0.05;
  const rotY = autoTurn + spin + dive.turn + blob.offX / sz.R * 0.7 + blob.lookX;
  const rotX = 0.3 + tilt - blob.offY / sz.R * 0.7 + blob.lookY;
  const cY = Math.cos(rotY), sY = Math.sin(rotY), cX = Math.cos(rotX), sX = Math.sin(rotX);

  // Nav labels: hovering (or keyboard-focusing) one makes the blob reach toward it
  SIDE_LABELS.forEach(function (lab, i) {
    const h = hover[i];
    const b = lab.shown ? labelBounds(lab) : null;
    const on = !!(b && lab.lit && state.booted && !dive.open && dive.dir === 0);
    h.amt += ((on ? 1 : 0) - h.amt) * 0.12;
    if (h.amt < 0.002) h.amt = 0;
    if (b) { h.cx = (b.x + b.w / 2) / d; h.cy = (b.y + b.h / 2) / d; h.b = b; }
  });

  // Shape weights: the current shape, which cross-fades when it changes. Every few seconds (not with reduced
  // motion), on any page, a new shape; the clock holds while a page is moving, during a case study, or mid-drag.
  const cycling = !page.moving && state.booted && dive.dir === 0 && !dive.open;
  if (!cycling || reduceMotion || nextSwitch < 0 || drag.on) nextSwitch = t + SWITCH_EVERY;
  else if (t >= nextSwitch) { nextShape(); nextSwitch = t + SWITCH_EVERY; }
  const heroShape = HERO_CYCLE[heroIdx], ease = reduceMotion ? 1 : 0.07;
  let heroSum = 0;
  SHAPE_LIST.forEach(function (sh) { sh.hero += ((sh === heroShape ? 1 : 0) - sh.hero) * ease; heroSum += sh.hero; });
  heroSum = heroSum || 1;
  SHAPE_LIST.forEach(function (sh) {
    sh.w = sh.hero / heroSum;
  });
  // Ripples that have finished go
  while (ripples.length && t - ripples[0].t0 > 2) ripples.shift();

  const ocx = cx + blob.offX, ocy = cy + blob.offY;
  blob.ocx = ocx; blob.ocy = ocy; blob.grow = grow;
  const wall = inside > 0 ? Infinity : R - 6;   // no wall once the camera is on its way in
  const rippleK = 1 - inside;
  for (let i = 0; i < verts.length; i++) {
    const v = verts[i];
    // Its point in the blob's own space: a blend of the shapes it's currently made of
    let x = 0, y = 0, z = 0, reach = 0;
    for (let j = 0; j < SHAPE_LIST.length; j++) {
      const sh = SHAPE_LIST[j], w = sh.w;
      if (w <= 0.0005) continue;
      const p = v.shape[sh.idx];
      x += p[0] * w; y += p[1] * w; z += p[2] * w;
      reach += Math.hypot(p[0], p[1], p[2]) * w;
    }
    // Mid-change, averaging two shapes' points pulls them inward; push each back out to the shapes' average
    // distance, so it never shrinks while it morphs
    const blendLen = Math.hypot(x, y, z);
    if (blendLen > 1e-6 && reach > 0) { const k = reach / blendLen; x *= k; y *= k; z *= k; }
    const len = Math.hypot(x, y, z) || 1;
    // Rotate: around Y, then X
    const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
    const y2 = y * cX - z1 * sX, z2 = y * sX + z1 * cX;
    v.x = x1 / len; v.y = y2 / len; v.z = z2 / len;
    // Perspective projection (screen y runs down). X, Y and w are kept for cutting lines off near the camera.
    v.X = x1; v.Y = y2; v.w = D - z2;
    const s = F / Math.max(NEAR, v.w);
    let px = x1 * s * grow, py = -y2 * s * grow;
    // Click ripple: a decaying wave that reaches each vertex a little later the further it is from the click
    for (let j = 0; j < ripples.length; j++) {
      const rp = ripples[j];
      const sOff = t - rp.t0 - Math.hypot(v.sx - rp.x, v.sy - rp.y) / Math.max(1, r0) * 0.12;
      if (sOff > 0) { const b = 1 + 0.3 * rp.k * rippleK * Math.exp(-sOff * 4.5) * Math.sin(sOff * 16); px *= b; py *= b; }
    }
    // Lean: the side facing the cursor pushes out a little, and toward a hovered label
    const planar = Math.hypot(v.x, v.y);
    if (planar > 1e-4) {
      const dx = v.x / planar, dy = -v.y / planar;
      let push = Math.pow(Math.max(0, dx * blob.dirX + dy * blob.dirY) * planar, 3) * 0.32 * blob.ease;
      for (let j = 0; j < hover.length; j++) {
        const h = hover[j];
        if (h.amt <= 0) continue;
        let lx = h.cx - ocx, ly = h.cy - ocy;
        const ll = Math.hypot(lx, ly) || 1;
        lx /= ll; ly /= ll;
        push += Math.pow(Math.max(0, dx * lx + dy * ly) * planar, 6) * 0.45 * h.amt;
      }
      px *= 1 + push; py *= 1 + push;
    }
    // Invisible wall round the resting centre
    let wx = ocx + px - cx, wy = ocy + py - cy;
    const wl = Math.hypot(wx, wy);
    if (wl > wall) { wx *= wall / wl; wy *= wall / wl; }
    v.tx = cx + wx; v.ty = cy + wy;
    // Points ease after their targets (smooth following); on the flight in and inside they go straight there
    if (!v.placed || inside > 0) { v.sx = v.tx; v.sy = v.ty; v.placed = true; }
    v.sx += (v.tx - v.sx) * 0.22;
    v.sy += (v.ty - v.sy) * 0.22;
  }

  draw(d);
}

// ---------- Intro: drawing itself in ----------
// Each point's turn, 0 (first) to 1 (last): top to bottom in the shape's own space, a little shuffled
const ORDER = verts.map(function (v, i) { return clamp((1 - v.u[1]) / 2 * 0.85 + ((i * 0.618034) % 1) * 0.15, 0, 1); });
const START = 0.7, LEN = 0.3;   // when (in blob.build) the last line starts, and how long each takes to draw
// A line from a to b, drawn only as far as the intro has got: it grows out of whichever end comes first
function line(ia, ib) {
  if (ORDER[ia] > ORDER[ib]) { const k = ia; ia = ib; ib = k; }
  const p = blob.build >= 1 ? 1 : clamp((blob.build - ORDER[ia] * START) / LEN, 0, 1);
  if (p <= 0) return;
  const a = verts[ia], b = verts[ib];
  if (a.w < NEAR || b.w < NEAR) {
    // Part of it is behind the camera (only ever inside the shape): draw the part in front, up to where it crosses
    if (a.w < NEAR && b.w < NEAR) return;
    const A = a.w >= NEAR ? a : b, B = A === a ? b : a;
    const u = (A.w - NEAR) / (A.w - B.w), s = blob.F / NEAR * blob.grow;
    ctx.beginPath(); ctx.moveTo(A.sx, A.sy);
    ctx.lineTo(blob.ocx + (A.X + (B.X - A.X) * u) * s, blob.ocy - (A.Y + (B.Y - A.Y) * u) * s); ctx.stroke();
    return;
  }
  ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(a.sx + (b.sx - a.sx) * p, a.sy + (b.sy - a.sy) * p); ctx.stroke();
}
// A dot's size during the intro: 0 until its first line starts, then up past full size and back
function dotPop(i) {
  if (blob.build >= 1) return 1;
  const s = clamp((blob.build - ORDER[i] * START) / 0.12, 0, 1);
  const c = 1.70158;
  return s <= 0 ? 0 : 1 + (c + 1) * Math.pow(s - 1, 3) + c * Math.pow(s - 1, 2);
}

// ---------- Drawing: back to front ----------
const items = [];
for (let i = 0; i < edges.length; i++) items.push({ kind: 0, i: i, z: 0 });
for (let i = 0; i < verts.length; i++) items.push({ kind: 1, i: i, z: 0 });
function draw(d) {
  // Accent: the two vertices nearest each hovered label turn orange
  const hot = new Float32Array(verts.length);
  hover.forEach(function (h) {
    if (h.amt <= 0) return;
    h.near = nearest(h.cx, h.cy, 2);
    h.near.forEach(function (i) { hot[i] = Math.max(hot[i], h.amt); });
  });
  for (let k = 0; k < items.length; k++) {
    const it = items[k];
    it.z = it.kind === 0 ? (verts[edges[it.i][0]].z + verts[edges[it.i][1]].z) / 2 : verts[it.i].z;
  }
  items.sort(function (a, b) { return a.z - b.z; });

  // The inner mesh stays faint; the frame (the icosahedron's edges, or the page shape's) carries the form
  const meshDim = 0.5;
  // Inside, everything is dimmer (the case study reads over it), and fades out as it comes close to the camera
  const kin = blob.inside, near = function (w) { return smoothstep(NEAR, 0.5, w); };
  const dim = lerp(1, 0.7, kin);
  ctx.save();
  ctx.scale(d, d);
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';
  for (let k = 0; k < items.length; k++) {
    const it = items[k];
    if (it.kind === 0) {
      const ea = verts[edges[it.i][0]], eb = verts[edges[it.i][1]];
      ctx.globalAlpha = lerp(it.z < 0 ? 0.13 : 0.5, 0.3 * near((ea.w + eb.w) / 2), kin) * meshDim * blob.alpha * dim;
      ctx.strokeStyle = ink;
      line(edges[it.i][0], edges[it.i][1]);
    } else {
      const v = verts[it.i], depth = clamp((v.z + 1) / 2, 0, 1);
      // During the intro each dot pops on (with a little overshoot) as the lines reach it
      const pop = dotPop(it.i);
      if (pop <= 0 || v.w < NEAR * 2) continue;
      const r = lerp(lerp(1.5, 4.5, depth), clamp(2.2 / v.w, 1, 4), kin) * pop;
      ctx.globalAlpha = lerp(lerp(0.3, 1.0, depth), 0.8 * near(v.w), kin) * blob.alpha * Math.min(1, pop) * dim;
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(v.sx, v.sy, r, 0, Math.PI * 2); ctx.fill();
      if (hot[it.i] > 0) {
        // Fade the accent in over the ink dot
        ctx.globalAlpha = lerp(0.3, 1.0, depth) * blob.alpha * hot[it.i] * (1 - kin);
        ctx.fillStyle = ACCENT;
        ctx.beginPath(); ctx.arc(v.sx, v.sy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // The frame, brighter and a touch thicker: the blob's icosahedron edges, cross-fading to the page shape's edges
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  const frame = function (list, w) {
    if (w <= 0.01) return;
    list.forEach(function (e) {
      const a = verts[e[0]], b = verts[e[1]];
      ctx.globalAlpha = w * lerp((a.z + b.z) / 2 < 0 ? 0.25 : 0.95, 0.75 * near((a.w + b.w) / 2), kin) * blob.alpha * dim;
      line(e[0], e[1]);
    });
  };
  SHAPE_LIST.forEach(function (sh) { frame(sh.edges, sh.w); });
  ctx.lineWidth = 1;
  // Thin dashed orange lines from those vertices to the label
  ctx.strokeStyle = ACCENT;
  ctx.setLineDash([2, 4]);
  hover.forEach(function (h) {
    if (h.amt <= 0 || !h.b || !h.near) return;
    ctx.globalAlpha = h.amt * blob.alpha;
    const b = h.b, bx0 = b.x / d, by0 = b.y / d, bx1 = bx0 + b.w / d, by1 = by0 + b.h / d;
    h.near.forEach(function (i) {
      const v = verts[i];
      // End just short of the label's box, at its nearest point
      const ex = clamp(v.sx, bx0, bx1), ey = clamp(v.sy, by0, by1);
      const dx = ex - v.sx, dy = ey - v.sy, l = Math.hypot(dx, dy);
      if (l < 8) return;
      const gap = 6 / l;
      ctx.beginPath(); ctx.moveTo(v.sx, v.sy); ctx.lineTo(ex - dx * gap, ey - dy * gap); ctx.stroke();
    });
  });
  ctx.setLineDash([]);
  ctx.restore();
  ctx.globalAlpha = 1;
}

function nearest(x, y, n) {
  const order = verts.map(function (v, i) { return { i: i, d: Math.hypot(v.sx - x, v.sy - y) }; });
  order.sort(function (a, b) { return a.d - b.d; });
  return order.slice(0, n).map(function (o) { return o.i; });
}
