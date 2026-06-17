import { useState } from "react";
import StatusPill from "./StatusPill";
import { fmtDate } from "../../utils/formatters";

export default function EscCard({ esc, onClick }) {
  const [hovered, setHovered] = useState(false);
  const isAmber = esc.level === "high";
  return (
    <div onClick={onClick}
         onMouseEnter={() => setHovered(true)}
         onMouseLeave={() => setHovered(false)}
         style={{ borderLeft: `3px solid ${isAmber ? "#f59e0b" : "#ef4444"}`,
                  padding: "10px 12px", borderRadius: "0 8px 8px 0",
                  background: hovered
                    ? (isAmber ? "#fffbeb" : "#fef2f2")
                    : (isAmber ? "#fffdf5" : "#fef9f9"),
                  marginBottom: 8, cursor: "pointer", transition: "background .15s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#1c2240", marginBottom: 2 }}>{esc.title}</div>
        <StatusPill status={esc.level} />
      </div>
      <div style={{ fontSize: 11, color: "#9ba3c0" }}>
        {esc.type} · {esc.from || "N/A"} · {esc.date ? fmtDate(esc.date) : ""}
      </div>
    </div>
  );
}
