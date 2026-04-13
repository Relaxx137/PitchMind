export default function HeatBadge({ score, lastRefreshed }) {
  if (score === null || score === undefined) return null;

  const label = score >= 65 ? '🔥 Hot' : score >= 35 ? '◑ Warm' : '○ Cold';
  const color = score >= 65 ? '#d9503a' : score >= 35 ? '#c9a84c' : '#5a5d70';
  const bg = score >= 65 ? 'rgba(217,80,58,0.12)' : score >= 35 ? 'rgba(201,168,76,0.12)' : 'rgba(90,93,112,0.12)';

  const refreshedText = lastRefreshed
    ? `Updated ${Math.round((Date.now() - new Date(lastRefreshed)) / (1000 * 60 * 60 * 24))}d ago`
    : 'Not yet refreshed';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span
        style={{
          background: bg,
          color,
          border: `1px solid ${color}44`,
          borderRadius: 'var(--radius-sm)',
          padding: '2px 8px',
          fontSize: 10,
          fontFamily: 'var(--font-mono)',
          letterSpacing: '.06em',
        }}
        title={`Heat score: ${score}/100 · ${refreshedText}`}
      >
        {label} {score}
      </span>
    </div>
  );
}
