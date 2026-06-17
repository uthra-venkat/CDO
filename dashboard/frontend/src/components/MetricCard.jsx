import { useState } from "react";

export default function MetricCard({ label, value, color, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick}
         onMouseEnter={() => setHovered(true)}
         onMouseLeave={() => setHovered(false)}
         style={{ background: "#fff", borderRadius: 10, padding: "14px 12px", textAlign: "center",
                  boxShadow: hovered ? "0 4px 12px rgba(28,34,64,.12)" : "0 1px 3px rgba(28,34,64,.07)",
                  border: hovered ? "1px solid #c8cde8" : "1px solid #eef0f8",
                  cursor: "pointer", transform: hovered ? "translateY(-2px)" : "none",
                  transition: "all .15s" }}>
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 9, color: "#9ba3c0", marginTop: 2, textTransform: "uppercase", letterSpacing: .8 }}>
        {label}
      </div>
    </div>
  );
}
