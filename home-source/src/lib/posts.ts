import { getCollection } from 'astro:content';

// Match the glob loader's project-relative paths, even after the last file is deleted.
const files = new Set(Object.keys(import.meta.glob('/src/content/blog/**/*.md')));

export async function getPosts() {
  if (!files.size) return [];
  const posts = await getCollection('blog', ({ data, filePath }) =>
    !data.draft && !!filePath && files.has('/' + filePath)
  );
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
