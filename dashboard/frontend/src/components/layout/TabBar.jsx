import { TABS, TAB_ICONS } from "../../constants";

export default function TabBar({ activeTab, onTabChange }) {
  return (
    <div style={{ display: "flex", gap: 5, marginBottom: 14, flexWrap: "wrap" }}>
      {TABS.map((t, i) => (
        <button key={t} onClick={() => onTabChange(i)}
                style={{ padding: "7px 13px", fontSize: 12, borderRadius: 6, cursor: "pointer",
                         fontWeight: 500, border: "none", fontFamily: "Outfit,sans-serif",
                         display: "flex", alignItems: "center", gap: 5, transition: "all .15s",
                         background: activeTab === i ? "#1c2240" : "#fff",
                         color: activeTab === i ? "#fff" : "#9ba3c0" }}>
          <span>{TAB_ICONS[i]}</span>{t}
        </button>
      ))}
    </div>
  );
}
