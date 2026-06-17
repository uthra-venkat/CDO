export default function ErrorScreen({ error, onRetry }) {
  return (
    <div style={{ fontFamily: "Outfit,sans-serif", background: "#f0f2f8", minHeight: "100vh",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 12, padding: 32, maxWidth: 420, width: "90%",
                    boxShadow: "0 4px 20px rgba(28,34,64,.1)", textAlign: "center" }}>
        <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1c2240", marginBottom: 8 }}>Cannot reach API</div>
        <div style={{ fontSize: 13, color: "#555", lineHeight: 1.7, marginBottom: 20 }}>{error}</div>
        <div style={{ fontSize: 12, color: "#9ba3c0", background: "#f8f9fc", borderRadius: 6,
                      padding: "10px 14px", marginBottom: 20, fontFamily: "monospace", textAlign: "left" }}>
          uvicorn main:app --reload<br/>
          <span style={{ color: "#6875b8" }}># must run in cdo_office/sample/</span>
        </div>
        <button onClick={onRetry}
                style={{ background: "#1c2240", color: "#fff", border: "none", padding: "10px 24px",
                         borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer",
                         fontFamily: "Outfit,sans-serif" }}>
          Retry
        </button>
      </div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');`}</style>
    </div>
  );
}
