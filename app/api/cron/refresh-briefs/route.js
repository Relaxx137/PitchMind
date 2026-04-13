import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { getBriefsToRefresh, updateBriefIntel } from '../../../../lib/db';
import { executeSearchWeb } from '../../generate/agentTools';

function cronAuth(req) {
  const auth = req.headers.get('authorization');
  return auth === `Bearer ${process.env.CRON_SECRET}`;
}

function calcHeatScore(signals) {
  let score = 30; // base
  for (const s of signals) {
    const text = s.toLowerCase();
    if (text.includes('funding') || text.includes('raised') || text.includes('series')) score += 25;
    else if (text.includes('hiring') || text.includes('expanding') || text.includes('growth')) score += 15;
    else if (text.includes('launch') || text.includes('partnership') || text.includes('acquisition')) score += 20;
    else if (text.includes('layoff') || text.includes('downsizing') || text.includes('restructur')) score -= 15;
  }
  return Math.max(0, Math.min(100, score));
}

export async function GET(req) {
  if (!cronAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const briefs = await getBriefsToRefresh(15);
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const results = [];

  for (const brief of briefs) {
    try {
      const prospect = brief.form_data?.prospect || '';
      if (!prospect) continue;

      // Search for recent news on the prospect
      const newsQuery = `${prospect} news funding hiring 2026`;
      const searchResult = await executeSearchWeb(newsQuery);
      const parsed = JSON.parse(searchResult);

      // Ask the AI to extract buying signals from search results
      const completion = await client.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'Extract 3 concise buying signals from these search results. Each signal should be 1 sentence max. Return as a JSON array of strings. Only return the JSON array, nothing else.',
          },
          {
            role: 'user',
            content: JSON.stringify(parsed.slice(0, 3)),
          },
        ],
        temperature: 0.1,
      });

      let signals = [];
      try {
        const content = completion.choices[0]?.message?.content || '[]';
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) signals = JSON.parse(jsonMatch[0]);
      } catch {
        signals = parsed.slice(0, 3).map((r) => r.snippet || r.title).filter(Boolean);
      }

      const heatScore = calcHeatScore(signals);
      await updateBriefIntel(brief.id, signals, heatScore);
      results.push({ briefId: brief.id, prospect, heatScore, signals: signals.length });
    } catch (err) {
      console.error(`Failed to refresh brief ${brief.id}:`, err.message);
    }
  }

  return NextResponse.json({ refreshed: results.length, results });
}
