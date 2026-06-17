import { PRODAPT_LOGO_WHITE } from "../../constants";

export default function AppFooter({ syncTime }) {
  return (
    <div style={{ marginTop: 20, paddingTop: 12, borderTop: "1px solid #eef0f8",
                  display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ background: "#1c2240", borderRadius: 6, padding: "5px 10px",
                      display: "inline-flex", alignItems: "center" }}
             dangerouslySetInnerHTML={{ __html: PRODAPT_LOGO_WHITE }} />
        <span style={{ fontSize: 11, color: "#9ba3c0", fontWeight: 500 }}>Powered by Prodapt</span>
      </div>
      <span style={{ fontSize: 10, color: "#c0c4d4" }}>
        CDO Command Center · Last refreshed {syncTime}
      </span>
    </div>
  );
}
