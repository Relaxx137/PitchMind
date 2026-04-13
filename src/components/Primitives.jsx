/** Small shared UI primitives */

export function PulsingDot({ color }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: 7,
        height: 7,
        borderRadius: '50%',
        background: color,
        animation: 'pulse-dot 2s ease infinite',
        marginRight: 8,
        flexShrink: 0,
      }}
    />
  );
}

export function SkeletonBlock({ height = 13, width = '100%', marginBottom = 8 }) {
  return (
    <div
      className="skeleton"
      style={{ height, width, marginBottom }}
    />
  );
}

export function MonoLabel({ children, color, style = {} }) {
  return (
    <p
      className="font-mono"
      style={{
        fontSize: 10,
        letterSpacing: '.1em',
        marginBottom: 10,
        color: color || 'var(--ac)',
        ...style,
      }}
    >
      {children}
    </p>
  );
}

export function Badge({ children, style = {} }) {
  return (
    <span className="badge" style={style}>
      {children}
    </span>
  );
}

export function NumberedItem({ index, text, accentColor }) {
  return (
    <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
      <span
        className="font-mono"
        style={{ fontSize: 10, color: accentColor, flexShrink: 0, marginTop: 3 }}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <span style={{ fontSize: 13, color: 'var(--text-lo)', lineHeight: 1.6 }}>{text}</span>
    </div>
  );
}

export function SignedItem({ sign, signColor, text }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      <span style={{ color: signColor, flexShrink: 0, fontWeight: 700 }}>{sign}</span>
      <span style={{ fontSize: 13, color: '#9e9b92', lineHeight: 1.6 }}>{text}</span>
    </div>
  );
}
