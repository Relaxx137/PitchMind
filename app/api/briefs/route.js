import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getUserBriefs } from '../../../lib/db';

export const dynamic = 'force-dynamic';

/**
 * GET /api/briefs
 * Returns the user's brief history.
 */
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const briefs = await getUserBriefs(userId);
    return NextResponse.json({ briefs });
  } catch (err) {
    console.error('Briefs API error:', err);
    return NextResponse.json({ briefs: [] });
  }
}
