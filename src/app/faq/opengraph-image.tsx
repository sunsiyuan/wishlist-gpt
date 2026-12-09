import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../lib/ogCard";

export const alt = "WishlistGPT FAQ";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return ogCard({ title: "WishlistGPT FAQ", subtitle: "Gift lists made in ChatGPT · givers need no account · claims stay hidden" });
}
