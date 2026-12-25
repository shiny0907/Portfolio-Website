import { stage, reduceMotion, clamp, lerp, camBase, media, watchFrame } from './core.js';
import { makeReveal, drawText, textWidth, fitTextCanvas, LABEL_COLOR, ACCENT } from './type.js';
import { state } from './state.js';
import { page } from './pages.js';
import { grid, drawBrackets } from './grid/grid.js';
import { labelGeo, LABEL_Z } from './grid/labels.js';
import { PARK_X } from './layout.js';
import { PROJECTS } from './projects.js';
import { fresh, ASSET_VERSIONS } from './image-sizes.js';
import { openCase, caseActive } from './case.js';
import { trackpadSwipes, restingIndex } from './trackpad.js';

export const pfEl = document.getElementById('pf');

// ---------- Portfolio page: a looping vertical carousel, details that come in letter by letter, and a position track ----------
const PN = PROJECTS.length;
const pfCarousel = document.getElementById('pfCarousel');
const pfTitle = document.getElementById('pfTitle'), pfTitleCtx = pfTitle.getContext('2d');
const pfTrackCv = document.getElementById('pfTrackCv'), pfTrackCtx = pfTrackCv.getContext('2d');
const car = { pos: 0, vel: 0, target: 0, cur: -1, h0: 200, w0: 320, titleScr: null, titleText: '' };
const pfCards = PROJECTS.map(function (pr, k) {
  const el = document.createElement('div');
  el.className = 'pf-card';
  el.dataset.click = 'card';
  el.dataset.k = k;
  el.setAttribute('aria-hidden', 'true');
  const cv = document.createElement('canvas');
  el.appendChild(cv);
  pfCarousel.appendChild(el);
  return { el: el, cv: cv };
});
// Card art: the project's cover image cropped to fill the card, with thin orange corner brackets.
// On phones, and where a card is 1000 pixels wide or less (most screens that aren't high density), the cards use the
// small copies (-sm, 960x540) of each cover and video: the small cover is the small video's own first frame, so they
// still match. The covers load once the page has settled (or as Portfolio first shows, if the visit starts there), so the
// first page isn't waiting on them; with data saving on, only when Portfolio opens.
let small = null, phone = false;
function cardFile(src) {
  if (small === null) small = phone || car.w0 * grid.dpr <= 1000;
  const s = src.replace(/(\.\w+)$/, '-sm$1');
  return small && ASSET_VERSIONS[s] ? s : src;
}
let coversAsked = false;
function loadCovers() {
  if (coversAsked) return;
  coversAsked = true;
  PROJECTS.forEach(function (pr, k) {
    pr.img = new Image();
    pr.img.decoding = 'async';
    pr.img.onload = function () {
      // Every cover is 16:9, the cards' own shape, so each one fills its card whole
      if (Math.abs(pr.img.naturalWidth / pr.img.naturalHeight - 16 / 9) > 0.01) {
        console.warn(pr.cover + ' is ' + pr.img.naturalWidth + 'x' + pr.img.naturalHeight + '; covers should be 16:9 (1600x900 or 960x540)');
      }
      if (car.w0) drawCardArt(k);
    };
    pr.img.src = fresh(cardFile(pr.cover));
  });
}
if (!/^#(portfolio|case\/)/.test(location.hash) && !(navigator.connection && navigator.connection.saveData)) {
  // (this module itself loads after the page has, so the page is usually loaded already)
  const soon = function () { (window.requestIdleCallback || function (f) { return setTimeout(f, 1500); })(loadCovers, { timeout: 4000 }); };
  if (document.readyState === 'complete') soon(); else window.addEventListener('load', soon);
}
function drawCardArt(k) {
  const c = pfCards[k], dpr = grid.dpr, pr = PROJECTS[k];
  const W = Math.round(car.w0 * dpr), H = Math.round(car.h0 * dpr);
  c.art = c.art || document.createElement('canvas');
  c.art.width = W; c.art.height = H;
  c.shown = -1;   // force the visible canvas to refresh
  const g = c.art.getContext('2d');
  g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, W, H);
  if (pr.img && pr.img.complete && pr.img.naturalWidth) {
    // Always show the design's full width (like a browser window), trimming only below the fold.
    // The sides are never cut: a cover wider than the card is shown whole, with the card's background below it.
    const iw = pr.img.naturalWidth, ih = pr.img.naturalHeight;
    const dh = Math.min(H, W * ih / iw);   // height the cover takes on the card
    g.imageSmoothingQuality = 'high';
    g.drawImage(pr.img, 0, 0, iw, dh * iw / W, 0, 0, W, dh);
  }
  drawBrackets(g, 0, 0, W, H, Math.round(16 * dpr), Math.max(1, Math.round(1.5 * dpr)), ACCENT);
}
// The selected card plays its project's recording (video in projects.js) once the carousel has settled on it, drawn
// into the card's canvas under the brackets. Its first frame is the cover, so it starts without a seam. There are no
// fades: when the carousel moves on, the video stops where it is and the card keeps that frame, and coming back picks
// up from there. Every video pauses when a case study opens or the page changes. Only where the device can afford
// videos (media in core.js); if the frame rate drops while one plays, it stops on its frame and the rest stay stills.
// At most KEEP videos stay open (each holds memory); an older one is closed and reopened where it stopped.
const DWELL = 0.15, KEEP = 2;
const cardVids = {};   // by project: { v, drawnAt (the video time last drawn on the card), used, hold (seeking back) }
const resumeAt = {};   // where a closed video stopped, by project
let dwell = 0, frameAt = 0;
function stopCardVideos() {
  Object.keys(cardVids).forEach(function (k) { if (!cardVids[k].v.paused) cardVids[k].v.pause(); });
}
function closeCardVideo(k) {
  const o = cardVids[k];
  resumeAt[k] = o.v.currentTime || 0;
  o.v.pause();
  o.v.removeAttribute('src');
  o.v.load();   // lets the browser free the video's memory
  delete cardVids[k];
}
function updateCardVideos(dt, live) {
  const k = car.cur, pr = PROJECTS[k];
  const settled = live && media.videos && !document.hidden && pr && pr.video &&
    Math.abs(car.pos - car.target) < 0.01 && Math.abs(car.vel) < 0.05 && Math.abs(car.target - Math.round(car.target)) < 0.001;
  dwell = settled ? dwell + dt : 0;
  const want = dwell >= DWELL ? k : -1;   // a moment on the card first, so flicking past doesn't load every video
  if (want >= 0 && !cardVids[want]) {
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto' });
    const o = cardVids[want] = { v: v, drawnAt: -1, used: 0, hold: resumeAt[want] > 0 };
    if (o.hold) {   // reopened: back to where it stopped before anything is drawn
      const at = resumeAt[want];
      v.addEventListener('loadedmetadata', function () { v.currentTime = at; }, { once: true });
      v.addEventListener('seeked', function () { o.hold = false; }, { once: true });
    }
    v.src = fresh(cardFile(PROJECTS[want].video));
    const open = Object.keys(cardVids);
    if (open.length > KEEP) {
      open.sort(function (a, b) { return cardVids[a].used - cardVids[b].used; });
      open.slice(0, open.length - KEEP).forEach(function (key) { if (+key !== want) closeCardVideo(key); });
    }
  }
  Object.keys(cardVids).forEach(function (key) {
    const o = cardVids[key], i = +key, v = o.v, c = pfCards[i];
    if (i === want) {
      o.used = performance.now();
      if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(function () { /* autoplay refused: the cover stays */ }); }
    } else if (!v.paused) v.pause();
    if (v.readyState < 2 || o.hold || !c.art) return;
    if (c.shown === 2 && v.currentTime === o.drawnAt) return;   // nothing new to draw (a paused card keeps its frame)
    o.drawnAt = v.currentTime;
    const g = c.cv.getContext('2d'), dpr = grid.dpr;
    if (c.cv.width !== c.art.width || c.cv.height !== c.art.height) { c.cv.width = c.art.width; c.cv.height = c.art.height; }
    const W = c.cv.width, H = c.cv.height;
    g.drawImage(c.art, 0, 0);
    g.imageSmoothingQuality = 'high';
    g.drawImage(v, 0, 0, W, Math.min(H, W * v.videoHeight / v.videoWidth));
    drawBrackets(g, 0, 0, W, H, Math.round(16 * dpr), Math.max(1, Math.round(1.5 * dpr)), ACCENT);
    c.shown = 2;   // showing the video's frame (drawCardArt resets this when the card is redrawn; the frame is then drawn again)
  });
  // Too slow for videos: stop on the frame showing, and keep stills from now on
  // (the frame's real length: the dt the page moves by is capped at 1/30 s, which would hide slow frames)
  const now = performance.now(), real = (now - frameAt) / 1000;
  frameAt = now;
  if (live && media.videos) { watchFrame(real); if (!media.videos) stopCardVideos(); }
}
// Copy a card's art to its visible canvas (once per redraw of the art)
function showCard(c) {
  if (c.shown === 1 || c.shown === 2 || !c.art) return;
  c.shown = 1;
  c.cv.width = c.art.width; c.cv.height = c.art.height;
  c.cv.getContext('2d').drawImage(c.art, 0, 0);
}
export function layoutPortfolio() {
  const w = stage.clientWidth || window.innerWidth;
  const ppuCss = labelGeo.ppu / grid.dpr;
  const left = labelGeo.cx0 / grid.dpr + (-PARK_X * (camBase.z - LABEL_Z) / camBase.z + 2.75) * ppuCss;
  const narrow = w - left < w * 0.58;
  phone = Math.min(w, stage.clientHeight || window.innerHeight) < 600;   // either way up
  pfEl.classList.toggle('is-narrow', narrow);
  pfEl.classList.toggle('is-phone', phone);
  pfEl.style.setProperty('--pf-left', Math.max(0, left) + 'px');
  // Card size: the centre card takes about half the carousel's height. Where the carousel has a band of its own
  // above the details (narrow), the centre card is as wide as the page, unless the band is too short for that and
  // for the cards before and after to peek in.
  const cw = pfCarousel.clientWidth || 400, ch = pfCarousel.clientHeight || 600;
  // Every card is 16:9 at every window size, and the centre card grows with the screen
  const ar = 16 / 9;
  car.h0 = Math.max(phone ? 70 : 110, Math.min(ch * (narrow ? 0.78 : phone ? 0.62 : 0.46), cw * (narrow ? 1 : 0.94) / ar));
  car.w0 = car.h0 * ar;
  pfCards.forEach(function (c, k) {
    c.el.style.width = car.w0 + 'px';
    c.el.style.height = car.h0 + 'px';
    drawCardArt(k);
  });
  car.titleText = '';   // force the title to redraw at the new size
}
const interpAt = function (a, arr) {
  const i = Math.min(arr.length - 2, Math.floor(a));
  return lerp(arr[i], arr[Math.min(arr.length - 1, i + 1)], Math.min(1, a - i));
};
function pfSetDetails(k, t) {
  const pr = PROJECTS[k];
  const n = (k + 1 < 10 ? '0' : '') + (k + 1), tot = (PN < 10 ? '0' : '') + PN;
  document.getElementById('pfCount').innerHTML = '<b>' + n + '</b> / ' + tot;
  document.getElementById('pfTitleText').textContent = pr.title;
  document.getElementById('pfMeta').textContent = pr.year ? pr.role + ', ' + pr.year : pr.role;
  document.getElementById('pfDesc').textContent = pr.desc;
  document.getElementById('pfTags').innerHTML = pr.tags.map(function (tg) { return '<span>' + tg + '</span>'; }).join('');
  document.getElementById('pfNote').textContent = '';
  // A live site gets a VISIT SITE button beside VIEW CASE STUDY
  const visit = document.getElementById('pfVisit');
  visit.hidden = !pr.url;
  if (pr.url) { visit.href = pr.url; visit.setAttribute('aria-label', 'Visit the live ' + pr.title.toLowerCase() + ' site (opens in a new tab)'); }
  // Without a case study there's nothing to open: no button, and the centre card isn't one either
  pfEl.classList.toggle('is-picture', !!pr.pictureOnly);
  car.titleScr = makeReveal(pr.title.length, t);
  car.titleText = pr.title;
  pfCards.forEach(function (c, i) { 
    c.el.classList.toggle('is-current', i === k);
    if (i === k && pr.pictureOnly) delete c.el.dataset.click; else c.el.dataset.click = 'card';
  });
}
// Every title shares one size, sized so the longest one still fits the details column
const pfDetails = pfTitle.parentElement;
const TITLE = { display: true };
const pfTitleUnits = Math.max.apply(null, PROJECTS.map(function (p) { return textWidth(p.title, 1, TITLE); }));
function drawPfTitle(t) {
  if (!car.titleText) return;
  const vw = stage.clientWidth || window.innerWidth;
  const dpr = grid.dpr;
  const fitD = Math.floor(pfDetails.clientWidth * dpr / pfTitleUnits);
  const pxD = Math.max(2, Math.min(Math.round((vw >= 1700 ? 6 : vw >= 1300 ? 5 : phone ? 2.5 : 4) * dpr), fitD));
  const tf = fitTextCanvas(pfTitle, car.titleText, pxD, TITLE, dpr);
  pfTitleCtx.clearRect(0, 0, pfTitle.width, pfTitle.height);
  drawText(pfTitleCtx, car.titleText, 0, tf.ext.up, pxD, function () { return LABEL_COLOR; }, car.titleScr, t, TITLE);
}
function pfStep(dir) {
  if (page.target !== 'portfolio') return;
  stopSwipe();
  car.target += dir;
}
export function pfClick(el) {
  stopSwipe();
  if (el.dataset.click === 'track') {
    const k = trackIndexAt(state.clientY);
    let o = k - car.target;
    o = ((o % PN) + PN) % PN; if (o > PN / 2) o -= PN;
    car.target += o;
    return;
  }
  if (el.dataset.click === 'card') {
    const k = +el.dataset.k;
    let o = k - car.target;
    o = ((o % PN) + PN) % PN; if (o > PN / 2) o -= PN;
    if (o !== 0) { car.target += o; return; }
  }
  // Centre card or the button: dive into this project's case study
  openCase(car.cur);
}
// Jump the carousel straight to a project (used when a case study opens from a link, or NEXT moves on)
export function showProject(k) {
  stopSwipe();
  let o = k - car.target;
  o = ((o % PN) + PN) % PN; if (o > PN / 2) o -= PN;
  car.target += o;
  car.pos = car.target;
  car.vel = 0;
}
// Trackpad: the carousel follows the fingers, and when they lift it settles on a project: the next one if the
// swipe was a flick, otherwise the nearest. The momentum macOS adds afterwards is ignored (trackpad.js works out
// when the fingers lifted, and whether it was a flick). Mouse wheel: one project per notch; after a step, more of
// the same way is ignored until the stream breaks, and the same way can't step twice within 140 ms. Reversing
// works at once.
const PX_PER_PROJECT = 330;          // trackpad travel (softened px, see trackpad.js) that moves one project; higher is slower
const FOLLOW_W = 45;                 // spring while it follows the fingers: stiff enough to keep up, no overshoot
const SNAP_W = 17, SNAP_Z = 0.74;    // spring the rest of the time: a quick settle with a slight overshoot
const wheel = { acc: 0, lastAt: 0, dir: 0, blockDir: 0, firedAt: -1e9, firedDir: 0, interval: 16, padAt: -1e9 };
let swipeFrom = 0;                   // the project the current trackpad swipe started from
const pad = trackpadSwipes({
  begin: function () { swipeFrom = car.target; },
  move: function (dist) { car.target = swipeFrom + dist / PX_PER_PROJECT; },
  end: function (flick, dir) {
    car.target = restingIndex(swipeFrom, car.target, dir, flick);
    // It lets go at the speed it was following, but not so fast that it sails past and has to come back, and
    // hardly at all if it was heading the other way
    const left = car.target - car.pos, cap = SNAP_W * Math.max(Math.abs(left), 0.1) * 1.3;
    car.vel = car.vel * left < 0 ? car.vel * 0.3 : clamp(car.vel, -cap, cap);
  }
});
// Something else moved the carousel: drop the trackpad swipe in progress, and the rest of its momentum
function stopSwipe() {
  pad.cancel();
  car.target = Math.round(car.target);
}
// A mouse wheel moves in whole notches (Chrome and Edge report them as multiples of 120); a trackpad in small steps.
// On a Mac a trackpad's wheelDeltaY is three times its deltaY, so its bigger events (80, 120, 160 px...) pass for
// notches too, but never on their own: one that comes in the middle of a trackpad's stream is the trackpad's
function isNotch(e) {
  return e.deltaMode !== 0 || (e.wheelDeltaY !== undefined && e.wheelDeltaY !== 0 && e.wheelDeltaY % 120 === 0 && Math.abs(e.deltaY) >= 50);
}
window.addEventListener('wheel', function (e) {
  if (page.target !== 'portfolio' || caseActive()) return;   // inside a case study the wheel scrolls the page
  e.preventDefault();
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  const d = e.deltaY * scale;
  if (!d || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // sideways swipes belong to pages.js
  const now = performance.now();
  if (!isNotch(e) || now - wheel.padAt < 200) {
    wheel.padAt = now;
    // When the event was made, which says more than when it arrived (a busy frame delivers several at once). A
    // browser whose event times aren't on performance.now()'s clock gets the arrival time instead
    pad.wheel(d, Math.abs(e.timeStamp - now) < 1000 ? e.timeStamp : now);
    return;
  }
  const dir = Math.sign(d), gap = now - wheel.lastAt;
  const isBreak = gap > Math.max(80, wheel.interval * 4);
  if (!isBreak) wheel.interval += (Math.min(gap, 200) - wheel.interval) * 0.2;
  if (isBreak) wheel.blockDir = 0;
  if (isBreak || dir !== wheel.dir) wheel.acc = 0;
  wheel.lastAt = now;
  wheel.dir = dir;
  if (dir === wheel.blockDir) return;
  wheel.acc += d;
  if (Math.abs(wheel.acc) < 40) return;
  wheel.acc = 0;
  wheel.blockDir = dir;
  if (now - wheel.firedAt < 140 && dir === wheel.firedDir) return;
  wheel.firedAt = now;
  wheel.firedDir = dir;
  pfStep(dir);
}, { passive: false });
window.addEventListener('keydown', function (e) {
  if (page.target !== 'portfolio' || caseActive()) return;
  if (e.key === 'ArrowDown' || e.key === 'PageDown') { pfStep(1); e.preventDefault(); }
  if (e.key === 'ArrowUp' || e.key === 'PageUp') { pfStep(-1); e.preventDefault(); }
});
// Touch screens: the cards follow a finger dragged up or down the carousel, and when it lifts the carousel settles
// on a project the way a trackpad swipe does (the next one after a flick, otherwise the nearest). A drag never
// counts as a tap (input.js), so swiping through the projects can't open a case study by accident.
const TOUCH_SLOP = 10;          // px the finger moves before the cards start following it
const TOUCH_FLICK = 0.4;        // px per ms when it lifts: faster than this is a flick
const fing = { id: -1, y0: 0, from: 0, on: false, pts: [] };
pfCarousel.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'mouse' || page.target !== 'portfolio' || caseActive() || fing.id >= 0) return;
  fing.id = e.pointerId; fing.y0 = e.clientY; fing.on = false; fing.pts = [[e.timeStamp, e.clientY]];
});
window.addEventListener('pointermove', function (e) {
  if (e.pointerId !== fing.id) return;
  const dy = e.clientY - fing.y0;
  if (!fing.on) {
    if (Math.abs(dy) < TOUCH_SLOP) return;
    fing.on = true;
    stopSwipe();
    fing.from = car.target;
    fing.y0 = e.clientY;   // the cards start from where they are, without jumping by the slop
  }
  fing.pts.push([e.timeStamp, e.clientY]);
  if (fing.pts.length > 8) fing.pts.shift();
  // One project per gap between the centre card and the next (finger up brings the next project in)
  car.target = fing.from - (e.clientY - fing.y0) / (car.h0 * 0.93);
}, { passive: true });
function fingerUp(e) {
  if (e.pointerId !== fing.id) return;
  fing.id = -1;
  if (!fing.on) return;
  fing.on = false;
  // The finger's speed over its last tenth of a second
  const p = fing.pts, last = p[p.length - 1];
  let first = p[0];
  for (let i = 0; i < p.length; i++) if (last[0] - p[i][0] <= 100) { first = p[i]; break; }
  const v = last[0] > first[0] ? (last[1] - first[1]) / (last[0] - first[0]) : 0;
  const dir = Math.abs(v) > 0.05 ? (v < 0 ? 1 : -1) : (Math.sign(car.target - fing.from) || 1);
  car.target = restingIndex(fing.from, car.target, dir, e.type === 'pointerup' && Math.abs(v) >= TOUCH_FLICK);
}
window.addEventListener('pointerup', fingerUp);
window.addEventListener('pointercancel', fingerUp);
// Where the list is, in projects: it keeps counting past the last one (the stars drift along with it)
export function carouselPos() { return car.pos; }

