import { Badge } from '../Primitives';
import EmailSequencer from '../EmailSequencer';

const ANIM_CLASSES = ['reveal-1', 'reveal-2', 'reveal-3'];

export default function EmailSequence({ data, accentColor, briefId }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {data.map((email, i) => (
        <div key={i} className={`card ${ANIM_CLASSES[i] || 'reveal-3'}`}>
          <Badge
            style={{
              background: '#1a1d26',
              color: accentColor,
              border: `1px solid color-mix(in srgb, ${accentColor} 30%, transparent)`,
              display: 'inline-block',
              marginBottom: 12,
            }}
          >
            {email.timing}
          </Badge>

          <p
            className="font-display"
            style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-hi)', marginBottom: 10 }}
          >
            Subject: {email.subject}
          </p>

          <div
            style={{
              background: '#0e1018',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '13px 15px',
            }}
          >
            <p style={{ fontSize: 13, color: '#8a8798', lineHeight: 1.85 }}>{email.body}</p>
          </div>
        </div>
      ))}

      {briefId && (
        <EmailSequencer briefId={briefId} sequence={data} accentColor={accentColor} />
      )}
    </div>
  );
}
