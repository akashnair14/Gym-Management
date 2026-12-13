import { ImageResponse } from "next/og";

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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(245, 158, 11, 0.18) 0%, rgba(245, 158, 11, 0.06) 38%, rgba(9, 9, 11, 0) 70%)",
          color: "#fafafa",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "28px",
            fontWeight: 700,
            color: "#f59e0b",
            letterSpacing: "-0.02em",
          }}
        >
          GymFlow
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              maxWidth: "900px",
            }}
          >
            Gym operations, without the guesswork.
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#a1a1aa",
              maxWidth: "780px",
              lineHeight: 1.4,
            }}
          >
            Member billing, QR check-ins, and multi-branch scheduling in one place.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "20px",
            color: "#71717a",
          }}
        >
          <span>Billing</span>
          <span>•</span>
          <span>QR Check-ins</span>
          <span>•</span>
          <span>Multi-branch</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
