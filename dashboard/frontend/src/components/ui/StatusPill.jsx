const STATUS_MAP = {
  critical:  { bg: "#fef2f2", color: "#ef4444", label: "CRITICAL" },
  high:      { bg: "#fffbeb", color: "#d97706", label: "HIGH" },
  awaiting:  { bg: "#fffbeb", color: "#d97706", label: "AWAITING YOU" },
  overdue:   { bg: "#fef2f2", color: "#ef4444", label: "OVERDUE" },
  progress:  { bg: "#eff6ff", color: "#3b82f6", label: "IN PROGRESS" },
  agreed:    { bg: "#f0fdf4", color: "#10b981", label: "AGREED" },
  pending:   { bg: "#fffbeb", color: "#d97706", label: "PENDING" },
  done:      { bg: "#f0fdf4", color: "#10b981", label: "DONE" },
  Completed: { bg: "#f0fdf4", color: "#10b981", label: "COMPLETED" },
  "On-going":{ bg: "#fffbeb", color: "#d97706", label: "ON-GOING" },
  Upcoming:  { bg: "#eff6ff", color: "#3b82f6", label: "UPCOMING" },
  Unknown:   { bg: "#f3f4f6", color: "#9ca3af", label: "UNKNOWN" },
};

export default function StatusPill({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.progress;
  return (
    <span style={{ fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 10,
                   background: s.bg, color: s.color, textTransform: "uppercase",
                   letterSpacing: .6, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
}
