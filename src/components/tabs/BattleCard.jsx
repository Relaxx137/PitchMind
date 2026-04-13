import { MonoLabel, NumberedItem, SignedItem, Badge } from '../Primitives';

export default function BattleCard({ data, accentColor }) {
  const { likelyCompetitors, ourStrengths, theirWeaknesses, winningMoves, minefields } = data;

  return (
    <div>
      {/* Competitors */}
      <div className="card reveal-1" style={{ marginBottom: 13 }}>
        <MonoLabel color="var(--red)">LIKELY COMPETITORS</MonoLabel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {likelyCompetitors?.map((c, i) => (
            <Badge
              key={i}
              style={{
                background: 'var(--red-bg)',
                color: 'var(--red)',
                border: '1px solid color-mix(in srgb, var(--red) 30%, transparent)',
                fontSize: 11,
                padding: '5px 12px',
              }}
            >
              {c}
            </Badge>
          ))}
        </div>
      </div>

      {/* Strengths + Weaknesses */}
      <div className="grid-2" style={{ marginBottom: 13 }}>
        <div className="card reveal-2">
          <MonoLabel color="var(--green)">OUR STRENGTHS</MonoLabel>
          {ourStrengths?.map((s, i) => (
            <SignedItem key={i} sign="+" signColor="var(--green)" text={s} />
          ))}
        </div>
        <div className="card reveal-2">
          <MonoLabel color="var(--red)">THEIR WEAKNESSES</MonoLabel>
          {theirWeaknesses?.map((w, i) => (
            <SignedItem key={i} sign="−" signColor="var(--red)" text={w} />
          ))}
        </div>
      </div>

      {/* Winning Moves + Minefields */}
      <div className="grid-2">
        <div className="card reveal-3">
          <MonoLabel color={accentColor}>WINNING MOVES</MonoLabel>
          {winningMoves?.map((m, i) => (
            <NumberedItem key={i} index={i} text={m} accentColor={accentColor} />
          ))}
        </div>
        <div
          className="card reveal-3"
          style={{ background: '#18100e', border: '1px solid #3a1810' }}
        >
          <MonoLabel color="var(--red)">MINEFIELDS</MonoLabel>
          {minefields?.map((f, i) => (
            <SignedItem key={i} sign="!" signColor="var(--red)" text={f} />
          ))}
        </div>
      </div>
    </div>
  );
}
