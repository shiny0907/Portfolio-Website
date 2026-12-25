// Case studies. VIEW CASE STUDY flies into the centerpiece: it moves to the middle of the screen and the camera
// travels inside it, to its centre, and stays there. The shape keeps turning slowly around you while the case
// study runs past on a horizontal strip: scrolling (wheel, trackpad, drag, arrow keys) moves it left, and it
// loops back to its own start after the last section. BACK flies back out.
// Each project's sections come from its `caseStudy` object in projects.js (keys match CASE_SECTIONS below):
// paragraphs in `text`, picture slots in `images`. An empty slot shows an empty frame (with its alt text, as a note of
// what goes there), empty text a placeholder;
// OVERVIEW falls back to the project's description. A picture opens the playground (playground.js): the section's
// pictures scattered over a space to move round in. A section with more than STRIP_MAX pictures shows two on the
// strip, then an EXPLORE ALL card standing for the rest.
import { reduceMotion, nowSec, clamp, smoothstep, media, watchFrame } from './core.js';
import { makeReveal, drawText, textWidth, fitTextCanvas, LABEL_COLOR, ACCENT } from './type.js';
import { state, dive } from './state.js';
import { page } from './pages.js';
import { grid } from './grid/grid.js';
import { cornerBand } from './grid/corners.js';
import { PROJECTS, CASES } from './projects.js';
import { pfEl, showProject } from './portfolio.js';
import { IMAGE_SIZES, fresh } from './image-sizes.js';
import { thumb, stripThumb } from './thumbs.js';
import { openPlayground, playgroundOpen, updatePlayground, shutPlayground } from './playground.js';

const caseEl = document.getElementById('case');
const bar = document.getElementById('caseBar');
const view = document.getElementById('caseView');
const track = document.getElementById('caseTrack');
const stepsEl = document.getElementById('caseSteps');
const visitEl = document.getElementById('caseVisit');
const nextEl = document.getElementById('caseNext');
const veil = document.getElementById('caseVeil'), veilCtx = veil.getContext('2d');

