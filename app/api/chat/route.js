import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getBrief, getChatHistory, saveChatHistory } from '../../../lib/db';

const SYSTEM_PROMPT = `You are a B2B sales coach embedded inside PitchMind.
You have access to a specific sales intelligence brief for a prospect.
Answer questions about the prospect, help craft messaging, suggest objection handling,
and provide actionable sales advice — all grounded in the brief provided.
Be concise, specific, and direct. No generic advice. Always tie answers back to the specific prospect.`;

export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { briefId, message, history = [] } = await req.json();
    if (!briefId || !message) {
      return NextResponse.json({ error: 'briefId and message are required' }, { status: 400 });
    }

    const brief = await getBrief(userId, briefId);
    if (!brief) return NextResponse.json({ error: 'Brief not found' }, { status: 404 });

    const briefContext = JSON.stringify(brief.result, null, 2);
    const formContext = brief.form_data
      ? `Seller: ${brief.form_data.seller} | Product: ${brief.form_data.product || 'unknown'} | Prospect: ${brief.form_data.prospect}`
      : '';

    const messages = [
      {
        role: 'system',
        content: `${SYSTEM_PROMPT}\n\n--- SALES BRIEF CONTEXT ---\n${formContext}\n\n${briefContext}\n--- END BRIEF ---`,
      },
      ...history.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = '';
        try {
          const completion = await client.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages,
            temperature: 0.4,
            stream: true,
          });

          for await (const chunk of completion) {
            const delta = chunk.choices[0]?.delta?.content || '';
            if (delta) {
              fullResponse += delta;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`));
            }
          }

          // Save updated chat history
          const updatedHistory = [
            ...history,
            { role: 'user', content: message },
            { role: 'assistant', content: fullResponse },
          ];
          await saveChatHistory(userId, briefId, updatedHistory);

          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
        } catch (err) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: err.message })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
