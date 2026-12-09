// Trackpad swipes for a carousel that rests on one item at a time, read the way native paging views read them:
// while the fingers are on the pad the carousel follows them; when they lift, it picks an item to rest on (the
// next one if the swipe was a flick, otherwise the nearest) and ignores whatever momentum the swipe has left.
//
// Browsers don't say when the fingers lift. After a flick, macOS (and Chrome on Windows) carry on sending scroll
// events that shrink smoothly, by a few percent each time; fingers are never that smooth, even slowing down. So a
// run of steadily shrinking events means the fingers are gone, and the swipe ends there. A swipe without momentum
// ends when the events stop. There's no DOM in here: the carousel passes in callbacks.
//
// Tuned on recorded macOS trackpad swipes (Safari and Chrome, from the wheel-gestures project): fingers send an
// event every 8 to 11 ms that wobbles by 20% or more; momentum starts after a 25 ms gap, comes every frame, and
// shrinks by 4 to 8% each time (Chrome holds it level for a few frames first).

const QUIET_MS = 70;          // no events for this long (or four usual gaps, if they come slower): the stream has stopped
const SOFTEN = 1;             // px per ms. macOS speeds scrolling up the faster the fingers move; an event at r px/ms
                              // counts 1 / sqrt(1 + r / SOFTEN) of its size, so distance tracks the fingers' real travel
const DECAY_RUN = 4;          // momentum: at least this many events in a row, each no bigger than the smallest before,
const DECAY_MS = 45;          // ...over at least this long...
const DECAY_SMOOTH = 0.8;     // ...none falling by more than a fifth at once...
const DECAY_DROP = 0.88;      // ...that have shrunk to 88% of the biggest or less...
const DECAY_TAU = 120;        // ...but no faster than momentum can (it loses about 5% a frame; this is e^(-ms / 120))...
const MOMENTUM_MIN = 1;       // ...from at least this fast (px per ms): slower than that, it's more likely a slow
                              // drag easing off, and momentum that slow barely moves anything anyway
const HESITATE = [0.5, 0.25, 0.1];   // how much of each shrinking event in such a run is followed (then none)
const FLICK_SPEED = 2.5;      // px per ms when the fingers lift: faster than this is a flick (a slow drag is about 1.3)
const NUDGE_MS = 250, NUDGE_PX = 20;   // a quick swipe that moves at least this far is a flick too, however gentle
const RESUME_JUMP = 1.5;      // coasting: an event this much bigger than the momentum's smallest so far may be fingers...
const CATCH_GAP = 2.5;        // ...and so may a gap this many usual gaps long (fingers stopping the momentum)...
const FLAT_MS = 100;          // ...or this long without the momentum getting any smaller
const REJOIN_MS = 250;        // a slow swipe that ended this recently and picks up again the same way carries on

const IDLE = 0, FOLLOW = 1, COAST = 2;

