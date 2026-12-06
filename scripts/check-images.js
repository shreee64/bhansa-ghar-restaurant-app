// Checks every food photo. Run:  npm run check-images
// 1. Tests that each photo file exists (local) or really opens as an image (web link).
// 2. Shows dishes that still use a shared "category" photo.
// 3. Warns about names in food-images.json that match no dish (a typo).
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'src', 'assets', 'data');
const menu = JSON.parse(fs.readFileSync(path.join(dataDir, 'menu.json'), 'utf8'));
let own = {};
try {
  own = JSON.parse(fs.readFileSync(path.join(dataDir, 'food-images.json'), 'utf8'));
} catch (e) {
  console.log('food-images.json not found or not valid JSON:', e.message);
}
const pick = (key) => (own[key] || '').trim();

// one row per dish, and one row per choice that has its own photo
const rows = [];
const knownKeys = new Set();
for (const item of menu.items) {
  knownKeys.add(item.name);
  rows.push({ name: item.name, url: pick(item.name) || item.image, hasOwn: !!pick(item.name) });
  for (const group of item.optionGroups || []) {
    for (const o of group.options) {
      const key = item.name + ' > ' + o.label;
      knownKeys.add(key);
      const url = pick(key) || o.image;
      if (url) rows.push({ name: key, url, hasOwn: true });
    }
  }
}

const publicDir = path.join(__dirname, '..', 'src');

async function test(url) {
  // local photo (assets/images/...): just check that the file is there
  if (!/^https?:\/\//i.test(url)) {
    return fs.existsSync(path.join(publicDir, url)) ? 'OK' : 'FAIL  file not found';
  }
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (photo-check)' },
      signal: AbortSignal.timeout(20000),
    });
    const type = res.headers.get('content-type') || '';
    if (!res.ok) return 'FAIL  HTTP ' + res.status;
    if (!type.startsWith('image/')) return 'FAIL  not an image (' + type + ')';
    return 'OK';
  } catch (e) {
    return 'FAIL  ' + (e.cause && e.cause.code ? e.cause.code : e.message);
  }
}

(async () => {
  const cache = new Map();
  let shared = 0;
  let broken = 0;
  console.log('\nFood photo check\n');
  for (const r of rows) {
    if (!cache.has(r.url)) cache.set(r.url, await test(r.url));
    const result = cache.get(r.url);
    if (!r.hasOwn) shared++;
    if (result !== 'OK') broken++;
    console.log((r.hasOwn ? 'own photo     ' : 'SHARED photo  ') + r.name.padEnd(34) + result);
  }
  for (const key of Object.keys(own)) {
    if (!knownKeys.has(key)) console.log('\nWARNING: "' + key + '" in food-images.json matches no dish or choice (typo?)');
  }
  console.log('\n' + rows.length + ' photos checked, ' + shared + ' dishes use a shared photo, ' + broken + ' links failed.');
  if (broken) console.log('Replace the failed links with another image link in src/assets/data/food-images.json');
  process.exit(broken ? 1 : 0);
})();
