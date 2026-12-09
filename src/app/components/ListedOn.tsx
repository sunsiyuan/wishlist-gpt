import { LISTED_ON } from "../../lib/listed-on";

/**
 * Directory badges. Rendered first in the page's HTML (verifiers read only the start of the
 * page) and moved under the footer visually with order-last.
 */
export default function ListedOn() {
  if (LISTED_ON.length === 0) return null;
  return (
    <section aria-label="Listed on" className="order-last mx-auto w-full max-w-5xl px-5 sm:px-8 pb-10 flex flex-wrap items-center gap-3 opacity-70 grayscale">
      {LISTED_ON.map((badge) => (
        <a key={badge.site} href={badge.href} target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={badge.src} alt={badge.alt} width={badge.w} height={badge.h} style={{ height: 28, width: "auto" }} loading="lazy" />
        </a>
      ))}
    </section>
  );
}
