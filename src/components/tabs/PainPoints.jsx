import { SEVERITY_COLORS } from '../../constants';
import { Badge } from '../Primitives';

const ANIM_CLASSES = ['reveal-1', 'reveal-2', 'reveal-3', 'reveal-4'];

export default function PainPoints({ data }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {data.map((pain, i) => {
        const sev = SEVERITY_COLORS[pain.severity] || SEVERITY_COLORS.Medium;
        return (
          <div
            key={i}
            className={`card ${ANIM_CLASSES[i] || 'reveal-4'}`}
            style={{ borderLeft: `3px solid ${sev.text}` }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 8,
                gap: 12,
              }}
            >
              <p
                className="font-display"
                style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-hi)' }}
              >
                {pain.title}
              </p>
              <Badge
                style={{
                  background: sev.bg,
                  color: sev.text,
                  border: `1px solid color-mix(in srgb, ${sev.text} 30%, transparent)`,
                  flexShrink: 0,
                }}
              >
                {pain.severity.toUpperCase()}
              </Badge>
            </div>
            <p style={{ color: 'var(--text-lo)', fontSize: 13, lineHeight: 1.7 }}>
              {pain.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
