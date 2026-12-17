// Navigation between the hero, About (left), Portfolio (right) and Contact (above), and the centerpiece travelling with the page
import { stage, nowSec, clamp } from './core.js';
import { state } from './state.js';
import { SIDE_LABELS, setLabelText, setLabelShown, labelBounds } from './grid/labels.js';
import { grid } from './grid/grid.js';
import { aboutEl, aboutEnter } from './about.js';
import { pfEl } from './portfolio.js';
import { contactEl, contactEnter } from './contact.js';
import { PARK_X, PARK_Y } from './layout.js';
import { caseActive, closeCase, routeCase } from './case.js';

// Each label opens its page and becomes BACK; BACK returns to the hero.
const LABEL_PAGE = ['about', 'portfolio', 'contact'];
const LABEL_TEXT = ['ABOUT ME', 'PORTFOLIO', 'CONTACT'];
const LABEL_NAME = ['About me', 'Portfolio', 'Contact'];
export function labelClicked(lab) {
  if (page.target === 'hero') openPage(LABEL_PAGE[SIDE_LABELS.indexOf(lab)]);
  else closePage();
}

// Keyboard: the labels are canvas pixels, so each gets a real button laid over it. The buttons ignore the
// mouse (the canvas handles that); they are there for Tab and Enter/Space and for screen readers. A focused
// label draws like a hovered one, and the button adds the same orange focus outline as the other controls.
const navEl = document.createElement('nav');
navEl.className = 'label-nav';
navEl.setAttribute('aria-label', 'Site');
stage.appendChild(navEl);
const navButtons = SIDE_LABELS.map(function (lab, i) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'label-btn';
  b.hidden = true;
  b.addEventListener('click', function () { labelClicked(lab); });
  b.addEventListener('focus', function () { lab.focused = b.matches(':focus-visible'); });
  b.addEventListener('blur', function () { lab.focused = false; });
  b.dataset.name = LABEL_NAME[i];
  navEl.appendChild(b);
  return b;
});
// Phones: a plain BACK button at the top left of About, Portfolio and Contact (where the case study's BACK TO
// PORTFOLIO sits), as the ring's BACK is off the screen's edge or behind the cards there. Narrow means the
// stacked layouts (the same test About and Portfolio use).
const pageBack = document.getElementById('pageBack');
pageBack.addEventListener('click', function () { if (page.target !== 'hero') closePage(); });
function updatePageBack() {
  const narrow = pfEl.classList.contains('is-narrow');
  document.documentElement.classList.toggle('narrow-ui', narrow);
  const show = narrow && state.booted && page.target !== 'hero' && !caseActive();
  if (pageBack.hidden === show) {
    if (!show && document.activeElement === pageBack) pageBack.blur();
    pageBack.hidden = !show;
  }
}
function updateNavButtons() {
  for (let i = 0; i < SIDE_LABELS.length; i++) {
    const lab = SIDE_LABELS[i], b = navButtons[i];
    const r = lab.shown && state.booted ? labelBounds(lab) : null;
    if (!r) {
      if (!b.hidden) { if (document.activeElement === b) b.blur(); b.hidden = true; }
      continue;
    }
    b.hidden = false;
    // On a page, every visible label leads back to the hero
    const text = page.target === 'hero' ? b.dataset.name : 'Back';
    if (b.textContent !== text) b.textContent = text;
    const d = grid.dpr, pad = 3;
    b.style.transform = 'translate(' + (r.x / d - pad) + 'px,' + (r.y / d - pad) + 'px)';
    b.style.width = (r.w / d + 2 * pad) + 'px';
    b.style.height = (r.h / d + 2 * pad) + 'px';
  }
}