const CASE_SECTIONS = [
  ['overview', 'OVERVIEW'], ['problem', 'PROBLEM'], ['process', 'PROCESS'],
  ['decisions', 'KEY DECISIONS'], ['design', 'FINAL DESIGN'], ['learned', 'WHAT I LEARNED']
];
// Picture slots a section gets when projects.js doesn't list any, and the shapes empty slots take in turn
const DEFAULT_SLOTS = { overview: 1, problem: 2, process: 3, decisions: 2, design: 3, learned: 1 };
const RATIOS = [16 / 10, 4 / 5, 1, 3 / 2, 4 / 3, 3 / 4];
const slugOf = function (p) { return p.title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
const two = function (n) { return (n < 10 ? '0' : '') + n; };
function caseIndexOf(slug) {
  for (let k = 0; k < CASES.length; k++) if (slugOf(CASES[k]) === slug) return k;
  return -1;
}

// The dive's shared values live in state.js (dive), so the blob and the page travel can read them without importing
// this module. dive.z is how far the camera has flown into the shape (1: at its centre).
const IN = { z0: 0.15, z1: 1.35, show: 1.05, done: 1.6 };
const OUT = { hide: 0.3, z0: 0.15, z1: 1.15, center0: 0.7, done: 1.35 };
const SWAP = { out: 0.3, done: 0.8, turn: 1.4 };
export function caseActive() { return dive.open || dive.dir !== 0; }
// Inside a case study, or while the About page is showing, the corner texts are drawn on the veil's canvas
// (above the page) instead of the grid, so the page's text never covers them. The veil is cleared every frame.
export function caseOverlay() { return dive.open || page.p > 0.001 ? veilCtx : null; }

// ---- Opening and closing ----
export function openCase(k) {
  if (k >= CASES.length || caseActive() || page.target !== 'portfolio' || page.moving) return;
  try { history.pushState({ page: 'case' }, '', '#case/' + slugOf(PROJECTS[k])); dive.pushed = true; } catch (err) { dive.pushed = false; }
  startIn(k);
}
export function closeCase() {
  if (!dive.open || dive.dir !== 0) return;
  if (dive.pushed) { dive.pushed = false; try { history.back(); return; } catch (err) { /* fall through */ } }
  try { history.replaceState(null, '', '#portfolio'); } catch (err) { /* optional */ }
  startOut();
}
// From the address bar or back/forward: #case/<slug> opens (once Portfolio is up); anything else closes.
// instant (loading the site on a case study's link): open already inside, without the flight in.
export function routeCase(hash, instant) {
  dive.pushed = false;
  const m = /^case\/(.+)$/.exec(hash);
  if (m) {
    const k = caseIndexOf(m[1]);
    if (k < 0) return false;
    if (dive.open && dive.dir === 0 && k !== dive.idx) swapTo(k);
    else if (!dive.open) { dive.pending = k; dive.instant = !!instant; }
    return true;
  }
  if (dive.open && dive.dir === 0) startOut();
  dive.pending = -1;
  return false;
}
function startIn(k) {
  dive.idx = k;
  dive.dir = 1;
  dive.start = nowSec();
  dive.returnFocus = document.activeElement;
}
function startOut() {
  dive.dir = -1;
  dive.start = nowSec();
}
function swapTo(k) {
  if (!dive.open || dive.dir !== 0) return;
  dive.dir = 2;
  dive.start = nowSec();
  dive.swapTo = k;
  swapTurn = 0;
  try { history.replaceState({ page: 'case' }, '', '#case/' + slugOf(PROJECTS[k])); } catch (err) { /* optional */ }
}
let swapTurn = 0;

// ---- The fixed controls: back, visit, next, and the section steps along the bottom ----
bar.querySelector('.case-back').addEventListener('click', closeCase);
nextEl.addEventListener('click', function () { swapTo((dive.idx + 1) % CASES.length); });
stepsEl.innerHTML = CASE_SECTIONS.map(function (s, i) {
  return '<button type="button" data-nofire data-cursor="STEP" data-step="' + i + '"><span>' + s[1] + '</span></button>';
}).join('');
const stepBtns = Array.prototype.slice.call(stepsEl.querySelectorAll('button'));
stepBtns.forEach(function (b, i) { b.addEventListener('click', function () { jumpTo(i); }); });

// ---- A project's content ----
const esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
function sectionOf(p, key) {
  const raw = (p.caseStudy || {})[key];
  let text = [], images = null;
  if (typeof raw === 'string' || Array.isArray(raw)) text = [].concat(raw);
  else if (raw) { text = [].concat(raw.text || []); images = raw.images || []; }
  text = text.filter(function (s) { return typeof s === 'string' && s.trim(); });
  if (key === 'overview' && !text.length) text = [p.desc];
  if (!images) images = new Array(DEFAULT_SLOTS[key]).fill('');
  return {
    text: text,
    images: images.map(function (im) {
      const o = typeof im === 'string' ? { src: im, alt: '', ratio: 0 } : { src: im.src || '', alt: im.alt || '', ratio: +im.ratio || 0, video: im.video || '' };
      const sz = IMAGE_SIZES[o.src];   // its own shape (tools/update-seo.mjs measures them)
      o.nat = sz ? sz[0] / sz[1] : 0;
      o.nw = sz ? sz[0] : 0;
      return o;
    })
  };
}
// A section with more pictures than this shows the first two on the strip, then an EXPLORE ALL card for the rest;
// every picture opens the playground (playground.js) on itself
const STRIP_MAX = 3, STRIP_SHOWN = 2;
// The card's little cloud: where its pictures sit (left, top, width, in % of the card), none touching
const CLOUD = [[7, 9, 34], [46, 5, 26], [76, 16, 18], [22, 49, 24], [52, 38, 30]];
const CLOUD_SPREAD = [['-6%', '-6%'], ['0', '-10%'], ['10%', '-4%'], ['-8%', '8%'], ['8%', '6%']];
function realImages(sec) { return sec.images.filter(function (im) { return im.src; }); }
// A picture with a video (the cover, with the project's recording of its site) shows its still first; the video loads only once it's
// near the screen, plays while it's on screen and the case study is open, and fades in over the still once it plays.
// Where the device can't afford videos (media in core.js), the still stays; if it turns out too slow while one
// plays, the video stops on its frame.
const VIDEO_OK = media.videos && 'IntersectionObserver' in window;
let vids = [], vidIO = null, vidsOn = false, vidT = 0;
function playVid(o) {
  if (o.seen && vidsOn && media.videos) {
    if (!o.v.getAttribute('src')) o.v.src = o.v.dataset.src;
    const pr = o.v.play();
    if (pr && pr.catch) pr.catch(function () { /* autoplay refused: the still stays */ });
  } else if (!o.v.paused) o.v.pause();
}
function hookVideos() {
  if (vidIO) vidIO.disconnect();
  vids = [];
  if (!VIDEO_OK) return;
  vidIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      for (let i = 0; i < vids.length; i++) if (vids[i].v === en.target) { vids[i].seen = en.isIntersecting; playVid(vids[i]); }
    });
  }, { rootMargin: '0px 25% 0px 25%' });
  track.querySelectorAll('video.cs-vid').forEach(function (v) {
    v.addEventListener('playing', function () { v.classList.add('on'); });
    vids.push({ v: v, seen: false });
    vidIO.observe(v);
  });
}
function openFrom(btn) {
  const m = /^(\d+),(-?\d+)$/.exec(btn.dataset.pg || '');
  if (!m || built < 0) return;
  const s = CASE_SECTIONS[+m[1]];
  const items = realImages(sectionOf(PROJECTS[built], s[0])).map(function (im) {
    return { src: im.src, alt: im.alt, ratio: im.nat || im.ratio, nw: im.nw };
  });
  openPlayground(s[1], items, +m[2]);
}
// The project's type and colors (styleGuide in projects.js), shown after KEY DECISIONS' words: each typeface set in
// itself, each color as a swatch with its hex code
function styleHTML(g, copy) {
  const fonts = g.fonts || [], colors = g.colors || [];
  const fam = function (f) { return esc("'" + f.name + "', " + (f.fallback || 'sans-serif')); };
  return '<div class="cs-item cs-style" data-kind="style"' + (copy ? '' : ' role="group" aria-label="Typefaces and colors"') + '>' +
    (fonts.length ? '<p class="cs-style-k">TYPEFACES</p><ul class="cs-fonts">' + fonts.map(function (f) {
      const st = 'font-family:' + fam(f) + (f.italic ? ';font-style:italic' : '') + (f.sampleWeight ? ';font-weight:' + (+f.sampleWeight) : '') +
        (/^\d+%$/.test(f.sampleWidth || '') ? ';font-stretch:' + f.sampleWidth : '');
      return '<li><span class="cs-aa" style="' + st + '" aria-hidden="true">Aa</span><div>' +
        '<b>' + esc(f.name) + (f.italic ? ' Italic' : '') + '</b>' +
        '<small>' + esc([f.use, f.weights].filter(Boolean).join(' / ')) + '</small>' +
        (f.sample ? '<span class="cs-sample" style="' + st + '">' + esc(f.sample) + '</span>' : '') +
        '</div></li>';
    }).join('') + '</ul>' : '') +
    (colors.length ? '<p class="cs-style-k">COLORS</p><ul class="cs-colors">' + colors.map(function (c) {
      return '<li><i style="background:' + esc(c.hex) + '"></i><b>' + esc(c.name) + '</b><code>' + esc(c.hex.toUpperCase()) + '</code></li>';
    }).join('') + '</ul>' : '') +
    '</div>';
}
// A project's typefaces, loaded the first time its case study opens: from Google Fonts (google), or from a font
// file (url) on a site that allows it
const fontLinks = {};
function loadFonts(p) {
  const fonts = (p.styleGuide || {}).fonts || [];
  // The samples change size as the fonts arrive: lay the strip out again
  const relayout = function () {
    if (!document.fonts || !document.fonts.load) return;
    Promise.all(fonts.map(function (f) { return document.fonts.load((f.italic ? 'italic ' : '') + '16px \'' + f.name + '\''); }))
      .catch(function () {}).then(function () { if (built >= 0) layout(); });
  };
  const fams = fonts.map(function (f) { return f.google; }).filter(Boolean);
  if (fams.length) {
    const href = 'https://fonts.googleapis.com/css2?' + fams.map(function (f) { return 'family=' + f; }).join('&') + '&display=swap';
    if (!fontLinks[href]) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.addEventListener('load', relayout);
      document.head.appendChild(link);
      fontLinks[href] = link;
    }
  }
  fonts.forEach(function (f) {
    if (!f.url || fontLinks[f.url] || typeof FontFace === 'undefined') return;
    const face = new FontFace(f.name, 'url(' + JSON.stringify(f.url) + ')', { style: f.italic ? 'italic' : 'normal', display: 'swap' });
    fontLinks[f.url] = face;
    face.load().then(function () { document.fonts.add(face); relayout(); }).catch(function () { /* the fallback stays */ });
  });
}
// One lap of the strip: the title, the cover, then each section's words and its pictures. The first lap is the
// real one; the others are copies shown on either side of it for the loop, hidden from screen readers.
function lapHTML(k, copy) {
  const p = PROJECTS[k];
  const meta = [['ROLE', p.role], p.year ? ['WHEN', p.year] : null, ['FOCUS', p.tags.join(' / ')]].filter(Boolean);
  let n = 0, html = '';
  html += '<div class="cs-item cs-title" data-kind="title">' +
    '<p class="cs-kicker">CASE STUDY ' + two(k + 1) + ' / ' + two(CASES.length) + '</p>' +
    '<canvas class="cs-name" aria-hidden="true"></canvas>' +
    (copy ? '' : '<h2 class="sr-only">' + esc(p.title) + ' case study</h2>') +
    '<dl class="case-meta">' + meta.map(function (m) { return '<div><dt>' + m[0] + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' +
    '</div>';
  html += '<figure class="cs-item cs-img" data-kind="cover" data-ratio="' + 16 / 9 + '">' +
    '<img src="' + esc(fresh(p.cover)) + '" alt="' + (copy ? '' : esc(p.title) + ' design, top of the page') + '" draggable="false">' +
    (p.video && VIDEO_OK ? '<video class="cs-vid" data-src="' + esc(fresh(p.video)) + '" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>' : '') + '</figure>';
  CASE_SECTIONS.forEach(function (s, si) {
    const sec = sectionOf(p, s[0]);
    html += '<section class="cs-item cs-text" data-kind="text" data-sec="' + si + '">' +
      '<canvas class="cs-h" data-text="' + s[1] + '" aria-hidden="true"></canvas>' +
      (copy ? '' : '<h3 class="sr-only">' + s[1].toLowerCase() + '</h3>') +
      (sec.text.length
        ? sec.text.map(function (para) { return '<p>' + esc(para) + '</p>'; }).join('')
        : '<div class="case-soon"><span>COMING SOON</span><i></i><i></i><i></i></div>') +
      '</section>';
    if (s[0] === 'decisions' && p.styleGuide) html += styleHTML(p.styleGuide, copy);
    const real = realImages(sec), fold = real.length > STRIP_MAX;
    (fold ? real.slice(0, STRIP_SHOWN) : sec.images).forEach(function (im) {
      const r = im.ratio || im.nat || RATIOS[n % RATIOS.length];
      n++;
      const at = real.indexOf(im);
      html += '<figure class="cs-item cs-img" data-kind="img" data-ratio="' + r + '"' + (im.ratio || im.nat ? ' data-fixed' : '') + '>' +
        (im.src
          ? '<img src="' + esc(stripThumb(im.src)) + '" alt="' + (copy ? '' : esc(im.alt)) + '" draggable="false" loading="lazy" decoding="async">' +
            (im.video && VIDEO_OK ? '<video class="cs-vid" data-src="' + esc(im.video) + '"' + ' muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>' : '') +
            '<button class="cs-open" type="button" data-pg="' + si + ',' + at + '" data-cursor="VIEW"' +
              (copy ? ' tabindex="-1"' : ' aria-label="' + esc('See larger' + (im.alt ? ': ' + im.alt : '')) + '"') + '></button>'
          : '<span class="cs-ph">IMAGE ' + two(n) + (im.alt ? '<em>' + esc(im.alt) + '</em>' : '') + '</span>') +
        '</figure>';
    });
    if (fold) {
      n += real.length - STRIP_SHOWN;
      html += '<figure class="cs-item cs-img cs-set" data-kind="img" data-ratio="' + 4 / 3 + '" data-fixed>' +
        '<span class="cs-set-cloud" aria-hidden="true">' + real.slice(STRIP_SHOWN, STRIP_SHOWN + CLOUD.length).map(function (im, j) {
          const c = CLOUD[j], sp = CLOUD_SPREAD[j];
          return '<img src="' + esc(thumb(im.src, 's')) + '" alt="" draggable="false" loading="lazy" decoding="async" style="left:' + c[0] + '%;top:' + c[1] + '%;width:' + c[2] + '%;--sx:' + sp[0] + ';--sy:' + sp[1] + '">';
        }).join('') + '</span>' +
        '<span class="cs-set-k" aria-hidden="true"><b>' + real.length + '</b>PICTURES</span>' +
        '<span class="cs-set-go" aria-hidden="true">EXPLORE ALL</span>' +
        '<button class="cs-open" type="button" data-pg="' + si + ',-1" data-cursor="EXPLORE"' +
          (copy ? ' tabindex="-1"' : ' aria-label="' + esc('Explore all ' + real.length + ' ' + s[1].toLowerCase() + ' pictures') + '"') + '></button>' +
        '</figure>';
    }
  });
  return html;
}

// ---- The strip ----
let built = -1;
const lay = { L: 0, vw: 0, laps: [], secX: [], titlePx: 0, band: '' };
const strip = { pos: 0, target: 0, last: 0, drag: null, cur: -2, intro: false };
let heads = [];   // every pixel-type canvas on the strip (titles and section headings, in every lap)

function renderLaps(n) {
  let html = '';
  for (let c = 0; c < n; c++) html += '<div class="cs-lap"' + (c ? ' aria-hidden="true" inert' : '') + '>' + lapHTML(built, c) + '</div>';
  track.innerHTML = html;
  lay.laps = Array.prototype.slice.call(track.children);
  heads = [];
  lay.laps.forEach(function (lap, c) {
    lap.querySelectorAll('canvas').forEach(function (cv, j) {
      const title = cv.classList.contains('cs-name');
      heads.push({ cv: cv, lap: c, idx: j, item: cv.closest('.cs-item'), text: title ? PROJECTS[built].title : cv.dataset.text, title: title, scr: null, drawn: false });
    });
    // A picture's own shape, once it has loaded (unless projects.js fixed one)
    lap.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('load', function () {
        const fig = img.closest('.cs-item');
        if (!img.naturalWidth || fig.hasAttribute('data-fixed')) return;
        const r = img.naturalWidth / img.naturalHeight;
        if (Math.abs(r - +fig.dataset.ratio) < 0.01) return;
        const i = Array.prototype.indexOf.call(fig.parentNode.children, fig);
        lay.laps.forEach(function (l) { const f = l.children[i]; if (f) f.dataset.ratio = r; });
        layout();
      });
    });
  });
  hookVideos();
}

