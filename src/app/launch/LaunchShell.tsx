import Image from "next/image";
import type { ReactNode } from "react";
import { getSiteUrl } from "../../lib/siteUrl";

/** Header + footer for launch.wishlistgpt.com. Links to the main site are absolute (other host). */
export default function LaunchShell({ children }: { children: ReactNode }) {
  const site = getSiteUrl();
  return (
    <div className="min-h-screen bg-background dark:bg-background-dark text-primary dark:text-primary-dark">
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <header className="flex items-center justify-between py-5">
          <a href="/" className="flex items-center gap-2 no-underline text-primary dark:text-primary-dark">
            <Image src="/logo-64.png" alt="" width={28} height={28} className="rounded-[7px]" />
            <span className="font-semibold tracking-tight">Gift Launch</span>
          </a>
          <nav className="flex items-center gap-5 text-sm text-secondary dark:text-secondary-dark">
            <a href={site}>WishlistGPT</a>
            <a href="/submit" className="rounded-button bg-accent text-accent-fg px-3.5 py-1.5 font-semibold no-underline">
              Submit a product
            </a>
          </nav>
        </header>
        {children}
        <footer className="mt-16 border-t border-border dark:border-border-dark py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-secondary dark:text-secondary-dark">
          <span>
            Gift Launch is run by <a href={site}>WishlistGPT</a>, gift lists made in ChatGPT.
          </span>
          <nav className="flex items-center gap-5">
            <a href={`${site}/guides`}>Gift list guides</a>
            <a href={`${site}/privacy`}>Privacy</a>
            <a href={`${site}/terms`}>Terms</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
