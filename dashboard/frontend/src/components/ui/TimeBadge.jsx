export default function TimeBadge({ time }) {
  return (
    <span style={{ fontSize: 10, fontWeight: 600, color: "#6875b8", background: "#eef0fb",
                   padding: "2px 8px", borderRadius: 4, whiteSpace: "nowrap" }}>
      {time}
    </span>
  );
}
