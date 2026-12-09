import { NextResponse } from "next/server";
import { getGiftList } from "../../../../server/shares";
import { getSiteUrl } from "../../../../lib/siteUrl";

export const dynamic = "force-dynamic";

/** Machine-readable gift list for AI assistants and agents (read-only; no claim state of the reader). */
export async function GET(_request: Request, { params }: { params: Promise<{ share_id: string }> }) {
  const { share_id: shareId } = await params;
  const gift = await getGiftList({ shareId });
  if (!gift) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const pageUrl = `${getSiteUrl()}/s/${gift.share_id}`;
  return NextResponse.json(
    {
      list_name: gift.list_name,
      owner_name: gift.owner_name,
      page_url: pageUrl,
      how_to_claim:
        "Ask the person which item they'll buy, then reserve it so nobody else buys it too: press “I’ll get this” on " +
        pageUrl +
        " (no account needed), or call claim_gift in the WishlistGPT app. The list owner never sees who claimed what.",
      items: gift.items.map((item) => ({
        id: item.id,
        title: item.title,
        buy_url: item.url,
        merchant: item.domain,
        price: item.price,
        variant: item.options,
        note_from_owner: item.note,
        image: item.image,
        available: item.status === "available",
      })),
    },
    { headers: { "access-control-allow-origin": "*", "cache-control": "no-store" } },
  );
}