function build(k) {
  built = k;
  const p = PROJECTS[k];
  visitEl.hidden = !p.url;
  if (p.url) visitEl.href = p.url;
  nextEl.setAttribute('aria-label', 'Next project: ' + CASES[(k + 1) % CASES.length].title);
  strip.pos = strip.target = strip.last = 0;
  strip.intro = false;
  strip.cur = -2;
  loadFonts(p);
  renderLaps(2);
  layout();
}

const TITLE = { display: true }, HEAD = { weight: 500, track: 0.08 };
// Lays out one lap (all laps share it): pictures alternate between the top and the bottom of the strip, tucked
// in beside each other, and each section's words sit in the middle, clear of everything else.
function layout() {
  if (built < 0) return;
  const vw = caseEl.clientWidth, vh = caseEl.clientHeight;
  if (!vw || !vh) return;
  const d = grid.dpr || 1, narrow = vw < 700;
  placeControls(vw, vh);
  const pad = clamp(vh * 0.04, 14, 40);
  const top = Math.round(bar.getBoundingClientRect().bottom + pad);
  const bottom = Math.round(stepsEl.getBoundingClientRect().top - pad);
  const H = Math.max(220, bottom - top);
  view.style.top = top + 'px';
  view.style.height = H + 'px';
  const gap = Math.round(clamp(vw * 0.035, 24, 64));
  const maxW = vw * (narrow ? 0.84 : 0.62);
  const imgH = H * (narrow ? 0.42 : 0.45);
  const textW0 = Math.round(narrow ? Math.min(vw * 0.8, 360) : clamp(vw * 0.24, 300, 420));

  // The title's pixel type: as big as fits, within reason
  const title = PROJECTS[built].title;
  const tAvail = Math.min(vw * (narrow ? 0.8 : 0.5), 900);
  const tpx = clamp(Math.floor(tAvail / textWidth(title, 1, TITLE)), 3, Math.max(3, Math.min(8, Math.floor(H * 0.16 / 7))));
  lay.titlePx = Math.max(1, Math.round(tpx * d));
  heads.forEach(function (h) {
    const r = h.title ? fitTextCanvas(h.cv, h.text, lay.titlePx, TITLE, d) : fitTextCanvas(h.cv, h.text, Math.max(1, Math.round(2 * d)), HEAD, d);
    if (r.resized) h.drawn = false;
  });

  const items = Array.prototype.slice.call(lay.laps[0].children);
  const startX = Math.round(narrow ? vw * 0.08 : Math.max(gap, vw * 0.07));
  const out = [], secX = [];
  let right = 0, side = 0, prev = null;
  const sideRight = [0, 0];
  items.forEach(function (el) {
    const kind = el.dataset.kind;
    let x, y, w, h, colW = 0;
    if (kind === 'style') {
      // The typefaces and colors card: centred in the strip, widened (its swatches wrap into more columns) when
      // it's too tall, and made compact (smaller samples and swatches) when that isn't enough
      const w0 = Math.round(narrow ? Math.min(vw * 0.84, 420) : clamp(vw * 0.3, 380, 520));
      for (let pass = 0; pass < 2; pass++) {
        el.classList.toggle('compact', pass === 1);
        w = w0;
        el.style.width = w + 'px';
        h = el.offsetHeight;
        for (let k = 0; k < 4 && h > H * 0.94 && w < maxW; k++) {
          w = Math.round(Math.min(maxW, w * 1.3));
          el.style.width = w + 'px';
          h = el.offsetHeight;
        }
        if (h <= H * 0.94) break;
      }
      // (every lap's copy of the card gets the same look)
      lay.styleCompact = el.classList.contains('compact');
      x = right + Math.round(gap * 1.2);
      y = Math.max(0, Math.round((H - h) / 2));
      sideRight[0] = sideRight[1] = x + w;
    } else if (kind === 'title' || kind === 'text') {
      if (kind === 'title') {
        const cw = parseFloat(heads.length ? heads[0].cv.style.width : '0') || 0;
        w = Math.ceil(Math.max(cw, Math.min(textW0, vw * 0.8)));
      } else {
        w = textW0;
        el.style.height = el.style.columnWidth = '';
      }
      el.style.width = w + 'px';
      h = el.offsetHeight;
      // Long text: widen the column rather than run off the strip
      for (let k = 0; k < 4 && kind === 'text' && h > H * 0.94 && w < maxW; k++) {
        w = Math.round(Math.min(maxW, w * 1.35));
        el.style.width = w + 'px';
        h = el.offsetHeight;
      }
      // Still too tall (a phone): carry on in more columns of the same width, one swipe along
      if (kind === 'text' && h > H) {
        colW = w;
        el.style.columnWidth = w + 'px';
        el.style.height = H + 'px';
        w = el.scrollWidth;
        h = H;
      }
      x = prev ? right + Math.round(gap * 1.6) : startX;
      y = Math.max(0, Math.round((H - h) / 2));
      if (kind === 'text') secX[+el.dataset.sec] = x;
      sideRight[0] = sideRight[1] = x + w;
    } else {
      const r = +el.dataset.ratio || 4 / 3;
      // A tall picture (a full-page design, say) gets the strip's whole height, as half would make it tiny
      const tall = kind === 'img' && r < 0.7;
      h = kind === 'cover' ? H * (narrow ? 0.6 : 0.74) : tall ? H : imgH;
      w = h * r;
      if (w > maxW) { w = maxW; h = w / r; }
      w = Math.round(w); h = Math.round(h);
      if (kind === 'cover' || tall) {
        x = right + gap;
        y = Math.round((H - h) / 2);
        sideRight[0] = sideRight[1] = x + w;
        if (tall) {
          out.push({ el: el, kind: kind, x: x, y: y, w: w, h: h, side: -1 });
          prev = out[out.length - 1];
          right = Math.max(right, x + w);
          return;
        }
      } else {
        const s = side;
        side ^= 1;
        y = s === 0 ? 0 : H - h;
        x = right + gap;
        // Right after a picture on the other side: tuck in under (or over) it
        if (prev && prev.kind === 'img' && prev.side >= 0 && prev.side !== s) x = Math.max(Math.round(prev.x + prev.w * 0.55), sideRight[s] + gap);
        sideRight[s] = x + w;
        out.push({ el: el, kind: kind, x: x, y: y, w: w, h: h, side: s });
        prev = out[out.length - 1];
        right = Math.max(right, x + w);
        return;
      }
    }
    out.push({ el: el, kind: kind, x: x, y: y, w: w, h: h, colW: colW });
    prev = out[out.length - 1];
    right = Math.max(right, x + w);
  });
  const L = right + gap * 2;

  // Enough laps to always fill the screen
  const need = Math.ceil(vw / L) + 1;
  if (need !== lay.laps.length) { renderLaps(need); layout(); return; }
  lay.laps.forEach(function (lap, c) {
    lap.style.left = (c * L) + 'px';
    lap.style.width = L + 'px';
    const kids = lap.children;
    out.forEach(function (o, i) {
      const s = kids[i].style;
      s.left = o.x + 'px'; s.top = o.y + 'px'; s.width = o.w + 'px';
      if (o.kind === 'style') kids[i].classList.toggle('compact', !!lay.styleCompact);
      else if (o.kind === 'text') { s.columnWidth = o.colW ? o.colW + 'px' : ''; s.height = o.colW ? o.h + 'px' : ''; }
      else if (o.kind !== 'title') s.height = o.h + 'px';
    });
  });
  // Keep the same spot in the lap if its length changed
  if (lay.L && L !== lay.L) { const f = L / lay.L; strip.pos *= f; strip.target *= f; strip.last *= f; }
  lay.L = L; lay.vw = vw; lay.secX = secX; lay.items = out;
}
// The controls go round the corner texts: the bar just under the top row, the section steps level with the bottom
// row when they fit between its two ends, otherwise just above it
function placeControls(vw, vh) {
  const cb = cornerBand;
  lay.band = cb.top + ',' + cb.bottom + ',' + cb.statusRight;
  if (!cb.top) return;
  bar.style.top = Math.round(cb.top + clamp(vh * 0.03, 14, 28)) + 'px';
  // (Below 900px only the current step is named, so the width changes as you scroll: always above the row there)
  const sw = stepsEl.offsetWidth, sh = stepsEl.offsetHeight;
  const beside = vw >= 900 && (vw - sw) / 2 > cb.statusRight + 40;
  stepsEl.style.bottom = Math.round(beside ? vh - cb.bottomMid - sh / 2 : vh - cb.bottom + 14) + 'px';
}
new ResizeObserver(function () { if (built >= 0) layout(); }).observe(caseEl);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (built >= 0) layout(); });

