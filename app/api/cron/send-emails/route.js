import { NextResponse } from 'next/server';
import sgMail from '@sendgrid/mail';
import { getPendingEmailSequences, updateSequenceEmails } from '../../../../lib/db';

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

function cronAuth(req) {
  const auth = req.headers.get('authorization');
  return auth === `Bearer ${process.env.CRON_SECRET}`;
}

export async function GET(req) {
  if (!cronAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sequences = await getPendingEmailSequences();
  const fromEmail = process.env.SENDGRID_FROM_EMAIL;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
  const now = new Date();
  const sent = [];

  for (const seq of sequences) {
    const emails = [...seq.emails];
    let updated = false;

    for (let i = 1; i < emails.length; i++) {
      const email = emails[i];
      if (email.sent_at) continue;
      if (!email.scheduled_for) continue;

      const scheduledDate = new Date(email.scheduled_for);
      if (scheduledDate > now) continue;

      const token = Buffer.from(`${seq.id}:${i}`).toString('base64url');
      const html = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; color: #222; line-height: 1.6;">
          ${email.body.split('\n').map((line) => `<p style="margin: 0 0 12px;">${line}</p>`).join('')}
          <img src="${appUrl}/api/email/track/${token}" width="1" height="1" style="display:none" />
        </div>
      `;

      try {
        await sgMail.send({
          to: seq.prospect_email,
          from: fromEmail,
          subject: email.subject,
          text: email.body,
          html,
        });
        emails[i] = { ...email, sent_at: now.toISOString() };
        updated = true;
        sent.push({ sequenceId: seq.id, emailIndex: i, day: email.day });
      } catch (err) {
        console.error(`Failed to send email ${i} for sequence ${seq.id}:`, err.message);
      }
    }

    if (updated) {
      await updateSequenceEmails(seq.id, emails);
    }

    // Mark completed if all emails sent
    const allSent = emails.every((e) => e.sent_at);
    if (allSent) {
      const { createServerClient } = await import('../../../../lib/supabase');
      const sb = createServerClient();
      await sb.from('email_sequences').update({ status: 'completed' }).eq('id', seq.id);
    }
  }

  return NextResponse.json({ processed: sequences.length, sent: sent.length, details: sent });
}
