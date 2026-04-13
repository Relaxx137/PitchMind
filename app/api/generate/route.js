import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { auth } from '@clerk/nextjs/server';
import { ensureUser, getUserTier, getUserUsage, incrementUsage, saveBrief } from '../../../lib/db';
import { SALES_INTEL_TOOL } from './schema';
import { SEARCH_WEB_TOOL, READ_WEBSITE_TOOL, executeSearchWeb, executeReadWebsite } from './agentTools';

const TIER_LIMITS = {
  FREE: 5,
  PRO: 50,
  AGENCY: Infinity,
};

function buildSystemPrompt() {
  return `You are an autonomous B2B sales intelligence agent. 
Your ultimate goal is to generate a complete sales intelligence package by calling the 'generate_sales_intelligence' tool.

The user will provide you with the SELLER and PROSPECT. They might leave PRODUCT, INDUSTRY, and CHALLENGE blank.
If the product offering or the prospect's background is vague or missing entirely, you MUST use the 'search_web' and 'read_website' tools to research them autonomously.
Get the official websites, read their homepages, and figure out what the seller sells and what the prospect does.

Once you are confident you understand both companies, call the 'generate_sales_intelligence' tool with the final brief.
Do NOT call 'generate_sales_intelligence' until you have enough information. If you don't know the exact product being sold, you must search for it.`;
}

/**
 * POST /api/generate
 *
 * Secure server-side API call with:
 * - Clerk auth validation
 * - Server-side tier enforcement
 * - Groq Llama 3 with Agentic Tool Use (Web Scraper)
 * - SSE Streaming (Status Updates)
 */
export async function POST(req) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { seller, product, prospect, industry, challenge } = body;

    if (!seller || !prospect) {
      return NextResponse.json({ error: 'Seller and prospect are required.' }, { status: 400 });
    }

    await ensureUser(userId);
    const tier = await getUserTier(userId);
    const usage = await getUserUsage(userId);
    const limit = TIER_LIMITS[tier] || TIER_LIMITS.FREE;

    if (usage >= limit) {
      return NextResponse.json({
        error: 'Usage limit reached. Upgrade your plan to continue.',
        code: 'LIMIT_REACHED', tier, usage, limit,
      }, { status: 429 });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (type, data) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type, ...data })}\n\n`));
        };

        try {
          sendEvent('status', { text: 'Initializing Autonomous Agent...' });

          const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
          let messages = [
            { role: 'system', content: buildSystemPrompt() },
            { role: 'user', content: `SELLER: ${seller}\nPRODUCT: ${product || 'UNKNOWN'}\nPROSPECT: ${prospect}\nINDUSTRY: ${industry || 'UNKNOWN'}\nCHALLENGE: ${challenge || 'UNKNOWN'}` }
          ];

          let finalResult = null;
          let agentIterations = 0;
          const maxIterations = 6; // Limit loops to prevent infinite agents

          while (agentIterations < maxIterations && !finalResult) {
            agentIterations++;
            sendEvent('status', { text: `Agent Thinking (Step ${agentIterations})...` });

            const response = await client.chat.completions.create({
              model: 'llama-3.3-70b-versatile',
              messages,
              tools: [SALES_INTEL_TOOL, SEARCH_WEB_TOOL, READ_WEBSITE_TOOL],
              tool_choice: 'auto',
              temperature: 0.1,
            });

            const message = response.choices[0]?.message;
            if (!message) break;
            
            messages.push(message); // Append assistant message

            if (message.tool_calls && message.tool_calls.length > 0) {
              const toolCall = message.tool_calls[0];
              const functionName = toolCall.function.name;
              const args = JSON.parse(toolCall.function.arguments || '{}');

              if (functionName === 'generate_sales_intelligence') {
                sendEvent('status', { text: 'Finalizing intelligence package...' });
                finalResult = args;
                break;
              } else if (functionName === 'search_web') {
                sendEvent('status', { text: `Agent Searching Web: "${args.query}"...` });
                const searchResult = await executeSearchWeb(args.query);
                messages.push({ role: 'tool', tool_call_id: toolCall.id, name: functionName, content: searchResult });
              } else if (functionName === 'read_website') {
                sendEvent('status', { text: `Agent Reading: ${args.url}...` });
                const siteData = await executeReadWebsite(args.url);
                messages.push({ role: 'tool', tool_call_id: toolCall.id, name: functionName, content: siteData });
              }
            } else {
              // Agent returned text without calling a tool, prompt it to generate the brief
              messages.push({ role: 'user', content: 'Please call the generate_sales_intelligence tool to return the final format.' });
            }
          }

          if (!finalResult) {
            sendEvent('error', { text: 'Agent failed to generate intelligence brief.' });
            controller.close();
            return;
          }

          const formData = { seller, product, prospect, industry, challenge };
          const [, briefId] = await Promise.all([
            incrementUsage(userId),
            saveBrief(userId, formData, finalResult),
          ]);

          sendEvent('result', { result: finalResult, briefId, usage: usage + 1, limit, tier });

        } catch (err) {
          console.error('Stream generation error:', err);
          sendEvent('error', { text: err.message });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'Connection': 'keep-alive' },
    });

  } catch (err) {
    console.error('Generate API error:', err);
    return NextResponse.json({ error: `Generation failed: ${err.message}` }, { status: 500 });
  }
}