// Scrolls so section i's words come in near the left, whichever way round the loop is shorter
function jumpTo(i) {
  if (!lay.L || lay.secX[i] == null) return;
  const L = lay.L, shift = ((strip.target % L) + L) % L;
  let delta = lay.secX[i] - lay.vw * 0.1 - shift;
  delta -= Math.round(delta / L) * L;
  strip.target += delta;
}
function canScroll() { return dive.open && dive.dir === 0 && lay.L > 0 && !playgroundOpen(); }

// Wheel and trackpad: either direction moves the strip (scrolling down or swiping left both go forward)
caseEl.addEventListener('wheel', function (e) {
  e.preventDefault();
  if (!canScroll()) return;
  const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  const dx = e.deltaX * scale, dy = e.deltaY * scale;
  strip.target += Math.abs(dx) > Math.abs(dy) ? dx : dy;
}, { passive: false });
// Dragging, with a little throw when you let go. Touch drags either way; a mouse drags anywhere but the words
// (so text can still be selected).
view.addEventListener('pointerdown', function (e) {
  if (!canScroll() || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.pointerType === 'mouse' && e.target.closest && e.target.closest('.cs-text p')) return;
  strip.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pos0: strip.pos, v: 0, at: performance.now(), lastPos: strip.pos, touch: e.pointerType !== 'mouse' };
  try { view.setPointerCapture(e.pointerId); } catch (err) { /* nicety */ }
});
view.addEventListener('pointermove', function (e) {
  const g = strip.drag;
  if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x, dy = e.clientY - g.y;
  const pos = g.pos0 - (g.touch && Math.abs(dy) > Math.abs(dx) ? dy : dx);
  const now = performance.now(), dt = Math.max(1, now - g.at);
  g.v += ((pos - g.lastPos) / dt - g.v) * 0.4;
  g.at = now; g.lastPos = pos;
  strip.pos = strip.target = pos;
});
function endDrag(e) {
  const g = strip.drag;
  if (!g || (e && e.pointerId !== g.id)) return;
  strip.drag = null;
  // A tap (not a drag) on a picture opens the playground on it. Found by position, as the copies on either side
  // of the real lap are inert, so they never get the click themselves.
  if (e && e.type === 'pointerup' && Math.hypot(e.clientX - g.x, e.clientY - g.y) <= 10) {
    const btn = openAt(e.clientX, e.clientY);
    if (btn) { strip.target = strip.pos; openFrom(btn); return; }
  }
  if (performance.now() - g.at < 80) strip.target = strip.pos + clamp(g.v, -6, 6) * 280;
}
function openAt(x, y) {
  const all = track.querySelectorAll('.cs-open');
  for (let i = 0; i < all.length; i++) {
    const r = all[i].getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return all[i];
  }
  return null;
}
view.addEventListener('pointerup', endDrag);
view.addEventListener('pointercancel', endDrag);
// From the keyboard (Enter or Space on a picture): pointer taps are handled above
track.addEventListener('click', function (e) {
  if (e.detail !== 0) return;
  const btn = e.target.closest ? e.target.closest('.cs-open') : null;
  if (btn && canScroll()) openFrom(btn);
});
window.addEventListener('keydown', function (e) {
  if (!canScroll() || e.altKey || e.ctrlKey || e.metaKey) return;
  const onControl = e.target && e.target.closest && e.target.closest('button, a, input, textarea');
  const big = lay.vw * 0.6;
  let d = 0;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') d = 160;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') d = -160;
  else if (e.key === 'PageDown' || (e.key === ' ' && !onControl && !e.shiftKey)) d = big;
  else if (e.key === 'PageUp' || (e.key === ' ' && !onControl && e.shiftKey)) d = -big;
  if (!d) return;
  e.preventDefault();
  strip.target += d;
});

