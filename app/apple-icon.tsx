import { NovaMark } from "@/components/icons/NovaMark";
import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon — SVG favicons aren't supported for iOS home-screen icons. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#070809",
      }}
    >
      <NovaMark size={156} />
    </div>,
    { ...size },
  );
}
