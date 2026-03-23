import { NextResponse } from 'next/server';

/**
 * Stub: search skins (q, weapon, rarity, price range, exterior). Connect to DB or backend later.
 * @param request
 */
export const GET = async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') ?? '';
  return NextResponse.json({
    q,
    items: [],
    total: 0,
  });
};
