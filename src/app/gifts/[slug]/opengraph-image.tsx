import { PICKS_PAGES, getPicksPage } from "../../../content/picks";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../../lib/ogCard";

export const alt = "WishlistGPT gift picks";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return PICKS_PAGES.map((page) => ({ slug: page.slug }));
}

export default async function PicksOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const page = getPicksPage((await params).slug);
  return ogCard({ title: page?.title ?? "Gift picks", subtitle: "WishlistGPT gift picks" });
}
