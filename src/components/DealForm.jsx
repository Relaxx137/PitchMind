import { DEMO_VALUES } from '../constants';
import { PulsingDot } from './Primitives';

const FIELDS = [
  [
    { key: 'seller',   label: 'YOUR COMPANY *',   placeholder: 'Acme Corp'                       },
    { key: 'product',  label: 'WHAT YOU SELL',    placeholder: 'Leave blank for AI Auto-Fetch'   },
  ],
  [
    { key: 'prospect', label: 'PROSPECT COMPANY *', placeholder: 'Globex Industries'             },
    { key: 'industry', label: 'THEIR INDUSTRY',     placeholder: 'Leave blank for AI Auto-Fetch' },
  ],
];

export default function DealForm({ form, setForm, onGenerate, loading, error }) {
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const loadDemo = () => setForm(DEMO_VALUES);

  return (
    <div className="card" style={{ marginBottom: 24, border: '1px solid var(--border-2)' }}>
      {/* Form header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
        }}
      >
        <p className="font-mono" style={{ fontSize: 10, color: 'var(--ac)', letterSpacing: '.12em' }}>
          DEAL PARAMETERS
        </p>
        <button className="btn btn-ghost" onClick={loadDemo}>
          LOAD DEMO →
        </button>
      </div>

      {/* Grid rows */}
      {FIELDS.map((row, ri) => (
        <div key={ri} className="grid-2-mobile" style={{ marginBottom: 12 }}>
          {row.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <input
                className="input"
                placeholder={placeholder}
                value={form[key]}
                onChange={set(key)}
                autoComplete="off"
              />
            </div>
          ))}
        </div>
      ))}

      {/* Challenge — full width */}
      <div style={{ marginBottom: 18 }}>
        <label className="label">CHALLENGE YOU'RE SOLVING</label>
        <input
          className="input"
          placeholder="They're losing deals due to slow proposal turnaround…"
          value={form.challenge}
          onChange={set('challenge')}
        />
      </div>

      {/* Error */}
      {error && (
        <p className="font-mono" style={{ color: 'var(--red)', fontSize: 11, marginBottom: 12 }}>
          ⚠ {error}
        </p>
      )}

      {/* Submit */}
      <button
        className={`btn btn-primary${loading ? ' loading' : ''}`}
        onClick={onGenerate}
        disabled={loading}
      >
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <PulsingDot color="var(--ac)" />
            Generating intelligence brief…
          </span>
        ) : (
          'GENERATE PITCH INTELLIGENCE →'
        )}
      </button>
    </div>
  );
}
