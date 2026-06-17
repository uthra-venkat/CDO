import { API_BASE } from "../constants";

export default function LoadingScreen() {
  return (
    <div style={{ fontFamily: "Outfit,sans-serif", background: "#f0f2f8", minHeight: "100vh",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 16 }}>⏳</div>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#1c2240" }}>Loading CDO Command Center…</div>
        <div style={{ fontSize: 12, color: "#9ba3c0", marginTop: 6 }}>Connecting to API at {API_BASE}</div>
      </div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');`}</style>
    </div>
  );
}
