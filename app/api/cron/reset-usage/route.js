import { NextResponse } from 'next/server';
import { createServerClient } from '../../../../lib/supabase';

function cronAuth(req) {
  const auth = req.headers.get('authorization');
  return auth === `Bearer ${process.env.CRON_SECRET}`;
}

// Runs on the 1st of each month — cleans up stale usage rows from prior months
export async function GET(req) {
  if (!cronAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sb = createServerClient();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { error, count } = await sb
    .from('usage')
    .delete({ count: 'exact' })
    .neq('month', currentMonth);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: count, currentMonth });
}
