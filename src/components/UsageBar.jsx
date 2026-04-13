import { TIERS } from '../constants';

export default function UsageBar({ tier, uses, max, onUpgrade }) {
  const tierInfo = TIERS[tier] || TIERS.FREE;
  const limit = max || tierInfo.max;
  const isUnlimited = limit === Infinity || limit >= 9999;
  const pct = isUnlimited ? 0 : Math.min(1, uses / limit);
  const remaining = isUnlimited ? Infinity : Math.max(0, limit - uses);
  const nearLimit = !isUnlimited && remaining <= 1;
  const atLimit = !isUnlimited && remaining === 0;

  const barColor =
    tier === 'AGENCY' ? '#c9a84c' :
    tier === 'PRO'    ? '#3dab7a' :
    pct >= 0.8        ? 'var(--red)' : 'var(--ac)';

  return (
    <div
      className="card reveal-1"
      style={{
        marginBottom: 22,
        border: `1px solid ${atLimit ? 'color-mix(in srgb, var(--red) 35%, transparent)' : 'var(--border-2)'}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span className="font-mono" style={{ fontSize: 10, color: atLimit ? 'var(--red)' : barColor, letterSpacing: '.1em' }}>
          {tier} TIER USAGE
        </span>
        <span className="font-mono" style={{ fontSize: 10, color: atLimit ? 'var(--red)' : 'var(--text-lo)' }}>
          {uses} / {isUnlimited ? '∞' : limit} BRIEFS
        </span>
      </div>

      <div className="progress-track" style={{ marginBottom: nearLimit || tier !== 'FREE' ? 10 : 0 }}>
        <div
          className="progress-fill"
          style={{
            width: isUnlimited ? '100%' : `${pct * 100}%`,
            background: barColor,
            opacity: isUnlimited ? 0.3 : 1,
          }}
        />
      </div>

      {nearLimit && tier === 'FREE' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--red)' }}>
            {atLimit ? 'Limit reached — upgrade to continue' : `${remaining} brief remaining on free tier`}
          </span>
          <button
            className="btn"
            onClick={onUpgrade}
            style={{ background: 'var(--ac)', color: '#0b0d12', padding: '5px 14px', borderRadius: 'var(--radius-sm)', fontSize: 10 }}
          >
            UPGRADE →
          </button>
        </div>
      )}

      {tier === 'PRO' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
            {remaining > 0 ? `${remaining} briefs left this month` : 'Monthly limit reached — upgrade for unlimited'}
          </span>
          {atLimit && (
            <button
              className="btn"
              onClick={onUpgrade}
              style={{ background: '#c9a84c', color: '#0b0d12', padding: '5px 14px', borderRadius: 'var(--radius-sm)', fontSize: 10 }}
            >
              GO AGENCY →
            </button>
          )}
        </div>
      )}

      {tier === 'AGENCY' && (
        <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>Unlimited briefs · white-label active</span>
      )}
    </div>
  );
}
