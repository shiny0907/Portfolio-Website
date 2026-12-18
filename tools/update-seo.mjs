// Brings the SEO in line with js/projects.js: run `node tools/update-seo.mjs` after any change to the projects.
// - index.html: the structured data's list of work (order, names, roles, years, descriptions, covers, live links)
// - sitemap.xml: today's date, and every image worth finding (the photo, the link preview, each project's cover)
// llms.txt and the meta descriptions are prose: check them by hand.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { PROJECTS } = await import(pathToFileURL(path.join(root, 'js/projects.js')).href);
const SITE = 'https://shiningyu.com/';
// How each project's name is written in running text (projects.js keeps them in capitals for the canvas type)
const NAMES = {
  'MINDSET2LEARN': 'Mindset2Learn', 'LOREN PIERCE': 'Loren Pierce', 'LUMNOS': 'Lumnos', 'MARK’S MODPACKS': "Mark's Modpacks",
  'MAPALO': 'Mapalo', 'GENRETRADE': 'GenreTrade', 'INDESIGN': 'Indesign', 'ACURA': 'Acura', 'JOSHUA EDWARDS': 'Joshua Edwards',
  'COLLISEAM': 'Colliseam'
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