// ---------- Pages: About sits left of the hero, Portfolio right, Contact above ----------
// p is the sideways position (1 About, -1 Portfolio), q the vertical one (1 Contact)
export const page = {
  target: 'hero', p: 0, q: 0, from: 0, to: 0, fromQ: 0, toQ: 0, vertical: false,
  start: -10, moving: false, pushed: false, routed: false
};
const PAGE_DUR = 1.15;
const PAGE_POS = { hero: [0, 0], about: [1, 0], portfolio: [-1, 0], contact: [0, 1] };
// instant: be there straight away, without the trip (loading or reloading the site on a page's link)
function goPage(name, instant) {
  if ((!state.booted && !instant) || page.target === name || !PAGE_POS[name]) return;
  const t = nowSec();
  page.target = name;
  page.from = page.p; page.to = PAGE_POS[name][0];
  page.fromQ = page.q; page.toQ = PAGE_POS[name][1];
  page.vertical = page.toQ !== page.fromQ;
  page.start = t;
  page.moving = !instant;
  if (instant) { page.p = page.to; page.q = page.toQ; page.endAt = t; }
  // The word on the visible arc changes to its new meaning mid-flight
  SIDE_LABELS.forEach(function (lab, i) {
    const want = LABEL_PAGE[i] === name ? 'BACK' : LABEL_TEXT[i];
    if (lab.text !== want) setLabelText(lab, want, instant ? t : t + 0.3);
  });
  // Off-screen pages are inert as well as hidden, so Tab never wanders into content you can't see
  [[aboutEl, 'about'], [pfEl, 'portfolio'], [contactEl, 'contact']].forEach(function (pair) {
    const on = pair[1] === name;
    pair[0].setAttribute('aria-hidden', on ? 'false' : 'true');
    pair[0].inert = !on;
  });
  if (name === 'about') aboutEnter(t);
  if (name === 'contact') contactEnter(t);
}
function openPage(name) {
  goPage(name);
  try { history.pushState({ page: name }, '', '#' + name); page.pushed = true; } catch (err) { page.pushed = false; }
}
function closePage() {
  if (page.pushed) { page.pushed = false; try { history.back(); return; } catch (err) { /* fall through */ } }
  try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* optional */ }
  goPage('hero');
}
function pageFromHash() {
  const h = location.hash.slice(1);
  if (/^case\//.test(h)) return 'portfolio';   // a case study lives inside Portfolio
  return h === 'about' || h === 'portfolio' || h === 'contact' ? h : 'hero';
}
window.addEventListener('popstate', function () {
  // After any back/forward (or a hand-edited hash) the entry behind this one could be anything, so BACK
  // must no longer use history.back(); otherwise leaving About could land on Portfolio
  page.pushed = false;
  routeCase(location.hash.slice(1));   // opens or closes a case study as needed
  goPage(pageFromHash());
});
window.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (caseActive()) closeCase();   // Escape leaves a case study first, back to Portfolio
  else if (page.target !== 'hero') closePage();
});

