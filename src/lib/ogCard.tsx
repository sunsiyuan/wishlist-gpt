import { ImageResponse } from "next/og";

/** Link-preview card (1200×630) in the site's style: brand line, headline, one supporting line. */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

export function ogCard(params: { title: string; subtitle?: string }): ImageResponse {
  const { title, subtitle } = params;
  // Long guide titles get a smaller face so they stay within three lines.
  const titleSize = title.length > 70 ? 64 : title.length > 40 ? 76 : 92;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0A0A0A",
          color: "#FFFFFF",
          padding: "84px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            left: 420,
            width: 640,
            height: 480,
            background: "#FE2C55",
            opacity: 0.22,
            filter: "blur(120px)",
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 22, height: 22, borderRadius: 7, background: "#FE2C55", display: "flex" }} />
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>WishlistGPT</div>
        </div>
        <div style={{ fontSize: titleSize, fontWeight: 700, letterSpacing: -2, lineHeight: 1.08, marginTop: 40, display: "flex" }}>
          {title}
        </div>
        {subtitle ? (
          <div style={{ fontSize: 34, color: "#9A9AA0", marginTop: 28, maxWidth: 1000, display: "flex" }}>{subtitle}</div>
        ) : null}
      </div>
    ),
    { ...OG_SIZE },
  );
}
