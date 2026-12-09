import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { launchUrl } from "../../lib/launch";

/** Header + footer shared by the guide and gift-pick pages. */
export default function GuideShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background dark:bg-background-dark text-primary dark:text-primary-dark">
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <header className="flex items-center justify-between py-5">
          <Link href="/" className="flex items-center gap-2 no-underline text-primary dark:text-primary-dark">
            <Image src="/logo-64.png" alt="" width={28} height={28} className="rounded-[7px]" />
            <span className="font-semibold tracking-tight">WishlistGPT</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm text-secondary dark:text-secondary-dark">
            <Link href="/gifts">Gift picks</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/faq">FAQ</Link>
          </nav>
        </header>
        {children}
        <footer className="mt-16 border-t border-border dark:border-border-dark py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-secondary dark:text-secondary-dark">
          <span>© {new Date().getFullYear()} WishlistGPT</span>
          <nav className="flex items-center gap-5">
            <Link href="/">Home</Link>
            <Link href="/faq">FAQ</Link>
            <a href={launchUrl("/")}>Gift Launch</a>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
