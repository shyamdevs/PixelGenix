import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 90,
        color: "white",
        background: "linear-gradient(115deg,#061b42,#125fb3)",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          fontSize: 25,
          letterSpacing: 6,
        }}
      >
        <div
          style={{
            width: 64,
            height: 5,
            background: "#ff883e",
            marginRight: 22,
          }}
        />
        IT SOLUTIONS
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 146,
          fontWeight: 700,
          letterSpacing: -8,
        }}
      >
        PIXEL<span style={{ color: "#8bdcff" }}>Genix</span>
      </div>
      <div style={{ display: "flex", fontSize: 44 }}>
        Design. Develop. Deliver.
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
