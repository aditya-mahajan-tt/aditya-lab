import { NovaMark } from "@/components/icons/NovaMark";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** The shared preview card: small label, large title, quiet footer line. */
export function ogCard(label: string, title: string, footer = "") {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "#070809",
        color: "#E9ECEB",
        fontFamily: "monospace",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 28,
          letterSpacing: 8,
          color: "#B6FF4A",
        }}
      >
        <NovaMark size={64} />
        {label}
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 28,
          fontSize: title.length > 20 ? 46 : 96,
          letterSpacing: 2,
        }}
      >
        {title}
      </div>
      <div
        style={{ display: "flex", marginTop: 40, fontSize: 30, letterSpacing: 2, color: "#98A09E" }}
      >
        {footer}
      </div>
    </div>,
    ogSize,
  );
}
