import { useState } from "react";
import StatusPill from "../ui/StatusPill";
import { fmtDate } from "../../utils/formatters";

export default function Modal({ item, type, onClose, isApproval, setToast }) {
  if (!item) return null;

  const ticketId = item.subject?.match(/\d+/)?.[0] || "2501221409";
  const originalSubject = item.subject || "";

  const [actionType, setActionType] = useState("Approve");
  const [mailSubject, setMailSubject] = useState(`${ticketId}-IT | ${originalSubject}`);
  const [mailBody, setMailBody] = useState("I approve the request, proceed.");

  const handleActionChange = (value) => {
    setActionType(value);
    if (value === "Approve") {
      setMailSubject(`${ticketId}-IT | ${originalSubject}`);
      setMailBody("I approve the request, proceed.");
    } else {
      setMailSubject(`${ticketId}-IT | Clarification Required`);
      setMailBody("Need more clarification on this.");
    }
  };

  const handleSend = () => {
    onClose();
    setToast("✅ Mail sent");
    setTimeout(() => setToast(""), 3000);
  };

  const [meetTime, meetEndTime] = type === "meeting" ? (item.time_str || "").split(" - ") : [];

  return (
    <div onClick={onClose}
         style={{ position: "fixed", inset: 0, background: "rgba(28,34,64,.5)",
                  zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()}
           style={{ background: "#fff", borderRadius: 12, padding: 24, maxWidth: 520, width: "92%",
                    boxShadow: "0 20px 60px rgba(28,34,64,.2)", maxHeight: "90vh", overflowY: "auto" }}>

        {type === "escalation" && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", flex: 1, marginRight: 12 }}>{item.title}</div>
            <StatusPill status={item.level} />
          </div>
          <div style={{ fontSize: 11, color: "#9ba3c0", marginBottom: 16 }}>
            {item.type} · {item.from || "N/A"} · {fmtDate(item.date)}
          </div>
          {item.preview && <div style={{ fontSize: 13, color: "#555", lineHeight: 1.7, marginBottom: 12 }}>{item.preview}</div>}
          <div style={{ fontSize: 11, color: "#9ba3c0" }}>
            <strong style={{ color: "#1c2240" }}>Signals detected:</strong> {(item.keywords || []).join(" · ")}
          </div>
        </>}

        {type === "meeting" && <>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", marginBottom: 6 }}>{item.subject}</div>
          <div style={{ fontSize: 11, color: "#9ba3c0", marginBottom: 12 }}>{item.date_str}</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <StatusPill status={item.status} />
          </div>
          <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>
            <strong>Time:</strong> {meetTime}{meetEndTime ? ` – ${meetEndTime}` : ""}
          </div>
          {item.attendees?.length > 0 && (
            <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>
              <strong>Attendees:</strong> {item.attendees.join(", ")}
            </div>
          )}
          {item.description && item.description !== "No description available." && (
            <div style={{ fontSize: 12, color: "#9ba3c0", marginTop: 8, lineHeight: 1.6 }}>{item.description}</div>
          )}
          {item.join_url && (
            <a href={item.join_url} target="_blank" rel="noreferrer"
               style={{ display: "inline-block", marginTop: 14, background: "#1c2240", color: "#fff",
                        padding: "8px 16px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                        textDecoration: "none" }}>
              🔗 Join Meeting
            </a>
          )}
        </>}

        {type === "message" && <>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#1c2240", marginBottom: 6 }}>{item.subject}</div>
          <div style={{ fontSize: 11, color: "#9ba3c0", marginBottom: 16 }}>
            From: {item.sender} · {fmtDate(item.received_at)}
          </div>
          <div style={{ fontSize: 13, color: "#555", lineHeight: 1.8, background: "#f8f9fc",
                        padding: 14, borderRadius: 8, marginBottom: 18 }}>
            {item.preview}
          </div>

          {isApproval && (
            <div style={{ borderTop: "1px solid #eef0f8", paddingTop: 18 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#1c2240", marginBottom: 12,
                            textTransform: "uppercase", letterSpacing: .8 }}>
                Approval Response
              </div>
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <button onClick={() => handleActionChange("Approve")}
                        style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: "none",
                                 cursor: "pointer", fontWeight: 600,
                                 background: actionType === "Approve" ? "#10b981" : "#eef0f8",
                                 color: actionType === "Approve" ? "#fff" : "#1c2240" }}>
                  ✅ Approve
                </button>
                <button onClick={() => handleActionChange("Reject")}
                        style={{ flex: 1, padding: "10px 14px", borderRadius: 8, border: "none",
                                 cursor: "pointer", fontWeight: 600,
                                 background: actionType === "Reject" ? "#ef4444" : "#eef0f8",
                                 color: actionType === "Reject" ? "#fff" : "#1c2240" }}>
                  ❌ Reject
                </button>
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", marginBottom: 6,
                            textTransform: "uppercase", letterSpacing: .7 }}>Subject</div>
              <input value={mailSubject} onChange={e => setMailSubject(e.target.value)}
                     style={{ width: "100%", padding: "10px 12px", borderRadius: 8,
                              border: "1px solid #d4d8eb", marginBottom: 14, fontSize: 13,
                              fontFamily: "Outfit,sans-serif" }} />
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", marginBottom: 6,
                            textTransform: "uppercase", letterSpacing: .7 }}>Body</div>
              <textarea value={mailBody} onChange={e => setMailBody(e.target.value)} rows={5}
                        style={{ width: "100%", padding: "12px", borderRadius: 8,
                                 border: "1px solid #d4d8eb", resize: "vertical", fontSize: 13,
                                 fontFamily: "Outfit,sans-serif", marginBottom: 18 }} />
              <button onClick={handleSend}
                      style={{ width: "100%", background: "#1c2240", color: "#fff", border: "none",
                               padding: "12px", borderRadius: 8, fontSize: 13, fontWeight: 700,
                               cursor: "pointer" }}>
                📤 Send Mail
              </button>
            </div>
          )}
        </>}

        {type === "action" && <>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", marginBottom: 10 }}>{item.source}</div>
          {item.reason && (
            <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>{item.reason}</div>
          )}
          {item.from && (
            <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>
              <strong>From:</strong> {item.from}
            </div>
          )}
          {item.preview && (
            <div style={{ fontSize: 13, color: "#555", lineHeight: 1.7, marginTop: 8,
                           background: "#f8f9fc", padding: 10, borderRadius: 6 }}>
              {item.preview}
            </div>
          )}
        </>}

        {type === "decision" && <>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", marginBottom: 10 }}>{item.source}</div>
          {item.from && (
            <div style={{ fontSize: 13, color: "#555", marginBottom: 6 }}>
              <strong>From:</strong> {item.from}
            </div>
          )}
          {item.preview && (
            <div style={{ fontSize: 13, color: "#555", lineHeight: 1.7, marginTop: 8,
                           background: "#f8f9fc", padding: 10, borderRadius: 6 }}>
              {item.preview}
            </div>
          )}
        </>}

        <button onClick={onClose}
                style={{ marginTop: 16, background: "#eef0f8", color: "#1c2240", border: "none",
                         padding: "8px 20px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                         cursor: "pointer", fontFamily: "Outfit,sans-serif" }}>
          Close
        </button>
      </div>
    </div>
  );
}
