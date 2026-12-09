import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../lib/ogCard";

export const alt = "Gift picks";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return ogCard({ title: "Gift picks", subtitle: "Gift ideas worth putting on a list" });
}
