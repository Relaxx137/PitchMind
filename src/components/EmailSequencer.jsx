'use client';

import { useState } from 'react';

export default function EmailSequencer({ briefId, sequence, accentColor }) {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!email || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setSending(true);
    setError('');

    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefId, prospectEmail: email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Send failed');
      setSent(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div style={{ marginTop: 20, padding: '16px', background: 'var(--bg-card-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-2)' }}>
        <p className="font-mono" style={{ fontSize: 10, color: '#3dab7a', letterSpacing: '.1em', marginBottom: 12 }}>
          SEQUENCE ACTIVE → {email}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sent.emails.map((e) => (
            <div key={e.day} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-2)' }}>
              <span style={{ fontSize: 11, color: 'var(--text-lo)' }}>Day {e.day}: {e.subject.slice(0, 40)}...</span>
              <span style={{ fontSize: 10, color: e.sent_at ? '#3dab7a' : 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
                {e.sent_at ? '✓ Sent' : '⏳ Scheduled'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 20, padding: '16px', background: 'var(--bg-card-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-2)' }}>
      <p className="font-mono" style={{ fontSize: 10, color: accentColor, letterSpacing: '.1em', marginBottom: 10 }}>
        SEND THIS SEQUENCE
      </p>
      <p style={{ fontSize: 12, color: 'var(--text-lo)', marginBottom: 14, lineHeight: 1.6 }}>
        Day 1 sends immediately. Day 4 and Day 10 are auto-scheduled.
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="prospect@company.com"
          style={{
            flex: 1,
            background: 'var(--bg-input)',
            border: `1px solid ${error ? 'var(--red)' : 'var(--border-2)'}`,
            borderRadius: 'var(--radius-sm)',
            padding: '8px 12px',
            fontSize: 12,
            color: 'var(--text-hi)',
            outline: 'none',
          }}
        />
        <button
          onClick={handleSend}
          disabled={sending}
          style={{
            background: accentColor,
            color: '#0b0d12',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            padding: '8px 16px',
            fontSize: 11,
            cursor: sending ? 'not-allowed' : 'pointer',
            opacity: sending ? 0.7 : 1,
            whiteSpace: 'nowrap',
          }}
        >
          {sending ? 'SENDING...' : 'SEND SEQUENCE →'}
        </button>
      </div>
      {error && <p style={{ fontSize: 11, color: 'var(--red)', marginTop: 8 }}>{error}</p>}
    </div>
  );
}
