import * as React from "react";
import Image from "next/image";
import { useTerminalTheme, mono } from "../../../terminal-theme";

const ImagePopup = ({ visible, setVisible, img, alt }: { visible: boolean, setVisible: (v: boolean) => void, img: string, alt: string }) => {
  const { c } = useTerminalTheme();
  if (!visible) return null;
  return (
    <div
      onClick={() => setVisible(false)}
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        background: "rgba(0,0,0,0.8)",
        zIndex: 9999,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        cursor: "pointer",
      }}
    >
      <div style={{ border: `1px solid ${c.border}`, borderRadius: "4px", overflow: "hidden", maxWidth: "90vw", maxHeight: "90vh" }}>
        <Image src={img} alt={alt} width={1600} height={1200} sizes="90vw" style={{ width: "auto", height: "auto", maxWidth: "90vw", maxHeight: "90vh", display: "block" }} />
      </div>
    </div>
  );
};

export default ImagePopup;
