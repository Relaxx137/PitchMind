/**
 * Groq Tool Use schema for structured sales intelligence output.
 * Using Tool Use instead of raw JSON parsing ensures reliable, validated output.
 */
export const SALES_INTEL_TOOL = {
  type: 'function',
  function: {
    name: 'generate_sales_intelligence',
    description:
      'Generates a complete B2B sales intelligence package including company brief, pain points, proposal, battle card, and email sequence.',
    parameters: {
      type: 'object',
      required: [
        'intelligenceBrief',
        'painPoints',
        'proposal',
        'competitorBattleCard',
        'followUpSequence',
      ],
      properties: {
        intelligenceBrief: {
          type: 'object',
          required: ['companySnapshot', 'recentSignals', 'buyingMotivation', 'decisionMakers', 'watchouts'],
          properties: {
            companySnapshot: {
              type: 'string',
              description: '2-3 sentence overview of the prospect company',
            },
            recentSignals: {
              type: 'array',
              items: { type: 'string' },
              description: '3 recent buying signals or market indicators',
            },
            buyingMotivation: {
              type: 'string',
              description: 'Why the prospect would buy now — 1-2 sentences',
            },
            decisionMakers: {
              type: 'array',
              items: { type: 'string' },
              description: '3 key decision-maker roles',
            },
            watchouts: {
              type: 'string',
              description: 'Key objection or risk — 1 sentence',
            },
          },
        },
        painPoints: {
          type: 'array',
          items: {
            type: 'object',
            required: ['title', 'description', 'severity'],
            properties: {
              title: { type: 'string', description: 'Short pain point title' },
              description: { type: 'string', description: '2 sentence description' },
              severity: {
                type: 'string',
                enum: ['High', 'Medium', 'Low'],
                description: 'Severity level',
              },
            },
          },
          description: '3 pain points ranked by severity',
        },
        proposal: {
          type: 'object',
          required: ['executiveSummary', 'valueProps', 'pricingRecommendation', 'callToAction'],
          properties: {
            executiveSummary: {
              type: 'string',
              description: '3-4 sentence personalized pitch',
            },
            valueProps: {
              type: 'array',
              items: {
                type: 'object',
                required: ['title', 'description', 'roi'],
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string', description: 'How the seller solves this' },
                  roi: { type: 'string', description: 'Impact metric' },
                },
              },
              description: '3 value propositions',
            },
            pricingRecommendation: {
              type: 'string',
              description: 'Pricing strategy and rationale — 2 sentences',
            },
            callToAction: {
              type: 'string',
              description: 'Specific compelling next step — 1 sentence',
            },
          },
        },
        competitorBattleCard: {
          type: 'object',
          required: ['likelyCompetitors', 'ourStrengths', 'theirWeaknesses', 'winningMoves', 'minefields'],
          properties: {
            likelyCompetitors: {
              type: 'array',
              items: { type: 'string' },
              description: '3 likely competitors',
            },
            ourStrengths: {
              type: 'array',
              items: { type: 'string' },
              description: '3 competitive strengths of the seller',
            },
            theirWeaknesses: {
              type: 'array',
              items: { type: 'string' },
              description: '3 competitor weaknesses',
            },
            winningMoves: {
              type: 'array',
              items: { type: 'string' },
              description: '3 tactical winning moves',
            },
            minefields: {
              type: 'array',
              items: { type: 'string' },
              description: '3 things to avoid',
            },
          },
        },
        followUpSequence: {
          type: 'array',
          items: {
            type: 'object',
            required: ['timing', 'subject', 'body'],
            properties: {
              timing: { type: 'string', description: 'E.g. "Day 1 — Initial Outreach"' },
              subject: { type: 'string', description: 'Email subject line' },
              body: { type: 'string', description: '2-3 sentence email body' },
            },
          },
          description: '3-email follow-up sequence',
        },
      },
    },
  },
};
