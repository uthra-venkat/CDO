export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, background: "#10b981", color: "#fff",
                  padding: "12px 18px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  boxShadow: "0 6px 20px rgba(0,0,0,.15)", zIndex: 2000 }}>
      {message}
    </div>
  );
}
