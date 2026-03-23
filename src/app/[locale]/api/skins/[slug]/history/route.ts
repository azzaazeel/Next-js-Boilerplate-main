import { NextResponse } from 'next/server';

/**
 * Stub: price history for a skin variant. Connect to DB or backend later.
 * @param _request
 * @param props
 * @param props.params
 */
export const GET = async (
  _request: Request,
  props: { params: Promise<{ slug: string }> },
) => {
  const { slug } = await props.params;
  return NextResponse.json({
    slug,
    history: [],
  });
};