export function updatePortfolio(t, dt) {
  pad.tick(performance.now());   // a trackpad swipe with no momentum after it ends when its events stop
  const vis = page.p < -0.001;
  pfEl.style.visibility = vis ? 'visible' : 'hidden';
  if (!vis) { stopCardVideos(); return; }
  loadCovers();
  // Rides the sweep line the same way, mirrored
  pfEl.style.transform = 'translateX(' + ((1 + page.p) * (stage.clientWidth || window.innerWidth)).toFixed(1) + 'px)';
  // Carousel spring (small steps, so the stiff one stays steady at any frame rate)
  const following = pad.following || fing.on, w = following ? FOLLOW_W : SNAP_W, z = following ? 1 : SNAP_Z;
  const n = Math.ceil(dt * 480), h = dt / n;
  for (let s2 = 0; s2 < n; s2++) {
    car.vel += ((car.target - car.pos) * w * w - car.vel * 2 * z * w) * h;
    car.pos += car.vel * h;
  }
  positionCards();
  pfCards.forEach(function (c) { showCard(c); });
  const cur = ((Math.round(car.pos) % PN) + PN) % PN;
  if (cur !== car.cur) {
    car.cur = cur;
    pfSetDetails(cur, t);
  }
  updateCardVideos(dt, page.target === 'portfolio' && !caseActive());
  drawTrack(t);
  drawPfTitle(t);
}

