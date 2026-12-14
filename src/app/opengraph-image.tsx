import { ImageResponse } from "next/og";

export const alt = "OrdoNonet — combo jazzowe";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(ellipse 80% 70% at 15% 20%, #1a2a4a 0%, transparent 55%), radial-gradient(ellipse 50% 45% at 90% 85%, rgba(200,35,51,0.28) 0%, transparent 50%), #07090f",
          color: "#f4f6fa",
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#9aa6b8",
          }}
        >
          Combo jazzowe
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              lineHeight: 1,
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            OrdoNonet
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 34,
              color: "#9aa6b8",
              maxWidth: 820,
              lineHeight: 1.35,
            }}
          >
            Dialog dętych, rytmu i wokalu · Glass of Life (2027)
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 24,
            color: "#9aa6b8",
          }}
        >
          <div
            style={{
              width: 48,
              height: 3,
              background: "#c82333",
              borderRadius: 2,
            }}
          />
          ordononet.pl
        </div>
      </div>
    ),
    { ...size },
  );
}
