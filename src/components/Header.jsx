import { TIERS } from '../constants';

export default function Header({ brand, onOpenDrawer }) {
  const tierInfo = TIERS[brand.tier];

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottom: '1px solid #181b2a',
        paddingBottom: 24,
        marginBottom: 28,
      }}
    >
      <div>
        {/* Logo row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: 'var(--ac)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 18px color-mix(in srgb, var(--ac) 30%, transparent)',
              flexShrink: 0,
            }}
          >
            <span
              className="font-display"
              style={{ color: '#0b0d12', fontWeight: 800, fontSize: 13 }}
            >
              {(brand.name[0] || 'P').toUpperCase()}
            </span>
          </div>

          <span
            className="font-display"
            style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-.02em' }}
          >
            {brand.name || 'PitchMind'}
          </span>

          <span
            className="badge"
            style={{
              background: `color-mix(in srgb, ${tierInfo.color} 12%, transparent)`,
              color: tierInfo.color,
              border: `1px solid color-mix(in srgb, ${tierInfo.color} 35%, transparent)`,
              fontSize: 9,
            }}
          >
            {brand.tier}
          </span>
        </div>

        {/* Tagline */}
        <p
          style={{
            color: 'var(--text-dim)',
            fontSize: 13,
            fontWeight: 300,
            maxWidth: 460,
            lineHeight: 1.65,
          }}
        >
          AI prospect intelligence → personalized proposal, competitor battle card + email sequence.
        </p>
      </div>

      {/* Brand settings button */}
      <button
        className="btn"
        onClick={onOpenDrawer}
        style={{
          background: 'var(--bg-card-2)',
          color: 'var(--text-lo)',
          border: '1px solid var(--border-2)',
          padding: '8px 14px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 10,
          letterSpacing: '.06em',
          flexShrink: 0,
        }}
      >
        ⚙ BRAND
      </button>
    </div>
  );
}
