import type { Metadata } from "next";
import { LAUNCH_NAME, launchUrl } from "../../lib/launch";
import { listLaunches, type PublicLaunch } from "../../server/launch/store";
import { getSiteUrl } from "../../lib/siteUrl";
import LaunchShell from "./LaunchShell";

export const revalidate = 300;

const DESCRIPTION =
  "New gift products from independent shops, every week. Each one can be added to a gift list in ChatGPT, so family and friends know what to get.";

export const metadata: Metadata = {
  title: { absolute: `${LAUNCH_NAME} — new gift products every week` },
  description: DESCRIPTION,
  alternates: { canonical: launchUrl("/") },
  openGraph: { type: "website", siteName: LAUNCH_NAME, title: LAUNCH_NAME, description: DESCRIPTION, url: launchUrl("/"), images: [`${getSiteUrl()}/opengraph-image`] },
};

/** Monday (UTC) of the week a product launched. */
function weekOf(iso: string): string {
  const date = new Date(iso);
  const monday = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - ((date.getUTCDay() + 6) % 7)));
  return monday.toISOString().slice(0, 10);
}

function LaunchCard({ launch }: { launch: PublicLaunch }) {
  return (
    <li>
      <a href={`/p/${launch.slug}`} className="group flex h-full flex-col rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light p-3 no-underline text-primary dark:text-primary-dark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={launch.image_url} alt={launch.name} loading="lazy" className="w-full aspect-square object-cover rounded-[10px] bg-sunken" />
        <span className="mt-3 text-[10px] font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark">{launch.brand}</span>
        <span className="mt-1 font-semibold leading-snug group-hover:underline">{launch.name}</span>
        <span className="mt-1 text-sm font-extrabold">{launch.price}</span>
        <span className="mt-1 text-xs text-secondary dark:text-secondary-dark leading-relaxed">For {launch.gift_for}</span>
      </a>
    </li>
  );
}

export default async function LaunchHome() {
  const launches = await listLaunches();
  const weeks = new Map<string, PublicLaunch[]>();
  for (const launch of launches) {
    const week = weekOf(launch.created_at);
    weeks.set(week, [...(weeks.get(week) ?? []), launch]);
  }
  return (
    <LaunchShell>
      <div className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">New gift products, every week</h1>
        <p className="mt-4 max-w-2xl text-secondary dark:text-secondary-dark leading-relaxed">{DESCRIPTION}</p>
        {launches.length === 0 ? (
          <p className="mt-10 rounded-card border border-border dark:border-border-dark p-5">
            The first week opens now. <a href="/submit">Submit your product</a> to be in it.
          </p>
        ) : (
          [...weeks.entries()].map(([week, items]) => (
            <section key={week} className="mt-10">
              <h2 className="text-lg font-semibold">
                Week of {new Date(`${week}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
              </h2>
              <ul className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 list-none p-0">
                {items.map((launch) => (
                  <LaunchCard key={launch.id} launch={launch} />
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </LaunchShell>
  );
}
