# Jooeun Son — personal site

Built with [Astro](https://astro.build), hosted free on GitHub Pages.

```bash
npm install        # once
npm run dev        # live preview at http://localhost:4321 (drafts visible)
npm run build      # what gets published; fails loudly if a data file has a typo
```

## Everyday edits

| I want to…                  | Edit / do                                                                    |
| --------------------------- | ---------------------------------------------------------------------------- |
| Add a paper                 | `src/data/publications.yaml` (newest first). Teaser image → `src/assets/teasers/`, set `teaser: file.jpg` |
| Add news                    | `src/data/news.yaml` (newest first)                                          |
| Update the CV               | Replace `public/cv.pdf` (no phone number; no venue names for papers under double-blind review) |
| Change bio / links          | `src/components/Bio.astro`, `src/site.ts`                                    |
| Write a research blog post  | `src/content/posts/<slug>/index.md` with `section: research`                 |
| Add bake photos             | Phone photos → `inbox/`, then `npm run photos -- bakes`                      |
| Add a comic                 | Panels → `inbox/`, then `npm run photos -- cartoons/<comic-name>`; title it under `cartoons:` in `src/data/photos.yaml` |
| Write a hobby post          | Copy `templates/life-post.md` → `src/content/posts/<slug>/index.md`          |
| Log a baking experiment     | Copy `templates/bake-experiment.md` (it shows under Notes, like any hobby post) |
| Pick homepage bake photos   | `featured: true` in `src/data/photos.yaml`                                   |

### Posts

One folder per post; the folder name becomes the URL (`/blog/<slug>/` or `/life/<slug>/`).
Images go in the same folder and are linked as `./photo.jpg`. Math works with `$…$` and `$$…$$`.
Set `lang: ko` for posts written in Korean. `draft: true` keeps a post out of the published site.

### Photos

Any image in `src/assets/life/bakes/` appears on the Life page automatically,
newest first. Each folder in `src/assets/life/cartoons/` is one comic, panels in file-name order.
`src/data/photos.yaml` is optional: it adds hover titles/descriptions, `alt` text (read by screen readers
and search engines, not shown on the page) and `featured: true` for the homepage strip.
`npm run photos` strips GPS/location data; if you add photos by hand, use the script anyway.

## Never commit

`sources/` (raw Notion export, private CV) and `inbox/` (original phone photos) are git-ignored.
