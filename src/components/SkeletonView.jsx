import { SkeletonBlock } from './Primitives';

export default function SkeletonView() {
  return (
    <div style={{ marginTop: 8 }}>
      <div className="card" style={{ marginBottom: 14 }}>
        <SkeletonBlock height={10} width="28%" marginBottom={12} />
        <SkeletonBlock />
        <SkeletonBlock />
        <SkeletonBlock width="65%" />
      </div>
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="card">
          <SkeletonBlock height={10} width="40%" marginBottom={10} />
          <SkeletonBlock />
          <SkeletonBlock width="75%" />
        </div>
        <div className="card">
          <SkeletonBlock height={10} width="40%" marginBottom={10} />
          <SkeletonBlock />
          <SkeletonBlock width="60%" />
        </div>
      </div>
      <div className="card">
        <SkeletonBlock height={10} width="32%" marginBottom={12} />
        <SkeletonBlock marginBottom={9} />
        <SkeletonBlock marginBottom={9} />
        <SkeletonBlock width="55%" />
      </div>
    </div>
  );
}
