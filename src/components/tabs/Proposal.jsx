import { MonoLabel, Badge } from '../Primitives';

export default function Proposal({ data, accentColor }) {
  const { executiveSummary, valueProps, pricingRecommendation, callToAction } = data;

  return (
    <div>
      {/* Exec summary */}
      <div
        className="card reveal-1"
        style={{
          marginBottom: 13,
          background: '#0e1209',
          border: '1px solid #1e2e14',
        }}
      >
        <MonoLabel color="var(--green)">EXECUTIVE SUMMARY</MonoLabel>
        <p style={{ color: 'var(--text-mid)', lineHeight: 1.8, fontSize: 14 }}>
          {executiveSummary}
        </p>
      </div>

      {/* Value props */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 13 }}>
        {valueProps?.map((vp, i) => (
          <div key={i} className="card reveal-2">
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span
                className="font-display"
                style={{
                  fontSize: 26,
                  fontWeight: 800,
                  color: '#1c1f2e',
                  flexShrink: 0,
                  lineHeight: 1,
                  userSelect: 'none',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div style={{ flex: 1 }}>
                <p
                  className="font-display"
                  style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-hi)', marginBottom: 4 }}
                >
                  {vp.title}
                </p>
                <p style={{ fontSize: 13, color: 'var(--text-lo)', lineHeight: 1.65, marginBottom: 8 }}>
                  {vp.description}
                </p>
                <Badge
                  style={{
                    background: '#0c1a10',
                    color: 'var(--green)',
                    border: 'color-mix(in srgb, var(--green) 30%, transparent)',
                    borderWidth: 1,
                    borderStyle: 'solid',
                  }}
                >
                  ROI: {vp.roi}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pricing + CTA */}
      <div className="grid-2">
        <div className="card reveal-3">
          <MonoLabel color={accentColor}>PRICING STRATEGY</MonoLabel>
          <p style={{ fontSize: 13, color: '#8a8798', lineHeight: 1.7 }}>{pricingRecommendation}</p>
        </div>
        <div
          className="card reveal-3"
          style={{ background: '#110e06', border: '1px solid #332a10' }}
        >
          <MonoLabel color={accentColor}>CALL TO ACTION</MonoLabel>
          <p style={{ fontSize: 13, color: accentColor, lineHeight: 1.7 }}>{callToAction}</p>
        </div>
      </div>
    </div>
  );
}
