import { ImageResponse } from "next/og";
import { getGiftList } from "../../../server/shares";

// Link preview when a gift link is pasted into iMessage / WhatsApp / email: the list's own name.
export const alt = "A gift list on WishlistGPT";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ShareOpengraphImage({ params }: { params: Promise<{ share_id: string }> }) {
  const { share_id: shareId } = await params;
  const gift = await getGiftList({ shareId });
  const title = gift?.list_name ?? "A gift list";
  const from = gift?.owner_name ? `from ${gift.owner_name} · ` : "";
  const count = gift?.items.length ?? 0;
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
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 22, height: 22, borderRadius: 7, background: "#FE2C55", display: "flex" }} />
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>WishlistGPT</div>
        </div>
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05, marginTop: 44, display: "flex" }}>
          {title}
        </div>
        <div style={{ fontSize: 36, color: "#9A9AA0", marginTop: 30, display: "flex" }}>
          {from}{count > 0 ? `${count} gift idea${count === 1 ? "" : "s"} · ` : ""}tap “I’ll get this” so nobody buys it twice
        </div>
      </div>
    ),
    { ...size },
  );
}
