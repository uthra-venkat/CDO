export function escalationLevel(keywords = []) {
  const criticalKws = ["critical", "risk", "fail", "failed", "escalate", "escalation", "loss", "urgent", "blocked", "overdue"];
  return keywords.some(k => criticalKws.includes(k)) ? "critical" : "high";
}

export function fmtDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-GB", {
      weekday: "short", day: "2-digit", month: "short", year: "numeric",
    });
  } catch { return iso; }
}

export function fmtTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: true });
  } catch { return iso; }
}
