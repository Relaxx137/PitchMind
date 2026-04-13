import { NextResponse } from 'next/server';
import { getSequenceById, updateSequenceEmails } from '../../../../../lib/db';

// 1x1 transparent GIF
const PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

export async function GET(req, { params }) {
  try {
    const { token } = params;
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [sequenceId, indexStr] = decoded.split(':');
    const emailIndex = parseInt(indexStr, 10);

    if (sequenceId && !isNaN(emailIndex)) {
      const sequence = await getSequenceById(sequenceId);
      if (sequence && sequence.emails?.[emailIndex] && !sequence.emails[emailIndex].opened_at) {
        const updated = [...sequence.emails];
        updated[emailIndex] = { ...updated[emailIndex], opened_at: new Date().toISOString() };
        await updateSequenceEmails(sequenceId, updated);
      }
    }
  } catch {
    // Silently fail — never break email delivery over tracking errors
  }

  return new Response(PIXEL, {
    headers: {
      'Content-Type': 'image/gif',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
