// Makes the smaller copies of the case study pictures (see js/thumbs.js): run `node tools/make-thumbs.mjs` after
// `node tools/update-seo.mjs` whenever pictures are added or changed. Copies that are already newer than their
// picture are skipped; copies of pictures no longer used are deleted.
// Needs sharp, once: `npm install --prefix tools` (tools/node_modules is not committed).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
let sharp;
try { sharp = createRequire(path.join(here, 'package.json'))('sharp'); }
catch (err) { console.error('sharp is missing: run `npm install --prefix tools` first.'); process.exit(1); }
sharp.cache(false);

const { IMAGE_SIZES } = await import(pathToFileURL(path.join(root, 'js/image-sizes.js')).href);
const { THUMB_W, cloudRatio, isCut, thumb } = await import(pathToFileURL(path.join(root, 'js/thumbs.js')).href);
const dir = path.join(root, 'assets/images/thumbs');
fs.mkdirSync(dir, { recursive: true });

const wanted = new Set();
let made = 0;
for (const [src, [w, h]] of Object.entries(IMAGE_SIZES)) {
  const file = path.join(root, src);
  const tiers = isCut(w, h) ? ['s', 'c', 'm'] : ['s', 'c'];
  for (const tier of tiers) {
    const out = path.join(root, thumb(src, tier));
    if (wanted.has(out)) throw new Error('Two pictures share the name of ' + path.basename(out));
    wanted.add(out);
    if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(file).mtimeMs) continue;
    const tw = Math.min(THUMB_W[tier], w);
    // s and c: cut to the cloud shape, from the top; m: the whole picture
    const r = tier === 'm' ? w / h : cloudRatio(w, h);
    let img = sharp(file, { limitInputPixels: false });
    if (r > w / h + 0.001) img = img.extract({ left: 0, top: 0, width: w, height: Math.round(w / r) });
    await img.resize(tw).webp({ quality: tier === 's' ? 72 : 78, effort: 5 }).toFile(out);
    made++;
  }
}
let removed = 0;
for (const f of fs.readdirSync(dir)) {
  if (!wanted.has(path.join(dir, f))) { fs.unlinkSync(path.join(dir, f)); removed++; }
}
console.log('Thumbs: ' + made + ' made, ' + removed + ' removed, ' + wanted.size + ' in all');
