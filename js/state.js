// Shared state: the pointer, where the centerpiece travels with the pages, and the case study dive
export const state = {
  mouse: { x: 0, y: 0 }, hasPointer: false, lastMove: -1e9, clientX: 0, clientY: 0,
  booted: false,                       // the intro has finished and the site takes input (set by blob.js)
  introQuick: false,                   // a repeat visit in this tab: the intro runs faster (set by loader.js)
  rigX: 0, rigY: 0                     // the centerpiece's travel with the pages, in world units (pages.js)
};

// The case study dive (driven by case.js). dir 1 going in, -1 coming out, 2 swapping to another case study, 0 settled.
// The blob reads z (how far the camera has flown into it: 1 is at its centre) and turn (extra turn from scrolling
// the case study); the travel reads center.
export const dive = {
  dir: 0, start: -10, open: false, idx: -1, pushed: false, pending: -1, returnFocus: null, swapTo: -1,
  center: 0, z: 0, fade: 0, turn: 0, instant: false
};
state.dive = dive;
