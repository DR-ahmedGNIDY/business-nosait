import { ImageResponse } from "next/og";

// iOS ignores SVG for the home-screen icon, so this route renders a real PNG.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // iOS applies its own squircle mask, so the artwork is full-bleed.
          background: "#1877F2",
          color: "#ffffff",
          fontSize: 108,
          fontWeight: 700,
        }}
      >
        N
      </div>
    ),
    size
  );
}
