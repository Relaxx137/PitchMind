import Link from 'next/link';

const FEATURES = [
  {
    icon: '🔍',
    title: 'Intelligence Brief',
    desc: 'Company snapshot, buying signals, decision-makers, and key watchouts — all in one glance.',
  },
  {
    icon: '🎯',
    title: 'Pain Point Analysis',
    desc: 'Severity-ranked prospect pain points mapped directly to your solution\'s strengths.',
  },
  {
    icon: '📄',
    title: 'Personalized Proposal',
    desc: 'Executive summary, value props with ROI metrics, pricing strategy, and a compelling CTA.',
  },
  {
    icon: '⚔️',
    title: 'Competitor Battle Card',
    desc: 'Know their stack. Your strengths, their weaknesses, winning moves, and minefields to avoid.',
  },
  {
    icon: '✉️',
    title: '3-Email Sequence',
    desc: 'Day 1 outreach, Day 4 value-add, Day 10 closing — personalized and ready to send.',
  },
  {
    icon: '🏷️',
    title: 'White-Label Ready',
    desc: 'Agency tier: your brand, your colors, your domain. Resell intelligence under your name.',
  },
];

const PRICING = [
  {
    name: 'Free',
    price: '$0',
    period: '/forever',
    features: ['5 briefs per month', 'All 5 intelligence tabs', 'Clipboard export', 'Community support'],
    cta: 'Get Started Free',
    ctaBg: 'transparent',
    ctaColor: 'var(--text-lo)',
    ctaBorder: 'var(--border-2)',
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/mo',
    features: ['50 briefs per month', 'All 5 intelligence tabs', 'PDF + TXT export', 'Brief history', 'Priority support'],
    cta: 'Upgrade to Pro',
    ctaBg: 'var(--green)',
    ctaColor: '#0b0d12',
    ctaBorder: 'transparent',
    featured: true,
    badge: 'MOST POPULAR',
  },
  {
    name: 'Agency',
    price: '$199',
    period: '/mo',
    features: ['Unlimited briefs', 'White-label branding', 'Custom domain deploy', 'Reseller rights', 'Dedicated support'],
    cta: 'Go Agency',
    ctaBg: 'var(--ac)',
    ctaColor: '#0b0d12',
    ctaBorder: 'transparent',
  },
];

const STEPS = [
  { title: 'Enter your deal', desc: 'Your company, product, and the prospect you\'re targeting.' },
  { title: 'AI generates intelligence', desc: 'Claude analyzes the matchup and builds a full sales package in seconds.' },
  { title: 'Close with confidence', desc: 'Use the proposal, battle card, and emails to win the deal.' },
];

export default function LandingPage() {
  return (
    <>
      {/* ── Nav ─────────────────────────────────── */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: 900,
          margin: '0 auto',
          padding: '20px 20px 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 7,
              background: 'var(--ac)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 18px color-mix(in srgb, var(--ac) 30%, transparent)',
            }}
          >
            <span className="font-display" style={{ color: '#0b0d12', fontWeight: 800, fontSize: 12 }}>
              P
            </span>
          </div>
          <span className="font-display" style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-.02em' }}>
            PitchMind
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/sign-in" className="landing-cta landing-cta-secondary" style={{ padding: '9px 20px', fontSize: 11 }}>
            LOG IN
          </Link>
          <Link href="/sign-up" className="landing-cta landing-cta-primary" style={{ padding: '9px 20px', fontSize: 11 }}>
            SIGN UP FREE →
          </Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────── */}
      <section className="landing-hero">
        <p
          className="font-mono"
          style={{
            fontSize: 10,
            color: 'var(--ac)',
            letterSpacing: '.15em',
            marginBottom: 20,
          }}
        >
          AI-POWERED B2B SALES INTELLIGENCE
        </p>

        <h1>
          Turn any prospect into a{' '}
          <span className="accent-text">closed deal</span>
        </h1>

        <p className="subtitle">
          Enter a seller, product, and prospect — get a full intelligence
          package: company snapshot, pain points, personalized proposal,
          competitor battle card, and a 3-email follow-up sequence.
        </p>

        <div className="landing-cta-row">
          <Link href="/sign-up" className="landing-cta landing-cta-primary">
            START FREE — 5 BRIEFS/MO →
          </Link>
          <Link href="#pricing" className="landing-cta landing-cta-secondary">
            VIEW PRICING
          </Link>
        </div>
      </section>

      {/* ── Features ────────────────────────────── */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: 36, padding: '0 20px' }}>
          <p className="font-mono" style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.12em', marginBottom: 10 }}>
            WHAT YOU GET
          </p>
          <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>
            Full sales intelligence in seconds
          </h2>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ────────────────────────── */}
      <section className="how-section">
        <p className="font-mono" style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.12em', marginBottom: 10 }}>
          HOW IT WORKS
        </p>
        <h2>Three steps to close</h2>
        <div className="how-steps">
          {STEPS.map((s, i) => (
            <div key={s.title} className="how-step">
              <span className="how-step-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────── */}
      <section className="pricing-section" id="pricing">
        <p className="font-mono" style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.12em', marginBottom: 10 }}>
          PRICING
        </p>
        <h2>Simple, transparent pricing</h2>
        <p className="pricing-sub">Start free. Upgrade when you need more power.</p>
        <div className="pricing-grid">
          {PRICING.map((p) => (
            <div key={p.name} className={`pricing-card${p.featured ? ' featured' : ''}`}>
              {p.badge && <span className="pricing-badge">{p.badge}</span>}
              <h3 style={{ color: p.featured ? 'var(--green)' : p.name === 'Agency' ? 'var(--ac)' : 'var(--text-hi)' }}>
                {p.name}
              </h3>
              <div className="price">
                {p.price}
                <span>{p.period}</span>
              </div>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link
                href="/sign-up"
                className="pricing-cta"
                style={{
                  background: p.ctaBg,
                  color: p.ctaColor,
                  border: `1px solid ${p.ctaBorder}`,
                }}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="landing-footer">
        <span>PITCHMIND · B2B INTELLIGENCE · {new Date().getFullYear()}</span>
        <span>POWERED BY CLAUDE AI</span>
      </footer>
    </>
  );
}
