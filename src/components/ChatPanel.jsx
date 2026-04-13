'use client';

import { useState, useRef, useEffect } from 'react';

const STARTERS = [
  'What objections will they raise?',
  'Write a one-line cold opener',
  'Who should I talk to first?',
  'What\'s our strongest angle?',
];

export default function ChatPanel({ briefId, accentColor }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || streaming) return;
    setInput('');

    const userMsg = { role: 'user', content: msg };
    const history = [...messages, userMsg];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setStreaming(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefId, message: msg, history: messages }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assistantText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop();

        for (const part of parts) {
          if (part.startsWith('data: ')) {
            try {
              const data = JSON.parse(part.slice(6));
              if (data.delta) {
                assistantText += data.delta;
                setMessages([...history, { role: 'assistant', content: assistantText }]);
              }
            } catch {}
          }
        }
      }
    } catch (err) {
      setMessages([...history, { role: 'assistant', content: 'Error: ' + err.message }]);
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div style={{ marginTop: 24 }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          background: 'transparent',
          border: `1px solid color-mix(in srgb, ${accentColor} 35%, transparent)`,
          color: accentColor,
          padding: '8px 16px',
          borderRadius: 'var(--radius-sm)',
          fontSize: 10,
          letterSpacing: '.1em',
          cursor: 'pointer',
          width: '100%',
          fontFamily: 'var(--font-mono)',
        }}
      >
        {open ? '▲ CLOSE AI COACH' : '▼ ASK YOUR AI SALES COACH'}
      </button>

      {open && (
        <div
          style={{
            marginTop: 12,
            border: '1px solid var(--border-2)',
            borderRadius: 'var(--radius-md)',
            overflow: 'hidden',
          }}
        >
          {/* Messages */}
          <div style={{ height: 320, overflowY: 'auto', padding: 16, background: 'var(--bg-card)' }}>
            {messages.length === 0 && (
              <div>
                <p style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 12 }}>
                  Ask anything about this prospect. Try:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {STARTERS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      style={{
                        background: 'var(--bg-card-2)',
                        border: '1px solid var(--border-2)',
                        color: 'var(--text-lo)',
                        padding: '5px 10px',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  marginBottom: 12,
                  display: 'flex',
                  flexDirection: m.role === 'user' ? 'row-reverse' : 'row',
                  gap: 8,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '80%',
                    padding: '8px 12px',
                    borderRadius: 8,
                    fontSize: 12,
                    lineHeight: 1.6,
                    background: m.role === 'user' ? accentColor : 'var(--bg-card-2)',
                    color: m.role === 'user' ? '#0b0d12' : 'var(--text-hi)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {m.content || (streaming && i === messages.length - 1 ? '▌' : '')}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ display: 'flex', gap: 8, padding: 12, background: 'var(--bg-card-2)', borderTop: '1px solid var(--border-2)' }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
              placeholder="Ask about this prospect..."
              style={{
                flex: 1,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-2)',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 12px',
                fontSize: 12,
                color: 'var(--text-hi)',
                outline: 'none',
              }}
            />
            <button
              onClick={() => send()}
              disabled={streaming || !input.trim()}
              style={{
                background: accentColor,
                color: '#0b0d12',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                padding: '8px 14px',
                fontSize: 11,
                cursor: streaming ? 'not-allowed' : 'pointer',
                opacity: streaming ? 0.6 : 1,
              }}
            >
              {streaming ? '...' : '→'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
