import { useState } from "react";
import useDashboardData from "./hooks/useDashboardData";
import useModal from "./hooks/useModal";
import AppHeader from "./components/layout/AppHeader";
import TabBar from "./components/layout/TabBar";
import AppFooter from "./components/layout/AppFooter";
import MetricCard from "./components/MetricCard";
import Toast from "./components/Toast";
import Modal from "./components/modal/Modal";
import LoadingScreen from "./components/LoadingScreen";
import ErrorScreen from "./components/ErrorScreen";
import ExecutiveTab from "./components/tabs/ExecutiveTab";
import AnalysisTab from "./components/tabs/AnalysisTab";
import MeetingsTab from "./components/tabs/MeetingsTab";
import MessagesTab from "./components/tabs/MessagesTab";
import MeetingSummaryTab from "./components/tabs/MeetingSummaryTab";
import SearchTab from "./components/tabs/SearchTab";

export default function App() {
  const [activeTab, setActiveTab] = useState(0);
  const { data, loading, apiError, lastSync, loadData } = useDashboardData();
  const { modal, toast, setToast, open, close } = useModal();

  if (loading) return <LoadingScreen />;
  if (apiError) return <ErrorScreen error={apiError} onRetry={loadData} />;

  const { stats, escalations, actions, decisions, meetings, messages } = data;

  const syncTime = lastSync
    ? lastSync.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : "--:--";

  const metrics = [
    { label: "Meetings",    value: stats.meetings,    color: "#1c2240" },
    { label: "Messages",    value: stats.messages,    color: "#1c2240" },
    { label: "Escalations", value: stats.escalations, color: "#ef4444" },
    { label: "Actions",     value: stats.actions,     color: "#10b981" },
    { label: "Decisions",   value: stats.decisions,   color: "#1c2240" },
  ];

  return (
    <div style={{ fontFamily: "Outfit,sans-serif", background: "#f0f2f8", minHeight: "100vh", padding: 16 }}>
      <AppHeader syncTime={syncTime} escalationCount={escalations.length} onRefresh={loadData} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, marginBottom: 12 }}>
        {metrics.map((m, i) => (
          <MetricCard key={m.label} label={m.label} value={m.value} color={m.color}
                      onClick={() => setActiveTab(i)} />
        ))}
      </div>

      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 0 && <ExecutiveTab escalations={escalations} meetings={meetings} actions={actions} onOpen={open} />}
      {activeTab === 1 && <AnalysisTab escalations={escalations} actions={actions} decisions={decisions} onOpen={open} />}
      {activeTab === 2 && <MeetingsTab meetings={meetings} onOpen={open} />}
      {activeTab === 3 && <MessagesTab messages={messages} onOpen={open} />}
      {activeTab === 4 && <MeetingSummaryTab />}
      {activeTab === 5 && <SearchTab onOpen={open} />}

      <AppFooter syncTime={syncTime} />

      {modal && (
        <Modal item={modal.item} type={modal.type} onClose={close}
               isApproval={modal.isApproval} setToast={setToast} />
      )}
      <Toast message={toast} />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
      `}</style>
    </div>
  );
}
