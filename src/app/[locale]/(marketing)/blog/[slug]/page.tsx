import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { BlogRelatedLinks } from '@/components/blog/BlogRelatedLinks';
import { getBlogPostBySlug } from '@/features/blog/blog-queries';
import { renderMDX } from '@/libs/mdx';

type BlogPostPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata(props: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const t = await getTranslations({ locale, namespace: 'BlogPostPage' });
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: t('meta_title', { slug }),
      description: t('meta_description', { slug }),
    };
  }

  return {
    title: `${post.title} | TradeCS2`,
    description: post.description,
  };
}

export default async function BlogPostPage(props: BlogPostPageProps) {
  const { locale, slug } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'BlogPostPage' });

  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const mdxContent
    = post.body.trim().length === 0
      ? null
      : await renderMDX(post.body);

  return (
    <main className="space-y-8">
      <article className="mx-auto max-w-3xl">
        <header className="mb-8 space-y-3">
          <div className="text-sm tracking-wide text-gray-500 uppercase">{post.category}</div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">{post.title}</h1>
          <p className="text-lg text-gray-600">{post.description}</p>
          <p className="text-sm text-gray-500">{t('intro')}</p>
          <div className="text-sm text-gray-500">{post.publishedAt}</div>
        </header>

        <div className="prose prose-neutral max-w-none">
          {mdxContent ?? <p className="text-gray-500">{t('empty_state')}</p>}
        </div>
      </article>

      <BlogRelatedLinks
        relatedSkins={post.relatedSkins ?? []}
        relatedMarkets={post.relatedMarkets ?? []}
      />
    </main>
  );
}
