import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { badgeSnippet, launchUrl } from "../../../../lib/launch";
import { getLaunchBySlug } from "../../../../server/launch/store";
import LaunchShell from "../../LaunchShell";
import RecheckButton from "./RecheckButton";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

/** Prefilled ChatGPT prompt (?q= fills the composer without sending). */
function addToListUrl(productUrl: string): string {
  return `https://chatgpt.com/?q=${encodeURIComponent(`Use WishlistGPT to add this to my gift list: ${productUrl}`)}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const launch = await getLaunchBySlug((await params).slug);
  if (!launch) return {};
  const url = launchUrl(`/p/${launch.slug}`);
  const title = `${launch.name} by ${launch.brand}`;
  const description = `${launch.price} · A gift for ${launch.gift_for}. ${launch.description}`.slice(0, 300);
  return {
    title,
    description,
    alternates: { canonical: url },
    // Pages earn indexing with the badge; without it they're listed but kept out of search.
    robots: launch.badge_status === "dofollow" ? undefined : { index: false, follow: true },
    openGraph: { type: "website", title, description, url, images: [{ url: launch.image_url, alt: launch.name }] },
    twitter: { card: "summary_large_image", title, description, images: [launch.image_url] },
  };
}

export default async function LaunchProductPage({ params }: Props) {
  const launch = await getLaunchBySlug((await params).slug);
  if (!launch) notFound();
  const verified = launch.badge_status === "dofollow";
  const pageUrl = launchUrl(`/p/${launch.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: launch.name,
    brand: { "@type": "Brand", name: launch.brand },
    image: launch.image_url,
    description: launch.description,
    url: launch.product_url,
  };
  return (
    <LaunchShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="pt-8 flex flex-col md:flex-row gap-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={launch.image_url} alt={launch.name} className="w-full md:w-[420px] aspect-square object-cover rounded-card bg-sunken" />
        <div className="flex flex-1 flex-col gap-3">
          <span className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark">{launch.brand}</span>
          <h1 className="m-0 text-3xl font-semibold tracking-tight">{launch.name}</h1>
          <p className="m-0 text-xl font-extrabold">{launch.price}</p>
          <p className="m-0 text-secondary dark:text-secondary-dark">A gift for {launch.gift_for}</p>
          <p className="m-0 leading-relaxed whitespace-pre-line">{launch.description}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <a href={launch.buy_url ?? launch.product_url} target="_blank" rel={verified ? "noopener" : "nofollow noopener"} className="rounded-button bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-5 py-2.5 text-sm font-bold no-underline">
              See it at {launch.shop_host}
            </a>
            <a href={addToListUrl(launch.buy_url ?? launch.product_url)} target="_blank" rel="noopener" className="rounded-button border border-border dark:border-border-dark px-5 py-2.5 text-sm font-semibold no-underline text-primary dark:text-primary-dark">
              Add to my gift list in ChatGPT
            </a>
          </div>
          <p className="m-0 text-xs text-secondary dark:text-secondary-dark">
            Listed by the shop on {new Date(launch.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}. Prices and stock are the shop’s.
          </p>
        </div>
      </article>
      <section className="mt-14 rounded-card border border-border dark:border-border-dark p-5 text-sm">
        <h2 className="m-0 text-base font-semibold">Is this your product?</h2>
        <p className="mt-2 mb-0 text-secondary dark:text-secondary-dark leading-relaxed">
          {verified
            ? "Badge found on your site — the link to your shop is followed and this page is in our sitemap. We check daily."
            : "We haven’t found the badge on your shop’s homepage yet, so the link to your shop is nofollow and this page isn’t indexed. Add the badge, then check again."}
        </p>
        {verified ? null : (
          <>
            <pre className="mt-3 overflow-x-auto rounded-[10px] bg-sunken dark:bg-background-dark-light p-3 text-xs whitespace-pre-wrap break-all">{badgeSnippet({ href: pageUrl })}</pre>
            <RecheckButton slug={launch.slug} />
          </>
        )}
      </section>
    </LaunchShell>
  );
}

// Pages render on first request, then revalidate (ISR).
export function generateStaticParams() {
  return [];
}