const TURN = 0.0005;   // how far the shape around you turns per pixel scrolled (radians)
function updateStrip(t) {
  if (built < 0 || !lay.L) return;
  if (!strip.drag) strip.pos += (strip.target - strip.pos) * (reduceMotion ? 1 : 0.12);
  if (Math.abs(strip.target - strip.pos) < 0.05) strip.pos = strip.target;
  // Gliding in from the right at the start (pos below 0), the first lap is shown with room to its left, instead of
  // wrapping round to the copy's end: so the copy's cover video never loads and the title types in only once
  if (strip.intro && (strip.pos >= 0 || strip.target < 0)) strip.intro = false;
  const L = lay.L, vw = lay.vw, shift = strip.intro ? strip.pos : ((strip.pos % L) + L) % L;
  track.style.transform = 'translate3d(' + (-shift).toFixed(2) + 'px, 0, 0)';
  // Scrolling turns the shape round you a little, as if you were moving through it
  if (!reduceMotion) dive.turn += (strip.pos - strip.last) * TURN;
  strip.last = strip.pos;

  // The section you're reading: the last one whose words have reached the left 45% of the screen
  // (before OVERVIEW, on the title and cover, none is)
  const probe = (shift + vw * 0.45) % L;
  let cur = -1;
  for (let i = 0; i < lay.secX.length; i++) if (lay.secX[i] <= probe) cur = i;
  if (cur !== strip.cur) {
    strip.cur = cur;
    stepBtns.forEach(function (b, i) { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }

  // Pixel type comes in letter by letter as it scrolls into view, and again on the next time round.
  // When the strip wraps (one lap hands over to the next, an identical copy at the same spot on screen) the copy
  // carries on its twin's letters instead of starting over: its twin still has them, as it's only now moving away.
  const d = grid.dpr || 1, hp = Math.max(1, Math.round(2 * d));
  heads.forEach(function (h) {
    const it = h.item;
    const x0 = h.lap * L + (parseFloat(it.style.left) || 0) - shift, x1 = x0 + (parseFloat(it.style.width) || 0);
    if (x0 < vw && x1 > 0) {
      if (!h.scr) {
        const twin = heads.find(function (o) { return o.idx === h.idx && o.lap !== h.lap && o.scr; });
        h.scr = twin ? twin.scr : makeReveal(h.text.length, t + (h.title ? 0 : 0.1));
        h.drawn = false;
      }
    } else if (h.scr && (x0 > vw * 1.5 || x1 < -vw * 0.5)) {
      h.scr = null; h.drawn = false;
      h.cv.getContext('2d').clearRect(0, 0, h.cv.width, h.cv.height);
    }
    if (!h.scr) return;
    const px = h.title ? lay.titlePx : hp, opts = h.title ? TITLE : HEAD;
    const busy = h.scr.some(function (c) { return t < c.end; });
    if (h.drawn && !busy) return;
    const f = fitTextCanvas(h.cv, h.text, px, opts, d);
    const g = h.cv.getContext('2d');
    g.clearRect(0, 0, h.cv.width, h.cv.height);
    drawText(g, h.text, 0, f.ext.up, px, function () { return h.title ? LABEL_COLOR : ACCENT; }, h.scr, t, opts);
    h.drawn = !busy;
  });
}

// ---- The veil: only the corner texts use it now (drawn on it by the grid each frame); it starts each frame clear ----
function clearVeil() {
  const W = grid.w, H = grid.h;
  if (veil.width !== W || veil.height !== H) { veil.width = W; veil.height = H; }
  veilCtx.clearRect(0, 0, W, H);
}

// ---- Per frame ----
const easeOut = function (x) { return 1 - Math.pow(1 - x, 3); };
const easeInOut = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
let show = 0;   // how visible the strip and its controls are
export function updateCase(t) {
  // A #case/ link (or back/forward to one) opens once Portfolio has arrived, with that project centred
  if (dive.pending >= 0 && page.target === 'portfolio' && !page.moving && dive.dir === 0 && !dive.open && (state.booted || dive.instant)) {
    showProject(dive.pending);
    startIn(dive.pending);
    dive.pending = -1;
  }
  const e = t - dive.start, rm = reduceMotion || dive.instant;
  if (dive.dir === 1) {
    // In: to the middle, then the camera flies into the shape; the strip slides in once you're inside
    if (built !== dive.idx) build(dive.idx);
    dive.center = rm ? 1 : easeOut(clamp(e / 0.6, 0, 1));
    dive.fade = rm ? 1 : smoothstep(0, 0.45, e);
    dive.z = rm ? 1 : easeInOut(clamp((e - IN.z0) / (IN.z1 - IN.z0), 0, 1));
    show = rm ? 1 : smoothstep(IN.show, IN.done, e);
    if ((rm || e >= IN.show) && !dive.open) {
      dive.open = true;
      strip.pos = strip.last = rm ? 0 : -lay.vw * 0.2;   // glides in from the right
      strip.intro = !rm;
      strip.target = 0;
      heads.forEach(function (h) { h.scr = null; h.drawn = false; });
      const back = bar.querySelector('.case-back');
      if (back) try { back.focus({ preventScroll: true }); } catch (err) { /* focus is a nicety */ }
    }
    if (e >= (rm ? 0 : IN.done)) { dive.dir = 0; show = 1; dive.instant = false; }
  } else if (dive.dir === -1) {
    // Out: the strip fades, the camera pulls back out of the shape, and it returns to its spot
    show = rm ? 0 : 1 - smoothstep(0, OUT.hide, e);
    if ((rm || e >= OUT.hide) && dive.open) dive.open = false;
    dive.z = rm ? 0 : 1 - easeInOut(clamp((e - OUT.z0) / (OUT.z1 - OUT.z0), 0, 1));
    dive.center = rm ? 0 : 1 - smoothstep(OUT.center0, OUT.done, e);
    dive.fade = rm ? 0 : 1 - smoothstep(OUT.z1 - 0.3, OUT.done, e);
    if (e >= (rm ? 0 : OUT.done)) {
      dive.dir = 0; dive.center = dive.z = dive.fade = 0; show = 0;
      const f = dive.returnFocus || pfEl.querySelector('.pf-case');
      if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (err) { /* nicety */ }
    }
  } else if (dive.dir === 2) {
    // Another project: the strip fades out while the shape swings round, and the new one fades in
    show = rm ? 1 : e < SWAP.out ? 1 - e / SWAP.out : smoothstep(SWAP.out, SWAP.done, e);
    if (!rm) { const k = easeInOut(clamp(e / SWAP.done, 0, 1)) * SWAP.turn; dive.turn += k - swapTurn; swapTurn = k; }
    if ((rm || e >= SWAP.out) && built !== dive.swapTo) { dive.idx = dive.swapTo; build(dive.idx); showProject(dive.idx); }
    if (e >= (rm ? 0 : SWAP.done)) { dive.dir = 0; show = 1; }
  }

  // Apply: the case page and the portfolio behind it (the blob reads dive itself)
  caseEl.style.visibility = dive.open ? 'visible' : 'hidden';
  if (dive.open !== vidsOn) { vidsOn = dive.open; vids.forEach(playVid); }
  // Too slow for videos: a playing one stops on its frame, and the rest stay stills
  if (vidsOn && media.videos) { watchFrame(t - vidT); if (!media.videos) vids.forEach(playVid); }
  vidT = t;
  caseEl.style.opacity = show.toFixed(3);
  caseEl.setAttribute('aria-hidden', dive.open ? 'false' : 'true');
  pfEl.style.opacity = (1 - dive.fade).toFixed(3);
  pfEl.style.pointerEvents = dive.fade > 0.5 ? 'none' : '';
  if (dive.open) {
    const c = cornerBand;
    if (lay.band !== c.top + ',' + c.bottom + ',' + c.statusRight) layout();   // the corner texts moved (or first drew)
    updateStrip(t);
  }
  if (dive.open && dive.dir !== -1) updatePlayground();
  else shutPlayground();   // the case study is closing (or closed) under it
  clearVeil();
}
