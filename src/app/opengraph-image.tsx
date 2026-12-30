import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.displayName} — software developer and voice actor`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#120b1c",
          color: "#f5efe4",
          border: "12px solid #d8ae52",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 24,
            letterSpacing: "0.16em",
            color: "#3ec6b6",
          }}
        >
          CODE × VOICE · PORTFOLIO
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 700,
            }}
          >
            {SITE.displayName}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#d8ae52" }}>
            Software Developer · Dubber · Voice Actor
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#a69bb7" }}>
          Computer vision · AI agents · Web applications
        </div>
      </div>
    ),
    size,
  );
}