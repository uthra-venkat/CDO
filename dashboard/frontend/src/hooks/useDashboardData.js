import { useState, useEffect } from "react";
import { API_BASE } from "../constants";
import { escalationLevel } from "../utils/formatters";

export default function useDashboardData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [statsRes, analysisRes, meetingsRes, messagesRes] = await Promise.all([
        fetch(`${API_BASE}/api/stats`).then(r => { if (!r.ok) throw new Error(`Stats: ${r.status}`); return r.json(); }),
        fetch(`${API_BASE}/api/analysis`).then(r => { if (!r.ok) throw new Error(`Analysis: ${r.status}`); return r.json(); }),
        fetch(`${API_BASE}/api/meetings`).then(r => { if (!r.ok) throw new Error(`Meetings: ${r.status}`); return r.json(); }),
        fetch(`${API_BASE}/api/messages`).then(r => { if (!r.ok) throw new Error(`Messages: ${r.status}`); return r.json(); }),
      ]);

      const escalationTitles = new Set((analysisRes.escalations || []).map(e => e.title));

      const escalations = (analysisRes.escalations || []).map((e, i) => ({
        ...e, id: i, level: escalationLevel(e.keywords || []),
      }));

      const actions = (analysisRes.actions || []).map((a, i) => ({ ...a, id: i }));
      const decisions = (analysisRes.decisions || []).map((d, i) => ({ ...d, id: i }));

      const meetings = (meetingsRes.meetings || []).map((m, i) => ({
        ...m, id: i, flagged: escalationTitles.has(m.subject),
      }));

      const messages = (messagesRes.messages || []).map((m, i) => ({ ...m, id: i }));

      setData({ stats: statsRes, escalations, actions, decisions, meetings, messages });
      setLastSync(new Date());
    } catch (e) {
      setApiError(`${e.message}. Make sure the FastAPI server is running at ${API_BASE}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  return { data, loading, apiError, lastSync, loadData };
}
