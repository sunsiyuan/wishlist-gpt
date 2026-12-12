import type { Metadata } from "next";
import GuideShell from "../guides/GuideShell";
import { pageMetadata } from "../../lib/pageMetadata";

export const metadata: Metadata = pageMetadata({
  title: "WishlistGPT Support",
  description: "Get help with WishlistGPT: contact support, common questions, and how to delete your account and data.",
  path: "/support",
});

const linkClass = "text-primary underline hover:text-primary/80 dark:text-primary-dark";

export default function SupportPage() {
  return (
    <GuideShell>
      <div className="pt-8 leading-relaxed">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Support</h1>
        <p className="mt-4">
          Email{" "}
          <a href="mailto:support@wishlistgpt.com" className={linkClass}>
            support@wishlistgpt.com
          </a>
          . Tell us what you asked ChatGPT and what happened, or the gift link
          if it&apos;s about a shared list.
        </p>
        <h2 className="mt-10 text-xl font-semibold tracking-tight">Common questions</h2>
        <p className="mt-2 text-secondary dark:text-secondary-dark">
          How lists, gift links and claims work is answered in the <a href="/faq" className={linkClass}>FAQ</a>.
        </p>
        <h2 className="mt-10 text-xl font-semibold tracking-tight">Disconnect or delete your account</h2>
        <p className="mt-2 text-secondary dark:text-secondary-dark">
          To stop using WishlistGPT in ChatGPT, open ChatGPT Settings → Plugins → WishlistGPT and disconnect it. To delete
          your account, lists and gift links, email us from the address you signed in with and we&apos;ll delete them within
          30 days. See the <a href="/privacy" className={linkClass}>Privacy Policy</a> and{" "}
          <a href="/terms" className={linkClass}>Terms</a>.
        </p>
      </div>
    </GuideShell>
  );
}
