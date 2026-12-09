import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../../lib/ogCard";

export const alt = "Gift list apps compared";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return ogCard({ title: "Gift list apps compared", subtitle: "Who has to sign up, and what the receiver can see" });
}
