import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { getGiftList, type GiftList } from "../../../server/shares";
import { GIVER_COOKIE, hashClaimerKey } from "../../../server/claims/store";
import { getSiteUrl } from "../../../lib/siteUrl";
import ShareViewTracker from "./ShareViewTracker";
import GiftListClient from "./GiftListClient";

export const dynamic = "force-dynamic";

type SharePageProps = { params: Promise<{ share_id: string }> };

function listTitle(gift: GiftList): string {
  return gift.owner_name ? `${gift.owner_name}’s ${gift.list_name}` : gift.list_name;
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { share_id: shareId } = await params;
  const gift = await getGiftList({ shareId });
  if (!gift) return { title: "Gift list — WishlistGPT", robots: { index: false } };
  const title = listTitle(gift);
  return {
    title: `${title} — WishlistGPT`,
    description: `${gift.items.length} gift ideas. Pick one and mark “I’ll get this” so nobody buys it twice.`,
    // Personal lists travel by link; keep them out of search indexes.
    robots: { index: false, follow: false },
    alternates: { types: { "application/json": `/s/${gift.share_id}/list.json` } },
  };
}

export default async function SharePage({ params }: SharePageProps) {
  const { share_id: shareId } = await params;
  const giverKey = (await cookies()).get(GIVER_COOKIE)?.value;
  const locale = (await headers()).get("accept-language")?.split(",")[0]?.trim() || "en-US";
  const gift = await getGiftList({
    shareId,
    viewerKeyHash: giverKey ? hashClaimerKey(giverKey) : null,
    locale,
  });
  if (!gift) notFound();

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const isOwner = data?.claims?.sub === gift.owner_user_id;
  // The owner sees their list exactly as before anyone claimed anything.
  const items = isOwner
    ? gift.items.map((item) => ({ ...item, status: "available" as const, claimed_by: null }))
    : gift.items;

  const title = listTitle(gift);
  const pageUrl = `${getSiteUrl()}/s/${gift.share_id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    url: pageUrl,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: item.title,
        ...(item.image ? { image: item.image } : {}),
        ...(item.url ? { url: item.url } : {}),
        ...(item.note ? { description: item.note } : {}),
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {isOwner ? null : <ShareViewTracker shareId={gift.share_id} />}
      <GiftListClient
        shareId={gift.share_id}
        title={title}
        ownerName={gift.owner_name}
        items={items}
        isOwner={isOwner}
      />
    </>
  );
}