// ---- Position track: a HUD-style gauge (numbered ticks, a scanning highlight, and a red pointer) ----
const trackState = { lastFrac: null, wrapUntil: 0 };
function trackY(k, top, span) { return top + (k + 0.5) / PN * span; }
function drawTrack(t) {
  const dpr = grid.dpr;
  const W = Math.round(pfTrackCv.clientWidth * dpr), H = Math.round(pfTrackCv.clientHeight * dpr);
  if (!W || !H) return;
  if (pfTrackCv.width !== W) pfTrackCv.width = W;
  if (pfTrackCv.height !== H) pfTrackCv.height = H;
  const g = pfTrackCtx;
  g.clearRect(0, 0, W, H);
  const u = Math.max(1, Math.round(dpr));            // one hairline
  const px = Math.max(1, Math.round(2 * dpr));       // text size (one seventh of the cap height)
  const top = 4 * px, span = H - 8 * px;
  // Center the gauge by its real width (arrow 9px left of the rail, numbers end 14px right of it);
  // px rounds up on some scalings (dpr 1.25 -> 3), so a fixed midpoint would clip the numbers
  const railX = Math.round((W - 23 * px) / 2) + 9 * px;
  const frac = ((car.pos % PN) + PN) % PN;
  // Pointer position along the track (0..PN). It only jumps when the loop really wraps between the last
  // project and the first; make that jump a quick fade instead of a slide. (Checking frac itself misfired on 01:
  // the spring settling around 0 flips frac between 0 and almost PN every frame.)
  const pf = (frac + 0.5) % PN;
  if (trackState.lastFrac !== null && Math.abs(pf - trackState.lastFrac) > PN / 2) trackState.wrapUntil = t + 0.2;
  trackState.lastFrac = pf;
  const my = top + pf / PN * span;
  const reach = span / PN * 0.9;
  // Rail
  g.fillStyle = 'rgba(255,255,255,0.16)';
  g.fillRect(railX, top - 2 * px, u, span + 4 * px);
  // Ticks: a major tick at each project, three minor ticks between, brightening near the pointer
  for (let i = -2; i < PN * 4 + 2; i++) {
    const y = top + (i / 4 + 0.5) / PN * span;
    if (y < top - px || y > top + span + px) continue;
    const major = ((i % 4) + 4) % 4 === 0;
    const b = clamp(1 - Math.abs(y - my) / reach, 0, 1);
    g.fillStyle = 'rgba(255,255,255,' + ((major ? 0.35 : 0.14) + (major ? 0.65 : 0.5) * b).toFixed(3) + ')';
    const len = (major ? 5 : 2.5) * px + Math.round(b * 2 * px);
    g.fillRect(railX - len, Math.round(y), len, u);
  }
  // Project numbers on the right of the rail
  for (let k = 0; k < PN; k++) {
    const y = Math.round(trackY(k, top, span));
    const b = clamp(1 - Math.abs(y - my) / reach, 0, 1);
    const label = (k + 1 < 10 ? '0' : '') + (k + 1);
    g.globalAlpha = k === car.cur ? 1 : 0.3 + 0.7 * b;
    drawText(g, label, railX + 3 * px, y - Math.round(3.5 * px), px, function () {
      return k === car.cur ? ACCENT : LABEL_COLOR;
    }, null, t, { tabular: true });
  }
  g.globalAlpha = 1;
  // Pointer: a small orange triangle on the left and a hairline across the rail. When the loop wraps from the
  // last project to the first it fades out and back in at its new spot instead of sliding the whole way
  const wrap = reduceMotion ? 0 : clamp((trackState.wrapUntil - t) / 0.2, 0, 1);
  const jy = Math.round(my);
  g.globalAlpha = 1 - Math.sin(wrap * Math.PI);
  g.fillStyle = ACCENT;
  const ax = railX - 9 * px;
  g.beginPath(); g.moveTo(ax, jy - 3 * px); g.lineTo(ax + 4 * px, jy); g.lineTo(ax, jy + 3 * px); g.closePath(); g.fill();
  g.fillRect(ax + 4 * px, jy, railX - ax - 4 * px + 2 * px, u);
  g.globalAlpha = 1;
}
// The numbered row of the track under a client point, as a CSS-pixel rect (for the cursor's target lock)
export function trackRowAt(clientY) {
  const r = pfTrackCv.getBoundingClientRect();
  if (!r.height) return null;
  const k = trackIndexAt(clientY);
  const px = Math.max(1, Math.round(2 * grid.dpr)) / grid.dpr;
  const top = 4 * px, span = r.height - 8 * px;
  const y = r.top + top + (k + 0.5) / PN * span;
  return { k: k, x: r.left, y: y - 6 * px, w: r.width, h: 12 * px };
}
function trackIndexAt(clientY) {
  const r = pfTrackCv.getBoundingClientRect();
  const px = Math.max(1, Math.round(2 * grid.dpr)) / grid.dpr;
  const top = 4 * px, span = r.height - 8 * px;
  return clamp(Math.floor(((clientY - r.top - top) / span) * PN), 0, PN - 1);
}
function positionCards() {
  for (let k = 0; k < PN; k++) {
    let o = k - car.pos;
    o = ((o % PN) + PN) % PN; if (o > PN / 2) o -= PN;
    const a = Math.abs(o);
    const sc = interpAt(a, [1, 0.76, 0.58, 0.44]);
    const gy = interpAt(a, [0, 0.93, 1.62, 2.15]) * car.h0 * Math.sign(o);
    const op = interpAt(a, [1, 0.55, 0.28, 0]);
    const el = pfCards[k].el;
    el.style.transform = 'translate(-50%, -50%) translateY(' + gy.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
    el.style.opacity = op.toFixed(3);
    el.style.zIndex = String(10 - Math.round(a * 2));
    el.style.pointerEvents = op < 0.1 ? 'none' : '';
  }
}
