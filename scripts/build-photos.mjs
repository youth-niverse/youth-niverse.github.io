// Prepares project photos for the website.
// 1. Put photos (JPG, PNG, HEIC, WebP) in the photos/ folder.
//    Name the team photo "team.jpg" (or anything starting with "team"); otherwise the last file is used.
// 2. Run: npm run photos
// It converts and resizes them with macOS `sips` into public/gallery and writes src/data/photos.js.
// Edit the album name and captions in src/data/photos.js afterwards if you like, then rebuild the SQL: npm run seed:sql
import { readdirSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, parse } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const inDir = join(root, 'photos');
const outDir = join(root, 'public', 'gallery');
const ALBUM = process.env.ALBUM || 'Our mobility';
mkdirSync(outDir, { recursive: true });

// Keep album names and captions already written in src/data/photos.js.
const photosModule = join(root, 'src/data/photos.js');
const previous = existsSync(photosModule) ? (await import(`${pathToFileURL(photosModule).href}?t=${Date.now()}`)).photos : [];
const previousByPath = new Map(previous.map((p) => [p.bundled_path, p]));
const files = readdirSync(inDir).filter((f) => /\.(jpe?g|png|heic|heif|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
if (!files.length) { console.log('No photos found in photos/'); process.exit(0); }

const dims = (file) => {
  const out = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file], { encoding: 'utf8' });
  return { width: Number(/pixelWidth: (\d+)/.exec(out)[1]), height: Number(/pixelHeight: (\d+)/.exec(out)[1]) };
};

// Finds the photo inside plain white/light margins (common in screenshots) by reading a BMP copy.
function contentBox(file) {
  const bmpPath = join(tmpdir(), `photo-${process.pid}.bmp`);
  execFileSync('sips', ['-s', 'format', 'bmp', file, '--out', bmpPath], { stdio: 'ignore' });
  const b = readFileSync(bmpPath);
  const offset = b.readUInt32LE(10);
  const w = b.readInt32LE(18);
  const hRaw = b.readInt32LE(22);
  const h = Math.abs(hRaw);
  const bpp = b.readUInt16LE(28) / 8;
  const rowSize = Math.ceil((bpp * 8 * w) / 32) * 4;
  const lum = (x, y) => {
    const row = hRaw > 0 ? h - 1 - y : y;
    const i = offset + row * rowSize + x * bpp;
    return 0.114 * b[i] + 0.587 * b[i + 1] + 0.299 * b[i + 2];
  };
  // A line counts as frame (white margin, grey border, dark UI chrome) when nearly all of it is one colour.
  const uniform = (vals) => {
    const sorted = [...vals].sort((p, q) => p - q);
    const median = sorted[sorted.length >> 1];
    return vals.filter((v) => Math.abs(v - median) <= 12).length / vals.length >= 0.8;
  };
  const rowVals = (y, x0, x1) => { const v = []; for (let x = x0; x <= x1; x += 2) v.push(lum(x, y)); return v; };
  const colVals = (x, y0, y1) => { const v = []; for (let y = y0; y <= y1; y += 2) v.push(lum(x, y)); return v; };
  const capX = Math.round(w * 0.08);
  const capY = Math.round(h * 0.08);
  let top = 0; let bottom = h - 1; let left = 0; let right = w - 1;
  for (let pass = 0; pass < 4; pass++) {
    while (top < capY && uniform(rowVals(top, left, right))) top++;
    while (bottom > h - 1 - capY && uniform(rowVals(bottom, left, right))) bottom--;
    while (left < capX && uniform(colVals(left, top, bottom))) left++;
    while (right > w - 1 - capX && uniform(colVals(right, top, bottom))) right--;
  }
  // Step 2 px further in on trimmed sides to drop anti-aliased edge lines.
  if (top > 0) top += 2;
  if (bottom < h - 1) bottom -= 2;
  if (left > 0) left += 2;
  if (right < w - 1) right -= 2;
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1, fullW: w, fullH: h };
}

const named = files.findIndex((f) => /^team/i.test(f));
const teamIndex = named >= 0 ? named : files.length - 1;
const photos = files.map((f, i) => {
  const slug = parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `photo-${i + 1}`;
  const out = join(outDir, `${slug}.jpg`);
  const src = join(inDir, f);
  const box = contentBox(src);
  let input = src;
  if (box.w < box.fullW - 4 || box.h < box.fullH - 4) {
    input = join(tmpdir(), `photo-trim-${i}.png`);
    execFileSync('sips', ['-s', 'format', 'png', '-c', String(box.h), String(box.w), '--cropOffset', String(box.y), String(box.x), src, '--out', input], { stdio: 'ignore' });
    console.log(`trimmed ${f}: ${box.fullW}x${box.fullH} -> ${box.w}x${box.h}`);
  }
  const resize = Math.max(box.w, box.h) > 1800 ? ['-Z', '1800'] : []; // only ever shrink
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', ...resize, input, '--out', out], { stdio: 'ignore' });
  const { width, height } = dims(out);
  const bundled = `gallery/${slug}.jpg`;
  const prev = previousByPath.get(bundled);
  return { album: prev?.album || ALBUM, caption: prev?.caption || '', bundled_path: bundled, width, height, team: i === teamIndex };
});

const js = `// Generated by scripts/build-photos.mjs from the photos/ folder. Captions and album names can be edited here.
export const photos = ${JSON.stringify(photos, null, 2)};
`;
writeFileSync(join(root, 'src/data/photos.js'), js);
console.log(`${photos.length} photos written to public/gallery; team photo: ${photos[teamIndex].bundled_path}`);
