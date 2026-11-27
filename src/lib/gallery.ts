// Life page images. Everything is picked up from folders automatically:
//   src/assets/life/bakes/*.jpg                    -> the Bakes grid (newest first)
//   src/assets/life/cartoons/<comic>/*.jpg         -> one comic per folder, panels in file-name order
// src/data/photos.yaml is optional and only adds titles, descriptions, alt text and homepage picks.
import fs from 'node:fs';
import { load } from 'js-yaml';
import type { ImageMetadata } from 'astro';

export interface Photo {
  file: string;
  src: ImageMetadata;
  alt: string;
  title?: string;
  description?: string;
  featured: boolean;
}

export interface Comic {
  slug: string;
  title: string;
  description?: string;
  panels: Photo[];
}

type PhotoInfo = { alt?: string; title?: string; description?: string; featured?: boolean; hidden?: boolean };
type ComicInfo = { title?: string; description?: string };
type Info = { bakes?: Record<string, PhotoInfo>; cartoons?: Record<string, ComicInfo> };

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/life/**/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
});

function readInfo(): Info {
  try {
    return (load(fs.readFileSync('src/data/photos.yaml', 'utf8')) as Info) ?? {};
  } catch {
    return {};
  }
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/** Bake photos, newest first (phone photos are numbered, so a higher number is a later photo). */
export function bakes(): Photo[] {
  const info = readInfo().bakes ?? {};
  return Object.entries(images)
    .filter(([path]) => /^\/src\/assets\/life\/bakes\/[^/]+$/.test(path) && !info[path.split('/').pop()!]?.hidden)
    .map(([path, mod]) => {
      const file = path.split('/').pop()!;
      const meta = info[file] ?? {};
      return {
        file,
        src: mod.default,
        alt: meta.alt ?? meta.title ?? 'Something I baked',
        title: meta.title,
        description: meta.description,
        featured: !!meta.featured,
      };
    })
    .sort((a, b) => byName(b.file, a.file));
}

/** Up to `n` bake photos for the homepage: the ones marked `featured`, topped up with the newest. */
export function featuredBakes(n = 4): Photo[] {
  const all = bakes();
  return [...all.filter((p) => p.featured), ...all.filter((p) => !p.featured)].slice(0, n);
}

/** Comics, in the order they appear in photos.yaml (unlisted ones last, newest folder first). */
export function comics(): Comic[] {
  const info = readInfo().cartoons ?? {};
  const listed = Object.keys(info);
  const groups = new Map<string, Photo[]>();

  for (const [path, mod] of Object.entries(images)) {
    const m = path.match(/^\/src\/assets\/life\/cartoons\/([^/]+)\/([^/]+)$/);
    if (!m) continue;
    const [, slug, file] = m;
    if (!groups.has(slug)) groups.set(slug, []);
    groups.get(slug)!.push({ file, src: mod.default, alt: '', featured: false });
  }

  const rank = (slug: string) => (listed.includes(slug) ? listed.indexOf(slug) : listed.length);
  return [...groups.entries()]
    .map(([slug, panels]) => {
      const meta = info[slug] ?? {};
      const title = meta.title ?? slug.replace(/-/g, ' ');
      panels.sort((a, b) => byName(a.file, b.file));
      panels.forEach((p, i) => (p.alt = `${title}, panel ${i + 1} of ${panels.length}`));
      return { slug, title, description: meta.description, panels };
    })
    .sort((a, b) => rank(a.slug) - rank(b.slug) || byName(b.slug, a.slug));
}
