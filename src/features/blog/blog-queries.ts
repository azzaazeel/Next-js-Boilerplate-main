import type { BlogListItem, BlogPost } from './blog-types';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

const walkDir = (dir: string): string[] => {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const entries = fs.readdirSync(dir, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return walkDir(fullPath);
    }

    if (entry.isFile() && (entry.name.endsWith('.mdx') || entry.name.endsWith('.md'))) {
      return [fullPath];
    }

    return [];
  });
};

export const getAllBlogPosts = (): BlogListItem[] => {
  const files = walkDir(BLOG_DIR);

  const posts: BlogPost[] = files.map((filePath) => {
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(raw);
    const slug = path.basename(filePath).replace(/\.(mdx|md)$/, '');

    return {
      slug,
      title: data.title,
      description: data.description,
      publishedAt: data.publishedAt,
      category: data.category,
      author: data.author,
      cover: data.cover,
      tags: data.tags ?? [],
      relatedSkins: data.relatedSkins ?? [],
      relatedMarkets: data.relatedMarkets ?? [],
      featured: Boolean(data.featured),
      body: content,
    } as BlogPost;
  });

  return posts
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .map(({ body, ...rest }) => rest);
};

export const getBlogPostBySlug = (slug: string): BlogPost | null => {
  const files = walkDir(BLOG_DIR);

  for (const filePath of files) {
    const fileSlug = path.basename(filePath).replace(/\.(mdx|md)$/, '');
    if (fileSlug !== slug) {
      continue;
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(raw);

    return {
      slug,
      title: data.title,
      description: data.description,
      publishedAt: data.publishedAt,
      category: data.category,
      author: data.author,
      cover: data.cover,
      tags: data.tags ?? [],
      relatedSkins: data.relatedSkins ?? [],
      relatedMarkets: data.relatedMarkets ?? [],
      featured: Boolean(data.featured),
      body: content,
    } as BlogPost;
  }

  return null;
};

export const getBlogPostsByCategory = (category: string): BlogListItem[] => {
  return getAllBlogPosts().filter(post => post.category === category);
};
