// Downloads every food photo into the project, so the app does not depend on
// other websites. Run it once:  npm run download-images
//
// What it does
//   1. reads the photo links in food-images.json and menu.json (and the home page banner)
//   2. saves each photo in src/assets/images/  (foods, categories, hero)
//   3. changes the links in the two json files to the new local paths
//   4. writes scripts/original-image-links.json, so you still know where each photo came from
//
// Safe to run again: links that are already local are skipped,
// and a photo that fails keeps its old link, so the app still works.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dataDir = path.join(root, 'src', 'assets', 'data');
const imgDir = path.join(root, 'src', 'assets', 'images');
const sourcesFile = path.join(__dirname, 'original-image-links.json');

// same link that is used for the banner on the home page
const HERO_URL = 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1800&q=90';

const jsonFiles = ['food-images.json', 'menu.json'].map((f) => path.join(dataDir, f));
const texts = {};
for (const f of jsonFiles) texts[f] = fs.readFileSync(f, 'utf8');

// "Thakali Khana Set > Veg"  ->  "thakali-khana-set-veg"
const slug = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const isWeb = (u) => /^https?:\/\//i.test(u || '');

// collect everything that needs a photo: { name, url, folder }
const jobs = [];
const photos = JSON.parse(texts[jsonFiles[0]]);
for (const [name, url] of Object.entries(photos)) {
  if (isWeb(url)) jobs.push({ name, url: url.trim(), folder: 'foods' });
}

const menu = JSON.parse(texts[jsonFiles[1]]);
for (const c of menu.categories) {
  if (isWeb(c.image)) jobs.push({ name: c.id, url: c.image, folder: 'categories' });
}
for (const item of menu.items) {
  if (isWeb(item.image)) jobs.push({ name: item.name, url: item.image, folder: 'foods' });
  for (const g of item.optionGroups || []) {
    for (const o of g.options) {
      if (isWeb(o.image)) jobs.push({ name: item.name + ' > ' + o.label, url: o.image, folder: 'foods' });
    }
  }
}
// the banner is a local path in home.component.html now, so only get it if it is not there yet
const heroDir = path.join(imgDir, 'hero');
const hasHero = fs.existsSync(heroDir) && fs.readdirSync(heroDir).some((f) => f.startsWith('hero.'));
if (!hasHero) jobs.push({ name: 'hero', url: HERO_URL, folder: 'hero' });

const extFor = (type, url) => {
  if (type.includes('png')) return '.png';
  if (type.includes('webp')) return '.webp';
  if (type.includes('gif')) return '.gif';
  if (type.includes('svg')) return '.svg';
  if (type.includes('jpeg') || type.includes('jpg')) return '.jpg';
  const m = url.split('?')[0].match(/\.(jpg|jpeg|png|webp|gif)$/i);
  return m ? '.' + m[1].toLowerCase().replace('jpeg', 'jpg') : '.jpg';
};

async function download(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (photo-download)' },
    signal: AbortSignal.timeout(30000),
  });
  const type = res.headers.get('content-type') || '';
  if (!res.ok) throw new Error('HTTP ' + res.status);
  if (!type.startsWith('image/')) throw new Error('not an image (' + type + ')');
  return { buffer: Buffer.from(await res.arrayBuffer()), type };
}

(async () => {
  let sources = {};
  if (fs.existsSync(sourcesFile)) sources = JSON.parse(fs.readFileSync(sourcesFile, 'utf8'));

  const done = new Map(); // url -> local path, so one photo used twice is saved once
  const failed = [];
  let saved = 0;

  for (const job of jobs) {
    if (done.has(job.url)) {
      console.log('same photo  ' + job.name.padEnd(34) + ' -> ' + done.get(job.url));
      continue;
    }
    try {
      const { buffer, type } = await download(job.url);
      const folder = path.join(imgDir, job.folder);
      fs.mkdirSync(folder, { recursive: true });
      const file = slug(job.name) + extFor(type, job.url);
      fs.writeFileSync(path.join(folder, file), buffer);

      const local = 'assets/images/' + job.folder + '/' + file;
      done.set(job.url, local);
      sources[local] = job.url;
      saved++;
      console.log('saved       ' + job.name.padEnd(34) + ' -> ' + local + '  (' + Math.round(buffer.length / 1024) + ' KB)');
    } catch (e) {
      failed.push(job);
      console.log('FAILED      ' + job.name.padEnd(34) + ' ' + (e.cause && e.cause.code ? e.cause.code : e.message));
    }
  }

  // put the new local paths in the json files
  // plain text replace, so the files keep their layout
  for (const f of jsonFiles) {
    let text = texts[f];
    for (const [url, local] of done) text = text.split('"' + url + '"').join('"' + local + '"');
    fs.writeFileSync(f, text);
  }
  fs.writeFileSync(sourcesFile, JSON.stringify(sources, null, 2) + '\n');

  console.log('\n' + saved + ' photos saved, ' + failed.length + ' failed.');
  if (failed.length) {
    console.log('These keep their old link. Fix the link (or put your own photo in the folder) and run again:');
    for (const j of failed) console.log('  - ' + j.name);
    process.exit(1);
  }
})();
