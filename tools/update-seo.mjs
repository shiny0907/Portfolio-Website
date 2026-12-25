// Brings the SEO in line with js/projects.js: run `node tools/update-seo.mjs` after any change to the projects.
// - index.html: the structured data's list of work (order, names, roles, years, descriptions, covers, live links)
// - sitemap.xml: today's date, and every image worth finding (the photo, the link preview, each project's cover)
// - js/image-sizes.js: each case study picture's width and height, and a fingerprint of each cover and video
// (then run tools/make-thumbs.mjs, for the smaller copies of new or changed pictures)
// llms.txt and the meta descriptions are prose: check them by hand.
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PROJECTS, CASES } = await import(pathToFileURL(path.join(root, 'js/projects.js')).href);
const SITE = 'https://shiningyu.com/';
// How each project's name is written in running text (projects.js keeps them in capitals for the canvas type)
const NAMES = {
  'MINDSET2LEARN': 'Mindset2Learn', 'LOREN PIERCE': 'Loren Pierce', 'LUMNOS': 'Lumnos', 'MARK’S MODPACKS': "Mark's Modpacks",
  'MPALO': 'Mpalo', 'GENRETRADE': 'GenreTrade', 'INDESIGN': 'Indesign', 'ACURA': 'Acura', 'JOSHUA EDWARDS': 'Joshua Edwards',
  'COLLISEAM': 'Colliseam', 'FELINE': 'Feline', 'MINDSET2LEARN STAFF': 'Mindset2Learn Staff'
};

const items = PROJECTS.map(function (p, i) {
  if (!NAMES[p.title]) throw new Error('Add "' + p.title + '" to NAMES in tools/update-seo.mjs');
  const item = { '@type': 'CreativeWork', name: NAMES[p.title] };
  if (p.url) item.url = p.url;
  item.description = p.role + (p.year ? ', ' + p.year : '') + '. ' + p.desc;
  item.image = SITE + p.cover;
  item.creator = { '@id': SITE + '#person' };
  return { '@type': 'ListItem', position: i + 1, item: item };
});

// The files may have Windows line endings: work on \n, write back what was there
function rewrite(file, change) {
  const full = path.join(root, file);
  const raw = fs.readFileSync(full, 'utf8');
  const crlf = raw.includes('\r\n');
  const out = change(raw.replace(/\r\n/g, '\n'));
  fs.writeFileSync(full, crlf ? out.replace(/\n/g, '\r\n') : out);
}

rewrite('index.html', function (html) {
  const m = html.match(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/);
  if (!m) throw new Error('No structured data found in index.html');
  const data = JSON.parse(m[2]);
  const list = data['@graph'].find(function (g) { return g['@type'] === 'ItemList'; });
  list.itemListElement = items;
  return html.replace(m[0], m[1] + JSON.stringify(data, null, 1) + m[3]);
});

const images = ['assets/images/shining-yu.webp', 'assets/images/og-image.jpg'].concat(PROJECTS.map(function (p) { return p.cover; }));
images.forEach(function (img) { if (!fs.existsSync(path.join(root, img))) throw new Error('Missing image: ' + img); });
rewrite('sitemap.xml', function () {
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    '  <url>\n    <loc>' + SITE + '</loc>\n    <lastmod>' + new Date().toISOString().slice(0, 10) + '</lastmod>\n' +
    images.map(function (img) { return '    <image:image>\n      <image:loc>' + SITE + img + '</image:loc>\n    </image:image>\n'; }).join('') +
    '  </url>\n</urlset>\n';
});
console.log('SEO updated: ' + items.length + ' projects, ' + images.length + ' images');

// js/image-sizes.js: every case study picture's size, so the strip and the playground know each one's shape before
// it loads (and nothing jumps about as they arrive)
function webpSize(file) {
  const b = fs.readFileSync(file), t = b.toString('ascii', 12, 16);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return null;
}
const sizes = {};
CASES.forEach(function (p) {
  Object.values(p.caseStudy || {}).forEach(function (sec) {
    ((sec && sec.images) || []).forEach(function (im) {
      const src = typeof im === 'string' ? im : im && im.src;
      if (!src) return;
      const full = path.join(root, src);
      if (!fs.existsSync(full)) throw new Error('Missing image: ' + src);
      const s = /\.webp$/i.test(src) ? webpSize(full) : null;
      if (s) sizes[src] = s;
    });
  });
});
// A fingerprint of each cover and video (the start of a hash of the file), added to its address so a changed file
// is fetched again at once, instead of an old copy kept by the browser or GitHub's cache
const versions = {};
PROJECTS.forEach(function (p) {
  // with their small copies (-sm), where there are any: the Portfolio cards use them on smaller screens
  [p.cover, p.video].forEach(function (src) {
    if (!src) return;
    const sm = src.replace(/(\.\w+)$/, '-sm$1');
    if (fs.existsSync(path.join(root, sm))) versions[sm] = crypto.createHash('sha1').update(fs.readFileSync(path.join(root, sm))).digest('hex').slice(0, 8);
    const full = path.join(root, src);
    if (!fs.existsSync(full)) throw new Error('Missing file: ' + src);
    versions[src] = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex').slice(0, 8);
  });
});
fs.writeFileSync(path.join(root, 'js/image-sizes.js'),
  '// Made by tools/update-seo.mjs from the pictures in js/projects.js: [width, height] of each. Don\'t edit by hand.\n' +
  'export const IMAGE_SIZES = {\n' + Object.keys(sizes).map(function (k) { return '  ' + JSON.stringify(k) + ': [' + sizes[k].join(', ') + ']'; }).join(',\n') + '\n};\n' +
  '// Each cover\'s and video\'s fingerprint: fresh(src) is its address with it, so a changed file loads at once\n' +
  'export const ASSET_VERSIONS = {\n' + Object.keys(versions).map(function (k) { return '  ' + JSON.stringify(k) + ': ' + JSON.stringify(versions[k]); }).join(',\n') + '\n};\n' +
  'export function fresh(src) { return ASSET_VERSIONS[src] ? src + \'?v=\' + ASSET_VERSIONS[src] : src; }\n');
console.log('Image sizes: ' + Object.keys(sizes).length + ' pictures');

// Every one of those pictures needs its smaller copies (js/thumbs.js): tools/make-thumbs.mjs makes them
const { thumb } = await import(pathToFileURL(path.join(root, 'js/thumbs.js')).href + '?' + Date.now());
const noThumb = Object.keys(sizes).filter(function (src) { return !fs.existsSync(path.join(root, thumb(src, 's'))); });
if (noThumb.length) console.warn('Missing small copies for ' + noThumb.length + ' pictures: run `node tools/make-thumbs.mjs`');
