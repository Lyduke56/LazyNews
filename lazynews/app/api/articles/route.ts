import { NextRequest, NextResponse } from 'next/server';
import { getArticles } from '@/lib/articles';

export async function GET(req: NextRequest) {
  const force = req.nextUrl.searchParams.get('force') === '1';

  try {
    const { entry: { articles, fetchedAt }, source } = await getArticles(force);

    if (articles.length === 0) {
      return NextResponse.json({ error: 'No articles could be fetched.' }, { status: 503 });
    }

    return NextResponse.json(
      { articles, fetchedAt, fromCache: source !== 'scrape', source },
      {
        headers: {
          'Cache-Control': force ? 'no-store' : 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (err) {
    console.error('[api/articles]', err);
    return NextResponse.json({ error: 'Failed to fetch articles.' }, { status: 500 });
  }
}
