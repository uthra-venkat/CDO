import Panel from "../ui/Panel";
import PanelLabel from "../ui/PanelLabel";
import EscCard from "../ui/EscCard";
import ClickRow from "../ui/ClickRow";
import Dot from "../ui/Dot";
import StatusPill from "../ui/StatusPill";

export default function ExecutiveTab({ escalations, meetings, actions, onOpen }) {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Panel>
          <PanelLabel>Active Escalations</PanelLabel>
          {escalations.length === 0
            ? <div style={{ color: "#10b981", fontSize: 13 }}>✅ No escalations detected.</div>
            : escalations.map(esc => (
                <EscCard key={esc.id} esc={esc} onClick={() => onOpen(esc, "escalation")} />
              ))
          }
        </Panel>

        <Panel>
          <PanelLabel>All Meetings</PanelLabel>
          {meetings.length === 0
            ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No meetings found.</div>
            : meetings.map(ev => (
                <ClickRow key={ev.id} onClick={() => onOpen(ev, "meeting")}>
                  <Dot color={ev.flagged ? "#ef4444" : "#6875b8"} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#1c2240" }}>
                      {ev.subject.length > 45 ? ev.subject.slice(0, 45) + "…" : ev.subject}
                    </div>
                    <div style={{ fontSize: 10, color: "#9ba3c0", marginTop: 1 }}>{ev.date_str}</div>
                  </div>
                  <StatusPill status={ev.status} />
                </ClickRow>
              ))
          }
        </Panel>
      </div>

      <Panel>
        <PanelLabel>Awaiting Action ({actions.length})</PanelLabel>
        {actions.length === 0
          ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No actions pending.</div>
          : actions.map(action => (
              <ClickRow key={action.id} onClick={() => onOpen(action, "action")}
                        style={{ borderBottom: "1px solid #f0f2f8" }}>
                <Dot color="#3b82f6" />
                <div style={{ flex: 1, fontSize: 13, fontWeight: 500, color: "#1c2240" }}>{action.source}</div>
                {action.from && <div style={{ fontSize: 11, color: "#9ba3c0", marginRight: 8 }}>{action.from}</div>}
              </ClickRow>
            ))
        }
      </Panel>
    </div>
  );
}
