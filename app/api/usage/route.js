import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { ensureUser, getUserTier, getUserUsage } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const TIER_LIMITS = {
  FREE: 5,
  PRO: 50,
  AGENCY: Infinity,
};

/**
 * GET /api/usage
 * Returns the current user's usage, tier, and limit.
 */
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureUser(userId);
    const tier = await getUserTier(userId);
    const usage = await getUserUsage(userId);
    const limit = TIER_LIMITS[tier] || TIER_LIMITS.FREE;

    return NextResponse.json({ usage, tier, limit });
  } catch (err) {
    console.error('Usage API error:', err);
    return NextResponse.json({ usage: 0, tier: 'FREE', limit: 5 });
  }
}
