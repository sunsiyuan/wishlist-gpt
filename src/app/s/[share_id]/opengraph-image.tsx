import { getGiftList } from "../../../server/shares";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../../lib/ogCard";

// Link preview when a gift link is pasted into iMessage / WhatsApp / email: the list's own name.
export const alt = "A gift list on WishlistGPT";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function ShareOpengraphImage({ params }: { params: Promise<{ share_id: string }> }) {
  const { share_id: shareId } = await params;
  const gift = await getGiftList({ shareId });
  const count = gift?.items.length ?? 0;
  const from = gift?.owner_name ? `from ${gift.owner_name} · ` : "";
  return ogCard({
    title: gift?.list_name ?? "A gift list",
    subtitle: `${from}${count > 0 ? `${count} gift idea${count === 1 ? "" : "s"} · ` : ""}tap “I’ll get this” so nobody buys it twice`,
  });
}
