/** Live streaming indicator shown during AI generation */
export default function StreamIndicator({ text, elapsed }) {
  return (
    <div className="stream-indicator">
      <div className="stream-dots">
        <span />
        <span />
        <span />
      </div>
      <span className="stream-text">{text || 'Analyzing...'}</span>
      <span className="stream-timer">{elapsed}s</span>
    </div>
  );
}
