export function StatusBadge({ type, status }) {
  if (type) return <span className={`badge badge-${type}`}>{type}</span>;
  return <span className={`badge badge-${status}`}>{String(status || "").replace("_", " ")}</span>;
}
