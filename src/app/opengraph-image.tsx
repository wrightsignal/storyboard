import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "ProcessGraph Roadmap";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f5f5f4",
          color: "#0b0b0b",
          padding: "80px",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            fontSize: 22,
            color: "#666666",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: 32,
          }}
        >
          ProcessGraph / Roadmap
        </div>
        <div
          style={{
            fontSize: 92,
            fontStyle: "italic",
            lineHeight: 1.05,
            fontFamily: "Georgia, serif",
            fontWeight: 700,
            maxWidth: 950,
          }}
        >
          See what we&apos;re building.
        </div>
        <div
          style={{
            marginTop: "auto",
            fontSize: 22,
            color: "#666666",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          A living, interactive view of where we are and where we&apos;re going.
        </div>
      </div>
    ),
    size
  );
}
