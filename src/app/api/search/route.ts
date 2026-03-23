import { NextResponse } from 'next/server';
import { searchAll, searchGrouped } from '@/features/search/search-queries';

export const GET = async (req: Request) => {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? '';
  const grouped = searchParams.get('grouped') === '1';

  if (q.length < 2) {
    return NextResponse.json(grouped ? { topResult: null, groups: [] } : []);
  }

  if (grouped) {
    const data = await searchGrouped(q);
    return NextResponse.json(data);
  }

  const results = await searchAll(q);
  return NextResponse.json(results.slice(0, 8));
};
