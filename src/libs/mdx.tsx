import type { ReactNode } from 'react';
import { compileMDX } from 'next-mdx-remote/rsc';
import { ArticleCTA } from '@/components/blog/mdx/ArticleCTA';
import { InfoBox } from '@/components/blog/mdx/InfoBox';
import { MarketLink } from '@/components/blog/mdx/MarketLink';
import { ProsCons } from '@/components/blog/mdx/ProsCons';
import { SkinLink } from '@/components/blog/mdx/SkinLink';

const mdxComponents = {
  SkinLink,
  MarketLink,
  ProsCons,
  InfoBox,
  ArticleCTA,
};

export const renderMDX = async (source: string): Promise<ReactNode> => {
  const { content } = await compileMDX({
    source,
    components: mdxComponents,
    options: {
      parseFrontmatter: false,
    },
  });

  return content;
};
