import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob, file } from 'astro/loaders';
import { load as loadYaml } from 'js-yaml';

// YAML list -> entries that remember their position, so pages can keep the file's order
const ordered = (text: string) =>
  (loadYaml(text) as Record<string, unknown>[]).map((entry, order) => ({ ...entry, order }));

// Blog posts and Life posts: src/content/posts/<slug>/index.md (images sit next to it)
const posts = defineCollection({
  loader: glob({
    pattern: '*/index.{md,mdx}',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    section: z.enum(['research', 'life']),
    lang: z.enum(['en', 'ko']).default('en'),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// One entry per paper, newest first. The build fails if a field is missing or misspelled.
const publications = defineCollection({
  loader: file('src/data/publications.yaml', { parser: ordered }),
  schema: z.object({
    order: z.number(),
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string(), // e.g. "Eurographics 2026"; "Under review" while in double-blind review
    status: z.enum(['published', 'under-review']).default('published'),
    hidden: z.boolean().default(false), // keep the entry but leave it off the site
    teaser: z.string().optional(), // file name in src/assets/teasers/
    links: z
      .object({
        project: z.url().optional(),
        paper: z.url().optional(),
        arxiv: z.url().optional(),
        code: z.url().optional(),
        video: z.url().optional(),
      })
      .default({}),
  }),
});

const news = defineCollection({
  loader: file('src/data/news.yaml', { parser: ordered }),
  schema: z.object({
    order: z.number(),
    date: z.string(), // "2026" or "2026-05"
    text: z.string(),
    link: z.url().optional(),
    linkLabel: z.string().default('Project page'),
  }),
});

export const collections = { posts, publications, news };
