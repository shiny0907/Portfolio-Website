// Smaller copies of the case study pictures, so nothing has to decode a 1920px picture to show it as a tile.
// tools/make-thumbs.mjs makes them, for every picture js/image-sizes.js lists, into assets/images/thumbs/:
//   -s  480px wide, cut to its cloud shape: the playground zoomed out, and the EXPLORE ALL card
//   -c  1280px wide, cut to its cloud shape: the playground close up, and the strip (when nothing is cut)
//   -m  640px wide, the whole picture: the strip, for a page tall enough to be cut in the cloud
// The original loads only when a picture is opened large.
import { IMAGE_SIZES } from './image-sizes.js';

export const THUMB_W = { s: 480, c: 1280, m: 640 };

// The shape a picture takes in the playground's cloud (width / height): its own, or for a page taller than a
// screen, only its top, shaped like a screen (a phone's for a phone page). playground.js lays the cloud out by it.
export function cloudRatio(w, h) {
  const r = w / h;
  if (r >= 0.7) return r;
  return Math.max(r, w <= 800 ? 0.46 : 0.62);
}
// Is the picture cut to fit its cloud shape?
export function isCut(w, h) { return cloudRatio(w, h) > w / h + 0.001; }

// The copy of src to use: tier 's', 'c' or 'm' (see above), or the original if it has no copies
export function thumb(src, tier) {
  const sz = IMAGE_SIZES[src];
  if (!sz) return src;
  if (tier === 'm' && !isCut(sz[0], sz[1])) tier = 'c';
  const name = src.slice(src.lastIndexOf('/') + 1).replace(/\.webp$/i, '');
  return 'assets/images/thumbs/' + name + '-' + tier + '.webp';
}
// The copy for the case study strip, which shows the whole picture
export function stripThumb(src) { return thumb(src, 'm'); }
