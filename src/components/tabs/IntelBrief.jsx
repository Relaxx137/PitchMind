import { MonoLabel, NumberedItem, Badge } from '../Primitives';

export default function IntelBrief({ data, accentColor }) {
  const { companySnapshot, buyingMotivation, watchouts, recentSignals, decisionMakers } = data;

  return (
    <div>
      {/* Company snapshot */}
      <div className="card reveal-1" style={{ marginBottom: 13 }}>
        <MonoLabel color={accentColor}>COMPANY SNAPSHOT</MonoLabel>
        <p style={{ color: 'var(--text-mid)', lineHeight: 1.75, fontSize: 14 }}>
          {companySnapshot}
        </p>
      </div>

      {/* Motivation + Watchout */}
      <div className="grid-2" style={{ marginBottom: 13 }}>
        <div className="card reveal-2">
          <MonoLabel color="var(--green)">BUYING MOTIVATION</MonoLabel>
          <p style={{ color: '#b0ada4', fontSize: 13, lineHeight: 1.7 }}>{buyingMotivation}</p>
        </div>
        <div className="card reveal-2">
          <MonoLabel color="var(--red)">WATCHOUT</MonoLabel>
          <p style={{ color: '#b0ada4', fontSize: 13, lineHeight: 1.7 }}>{watchouts}</p>
        </div>
      </div>

      {/* Buying signals */}
      <div className="card reveal-3" style={{ marginBottom: 13 }}>
        <MonoLabel color={accentColor}>BUYING SIGNALS</MonoLabel>
        {recentSignals?.map((signal, i) => (
          <NumberedItem key={i} index={i} text={signal} accentColor={accentColor} />
        ))}
      </div>

      {/* Decision makers */}
      <div className="card reveal-4">
        <MonoLabel color={accentColor}>DECISION MAKERS</MonoLabel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {decisionMakers?.map((dm, i) => (
            <Badge
              key={i}
              style={{
                background: '#161820',
                color: '#8a879e',
                border: '1px solid var(--border-2)',
                fontSize: 11,
                padding: '4px 10px',
              }}
            >
              {dm}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
