import { PRODAPT_LOGO } from "../../constants";

export default function AppHeader({ syncTime, escalationCount, onRefresh }) {
  return (
    <div style={{ background: "linear-gradient(135deg,#1c2240 0%,#2d3875 100%)",
                  borderRadius: 10, padding: "18px 22px", marginBottom: 14,
                  display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ background: "rgba(255,255,255,.95)", borderRadius: 8, padding: "6px 12px",
                      display: "flex", alignItems: "center" }}
             dangerouslySetInnerHTML={{ __html: PRODAPT_LOGO }} />
        <div style={{ width: 1, height: 32, background: "rgba(255,255,255,.2)" }} />
        <div>
          <div style={{ color: "#fff", fontSize: 20, fontWeight: 700, letterSpacing: -.2 }}>
            CDO Command Center
          </div>
          <div style={{ color: "rgba(255,255,255,.4)", fontSize: 10, fontWeight: 300, marginTop: 3 }}>
            TEAMS INTELLIGENCE DASHBOARD · LAST SYNC {syncTime}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={onRefresh}
                style={{ background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.2)",
                         color: "rgba(255,255,255,.7)", padding: "6px 12px", borderRadius: 6,
                         fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "Outfit,sans-serif" }}>
          ↻ Refresh
        </button>
        <div style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,107,107,.45)",
                      color: "#ff9f9f", padding: "6px 14px", borderRadius: 6,
                      fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ff6b6b",
                        animation: "pulse 2s infinite" }} />
          {escalationCount} Escalation{escalationCount !== 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
