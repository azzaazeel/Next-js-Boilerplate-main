import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArticleCard, SectionHeader } from '@/components/tradecs2';
import { getAllBlogPosts } from '@/features/blog/blog-queries';

type BlogPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: BlogPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'BlogPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function BlogPage(props: BlogPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'BlogPage' });

  const posts = getAllBlogPosts();

  return (
    <main className="space-y-6">
      <SectionHeader title={t('title')} />
      <p className="text-gray-600">{t('intro')}</p>

      {posts.length === 0
        ? (
            <p className="mt-4 text-sm text-gray-500">{t('empty_state')}</p>
          )
        : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map(post => (
                <ArticleCard
                  key={post.slug}
                  slug={post.slug}
                  title={post.title}
                  intro={post.description}
                  date={post.publishedAt}
                />
              ))}
            </div>
          )}
    </main>
  );
}
