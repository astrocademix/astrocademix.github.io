import { getCollection, type CollectionEntry } from 'astro:content';

export type Member = CollectionEntry<'members'>;

export const base = import.meta.env.BASE_URL;
export const contact = 'astrocademix@gmail.com';

// An empty source folder can leave old projects in Astro's local content cache.
export const hasProjects = Object.keys(import.meta.glob('../content/projects/**/*.md')).length > 0;

export async function getMembers() {
  return (await getCollection('members')).sort((a, b) => a.data.order - b.data.order);
}
