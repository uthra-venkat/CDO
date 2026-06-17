import { useState } from "react";

export default function ClickRow({ onClick, children, style = {} }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick}
         onMouseEnter={() => setHovered(true)}
         onMouseLeave={() => setHovered(false)}
         style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 8px",
                  borderBottom: "1px solid #f0f2f8", cursor: "pointer", borderRadius: 6,
                  background: hovered ? "#f8f9fc" : "transparent",
                  transition: "background .15s", ...style }}>
      {children}
    </div>
  );
}
