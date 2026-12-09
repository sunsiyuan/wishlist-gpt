import type { Metadata } from "next";
import { FAQ, FAQ_UPDATED } from "../../content/faq";
import GuideShell from "../guides/GuideShell";
import { pageMetadata } from "../../lib/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "WishlistGPT FAQ",
  description: "How WishlistGPT works: gift lists made in ChatGPT, one link per list, givers reserve gifts without an account, and claims stay hidden from the list owner.",
  path: "/faq",
});

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((group) => group.items).map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return (
    <GuideShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">WishlistGPT FAQ</h1>
        <p className="mt-2 text-xs text-secondary dark:text-secondary-dark">Updated {FAQ_UPDATED}</p>
        {FAQ.map((group) => (
          <section key={group.section} className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight">{group.section}</h2>
            <dl className="mt-2">
              {group.items.map((item) => (
                <div key={item.q} className="mt-5">
                  <dt className="font-semibold">{item.q}</dt>
                  <dd className="m-0 mt-1 leading-relaxed text-secondary dark:text-secondary-dark">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </GuideShell>
  );
}
