import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "../../content/guides";
import GuideShell from "./GuideShell";
import { pageMetadata } from "../../lib/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "Gift list guides",
  description: "Practical guides for birthdays, holidays, Secret Santa and weddings: one list, one link, no duplicate gifts.",
  path: "/guides",
});

export default function GuidesIndex() {
  return (
    <GuideShell>
      <div className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Gift list guides</h1>
        <p className="mt-3 text-secondary dark:text-secondary-dark">
          Choosing an app? See <Link href="/compare/gift-list-apps">gift list apps compared</Link>.
        </p>
        <ul className="mt-8 flex flex-col gap-6 list-none p-0">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <Link href={`/guides/${guide.slug}`} className="text-lg font-semibold">
                {guide.title}
              </Link>
              <p className="m-0 mt-1 text-secondary dark:text-secondary-dark">{guide.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </GuideShell>
  );
}
