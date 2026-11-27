import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** Posts in a section, newest first. Drafts show up only in `npm run dev`. */
export async function getPosts(section: 'research' | 'life'): Promise<Post[]> {
  const posts = await getCollection('posts', (p) => p.data.section === section && (!p.data.draft || import.meta.env.DEV));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
