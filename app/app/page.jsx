'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

import { PALETTES, TIERS, EMPTY_FORM } from '../../src/constants';
import { useToast } from '../../src/components/ToastProvider';

import Header       from '../../src/components/Header';
import BrandDrawer  from '../../src/components/BrandDrawer';
import UsageBar     from '../../src/components/UsageBar';
import DealForm     from '../../src/components/DealForm';
import SkeletonView from '../../src/components/SkeletonView';
import ResultTabs   from '../../src/components/ResultTabs';
import UpgradeModal from '../../src/components/UpgradeModal';
import StreamIndicator from '../../src/components/StreamIndicator';

const DEFAULT_BRAND = {
  name:    'PitchMind',
  pal:     PALETTES[0],
  powered: true,
  tier:    'FREE',
};

// Isolated so useSearchParams is inside its own Suspense boundary
function UpgradeSuccessHandler({ onUpgradeDetected }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get('upgraded') === 'true') {
      onUpgradeDetected();
      router.replace('/app', { scroll: false });
    }
  }, [searchParams]);

  return null;
}

export default function AppWorkspace() {
  const { user, isLoaded } = useUser();

  const [brand,       setBrand]       = useState(DEFAULT_BRAND);
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [loading,     setLoading]     = useState(false);
  const [result,      setResult]      = useState(null);
  const [formError,   setFormError]   = useState('');
  const [uses,        setUses]        = useState(0);
  const [tierLimit,   setTierLimit]   = useState(5);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [streamText,  setStreamText]  = useState('');
  const [elapsed,     setElapsed]     = useState(0);
  const [briefId,     setBriefId]     = useState(null);

  const resultRef = useRef(null);
  const timerRef  = useRef(null);
  const abortRef  = useRef(null);
  const toast     = useToast();

  const accentColor = brand.pal.accent;

  // Load usage from server on mount
  useEffect(() => {
    if (!isLoaded || !user) return;
    fetch('/api/usage')
      .then((r) => r.json())
      .then((d) => {
        if (d.usage !== undefined) setUses(d.usage);
        if (d.limit !== undefined) setTierLimit(d.limit);
        if (d.tier)  setBrand((b) => ({ ...b, tier: d.tier }));
      })
      .catch(() => {});
  }, [isLoaded, user]);

  const handleUpgradeDetected = () => {
    toast("You're upgraded! Your new plan is now active.", 'success', 6000);
    fetch('/api/usage')
      .then((r) => r.json())
      .then((d) => {
        if (d.tier) setBrand((b) => ({ ...b, tier: d.tier }));
        if (d.limit !== undefined) setTierLimit(d.limit);
      })
      .catch(() => {});
  };

  // Load saved briefs from localStorage as fallback
  useEffect(() => {
    try {
      const saved = localStorage.getItem('pitchmind_last_result');
      const savedForm = localStorage.getItem('pitchmind_last_form');
      if (saved && !result) {
        setResult(JSON.parse(saved));
        if (savedForm) setForm(JSON.parse(savedForm));
      }
    } catch {}
  }, []);

  /* ── Generate ─────────────────────────────────────────────────────── */
  const generate = async () => {
    if (!form.seller || !form.prospect) {
      setFormError('Seller and prospect are required. Other fields can be auto-fetched.');
      return;
    }

    setFormError('');
    setLoading(true);
    setResult(null);
    setStreamText('Connecting to AI...');
    setElapsed(0);

    abortRef.current = new AbortController();

    // Start elapsed timer
    const start = Date.now();
    timerRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        let errDesc = `HTTP ${res.status}`;
        try {
          const errData = await res.json();
          if (errData.code === 'LIMIT_REACHED') {
            clearInterval(timerRef.current);
            setLoading(false);
            setShowUpgrade(true);
            return;
          }
          errDesc = errData.error || errDesc;
        } catch {}
        throw new Error(errDesc);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop(); // keep incomplete chunk

        for (const part of parts) {
          if (part.startsWith('data: ')) {
            const dataStr = part.replace(/^data:\s*/, '');
            try {
              const event = JSON.parse(dataStr);
              if (event.type === 'status') {
                setStreamText(event.text);
              } else if (event.type === 'error') {
                throw new Error(event.text);
              } else if (event.type === 'result') {
                setResult(event.result);
                setBriefId(event.briefId || null);
                setUses(event.usage);
                setTierLimit(event.limit);
                setBrand((b) => ({ ...b, tier: event.tier }));

                // Persist to localStorage
                try {
                  localStorage.setItem('pitchmind_last_result', JSON.stringify(event.result));
                  localStorage.setItem('pitchmind_last_form', JSON.stringify(form));
                } catch {}

                // Scroll to results
                setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
                toast('Intelligence brief generated', 'success');
              }
            } catch (jsonErr) {
              // Ignore partial JSON parse errors for stream chunks
            }
          }
        }
      }
    } catch (err) {
      setFormError(`Generation failed: ${err.message}`);
      toast(err.message, 'error', 5000);
    } finally {
      clearInterval(timerRef.current);
      setLoading(false);
      setStreamText('');
    }
  };

  // Update tier info for components
  const tierInfo = TIERS[brand.tier];

  if (!isLoaded) {
    return (
      <div className="container" style={{ textAlign: 'center', paddingTop: 100 }}>
        <div className="skeleton" style={{ width: 200, height: 20, margin: '0 auto 12px' }} />
        <div className="skeleton" style={{ width: 300, height: 14, margin: '0 auto' }} />
      </div>
    );
  }

  /* ── Render ───────────────────────────────────────────────────────── */
  return (
    <div style={{ '--ac': accentColor }}>
      <Suspense fallback={null}>
        <UpgradeSuccessHandler onUpgradeDetected={handleUpgradeDetected} />
      </Suspense>

      {showUpgrade && (
        <UpgradeModal accentColor={accentColor} onClose={() => setShowUpgrade(false)} />
      )}

      <BrandDrawer
        brand={brand}
        setBrand={setBrand}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="container">
        {/* App nav bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <nav className="app-nav">
            <Link href="/app" className="active">WORKSPACE</Link>
            <Link href="/app/history">HISTORY</Link>
            <Link href="/app/billing">BILLING</Link>
          </nav>
          <UserButton
            appearance={{
              elements: {
                avatarBox: { width: 28, height: 28 },
              },
            }}
          />
        </div>

        <Header brand={brand} onOpenDrawer={() => setDrawerOpen(true)} />

        <UsageBar
          tier={brand.tier}
          uses={uses}
          max={tierLimit}
          onUpgrade={() => setShowUpgrade(true)}
        />

        <DealForm
          form={form}
          setForm={setForm}
          onGenerate={generate}
          loading={loading}
          error={formError}
        />

        {/* Onboarding empty state — shown to new users before first generation */}
        {!loading && !result && uses === 0 && (
          <div className="card reveal-1" style={{ textAlign: 'center', padding: '36px 24px', marginBottom: 24, border: '1px solid var(--border-2)' }}>
            <p className="font-mono" style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.12em', marginBottom: 12 }}>
              WELCOME TO PITCHMIND
            </p>
            <p className="font-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
              Generate your first sales brief in 30 seconds
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-lo)', lineHeight: 1.7, maxWidth: 420, margin: '0 auto 20px' }}>
              Enter your company and your prospect above. PitchMind will research both automatically and produce an Intelligence Brief, Pain Points, Proposal, Battle Card, and 3-email sequence.
            </p>
            <button
              className="btn"
              style={{ background: accentColor, color: '#0b0d12', padding: '10px 22px', fontSize: 11 }}
              onClick={() => {
                import('../../src/constants').then(({ DEMO_VALUES }) => {
                  setForm(DEMO_VALUES);
                });
              }}
            >
              LOAD DEMO EXAMPLE →
            </button>
          </div>
        )}

        {loading && (
          <>
            <StreamIndicator text={streamText} elapsed={elapsed} />
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <button
                className="btn"
                onClick={() => {
                  abortRef.current?.abort();
                  clearInterval(timerRef.current);
                  setLoading(false);
                  setStreamText('');
                  toast('Generation cancelled', 'error');
                }}
                style={{ fontSize: 10, padding: '5px 14px', background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-dim)' }}
              >
                CANCEL ✕
              </button>
            </div>
            <SkeletonView />
          </>
        )}

        {result && !loading && (
          <div ref={resultRef}>
            <ResultTabs
              result={result}
              form={form}
              brand={brand}
              accentColor={accentColor}
              onUpgrade={() => setShowUpgrade(true)}
              briefId={briefId}
            />
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: 56,
            paddingTop: 16,
            borderTop: '1px solid #141620',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="font-mono" style={{ fontSize: 9, color: 'var(--text-faint)' }}>
            {brand.name.toUpperCase()} · B2B INTELLIGENCE
          </span>
          {brand.powered && (
            <span className="font-mono" style={{ fontSize: 9, color: 'var(--text-faint)' }}>
              POWERED BY PITCHMIND
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
