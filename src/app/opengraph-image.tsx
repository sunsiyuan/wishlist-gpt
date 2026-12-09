import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../lib/ogCard";

// Social / directory link-preview card for the homepage (and any page without its own).
export const alt = "WishlistGPT — Gift lists everyone can actually use";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return ogCard({ title: "Gift lists, made in ChatGPT.", subtitle: "Anyone taps “I’ll get this” — no sign-up, no double gifts." });
}