// on.begin(): a swipe starts. on.move(dist): the fingers have moved dist px (softened) in all since it began.
// on.end(flick, dir): the fingers have lifted; dir is the way they were moving (1 or -1).
// Feed it every trackpad wheel event (wheel), call tick every frame so a swipe without momentum still ends,
// and cancel when something else moves the carousel mid-swipe.
export function trackpadSwipes(on) {
  const s = {
    mode: IDLE,
    lastAt: -1e9, gaps: [],             // when the last event came, and the last few gaps between events
    gap: 16, frame: 16,                 // the usual gap (their median), and the shortest one that's no fluke (the
                                        // second shortest): the time an event covers when nothing was merged
    startAt: 0, dist: 0, sign: 0,       // this swipe: when it began, how far it has gone, which way it's going
    speed: 0, sped: false,              // its speed (px per ms, smoothed), and whether it has ever sped up
    prev: 0, size: 0,                   // the last event's size, as it came and as per usual gap (see wheel)
    peak: 0, peakAt: 0, peakSpeed: 0, peakDist: 0,   // the event a shrinking run started at: its size, when, how
                                        // fast the swipe was going then, and how far it had gone just before it
    run: 0, runLow: 0,                  // how many events since then have been no bigger, and the smallest of them
    held: 0,                            // px of that run not followed yet, in case it's momentum
    unsure: false, uLow: 0, rises: 0,   // following, but it may still be momentum: don't move until it speeds up
                                        // (twice in a row above the smallest event since)
    low: 0, lowAt: 0,                   // coasting: the momentum's smallest event so far, and when it came
    endAt: -1e9, flick: false           // how the last swipe ended
  };
  const quietFor = function (gap) { return gap > Math.max(QUIET_MS, s.gap * 4); };
  function begin(t) {
    s.mode = FOLLOW; s.startAt = t; s.dist = 0; s.speed = 0; s.sped = false;
    on.begin();
  }
  function end(t, momentum) {
    // Momentum starts where (and as fast as) the fingers lifted: the swipe is judged from there, not from however
    // far the carousel followed the momentum before it was recognised
    if (momentum) { s.held = 0; on.move(s.peakDist); }
    const speed = momentum ? s.peakSpeed : s.speed;
    const moving = (momentum ? s.peakAt : s.lastAt) - s.startAt;
    s.flick = speed >= FLICK_SPEED || (s.sped && moving <= NUDGE_MS && Math.abs(s.dist) >= NUDGE_PX);
    s.mode = momentum ? COAST : IDLE;
    s.endAt = t; s.low = s.size; s.lowAt = t;
    on.end(s.flick, s.sign);
  }
  // The stream stopped. An unsure swipe never moved anything, so it just lapses; otherwise whatever was held back
  // was the fingers after all
  function finish(t) {
    if (s.unsure) { s.mode = IDLE; return; }
    if (s.held) { s.held = 0; on.move(s.dist); }
    end(t, false);
  }
  // A possible momentum run starts at event a. One that starts on a late event is shrinking already: right after
  // the fingers lift there's a pause, then momentum's first event, its biggest
  function startRun(a, t, late) {
    s.run = late ? 1 : 0; s.peak = s.runLow = a; s.peakAt = t; s.peakSpeed = s.speed; s.peakDist = s.dist; s.held = 0;
  }
  return {
    get following() { return s.mode === FOLLOW && !s.unsure; },
    wheel: function (d, t) {
      if (!d) return;
      const gap = t - s.lastAt, quiet = quietFor(gap), sign = d > 0 ? 1 : -1, a = Math.abs(d);
      if (!quiet) {
        s.gaps.push(Math.min(Math.max(gap, 4), 40));
        if (s.gaps.length > 5) s.gaps.shift();
        const sorted = s.gaps.slice().sort(function (x, y) { return x - y; });
        s.gap = sorted[sorted.length >> 1];
        s.frame = sorted[Math.min(1, sorted.length - 1)];
      }
      s.lastAt = t;
      // An event that comes late carries more movement than usual: the fingers just lifted, or the browser merged
      // events while it was busy. Momentum runs are judged on events as they come (the first after a lift is
      // momentum's biggest); coasting on their size per frame, so merged events don't look like a new swipe
      const frames = quiet ? 1 : Math.max(1, Math.round(gap / s.frame)), late = frames > 1;
      const size = a / frames;
      const rate = a / (quiet ? s.gap : Math.min(Math.max(gap, 4), 40));
      if (s.mode === FOLLOW && quiet) finish(t);   // tick() has usually done this already
      if (s.mode !== FOLLOW) {
        let unsure = false;
        if (s.mode === COAST) {
          // Momentum only ever shrinks, steadily, the same way. A pause or a reversal means fingers are moving
          // again. A jump in size, a shorter pause or the shrinking stalling might: follow it unsure, and only start
          // moving once it speeds up (fingers do at once; momentum never does)
          const sure = quiet || sign !== s.sign;
          const maybe = size > s.low * RESUME_JUMP + 1.5 || gap > s.gap * CATCH_GAP || t - s.lowAt > FLAT_MS;
          if (!sure && !maybe) {
            if (size < s.low) { s.low = size; s.lowAt = t; }
            s.size = size;
            s.dist += d / Math.sqrt(1 + rate / SOFTEN);   // kept in case it turns out to be the fingers carrying on
            return;
          }
          unsure = !sure;
        }
        // A slow swipe that eased off for a moment, with the fingers still on the pad, carries on; anything else
        // starts a new swipe
        if (s.mode === COAST && !quiet && sign === s.sign && !s.flick && t - s.endAt < REJOIN_MS) s.mode = FOLLOW;
        else begin(t);
        s.unsure = unsure; s.uLow = size; s.rises = 0; s.sign = sign; s.speed = rate;
        startRun(a, t, false);
        s.prev = a; s.size = size;
        s.dist += d / Math.sqrt(1 + rate / SOFTEN);
        if (!unsure) on.move(s.dist);
        return;
      }
      // Following the fingers
      if (rate > s.speed * 1.15) s.sped = true;
      s.speed += (rate - s.speed) * 0.4;
      // A run allows the small wobbles momentum has; anything clearly bigger than its smallest event, a sudden drop,
      // or shrinking faster than momentum can, breaks it. A late event that only fits once it's sized per usual gap
      // was merged from several, and carries on the run as that size
      const fits = function (x) {
        return x <= s.runLow * 1.06 + 0.5 && x >= s.prev * DECAY_SMOOTH - 1 && x >= s.peak * Math.exp(-(t - s.peakAt) / DECAY_TAU);
      };
      const v = sign !== s.sign ? -1 : fits(a) ? a : late && fits(size) ? size : -1;
      if (v < 0) startRun(a, t, late && sign === s.sign);
      else { s.run++; s.runLow = Math.min(s.runLow, v); }
      const step = d / Math.sqrt(1 + rate / SOFTEN);
      s.dist += step;
      // Once the events start shrinking (fast enough for momentum), follow them less and less: if it is momentum,
      // the carousel has hardly run on by the time that's clear; if the fingers speed up again, it catches up
      if (s.run && s.peakSpeed >= MOMENTUM_MIN) s.held += step * (1 - (HESITATE[s.run - 1] || 0));
      if (s.unsure) {
        if (sign !== s.sign || (size > s.uLow * 1.12 + 1 && ++s.rises >= 2)) s.unsure = false;   // speeding up: fingers
        else if (size <= s.uLow * 1.12 + 1) { s.rises = 0; s.uLow = Math.min(s.uLow, size); }
      }
      s.sign = sign; s.prev = v < 0 ? a : v; s.size = size;
      if (!s.unsure) on.move(s.dist - s.held);
      if (s.run >= DECAY_RUN && t - s.peakAt >= DECAY_MS && s.prev <= s.peak * DECAY_DROP && s.peakSpeed >= MOMENTUM_MIN) {
        if (s.unsure) { s.mode = COAST; s.low = size; s.lowAt = t; }   // only more of the same momentum
        else end(t, true);
      }
    },
    tick: function (t) {
      if (s.mode === FOLLOW && quietFor(t - s.lastAt)) finish(t);
    },
    cancel: function () {
      if (s.mode !== FOLLOW) return;
      s.mode = COAST; s.flick = true; s.low = s.size; s.lowAt = s.lastAt;
    }
  };
}

// Where a swipe comes to rest: from is the item it started on, at is where it has carried the carousel (in items),
// dir the way it was moving at the end. A flick goes on to the next item that way (or stops on one it has only
// just passed), and always at least one item on from where it started. Otherwise it rests on the nearest item,
// leaning a little the way it was moving: a bit over a third of the way is enough to move on.
export function restingIndex(from, at, dir, flick) {
  if (!flick) return Math.round(at + 0.15 * dir);
  let k = dir > 0 ? Math.ceil(at - 0.2) : Math.floor(at + 0.2);
  if ((at - from) * dir > 0 && (k - from) * dir < 1) k = from + dir;
  return k;
}
