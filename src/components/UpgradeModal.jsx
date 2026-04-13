import { useState } from 'react';

const PLANS = [
  {
    key: 'PRO',
    label: 'PRO — $49/mo',
    description: '50 briefs, all tabs, PDF export, brief history',
    color: '#3dab7a',
  },
  {
    key: 'AGENCY',
    label: 'AGENCY — $199/mo',
    description: 'Unlimited · white-label license · reseller rights',
    color: '#c9a84c',
  },
];

export default function UpgradeModal({ accentColor, onClose }) {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async (plan) => {
    setLoading(true);
    const timeout = setTimeout(() => {
      setLoading(false);
      alert('Request timed out. Please try again.');
    }, 10000);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      clearTimeout(timeout);
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Checkout unavailable — please try again or contact support.');
        onClose();
      }
    } catch (err) {
      clearTimeout(timeout);
      console.error('Checkout error:', err);
      alert('Upgrade failed — please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        style={{
          border: `1px solid color-mix(in srgb, ${accentColor} 25%, transparent)`,
        }}
      >
        <p
          className="font-mono"
          style={{ fontSize: 9, color: accentColor, letterSpacing: '.12em', marginBottom: 16 }}
        >
          FREE TIER LIMIT REACHED
        </p>

        <p
          className="font-display"
          style={{ fontSize: 21, fontWeight: 700, lineHeight: 1.3, marginBottom: 12 }}
        >
          Upgrade to keep generating
        </p>

        <p style={{ fontSize: 13, color: 'var(--text-lo)', lineHeight: 1.7, marginBottom: 24 }}>
          You've used all 5 free briefs. Upgrade to PRO for 50 briefs/mo, or AGENCY for
          unlimited white-label use.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {PLANS.map((plan) => (
            <div
              key={plan.key}
              style={{
                background: 'var(--bg-card-2)',
                border: `1px solid color-mix(in srgb, ${plan.color} 25%, transparent)`,
                borderRadius: 'var(--radius-md)',
                padding: '14px 16px',
                cursor: 'pointer',
                transition: 'all .15s',
              }}
              onClick={() => !loading && handleUpgrade(plan.key)}
            >
              <p
                className="font-display"
                style={{ fontWeight: 700, fontSize: 13, color: plan.color, marginBottom: 4 }}
              >
                {plan.label}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-lo)' }}>{plan.description}</p>
            </div>
          ))}
        </div>

        <button
          className="btn"
          onClick={onClose}
          style={{
            background: 'transparent',
            color: 'var(--text-dim)',
            border: '1px solid var(--border-2)',
            width: '100%',
            padding: '11px',
            borderRadius: 'var(--radius-sm)',
            fontSize: 11,
          }}
        >
          MAYBE LATER
        </button>

        <p
          style={{ fontSize: 11, color: 'var(--text-faint)', textAlign: 'center', marginTop: 12 }}
        >
          Contact hello@pitchmind.com for AGENCY pricing
        </p>
      </div>
    </div>
  );
}
