import type { Metadata } from "next";
import { badgeSnippet, launchUrl } from "../../../lib/launch";
import { getSiteUrl } from "../../../lib/siteUrl";
import LaunchShell from "../LaunchShell";
import LaunchForm from "./LaunchForm";

const DESCRIPTION =
  "List a gift product from your shop on Gift Launch. Free. Add our badge to your site and the link to your shop is dofollow and your page is indexed.";

export const metadata: Metadata = {
  title: "Submit a product",
  description: DESCRIPTION,
  alternates: { canonical: launchUrl("/submit") },
  openGraph: { type: "website", title: "Submit a product to Gift Launch", description: DESCRIPTION, url: launchUrl("/submit"), images: [`${getSiteUrl()}/opengraph-image`] },
};

export default function LaunchSubmitPage() {
  return (
    <LaunchShell>
      <div className="pt-8 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight">Submit a product</h1>
        <p className="mt-4 text-secondary dark:text-secondary-dark leading-relaxed">{DESCRIPTION}</p>

        <h2 className="mt-10 text-lg font-semibold">How it works</h2>
        <ul className="mt-3 pl-5 list-disc leading-relaxed">
          <li>Free, published right away, in this week’s list.</li>
          <li>
            <b>With the badge</b> on your shop’s homepage (or another page on the same domain): your product page is indexed and listed in our sitemap, and the
            link to your shop is <b>dofollow</b>.
          </li>
          <li>Without it, or if the badge link is nofollow: the page is still listed, but noindex, with a nofollow link.</li>
          <li>We re-check every badge daily. Remove it and the link goes back to nofollow.</li>
          <li>Real products only: a working product page, a real photo, a price, and a description of at least 80 characters. Up to 5 products per shop.</li>
        </ul>

        <h2 className="mt-10 text-lg font-semibold">1. Add the badge</h2>
        <p className="mt-2 text-secondary dark:text-secondary-dark">Paste one of these into your site’s footer. Keep the link without rel=&quot;nofollow&quot;.</p>
        <div className="mt-4 flex flex-col gap-4">
          {[false, true].map((dark) => (
            <div key={String(dark)} className="rounded-card border border-border dark:border-border-dark p-4">
              <div className={`inline-block rounded-[10px] p-3 ${dark ? "bg-[#111]" : "bg-white"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={dark ? "/badge-dark.svg" : "/badge.svg"} alt="Featured on WishlistGPT Gift Launch" width={250} height={56} />
              </div>
              <pre className="mt-3 mb-0 overflow-x-auto rounded-[10px] bg-sunken dark:bg-background-dark-light p-3 text-xs whitespace-pre-wrap break-all">{badgeSnippet({ dark })}</pre>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-lg font-semibold">2. Tell us about the product</h2>
        <LaunchForm />
      </div>
    </LaunchShell>
  );
}
