// Add photos to the Life page.
//
//   1. Drop photos straight from your phone (HEIC is fine) into inbox/
//   2. npm run photos -- bakes
//      npm run photos -- cartoons/<comic-name>     (one folder per comic, panels in file-name order)
//
// Each photo is converted to a web-friendly JPEG (max 2000px), rotated upright, stripped of
// metadata (including GPS location) and saved to src/assets/life/<folder>/. Originals move to inbox/done/.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import heicConvert from 'heic-convert';

const folder = process.argv[2] ?? '';
if (!/^(bakes|cartoons\/[a-z0-9][a-z0-9-]*)$/.test(folder)) {
  console.error('Usage: npm run photos -- bakes');
  console.error('       npm run photos -- cartoons/<comic-name>   (lowercase letters, digits, dashes)');
  process.exit(1);
}

const inbox = 'inbox';
const done = path.join(inbox, 'done');
const out = path.join('src/assets/life', folder);
await fs.mkdir(done, { recursive: true });
await fs.mkdir(out, { recursive: true });

const files = (await fs.readdir(inbox)).filter((f) => /\.(heic|heif|jpe?g|png|webp)$/i.test(f));
if (files.length === 0) {
  console.log('inbox/ is empty. Put photos there first.');
  process.exit(0);
}

for (const f of files.sort()) {
  const src = path.join(inbox, f);
  let input = await fs.readFile(src);
  if (/\.hei[cf]$/i.test(f)) input = Buffer.from(await heicConvert({ buffer: input, format: 'JPEG', quality: 0.95 }));

  const base = path.parse(f).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const name = `${base}.jpg`;
  const dest = path.join(out, name);
  try {
    await fs.access(dest);
    console.log(`skip  ${name} (already exists)`);
    continue;
  } catch {}

  // JPEG for everything: phone/iPad PNG exports are 5-8 MB each. Drawings get a higher quality.
  const quality = folder.startsWith('cartoons') ? 92 : 85;
  const info = await sharp(input)
    .rotate()
    .flatten({ background: '#ffffff' })
    .resize({ width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality, mozjpeg: true })
    .toFile(dest);
  await fs.rename(src, path.join(done, f));
  console.log(`added ${path.join(out, name)}  ${info.width}x${info.height}`);
}

console.log(
  folder === 'bakes'
    ? '\nOptional: give them a title/description in src/data/photos.yaml under "bakes:"'
    : `\nOptional: give the comic a title in src/data/photos.yaml under "cartoons:" -> "${folder.split('/')[1]}:"`,
);
