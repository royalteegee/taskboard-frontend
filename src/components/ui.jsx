import { CATEGORY_COLOR, PRIORITY_COLOR, STATUSES } from "../lib/constants";
import { label } from "../lib/format";

export function StatCard({ label, value, color, hint }) {
  return (
    <div className="card stat" style={{ "--c": color }}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value ?? "—"}</span>
      {hint && <span className="stat-hint">{hint}</span>}
    </div>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className="badge" style={{ "--c": PRIORITY_COLOR[priority] }}>
      <span className="dot" style={{ background: PRIORITY_COLOR[priority] }} />
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span className="badge" style={{ "--c": CATEGORY_COLOR[category] || "var(--muted)" }}>
      {category}
    </span>
  );
}

export function StatusBadge({ status }) {
  const s = STATUSES.find((x) => x.id === status) || STATUSES[0];
  return (
    <span className="badge" style={{ "--c": s.color }}>
      {label(s.label)}
    </span>
  );
}

export function ProgressRing({ value, size = 150, stroke = 12, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface3)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="100%" stopColor="var(--green)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

export function BarRow({ name, value, total, color }) {
  const pct = total ? (value / total) * 100 : 0;
  return (
    <div className="bar-row">
      <span>{label(name)}</span>
      <div className="bar" style={{ "--c": color }}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="n">{value}</span>
    </div>
  );
}

export function Skeleton({ height = 80, style }) {
  return <div className="skeleton" style={{ height, ...style }} />;
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="alert alert-error">
      <span>⚠</span>
      <span>{message}</span>
      {onRetry && (
        <button className="btn btn-sm btn-danger" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
