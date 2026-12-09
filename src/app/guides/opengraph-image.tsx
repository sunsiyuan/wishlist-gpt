import { OG_CONTENT_TYPE, OG_SIZE, ogCard } from "../../lib/ogCard";

export const alt = "Gift list guides";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function OpengraphImage() {
  return ogCard({ title: "Gift list guides", subtitle: "Birthdays, holidays, Secret Santa, weddings — no duplicate gifts" });
}
