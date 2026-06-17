export default function PanelLabel({ children, style = {} }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 600, color: "#9ba3c0", textTransform: "uppercase",
                  letterSpacing: 1, marginBottom: 12, ...style }}>
      {children}
    </div>
  );
}
