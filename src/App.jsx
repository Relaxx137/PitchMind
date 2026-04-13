import { useState, useRef } from 'react';

import { PALETTES, TIERS, EMPTY_FORM } from './constants';
import { buildPrompt } from './utils/buildPrompt';
import { useToast } from './components/ToastProvider';

import Header       from './components/Header';
import BrandDrawer  from './components/BrandDrawer';
import UsageBar     from './components/UsageBar';
import DealForm     from './components/DealForm';
import SkeletonView from './components/SkeletonView';
import ResultTabs   from './components/ResultTabs';
import UpgradeModal from './components/UpgradeModal';

const DEFAULT_BRAND = {
  name:    'PitchMind',
  pal:     PALETTES[0],
  powered: true,
  tier:    'FREE',
};

/**
 * Validates the parsed API response has the minimum expected shape.
 * Throws a descriptive error if anything critical is missing.
 */
function validateResult(obj) {
  const required = ['intelligenceBrief', 'painPoints', 'proposal', 'competitorBattleCard', 'followUpSequence'];
  for (const key of required) {
    if (!obj[key]) throw new Error(`API response missing field: "${key}"`);
  }
  return obj;
}

export default function App() {
  const [brand,       setBrand]       = useState(DEFAULT_BRAND);
  const [drawerOpen,  setDrawerOpen]  = useState(false);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [loading,     setLoading]     = useState(false);
  const [result,      setResult]      = useState(null);
  const [formError,   setFormError]   = useState('');
  const [uses,        setUses]        = useState(0);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const resultRef = useRef(null);
  const toast     = useToast();

  const accentColor = brand.pal.accent;
  const tierInfo    = TIERS[brand.tier];

  /* ── Generate ─────────────────────────────────────────────────────── */
  const generate = async () => {
    // Validation
    if (!form.seller || !form.product || !form.prospect) {
      setFormError('Seller, product, and prospect are required.');
      return;
    }
    if (brand.tier === 'FREE' && uses >= tierInfo.max) {
      setShowUpgrade(true);
      return;
    }

    setFormError('');
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type':      'application/json',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model:      'claude-sonnet-4-20250514',
          max_tokens: 1800,
          messages:   [{ role: 'user', content: buildPrompt(form) }],
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error?.message || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const raw  = (data.content || []).map((b) => b.text || '').join('');
      const clean = raw.replace(/```json|```/g, '').trim();

      let parsed;
      try {
        parsed = JSON.parse(clean);
      } catch {
        throw new Error('Model returned malformed JSON. Please retry.');
      }

      validateResult(parsed);
      setResult(parsed);
      setUses((u) => u + 1);

      // Smooth scroll to results
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      toast('Intelligence brief generated', 'success');
    } catch (err) {
      setFormError(`Generation failed: ${err.message}`);
      toast(err.message, 'error', 5000);
    } finally {
      setLoading(false);
    }
  };

  /* ── Render ───────────────────────────────────────────────────────── */
  return (
    /* CSS custom property for accent color — cascades into all children */
    <div style={{ '--ac': accentColor }}>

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
        <Header brand={brand} onOpenDrawer={() => setDrawerOpen(true)} />

        <UsageBar tier={brand.tier} uses={uses} onUpgrade={() => setShowUpgrade(true)} />

        <DealForm
          form={form}
          setForm={setForm}
          onGenerate={generate}
          loading={loading}
          error={formError}
        />

        {loading && <SkeletonView />}

        {result && !loading && (
          <div ref={resultRef}>
            <ResultTabs
              result={result}
              form={form}
              brand={brand}
              accentColor={accentColor}
              onUpgrade={() => setShowUpgrade(true)}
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
