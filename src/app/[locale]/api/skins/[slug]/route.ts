import { NextResponse } from 'next/server';
import { getSkinDetailBySlug } from '@/features/skins/queries';

export const GET = async (
  _request: Request,
  props: { params: Promise<{ slug: string }> },
) => {
  const { slug } = await props.params;
  const result = await getSkinDetailBySlug(slug);
  return NextResponse.json({
    slug,
    skin: result.skin,
    prices: result.prices,
  });
};
