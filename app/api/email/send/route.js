import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import sgMail from '@sendgrid/mail';
import { getBrief, saveEmailSequence } from '../../../../lib/db';

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

function buildSendGridEmail(to, from, subject, body, trackingToken) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';
  const trackingPixel = trackingToken
    ? `<img src="${appUrl}/api/email/track/${trackingToken}" width="1" height="1" style="display:none" />`
    : '';

  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; color: #222; line-height: 1.6;">
      ${body.split('\n').map((line) => `<p style="margin: 0 0 12px;">${line}</p>`).join('')}
      ${trackingPixel}
    </div>
  `;

  return { to, from, subject, text: body, html };
}

export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { briefId, prospectEmail } = await req.json();
    if (!briefId || !prospectEmail) {
      return NextResponse.json({ error: 'briefId and prospectEmail are required' }, { status: 400 });
    }

    const brief = await getBrief(userId, briefId);
    if (!brief) return NextResponse.json({ error: 'Brief not found' }, { status: 404 });

    const sequence = brief.result?.followUpSequence;
    if (!sequence || sequence.length === 0) {
      return NextResponse.json({ error: 'No email sequence found in this brief' }, { status: 400 });
    }

    const fromEmail = process.env.SENDGRID_FROM_EMAIL;
    const now = new Date();

    // Build email schedule: day 0, 4, 10
    const dayOffsets = [0, 4, 10];
    const emails = sequence.slice(0, 3).map((email, i) => {
      const scheduledDate = new Date(now);
      scheduledDate.setDate(scheduledDate.getDate() + dayOffsets[i]);
      return {
        day: dayOffsets[i],
        subject: email.subject,
        body: email.body,
        timing: email.timing,
        scheduled_for: scheduledDate.toISOString(),
        sent_at: null,
        opened_at: null,
      };
    });

    // Send Day 0 immediately
    const sequenceId = await saveEmailSequence(userId, briefId, prospectEmail, emails);
    const token = Buffer.from(`${sequenceId}:0`).toString('base64url');

    try {
      await sgMail.send(
        buildSendGridEmail(prospectEmail, fromEmail, emails[0].subject, emails[0].body, token)
      );
      emails[0].sent_at = new Date().toISOString();
    } catch (sendErr) {
      console.error('SendGrid error:', sendErr.response?.body || sendErr.message);
      return NextResponse.json({ error: 'Failed to send email. Check SendGrid configuration.' }, { status: 500 });
    }

    // Update Day 0 sent_at in DB
    const { updateSequenceEmails } = await import('../../../../lib/db');
    await updateSequenceEmails(sequenceId, emails);

    return NextResponse.json({
      success: true,
      sequenceId,
      emails: emails.map((e) => ({ day: e.day, subject: e.subject, scheduled_for: e.scheduled_for, sent_at: e.sent_at })),
    });
  } catch (err) {
    console.error('Email send error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
