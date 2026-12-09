import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PARTNERS, PICKS_PAGES, SEASONS, getPicksPage, inSeason, type Pick } from "../../../content/picks";
import { getSiteUrl } from "../../../lib/siteUrl";
import GuideShell from "../../guides/GuideShell";

type Props = { params: Promise<{ slug: string }> };

// Re-render daily so seasonal picks appear and drop off on their own.
export const revalidate = 86400;

export function generateStaticParams() {
  return PICKS_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPicksPage((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/gifts/${page.slug}` },
    openGraph: { type: "article", title: page.title, description: page.description, url: `/gifts/${page.slug}` },
  };
}

/** Prefilled ChatGPT prompt (?q= fills the composer without sending). */
function addToListUrl(productUrl: string): string {
  return `https://chatgpt.com/?q=${encodeURIComponent(`Use WishlistGPT to add this to my gift list: ${productUrl}`)}`;
}

function PickList({ picks }: { picks: Pick[] }) {
  return (
    <ul className="mt-5 flex flex-col gap-6 list-none p-0">
      {picks.map((pick) => {
              const partner = PARTNERS[pick.partner];
              const url = partner.link(pick.path);
              return (
                <li key={pick.path} className="flex flex-col sm:flex-row gap-5 rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pick.image} alt={pick.title} loading="lazy" className="w-full sm:w-48 aspect-square object-cover rounded-[10px] bg-sunken" />
                  <div className="flex flex-1 flex-col gap-2">
                    <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark">{partner.name}</span>
                    <h3 className="m-0 text-lg font-semibold">{pick.title}</h3>
                    <p className="m-0 text-sm">
                      {pick.salePrice ? (
                        <>
                          <span className="font-extrabold">{pick.salePrice}</span>{" "}
                          <span className="text-secondary dark:text-secondary-dark">on sale · list {pick.listPrice}</span>
                        </>
                      ) : (
                        <span className="font-extrabold">{pick.listPrice}</span>
                      )}
                    </p>
                    <p className="m-0 text-sm leading-relaxed">{pick.blurb}</p>
                    <ul className="m-0 pl-5 list-disc text-xs text-secondary dark:text-secondary-dark">
                      {pick.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      <a href={url} target="_blank" rel="sponsored noopener" className="rounded-button bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-4 py-2 text-sm font-bold no-underline">
                        See it at {partner.name}
                      </a>
                      <a href={addToListUrl(url)} target="_blank" rel="noopener" className="rounded-button border border-border dark:border-border-dark px-4 py-2 text-sm font-semibold no-underline">
                        Add to my list in ChatGPT
                      </a>
                    </div>
                  </div>
                </li>
              );
      })}
    </ul>
  );
}

export default async function PicksPageView({ params }: Props) {
  const page = getPicksPage((await params).slug);
  if (!page) notFound();
  const yearRound = page.picks.filter((pick) => !pick.season);
  const seasonal = page.picks.filter((pick) => pick.season && inSeason(pick.season));
  const shown = [...yearRound, ...seasonal];
  const partnerNames = [...new Set(shown.map((pick) => PARTNERS[pick.partner].name))];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: page.title,
    url: `${getSiteUrl()}/gifts/${page.slug}`,
    itemListElement: shown.map((pick, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: pick.title,
        image: pick.image,
        brand: { "@type": "Brand", name: PARTNERS[pick.partner].name },
        url: `${PARTNERS[pick.partner].site}${pick.path}`,
        description: pick.blurb,
      },
    })),
  };

  return (
    <GuideShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{page.title}</h1>
        <p className="mt-4 text-lg text-secondary dark:text-secondary-dark">{page.description}</p>
        <p className="mt-3 rounded-button bg-sunken dark:bg-sunken-dark px-3 py-2 text-xs text-secondary dark:text-secondary-dark">
          {partnerNames.join(", ")} {partnerNames.length === 1 ? "is a" : "are"} WishlistGPT partner{partnerNames.length === 1 ? "" : "s"}. We may earn a commission when you buy through links on this page.
        </p>

        {page.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-relaxed">{paragraph}</p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 flex flex-col gap-2 pl-5 list-disc leading-relaxed">
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {yearRound.length ? (
          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Year-round favorites</h2>
            <p className="mt-1 text-xs text-secondary dark:text-secondary-dark">Prices as checked on {page.pricesChecked}; stores change them.</p>
            <PickList picks={yearRound} />
          </section>
        ) : null}

        {seasonal.length ? (
          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">For {SEASONS[seasonal[0].season!].name}</h2>
            <p className="mt-1 text-xs text-secondary dark:text-secondary-dark">
              Seasonal sets, shown until {SEASONS[seasonal[0].season!].until.replace("-", "/")}. Prices as checked on {page.pricesChecked}.
            </p>
            <PickList picks={seasonal} />
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="text-xl font-semibold tracking-tight">Questions</h2>
          <dl className="mt-3">
            {page.faq.map((item) => (
              <div key={item.q} className="mt-5">
                <dt className="font-semibold">{item.q}</dt>
                <dd className="m-0 mt-1 leading-relaxed text-secondary dark:text-secondary-dark">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="mt-12 text-sm text-secondary dark:text-secondary-dark">
          Make a brand people love to gift? <Link href="/gifts/submit">Suggest a product</Link>.
        </p>
      </article>
    </GuideShell>
  );
}