// Trackpad swipes (and the mouse wheel on the hero) move between pages instead of the browser's back/forward
// gesture. The swipe drags the world: swipe right pulls About in from the left, swipe left pulls Portfolio in
// from the right, swipe down (or scroll up) pulls Contact down from above; the opposite swipe brings the hero back.
// One page per swipe, never two. After a swipe fires, further motion in that direction (its momentum, or the
// same swipe carrying on) is ignored until the fingers leave the pad, which shows up as a break in the event
// stream; and the same direction can never fire twice within 400 ms. Swiping the other way works straight
// away, even mid-transition (the page just reverses).
const swipe = { acc: 0, lastAt: 0, dir: '', blockDir: '', firedAt: -1e9, firedDir: '', interval: 16 };
window.addEventListener('wheel', function (e) {
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  const dx = e.deltaX * scale, dy = e.deltaY * scale;
  const horizontal = Math.abs(dx) > Math.abs(dy);
  if (horizontal) {
    e.preventDefault();                          // no browser back/forward swipe (the site does its own)
    if (page.target === 'contact') return;
    if (caseActive()) return;                    // a case study scrolls its strip sideways (case.js)
  } else {
    if (caseActive()) return;                    // a case study scrolls its strip (case.js)
    // Vertical only navigates on the hero and Contact (About scrolls its text, Portfolio steps its carousel)
    if (page.target !== 'hero' && page.target !== 'contact') return;
    e.preventDefault();
  }
  const d = horizontal ? dx : dy;
  const now = performance.now(), dir = (horizontal ? 'x' : 'y') + (d < 0 ? '-' : '+'), gap = now - swipe.lastAt;
  // A break is a pause clearly longer than the usual event spacing (which grows if frames are slow)
  const isBreak = gap > Math.max(80, swipe.interval * 4);
  if (!isBreak) swipe.interval += (Math.min(gap, 200) - swipe.interval) * 0.2;
  if (isBreak) swipe.blockDir = '';                        // fingers lifted: everything re-arms
  if (isBreak || dir !== swipe.dir) swipe.acc = 0;
  swipe.lastAt = now;
  swipe.dir = dir;
  if (dir === swipe.blockDir) return;
  swipe.acc += d;
  if (Math.abs(swipe.acc) < 60) return;
  swipe.acc = 0;
  if (now - swipe.firedAt < 400 && dir === swipe.firedDir) { swipe.blockDir = dir; return; }
  swipe.blockDir = dir;
  swipe.firedAt = now;
  swipe.firedDir = dir;
  // With natural trackpad scrolling, fingers moving right (or down) give a negative delta
  if (horizontal) {
    const right = dx < 0;
    if (page.target === 'hero') openPage(right ? 'about' : 'portfolio');
    else if (page.target === 'about' && !right) closePage();
    else if (page.target === 'portfolio' && right) closePage();
  } else {
    const down = dy < 0;
    if (page.target === 'hero' && down) openPage('contact');
    else if (page.target === 'contact' && !down) closePage();
  }
}, { passive: false });

// Page transition progress, and the centerpiece travelling to (or from) its parking spot
export function updatePage(t) {
  // Every screen has its own URL: a link straight to #about, #portfolio, #contact or a case study (or a reload
  // on one) starts right there, with no trip over from the hero
  if (!page.routed) {
    page.routed = true;
    if (pageFromHash() !== 'hero') { goPage(pageFromHash(), true); routeCase(location.hash.slice(1), true); }
  }
  if (page.moving) {
    const k01 = clamp((t - page.start) / PAGE_DUR, 0, 1);
    const e01 = k01 < 0.5 ? 4 * k01 * k01 * k01 : 1 - Math.pow(-2 * k01 + 2, 3) / 2;
    page.p = page.from + (page.to - page.from) * e01;
    page.q = page.fromQ + (page.toQ - page.fromQ) * e01;
    if (k01 >= 1) { page.moving = false; page.endAt = t; }
  }
  // Labels whose spot the parked centerpiece cuts in half are hidden: CONTACT away from the hero's vertical line,
  // the side labels on (or on the way to) Contact
  // (all of them while a case study is open or opening: the centerpiece is gone, so there's no ring to sit on)
  // (and on phones once About or Portfolio is in, where the ring's BACK would sit faintly behind the page: the BACK
  // button stands in for it there)
  const phonePage = pfEl.classList.contains('is-narrow') && (page.target === 'about' || page.target === 'portfolio') && !page.moving;
  const sideOn = page.target !== 'contact' && page.q < 0.02 && !caseActive() && !phonePage;
  const topOn = (page.target === 'hero' || page.target === 'contact') && Math.abs(page.p) < 0.02 && !caseActive();
  setLabelShown(SIDE_LABELS[0], sideOn, t);
  setLabelShown(SIDE_LABELS[1], sideOn, t);
  setLabelShown(SIDE_LABELS[2], topOn, t);
  updateNavButtons();
  updatePageBack();
}

export function updateTravel() {
  // The centerpiece travels in step with the page (right edge for About, left edge for Portfolio, bottom edge
  // for Contact), so it stays the same distance from the sliding content the whole way
  // (diving into a case study, it leaves its parking spot for the middle of the screen)
  // Locked to the page's own progress (no spring), so it never lags behind in the middle of the screen
  state.rigX = page.p * PARK_X * (1 - state.dive.center);
  state.rigY = -page.q * PARK_Y;
}
