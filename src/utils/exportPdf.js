/**
 * PDF export utility using html2pdf.js
 * Generates a branded, styled PDF of the sales intelligence brief.
 */

export async function exportAsPdf({ result, form, brandName, accentColor, powered }) {
  // Dynamic import to avoid SSR issues
  const html2pdf = (await import('html2pdf.js')).default;

  const { intelligenceBrief: ib, painPoints: pp, proposal: pr, competitorBattleCard: bc, followUpSequence: fs } = result;

  const html = `
    <div style="font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; color: #e2dfd6; background: #0b0d12; padding: 40px; max-width: 700px;">
      <!-- Header -->
      <div style="border-bottom: 2px solid ${accentColor}; padding-bottom: 20px; margin-bottom: 30px;">
        <h1 style="font-size: 24px; font-weight: 800; margin: 0 0 6px; color: #e2dfd6;">
          ${brandName} Intelligence Brief
        </h1>
        <p style="font-size: 12px; color: #6a6d7e; margin: 0;">
          Prospect: ${form.prospect} · Seller: ${form.seller} · ${new Date().toLocaleDateString()}
        </p>
      </div>

      <!-- Company Snapshot -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 8px; text-transform: uppercase;">
          Company Snapshot
        </h2>
        <p style="font-size: 13px; line-height: 1.7; color: #c8c4ba;">${ib.companySnapshot}</p>
      </div>

      <!-- Buying Motivation -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: #3d9e72; margin: 0 0 8px; text-transform: uppercase;">
          Buying Motivation
        </h2>
        <p style="font-size: 13px; line-height: 1.7; color: #c8c4ba;">${ib.buyingMotivation}</p>
      </div>

      <!-- Signals -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 8px; text-transform: uppercase;">
          Recent Signals
        </h2>
        ${ib.recentSignals.map((s, i) => `<p style="font-size: 12px; color: #6a6d7e; margin: 0 0 4px;">
          <span style="color: ${accentColor}; margin-right: 8px;">${String(i + 1).padStart(2, '0')}</span>${s}
        </p>`).join('')}
      </div>

      <!-- Decision Makers -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 8px; text-transform: uppercase;">
          Decision Makers
        </h2>
        <p style="font-size: 12px; color: #6a6d7e;">${ib.decisionMakers.join(' · ')}</p>
      </div>

      <!-- Watchout -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: #d9503a; margin: 0 0 8px; text-transform: uppercase;">
          Watchout
        </h2>
        <p style="font-size: 13px; line-height: 1.7; color: #c8c4ba;">${ib.watchouts}</p>
      </div>

      <hr style="border: none; border-top: 1px solid #1c1f2e; margin: 24px 0;" />

      <!-- Pain Points -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 12px; text-transform: uppercase;">
          Pain Points
        </h2>
        ${pp.map((p) => {
          const sevColor = p.severity === 'High' ? '#d9503a' : p.severity === 'Medium' ? '#c9a84c' : '#3d9e72';
          return `<div style="margin-bottom: 12px; padding-left: 12px; border-left: 3px solid ${sevColor};">
            <p style="font-size: 13px; font-weight: 600; color: #e2dfd6; margin: 0 0 2px;">
              ${p.title}
              <span style="font-size: 10px; color: ${sevColor}; margin-left: 8px; font-weight: 400;">[${p.severity.toUpperCase()}]</span>
            </p>
            <p style="font-size: 12px; color: #6a6d7e; line-height: 1.6; margin: 0;">${p.description}</p>
          </div>`;
        }).join('')}
      </div>

      <hr style="border: none; border-top: 1px solid #1c1f2e; margin: 24px 0;" />

      <!-- Executive Summary -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: #3d9e72; margin: 0 0 8px; text-transform: uppercase;">
          Executive Summary
        </h2>
        <p style="font-size: 13px; line-height: 1.7; color: #c8c4ba;">${pr.executiveSummary}</p>
      </div>

      <!-- Value Props -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 12px; text-transform: uppercase;">
          Value Propositions
        </h2>
        ${pr.valueProps.map((v, i) => `<div style="margin-bottom: 12px;">
          <p style="font-size: 13px; font-weight: 600; color: #e2dfd6; margin: 0 0 2px;">
            <span style="color: #1c1f2e; margin-right: 8px;">${String(i + 1).padStart(2, '0')}</span>
            ${v.title}
          </p>
          <p style="font-size: 12px; color: #6a6d7e; line-height: 1.6; margin: 0 0 4px;">${v.description}</p>
          <p style="font-size: 10px; color: #3d9e72; margin: 0;">ROI: ${v.roi}</p>
        </div>`).join('')}
      </div>

      <!-- Pricing + CTA -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 8px; text-transform: uppercase;">
          Pricing Strategy
        </h2>
        <p style="font-size: 12px; color: #6a6d7e; line-height: 1.6;">${pr.pricingRecommendation}</p>
      </div>
      <div style="margin-bottom: 24px; padding: 12px; background: #110e06; border: 1px solid #332a10; border-radius: 6px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 8px; text-transform: uppercase;">
          Call to Action
        </h2>
        <p style="font-size: 13px; color: ${accentColor}; line-height: 1.6;">${pr.callToAction}</p>
      </div>

      <hr style="border: none; border-top: 1px solid #1c1f2e; margin: 24px 0;" />

      <!-- Battle Card -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: #d9503a; margin: 0 0 8px; text-transform: uppercase;">
          Competitor Battle Card
        </h2>
        <p style="font-size: 12px; color: #d9503a; margin: 0 0 12px;">Competitors: ${bc.likelyCompetitors.join(', ')}</p>
        <div style="display: flex; gap: 16px;">
          <div style="flex: 1;">
            <p style="font-size: 10px; color: #3d9e72; letter-spacing: 1px; margin: 0 0 6px;">OUR STRENGTHS</p>
            ${bc.ourStrengths.map((s) => `<p style="font-size: 12px; color: #6a6d7e; margin: 0 0 4px;">+ ${s}</p>`).join('')}
          </div>
          <div style="flex: 1;">
            <p style="font-size: 10px; color: #d9503a; letter-spacing: 1px; margin: 0 0 6px;">THEIR WEAKNESSES</p>
            ${bc.theirWeaknesses.map((w) => `<p style="font-size: 12px; color: #6a6d7e; margin: 0 0 4px;">− ${w}</p>`).join('')}
          </div>
        </div>
      </div>

      <hr style="border: none; border-top: 1px solid #1c1f2e; margin: 24px 0;" />

      <!-- Email Sequence -->
      <div style="margin-bottom: 24px;">
        <h2 style="font-size: 11px; letter-spacing: 2px; color: ${accentColor}; margin: 0 0 12px; text-transform: uppercase;">
          Follow-Up Email Sequence
        </h2>
        ${fs.map((e) => `<div style="margin-bottom: 16px; padding: 12px; background: #0e1018; border: 1px solid #1c1f2e; border-radius: 6px;">
          <p style="font-size: 10px; color: ${accentColor}; margin: 0 0 6px; letter-spacing: 1px;">${e.timing}</p>
          <p style="font-size: 12px; font-weight: 600; color: #e2dfd6; margin: 0 0 6px;">Subject: ${e.subject}</p>
          <p style="font-size: 12px; color: #6a6d7e; line-height: 1.7; margin: 0;">${e.body}</p>
        </div>`).join('')}
      </div>

      ${powered ? `<p style="font-size: 10px; color: #1e2132; text-align: center; margin-top: 32px;">Powered by PitchMind · pitchmind.com</p>` : ''}
    </div>
  `;

  const element = document.createElement('div');
  element.innerHTML = html;
  document.body.appendChild(element);

  const opt = {
    margin: 0,
    filename: `pitchmind-${(form.prospect || 'brief').toLowerCase().replace(/\s+/g, '-')}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      backgroundColor: '#0b0d12',
      useCORS: true,
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  try {
    await html2pdf().set(opt).from(element).save();
  } finally {
    // Always remove the element, even if export throws
    if (element.parentNode) document.body.removeChild(element);
  }
}
