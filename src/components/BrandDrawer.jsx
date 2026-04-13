import { PALETTES, TIERS } from '../constants';

export default function BrandDrawer({ brand, setBrand, open, onClose }) {
  const tierInfo = TIERS[brand.tier];

  return (
    <>
      {/* Overlay */}
      {open && (
        <div className="drawer-overlay" onClick={onClose} />
      )}

      {/* Drawer panel */}
      <div className={`drawer${open ? ' open' : ''}`} role="dialog" aria-modal="true">
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
          }}
        >
          <p
            className="font-mono"
            style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.1em' }}
          >
            WHITE-LABEL SETTINGS
          </p>
          <button
            className="btn"
            onClick={onClose}
            style={{ background: 'none', color: 'var(--text-lo)', fontSize: 20, padding: 0 }}
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        {/* Brand name */}
        <div style={{ marginBottom: 20 }}>
          <label className="label">BRAND NAME</label>
          <input
            className="input"
            value={brand.name}
            onChange={(e) => setBrand((b) => ({ ...b, name: e.target.value }))}
            placeholder="Your Company"
          />
        </div>

        {/* Accent palette */}
        <div style={{ marginBottom: 20 }}>
          <label className="label" style={{ marginBottom: 10 }}>ACCENT COLOR</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
            {PALETTES.map((p) => (
              <div
                key={p.name}
                title={p.name}
                className={`swatch${brand.pal.name === p.name ? ' selected' : ''}`}
                style={{ background: p.accent }}
                onClick={() => setBrand((b) => ({ ...b, pal: p }))}
              />
            ))}
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 7 }}>
            {brand.pal.name} · {brand.pal.accent}
          </p>
        </div>

        {/* Tier simulation */}
        <div style={{ marginBottom: 20 }}>
          <label className="label" style={{ marginBottom: 10 }}>TIER SIMULATION</label>
          <div style={{ display: 'flex', gap: 6 }}>
            {Object.entries(TIERS).map(([key, info]) => (
              <button
                key={key}
                className="btn"
                onClick={() => setBrand((b) => ({ ...b, tier: key }))}
                style={{
                  flex: 1,
                  background: brand.tier === key ? info.color : '#13151e',
                  color: brand.tier === key ? '#0b0d12' : info.color,
                  border: `1px solid color-mix(in srgb, ${info.color} 35%, transparent)`,
                  padding: '7px 0',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 10,
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        {/* "Powered by" toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 16px',
            background: 'var(--bg-card-2)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-2)',
            marginBottom: 20,
            cursor: 'pointer',
          }}
          onClick={() => setBrand((b) => ({ ...b, powered: !b.powered }))}
        >
          <button
            className="toggle"
            style={{ background: brand.powered ? 'var(--ac)' : 'var(--border-2)' }}
            aria-checked={brand.powered}
            role="switch"
          >
            <div className="toggle-dot" style={{ left: brand.powered ? 19 : 3 }} />
          </button>
          <span style={{ fontSize: 12, color: 'var(--text-lo)', userSelect: 'none' }}>
            "Powered by" footer
          </span>
        </div>

        {/* Live preview */}
        <div
          style={{
            padding: '14px 16px',
            background: 'var(--bg-card-2)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-2)',
            marginBottom: 20,
          }}
        >
          <p
            className="font-mono"
            style={{ fontSize: 9, color: 'var(--text-dim)', letterSpacing: '.1em', marginBottom: 10 }}
          >
            LIVE PREVIEW
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 6,
                background: 'var(--ac)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <span
                className="font-display"
                style={{ color: '#0b0d12', fontWeight: 800, fontSize: 11 }}
              >
                {(brand.name[0] || 'P').toUpperCase()}
              </span>
            </div>
            <span
              className="font-display"
              style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-hi)' }}
            >
              {brand.name || 'Your Brand'}
            </span>
            <span
              className="badge"
              style={{
                background: '#1a1d26',
                color: tierInfo.color,
                border: `1px solid color-mix(in srgb, ${tierInfo.color} 30%, transparent)`,
                fontSize: 8,
              }}
            >
              {brand.tier}
            </span>
          </div>
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.65 }}>
          Agency license includes full source, custom domain deploy, and brand removal.{' '}
          Contact <span style={{ color: 'var(--text-dim)' }}>hello@pitchmind.com</span>
        </p>
      </div>
    </>
  );
}
