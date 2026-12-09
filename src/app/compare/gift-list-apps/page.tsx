import type { Metadata } from "next";
import Link from "next/link";
import { COMPARE_CHECKED, COMPARE_PICKS, COMPARE_ROWS, COMPARE_SOURCES } from "../../../content/compare";
import GuideShell from "../../guides/GuideShell";
import { pageMetadata } from "../../../lib/pageMetadata";

const TITLE = "Gift list apps compared: who has to sign up, and what the receiver can see";
const DESCRIPTION =
  "Elfster, GiftList, Giftster, Things To Get Me, GoWish and WishlistGPT, compared on the two things that decide duplicate gifts — from each app’s own help pages.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/compare/gift-list-apps", type: "article" });

export default function CompareGiftListApps() {
  return (
    <GuideShell>
      <article className="pt-8">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{TITLE}</h1>
        <p className="mt-4 text-lg text-secondary dark:text-secondary-dark">{DESCRIPTION}</p>
        <p className="mt-2 text-xs text-secondary dark:text-secondary-dark">
          Checked {COMPARE_CHECKED} against each app’s own FAQ or help pages (sources below). We make WishlistGPT.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">Why these two questions</h2>
          <p className="mt-3 leading-relaxed">
            Duplicate gifts happen when givers can’t mark what they’re buying — usually because marking needs an account
            they never make. And a list only keeps the surprise if the person receiving can’t see what’s been claimed.
            Most apps now let guests reserve; they differ most in what the receiver can see.
          </p>
        </section>

        <section className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="text-left">
                <th className="border-b border-border dark:border-border-dark py-2 pr-4">App</th>
                <th className="border-b border-border dark:border-border-dark py-2 pr-4">Do givers need an account?</th>
                <th className="border-b border-border dark:border-border-dark py-2 pr-4">What the list owner sees</th>
                <th className="border-b border-border dark:border-border-dark py-2">Notes</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row) => (
                <tr key={row.app} className="align-top">
                  <td className="border-b border-border dark:border-border-dark py-3 pr-4 font-semibold">{row.app}</td>
                  <td className="border-b border-border dark:border-border-dark py-3 pr-4">{row.givers}</td>
                  <td className="border-b border-border dark:border-border-dark py-3 pr-4">{row.ownerSees}</td>
                  <td className="border-b border-border dark:border-border-dark py-3 text-secondary dark:text-secondary-dark">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">Which to pick</h2>
          <ul className="mt-3 flex flex-col gap-2 pl-5 list-disc leading-relaxed">
            {COMPARE_PICKS.map((item) => (
              <li key={item.need}>
                <span className="font-semibold">{item.need}:</span> {item.pick}
              </li>
            ))}
          </ul>
          <p className="mt-4 leading-relaxed">
            More on how WishlistGPT works in the <Link href="/faq">FAQ</Link>.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold tracking-tight">Sources</h2>
          <ul className="mt-3 flex flex-col gap-1.5 pl-5 list-disc text-sm">
            {COMPARE_SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noopener nofollow">{source.label}</a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </GuideShell>
  );
}
