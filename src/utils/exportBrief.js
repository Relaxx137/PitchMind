/**
 * Serialises a brief result to a plain-text string suitable for clipboard
 * or file download.
 */
export function buildExportText({ result, form, brandName, tier, powered }) {
  const { intelligenceBrief: ib, painPoints: pp, proposal: pr, competitorBattleCard: bc, followUpSequence: fs } = result;

  const lines = [
    `═══ ${brandName.toUpperCase()} INTELLIGENCE BRIEF ═══`,
    `Prospect: ${form.prospect}  ·  Seller: ${form.seller}  ·  ${new Date().toLocaleDateString()}`,
    `Tier: ${tier}`,
    '',
    '── COMPANY SNAPSHOT',
    ib.companySnapshot,
    '',
    '── BUYING MOTIVATION',
    ib.buyingMotivation,
    '',
    '── RECENT SIGNALS',
    ...ib.recentSignals.map((s, i) => `  ${i + 1}. ${s}`),
    '',
    '── DECISION MAKERS',
    `  ${ib.decisionMakers.join(' · ')}`,
    '',
    '── WATCHOUT',
    `  ${ib.watchouts}`,
    '',
    '── PAIN POINTS',
    ...pp.map(p => `  [${p.severity.toUpperCase()}] ${p.title}\n     ${p.description}`),
    '',
    '── EXECUTIVE SUMMARY',
    pr.executiveSummary,
    '',
    '── VALUE PROPOSITIONS',
    ...pr.valueProps.map(v => `  • ${v.title}\n    ${v.description}\n    ROI: ${v.roi}`),
    '',
    '── PRICING STRATEGY',
    pr.pricingRecommendation,
    '',
    '── CALL TO ACTION',
    pr.callToAction,
    '',
    '── BATTLE CARD',
    `  Competitors : ${bc.likelyCompetitors.join(', ')}`,
    `  Strengths   : ${bc.ourStrengths.join(' | ')}`,
    `  Weaknesses  : ${bc.theirWeaknesses.join(' | ')}`,
    `  Winning Moves: ${bc.winningMoves.join(' | ')}`,
    `  Minefields  : ${bc.minefields.join(' | ')}`,
    '',
    '── EMAIL SEQUENCE',
    ...fs.map(e => `  [${e.timing}]\n  Subject: ${e.subject}\n  ${e.body}`),
  ];

  if (powered) lines.push('', '', `Powered by PitchMind · pitchmind.com`);

  return lines.join('\n');
}

/** Copies text to clipboard, returns true on success */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback for non-HTTPS or restricted contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

/** Triggers a .txt file download */
export function downloadAsFile(text, filename = 'pitchmind-brief.txt') {
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
