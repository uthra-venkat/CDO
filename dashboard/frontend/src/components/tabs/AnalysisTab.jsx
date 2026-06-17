import Panel from "../ui/Panel";
import PanelLabel from "../ui/PanelLabel";
import EscCard from "../ui/EscCard";
import ClickRow from "../ui/ClickRow";
import Dot from "../ui/Dot";

export default function AnalysisTab({ escalations, actions, decisions, onOpen }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Panel>
          <PanelLabel>Actions ({actions.length})</PanelLabel>
          {actions.length === 0
            ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No actions extracted.</div>
            : actions.map(a => (
                <ClickRow key={a.id} onClick={() => onOpen(a, "action")}>
                  <Dot color="#3b82f6" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#1c2240" }}>{a.source}</div>
                    {a.reason && (
                      <div style={{ fontSize: 10, color: "#b51421ff", marginBottom: 2 }}>{a.reason}</div>
                    )}
                    {a.from && <div style={{ fontSize: 10, color: "#9ba3c0", marginTop: 1 }}>From: {a.from}</div>}
                  </div>
                </ClickRow>
              ))
          }
        </Panel>
        <Panel>
          <PanelLabel>Decisions ({decisions.length})</PanelLabel>
          {decisions.length === 0
            ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No decisions extracted.</div>
            : decisions.map(d => (
                <ClickRow key={d.id} onClick={() => onOpen(d, "decision")}>
                  <Dot color="#10b981" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#1c2240" }}>{d.source}</div>
                    {d.from && <div style={{ fontSize: 10, color: "#9ba3c0", marginTop: 1 }}>From: {d.from}</div>}
                  </div>
                </ClickRow>
              ))
          }
        </Panel>
      </div>
      <Panel>
        <PanelLabel>Escalations ({escalations.length})</PanelLabel>
        {escalations.length === 0
          ? <div style={{ color: "#10b981", fontSize: 13 }}>✅ No escalations found.</div>
          : escalations.map(esc => (
              <EscCard key={esc.id} esc={esc} onClick={() => onOpen(esc, "escalation")} />
            ))
        }
      </Panel>
    </div>
  );
}
