// Updates the follower count on the About page and in llms.txt.
// Run daily by .github/workflows/followers.yml, or by hand: node tools/update-followers.mjs
//
// TikTok: read from the public profile page.
// Instagram and Facebook: read from Meta's Graph API with a Page access token in the
// META_PAGE_TOKEN environment variable (a GitHub Actions secret). Without it, they are skipped.
//
// The last good count for each platform is kept in tools/followers.json, so a failed
// lookup keeps the old number instead of dropping it.
import fs from 'node:fs';

const ROOT = new URL('..', import.meta.url);
const STORE = new URL('tools/followers.json', ROOT);
const TIKTOK = 'shiny_drums';
const GRAPH = 'https://graph.facebook.com/v27.0';

const store = fs.existsSync(STORE) ? JSON.parse(fs.readFileSync(STORE, 'utf8')) : {};

// Accept a new count only if it looks sane next to the last good one.
function keep(name, n) {
  if (!Number.isFinite(n) || n <= 0) return console.log(`${name}: no count, keeping ${store[name]?.count ?? 'none'}`);
  const old = store[name]?.count;
  if (old && (n < old * 0.5 || n > old * 3)) return console.log(`${name}: ${n} is far from ${old}, keeping ${old}`);
  store[name] = { count: n, checked: new Date().toISOString().slice(0, 10) };
  console.log(`${name}: ${n}`);
}

async function tiktok() {
  const res = await fetch(`https://www.tiktok.com/@${TIKTOK}`, {
    headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'accept-language': 'en-US' },
  });
  const html = await res.text();
  const n = (key) => { const m = html.match(new RegExp(`"${key}":(\\d+)`)); return m ? +m[1] : NaN; };
  return { followers: n('followerCount'), likes: n('heartCount') };
}

async function graph(path, token) {
  const j = await (await fetch(`${GRAPH}/${path}${path.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(token)}`)).json();
  if (j.error) throw new Error(j.error.message);
  return j;
}

// The token may be the Page's own key, or a User or System User key that manages the Page (the saved
// one is a never-expiring System User key, "Follower Counter" in the Shining Yu Meta business settings).
// Only a Page has a follower count, so with any other key, look up the Page's key first.
async function meta(raw) {
  // a pasted key can pick up quotes, spaces or line breaks: keep only the key itself (Meta keys start with EAA)
  const plain = raw.replace(/[^A-Za-z0-9]/g, '');
  const token = plain.includes('EAA') ? plain.slice(plain.indexOf('EAA')) : '';
  console.log(`META_PAGE_TOKEN: ${raw.length} characters saved, key is ${token.length} characters`);
  if (!token) throw new Error('the saved value has no Meta key in it (keys start with EAA)');
  const fields = 'followers_count,instagram_business_account{followers_count}';
  const expiry = async (label, key) => {
    try {
      const d = (await graph(`debug_token?input_token=${encodeURIComponent(key)}`, key)).data;
      const day = (t) => (t ? new Date(t * 1000).toISOString().slice(0, 10) : 'never');
      console.log(`${label}: ${d.type} key, expires ${day(d.expires_at)}, data access expires ${day(d.data_access_expires_at)}`);
    } catch (e) { console.log(`${label}: expiry unknown:`, e.message); }
  };
  await expiry('META_PAGE_TOKEN', token);
  let page;
  try { page = await graph(`me?fields=${fields}`, token); console.log('META_PAGE_TOKEN: Page key'); }
  catch (e) {
    const { data = [] } = await graph('me/accounts?fields=name,access_token', token);
    const p = data.find((d) => d.name === 'shinydrums') ?? data[0];
    if (!p) throw new Error(`${e.message}; and the key manages no Page`);
    console.log('META_PAGE_TOKEN: not a Page key, using it to get the Page key');
    await expiry('Page key from it', p.access_token);
    page = await graph(`me?fields=${fields}`, p.access_token);
  }
  return { facebook: page.followers_count, instagram: page.instagram_business_account?.followers_count };
}

let fresh = 0;
const got = (name, n) => { keep(name, n); if (store[name]?.count === n) fresh++; };
try { const t = await tiktok(); got('tiktok', t.followers); keep('tiktokLikes', t.likes); } catch (e) { console.log('tiktok failed:', e.message); }
if (process.env.META_PAGE_TOKEN) {
  try { const m = await meta(process.env.META_PAGE_TOKEN); got('instagram', m.instagram); got('facebook', m.facebook); }
  catch (e) { console.log('meta failed:', e.message); }
} else console.log('META_PAGE_TOKEN not set, skipping Instagram and Facebook');

fs.writeFileSync(STORE, JSON.stringify(store, null, 2) + '\n');

// 59100 -> 59K, 1250000 -> 1.2M (always rounded down, so it never overstates)
const short = (n) => n >= 1e6 ? `${Math.floor(n / 1e5) / 10}M`.replace('.0M', 'M') : `${Math.floor(n / 1e3)}K`;

const order = [['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['facebook', 'Facebook']];
const have = order.filter(([k]) => store[k]?.count);
if (!have.length) process.exit(0);
const total = have.reduce((s, [k]) => s + store[k].count, 0);
const names = have.map(([, n]) => n);
// TikTok likes: lifetime, shown publicly (TikTok has no lifetime view count)
const likes = store.tiktokLikes?.count ? ` and ${short(store.tiktokLikes.count)} likes on TikTok` : '';
const where = names.length === 1 ? `on ${names[0]}` : `across ${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

function edit(file, re, text) {
  const path = new URL(file, ROOT);
  const s = fs.readFileSync(path, 'utf8');
  if (!re.test(s)) throw new Error(`${file}: follower text not found`);
  const out = s.replace(re, text);
  if (out !== s) { fs.writeFileSync(path, out); console.log(`${file}: ${text}`); }
}

// the follower sentence ends at the last platform name: "...on TikTok." or "...and Facebook, and 5.3M likes on TikTok."
const sentence = likes && names.length === 1 ? `${short(total)} followers${likes}` : `${short(total)} followers ${where}${likes ? ',' + likes : ''}`;
edit('index.html', /drum for [\d.]+[KM] followers[^<]*?(?:TikTok|Instagram|Facebook)\./, `drum for ${sentence}.`);
edit('llms.txt', /- Drummer with [\d.]+[KM] followers .*$/m, `- Drummer with ${sentence} (@${TIKTOK}).`);

// every lookup failed: fail the run so it shows up, after keeping the old numbers on the site
if (!fresh) { console.log('No platform answered today'); process.exit(1); }
