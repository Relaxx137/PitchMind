'use client';

import { useState, useEffect } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { TIERS } from '../../../src/constants';

const PLAN_DETAILS = {
  FREE: {
    label: 'Free',
    price: '$0/mo',
    color: '#5a5d70',
    desc: '5 briefs per month. All tabs + clipboard export.',
  },
  PRO: {
    label: 'Pro',
    price: '$49/mo',
    color: '#3dab7a',
    desc: '50 briefs per month. All tabs + file download.',
  },
  AGENCY: {
    label: 'Agency',
    price: '$199/mo',
    color: '#c9a84c',
    desc: 'Unlimited briefs. White-label branding + reseller rights.',
  },
};

export default function BillingPage() {
  const { user, isLoaded } = useUser();
  const [tier, setTier] = useState('FREE');
  const [usage, setUsage] = useState(0);
  const [limit, setLimit] = useState(5);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch('/api/usage')
      .then((r) => r.json())
      .then((d) => {
        if (d.tier) setTier(d.tier);
        if (d.usage !== undefined) setUsage(d.usage);
        if (d.limit !== undefined) setLimit(d.limit);
      })
      .catch(() => {});
  }, [isLoaded, user]);

  const handleUpgrade = async (plan) => {
    setUpgrading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
    } finally {
      setUpgrading(false);
    }
  };

  const plan = PLAN_DETAILS[tier];
  const pct = Math.min(1, usage / (limit || 1));

  return (
    <div className="container">
      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <nav className="app-nav">
          <Link href="/app">WORKSPACE</Link>
          <Link href="/app/history">HISTORY</Link>
          <Link href="/app/billing" className="active">BILLING</Link>
        </nav>
        <UserButton appearance={{ elements: { avatarBox: { width: 28, height: 28 } } }} />
      </div>

      <div style={{ marginBottom: 28, borderBottom: '1px solid #181b2a', paddingBottom: 24 }}>
        <h1 className="font-display" style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          Billing & Usage
        </h1>
        <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
          Manage your subscription and track usage.
        </p>
      </div>

      {/* Current plan */}
      <div className="billing-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <p className="font-mono" style={{ fontSize: 10, color: plan?.color, letterSpacing: '.1em' }}>
            CURRENT PLAN
          </p>
          <span
            className="badge"
            style={{
              background: `color-mix(in srgb, ${plan?.color} 12%, transparent)`,
              color: plan?.color,
              border: `1px solid color-mix(in srgb, ${plan?.color} 35%, transparent)`,
            }}
          >
            {tier}
          </span>
        </div>

        <p className="font-display" style={{ fontSize: 28, fontWeight: 800, marginBottom: 4 }}>
          {plan?.price}
        </p>
        <p style={{ color: 'var(--text-lo)', fontSize: 13, marginBottom: 20 }}>{plan?.desc}</p>

        {/* Usage meter */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span className="font-mono" style={{ fontSize: 10, color: 'var(--text-dim)', letterSpacing: '.08em' }}>
              USAGE THIS MONTH
            </span>
            <span className="font-mono" style={{ fontSize: 10, color: 'var(--text-lo)' }}>
              {usage} / {limit === Infinity ? '∞' : limit}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${pct * 100}%`,
                background: pct >= 0.8 ? 'var(--red)' : plan?.color,
              }}
            />
          </div>
        </div>
      </div>

      {/* Upgrade options */}
      {tier !== 'AGENCY' && (
        <div style={{ display: 'grid', gridTemplateColumns: tier === 'FREE' ? '1fr 1fr' : '1fr', gap: 14 }}>
          {tier === 'FREE' && (
            <div className="billing-card">
              <h3 className="font-display" style={{ fontWeight: 700, fontSize: 16, color: '#3dab7a', marginBottom: 6 }}>
                Upgrade to Pro
              </h3>
              <p className="font-display" style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
                $49<span style={{ fontSize: 13, color: 'var(--text-dim)' }}>/mo</span>
              </p>
              <p style={{ color: 'var(--text-lo)', fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>
                50 briefs/mo · PDF export · Brief history · Priority support
              </p>
              <button
                className="btn"
                onClick={() => handleUpgrade('PRO')}
                disabled={upgrading}
                style={{
                  background: '#3dab7a',
                  color: '#0b0d12',
                  width: '100%',
                  padding: '11px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 11,
                }}
              >
                {upgrading ? 'REDIRECTING...' : 'UPGRADE TO PRO →'}
              </button>
            </div>
          )}
          <div className="billing-card">
            <h3
              className="font-display"
              style={{ fontWeight: 700, fontSize: 16, color: 'var(--ac)', marginBottom: 6 }}
            >
              {tier === 'PRO' ? 'Upgrade to Agency' : 'Go Agency'}
            </h3>
            <p className="font-display" style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
              $199<span style={{ fontSize: 13, color: 'var(--text-dim)' }}>/mo</span>
            </p>
            <p style={{ color: 'var(--text-lo)', fontSize: 12, lineHeight: 1.6, marginBottom: 16 }}>
              Unlimited briefs · White-label · Custom domain · Reseller rights
            </p>
            <button
              className="btn"
              onClick={() => handleUpgrade('AGENCY')}
              disabled={upgrading}
              style={{
                background: 'var(--ac)',
                color: '#0b0d12',
                width: '100%',
                padding: '11px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 11,
              }}
            >
              {upgrading ? 'REDIRECTING...' : 'UPGRADE TO AGENCY →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
