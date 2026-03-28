export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="progress-wrap">
      <div className="progress-header">
        <span>{label}</span>
        <span style={{ fontWeight: 600, color: "var(--accent)" }}>{pct}%</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}