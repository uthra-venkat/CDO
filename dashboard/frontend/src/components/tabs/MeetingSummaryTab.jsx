import { useState } from "react";
import Panel from "../ui/Panel";
import PanelLabel from "../ui/PanelLabel";
import { API_BASE } from "../../constants";

export default function MeetingSummaryTab() {
  const [file, setFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [meetingName, setMeetingName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.endsWith(".txt") && !f.name.endsWith(".vtt")) {
      setError("Please upload a .txt or .vtt file only.");
      return;
    }
    setFile(f);
    setError("");
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setTranscript(e.target.result);
    reader.readAsText(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSummarize = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const form = new FormData();
      form.append("file", file);
      if (meetingName) form.append("meeting_name", meetingName);

      const resp = await fetch(`${API_BASE}/api/analyze-transcript`, {
        method: "POST",
        body: form,
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || `API Error ${resp.status}`);
      }

      const data = await resp.json();
      setResult(data.analysis);
    } catch (e) {
      setError(`Error: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadJSON = () => {
    const data = {
      meeting_name: meetingName || file?.name,
      analyzed_at: new Date().toISOString(),
      analysis: result,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `summary_${(meetingName || "meeting").replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sentimentColor = { Positive: "#10b981", Neutral: "#f59e0b", Negative: "#ef4444" };

  return (
    <Panel>
      <PanelLabel>Meeting Transcript Summarizer</PanelLabel>

      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", marginBottom: 5,
                      textTransform: "uppercase", letterSpacing: .8 }}>
          Meeting Name (optional)
        </div>
        <input type="text" placeholder="e.g. Q2 Portfolio Review"
               value={meetingName} onChange={e => setMeetingName(e.target.value)}
               style={{ width: "100%", padding: "9px 12px", borderRadius: 6, border: "1px solid #d4d8eb",
                        fontSize: 13, fontFamily: "Outfit,sans-serif", outline: "none",
                        color: "#1c2240", background: "#fafbff" }} />
      </div>

      <div onDragOver={e => { e.preventDefault(); setDragOver(true); }}
           onDragLeave={() => setDragOver(false)}
           onDrop={handleDrop}
           onClick={() => document.getElementById("file-input").click()}
           style={{ border: `2px dashed ${dragOver ? "#6875b8" : "#d4d8eb"}`,
                    borderRadius: 10, padding: "28px 20px", textAlign: "center", cursor: "pointer",
                    background: dragOver ? "#f0f2ff" : "#fafbff",
                    transition: "all .2s", marginBottom: 14 }}>
        <input id="file-input" type="file" accept=".txt,.vtt" style={{ display: "none" }}
               onChange={e => handleFile(e.target.files[0])} />
        <div style={{ fontSize: 28, marginBottom: 8 }}>🎙️</div>
        {file ? (
          <>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#1c2240", marginBottom: 3 }}>
              ✅ {file.name}
            </div>
            <div style={{ fontSize: 11, color: "#9ba3c0" }}>
              {transcript.length.toLocaleString()} characters · ~{transcript.split(/\s+/).length.toLocaleString()} words
            </div>
            <div style={{ fontSize: 11, color: "#6875b8", marginTop: 6 }}>Click to change file</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#1c2240", marginBottom: 4 }}>
              Click to upload or drag & drop
            </div>
            <div style={{ fontSize: 11, color: "#9ba3c0" }}>.txt or .vtt files only</div>
            <div style={{ fontSize: 11, color: "#9ba3c0", marginTop: 10, lineHeight: 1.8 }}>
              <strong style={{ color: "#1c2240" }}>Export from Teams:</strong><br />
              Recording → "..." → Open in Stream → Transcript → Download
            </div>
          </>
        )}
      </div>

      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6,
                      padding: "10px 14px", fontSize: 12, color: "#ef4444", marginBottom: 14 }}>
          {error}
        </div>
      )}

      <button onClick={handleSummarize} disabled={!file || loading}
              style={{ width: "100%", padding: 11, borderRadius: 6, border: "none",
                       background: (!file || loading) ? "#d4d8eb" : "#1c2240",
                       color: (!file || loading) ? "#9ba3c0" : "#fff",
                       fontSize: 13, fontWeight: 600, cursor: (!file || loading) ? "not-allowed" : "pointer",
                       fontFamily: "Outfit,sans-serif", transition: "background .15s", marginBottom: 16 }}>
        {loading ? "⏳ Analyzing transcript…" : "🚀 Summarize with Gemini"}
      </button>

      {result && (
        <div>
          <div style={{ height: 1, background: "#eef0f8", margin: "4px 0 16px" }} />
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", marginBottom: 12 }}>
            📋 {meetingName || file?.name}
          </div>

          <div style={{ background: "#f0f4ff", border: "1px solid #c7d0f0", borderRadius: 8,
                        padding: 14, marginBottom: 16, fontSize: 13, color: "#1c2240", lineHeight: 1.7 }}>
            {result.summary || "No summary available."}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 16 }}>
            {[
              { label: "Actions",   value: result.action_items?.length || 0 },
              { label: "Decisions", value: result.key_decisions?.length || 0 },
              { label: "Risks",     value: result.risks?.length || 0 },
              { label: "Sentiment", value: result.sentiment, color: sentimentColor[result.sentiment] || "#9ba3c0" },
            ].map(m => (
              <div key={m.label} style={{ background: "#fff", border: "1px solid #eef0f8",
                                          borderRadius: 8, padding: "10px 8px", textAlign: "center",
                                          boxShadow: "0 1px 3px rgba(28,34,64,.06)" }}>
                <div style={{ fontSize: typeof m.value === "number" ? 22 : 13,
                               fontWeight: 700, color: m.color || "#1c2240" }}>{m.value}</div>
                <div style={{ fontSize: 9, color: "#9ba3c0", textTransform: "uppercase",
                               letterSpacing: .8, marginTop: 2 }}>{m.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginBottom: 8 }}>✅ Action Items</div>
              {result.action_items?.length > 0 ? result.action_items.map((item, i) => (
                <div key={i} style={{ background: "#f8f9fc", border: "1px solid #eef0f8",
                                       borderRadius: 8, padding: "10px 12px", marginBottom: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#1c2240", marginBottom: 4 }}>{item.action}</div>
                  <div style={{ fontSize: 11, color: "#9ba3c0" }}>Owner: {item.owner} · Due: {item.due}</div>
                </div>
              )) : <div style={{ fontSize: 12, color: "#9ba3c0" }}>No action items detected.</div>}

              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginTop: 14, marginBottom: 8 }}>🎯 Key Decisions</div>
              {result.key_decisions?.length > 0 ? result.key_decisions.map((d, i) => (
                <div key={i} style={{ fontSize: 12, color: "#1c2240", padding: "6px 0",
                                       borderBottom: "1px solid #f0f2f8" }}>· {d}</div>
              )) : <div style={{ fontSize: 12, color: "#9ba3c0" }}>No decisions detected.</div>}
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginBottom: 8 }}>⚠️ Risks</div>
              {result.risks?.length > 0 ? result.risks.map((r, i) => (
                <div key={i} style={{ background: "#fffbeb", border: "1px solid #fde68a",
                                       borderRadius: 6, padding: "8px 10px", marginBottom: 6,
                                       fontSize: 12, color: "#92400e" }}>⚠️ {r}</div>
              )) : <div style={{ fontSize: 12, color: "#9ba3c0" }}>No risks detected.</div>}

              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginTop: 14, marginBottom: 8 }}>🔴 Escalations</div>
              {result.escalations?.length > 0 ? result.escalations.map((e, i) => (
                <div key={i} style={{ background: "#fef2f2", border: "1px solid #fca5a5",
                                       borderRadius: 6, padding: "8px 10px", marginBottom: 6,
                                       fontSize: 12, color: "#991b1b" }}>🔴 {e}</div>
              )) : <div style={{ fontSize: 12, color: "#9ba3c0" }}>No escalations detected.</div>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginBottom: 8 }}>📌 Topics</div>
              {(result.topics || []).map((t, i) => (
                <span key={i} style={{ display: "inline-block", background: "#eef0fb", color: "#6875b8",
                                        fontSize: 11, padding: "3px 8px", borderRadius: 4,
                                        marginRight: 5, marginBottom: 5 }}>{t}</span>
              ))}
              {!result.topics?.length && <div style={{ fontSize: 12, color: "#9ba3c0" }}>None</div>}
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                             letterSpacing: 1, marginBottom: 8 }}>👥 Attendees</div>
              {(result.attendees_mentioned || []).map((a, i) => (
                <span key={i} style={{ display: "inline-block", background: "#f0fdf4", color: "#166534",
                                        fontSize: 11, padding: "3px 8px", borderRadius: 4,
                                        marginRight: 5, marginBottom: 5 }}>{a}</span>
              ))}
              {!result.attendees_mentioned?.length && <div style={{ fontSize: 12, color: "#9ba3c0" }}>None</div>}
            </div>
          </div>

          <button onClick={downloadJSON}
                  style={{ padding: "9px 20px", background: "#f0f2f8", color: "#1c2240",
                           border: "1px solid #d4d8eb", borderRadius: 6, fontSize: 12,
                           fontWeight: 600, cursor: "pointer", fontFamily: "Outfit,sans-serif" }}>
            💾 Download Summary as JSON
          </button>
        </div>
      )}
    </Panel>
  );
}
