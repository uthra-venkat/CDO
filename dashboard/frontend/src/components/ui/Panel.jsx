export default function Panel({ children, style = {} }) {
  return (
    <div style={{ background: "#fff", borderRadius: 10, padding: 16,
                  boxShadow: "0 1px 3px rgba(28,34,64,.07)", border: "1px solid #eef0f8",
                  marginBottom: 12, ...style }}>
      {children}
    </div>
  );
}
