import { GUIDES, getGuide } from "../../../content/guides";
import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../../lib/ogCard";

export const alt = "A WishlistGPT guide";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export default async function GuideOpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  return ogCard({ title: guide?.title ?? "Gift list guides", subtitle: "A WishlistGPT guide" });
}
