import { useState } from "react";
import Panel from "../ui/Panel";
import PanelLabel from "../ui/PanelLabel";
import ClickRow from "../ui/ClickRow";
import Dot from "../ui/Dot";
import { fmtDate } from "../../utils/formatters";
import { MESSAGE_CATEGORIES } from "../../constants";

export default function MessagesTab({ messages, onOpen }) {
  const [activeCategory, setActiveCategory] = useState("APPROVAL");

  const filteredMessages = messages.filter(msg => msg.category === activeCategory);

  return (
    <Panel>
      <PanelLabel>All Messages ({messages.length})</PanelLabel>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {MESSAGE_CATEGORIES.map(category => {
          const count = messages.filter(msg => msg.category === category).length;
          return (
            <button key={category} onClick={() => setActiveCategory(category)}
                    style={{ padding: "6px 14px", borderRadius: 20, border: "none", cursor: "pointer",
                             fontSize: 12, fontWeight: 500, transition: "0.2s",
                             background: activeCategory === category ? "#6875b8" : "#eef1ff",
                             color: activeCategory === category ? "#fff" : "#4c5680" }}>
              {category} ({count})
            </button>
          );
        })}
      </div>

      {filteredMessages.length === 0
        ? <div style={{ color: "#9ba3c0", fontSize: 13 }}>No messages found.</div>
        : filteredMessages.map(msg => (
            <ClickRow key={msg.id} onClick={() => onOpen(msg, "message")}>
              <Dot color="#6875b8" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#1c2240" }}>{msg.subject}</div>
                <div style={{ fontSize: 11, color: "#9ba3c0", marginTop: 2 }}>
                  From: {msg.sender} · {fmtDate(msg.received_at)}
                </div>
              </div>
            </ClickRow>
          ))
      }
    </Panel>
  );
}
