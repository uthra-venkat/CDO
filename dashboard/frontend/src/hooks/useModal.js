import { useState } from "react";

export default function useModal() {
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");

  const open = (item, type) => {
    const isApproval = type === "message" && item.category === "APPROVAL";
    setModal({ item, type, isApproval });
  };

  const close = () => setModal(null);

  return { modal, toast, setToast, open, close };
}
