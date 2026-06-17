import Panel from "../ui/Panel";
import PanelLabel from "../ui/PanelLabel";
import ClickRow from "../ui/ClickRow";
import Dot from "../ui/Dot";
import TimeBadge from "../ui/TimeBadge";
import StatusPill from "../ui/StatusPill";

export default function MeetingsTab({ meetings, onOpen }) {
  return (
    <Panel>
      <PanelLabel>All Meetings ({meetings.length})</PanelLabel>
      {meetings.length === 0
        ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No meetings found.</div>
        : meetings.map(ev => (
            <ClickRow key={ev.id} onClick={() => onOpen(ev, "meeting")}>
              <Dot color={ev.flagged ? "#ef4444" : "#6875b8"} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#1c2240" }}>{ev.subject}</div>
                <div style={{ fontSize: 11, color: "#9ba3c0", marginTop: 2 }}>
                  {ev.date_str} · {ev.attendees.slice(0, 2).join(", ")}
                  {ev.attendees.length > 2 ? ` +${ev.attendees.length - 2}` : ""}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <TimeBadge time={ev.time_str.split(" - ")[0]} />
                <StatusPill status={ev.status} />
              </div>
            </ClickRow>
          ))
      }
    </Panel>
  );
}
