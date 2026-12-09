import type { Metadata } from "next";
import Link from "next/link";
import { PICKS_PAGES } from "../../content/picks";
import GuideShell from "../guides/GuideShell";
import { pageMetadata } from "../../lib/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "Gift picks",
  description: "Gift ideas worth putting on a list — what to check before you buy, and products we like. Partner picks are labeled.",
  path: "/gifts",
});

export default function GiftsIndex() {
  return (
    <GuideShell>
      <div className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Gift picks</h1>
        <ul className="mt-8 flex flex-col gap-6 list-none p-0">
          {PICKS_PAGES.map((page) => (
            <li key={page.slug}>
              <Link href={`/gifts/${page.slug}`} className="text-lg font-semibold">
                {page.title}
              </Link>
              <p className="m-0 mt-1 text-secondary dark:text-secondary-dark">{page.description}</p>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-sm text-secondary dark:text-secondary-dark">
          Make a brand people love to gift? <Link href="/gifts/submit">Suggest a product</Link>.
        </p>
      </div>
    </GuideShell>
  );
}
