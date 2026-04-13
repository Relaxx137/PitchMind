'use client';

import { useState, useEffect } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import HeatBadge from '../../../src/components/HeatBadge';

export default function HistoryPage() {
  const { user, isLoaded } = useUser();
  const [briefs, setBriefs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch('/api/briefs')
      .then((r) => r.json())
      .then((d) => setBriefs(d.briefs || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isLoaded, user]);

  return (
    <div className="container">
      {/* Nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <nav className="app-nav">
          <Link href="/app">WORKSPACE</Link>
          <Link href="/app/history" className="active">HISTORY</Link>
          <Link href="/app/billing">BILLING</Link>
        </nav>
        <UserButton appearance={{ elements: { avatarBox: { width: 28, height: 28 } } }} />
      </div>

      <div style={{ marginBottom: 28, borderBottom: '1px solid #181b2a', paddingBottom: 24 }}>
        <h1 className="font-display" style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          Brief History
        </h1>
        <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>
          Previously generated intelligence briefs. Heat scores refresh weekly.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : briefs.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: 'var(--text-dim)', marginBottom: 16 }}>No briefs generated yet.</p>
          <Link
            href="/app"
            className="btn btn-primary"
            style={{ display: 'inline-block', width: 'auto', textDecoration: 'none', padding: '12px 28px' }}
          >
            GENERATE YOUR FIRST BRIEF →
          </Link>
        </div>
      ) : (
        <div className="history-grid">
          {briefs.map((brief) => (
            <div key={brief.id} className="history-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <p
                  className="font-mono"
                  style={{ fontSize: 9, color: 'var(--ac)', letterSpacing: '.1em' }}
                >
                  {new Date(brief.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                {brief.heat_score > 0 && (
                  <HeatBadge score={brief.heat_score} lastRefreshed={brief.last_refreshed} />
                )}
              </div>
              <p className="font-display" style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                {brief.form_data?.prospect || 'Unknown Prospect'}
              </p>
              <p style={{ color: 'var(--text-lo)', fontSize: 12, marginBottom: 8 }}>
                {brief.form_data?.seller} → {brief.form_data?.product}
              </p>
              <p style={{ color: 'var(--text-dim)', fontSize: 11, lineHeight: 1.5 }}>
                {brief.result?.intelligenceBrief?.companySnapshot?.slice(0, 120)}...
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
