import type { Metadata } from "next";
import { pageMetadata } from "../../lib/pageMetadata";

export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description: "How WishlistGPT handles lists, gift claims and account data.", path: "/privacy", homepageImage: true });

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto p-6 md:p-8">
      <h1 className="text-3xl font-bold mb-4 text-primary dark:text-primary-dark">Privacy Policy</h1>
      <p className="text-sm text-secondary dark:text-secondary-dark mb-8">Effective: 2026-12-13</p>

      <div className="space-y-6 text-secondary dark:text-secondary-dark leading-relaxed">
        <p>
          WishlistGPT is operated by JustOG, Inc. (&quot;we&quot;, &quot;us&quot;). It is a personal wishlist tool. You use it inside ChatGPT (and on the web), and
          it collects and processes only what&apos;s needed to run the service:
        </p>

        <ul className="list-disc list-inside space-y-2 ml-4">
          <li>
            <strong>Account data:</strong> an account identifier, your email address (if you sign in
            with email), a nickname, and any profile photo you upload.
          </li>
          <li>
            <strong>List data:</strong> your lists and their names, the products you save — the link,
            the details you or the assistant provide (title, price, merchant, size/color), a saved copy
            of the cover image — and any notes for givers you add.
          </li>
          <li>
            <strong>Sharing data:</strong> gift links you create to show a list to others.
          </li>
          <li>
            <strong>Gift claims:</strong> when someone taps &ldquo;I&rsquo;ll get this&rdquo;, we store
            which item they claimed, the name they choose to enter (optional), and a random identifier in
            a cookie on their browser so they can undo it. Givers don&rsquo;t need an account. If a giver
            claims through ChatGPT while signed in to WishlistGPT, the claim is linked to their account.
          </li>
          <li>
            <strong>Product suggestions:</strong> if a brand suggests a product for Gift picks, we receive the
            brand name, product link, note and the contact email given, to reply to it.
          </li>
          <li>
            <strong>Minimal diagnostics:</strong> basic request/log identifiers to troubleshoot
            issues and prevent abuse.
          </li>
        </ul>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Using WishlistGPT inside ChatGPT</h2>
          <p>
            When you use WishlistGPT through ChatGPT, the ChatGPT assistant sends us the product
            details you choose to save (such as the link, title, image, and price). We receive and
            store only what is needed to add the item to your list. Your ChatGPT conversation itself
            stays with OpenAI and is governed by{" "}
            <a
              href="https://openai.com/policies/row-privacy-policy/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline hover:text-primary/80 dark:text-primary-dark dark:hover:text-primary-dark/80"
            >
              OpenAI&apos;s privacy policy
            </a>
            ; we do not receive your full chat history.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">How we use data</h2>
          <p>
            We use this data to save and display your wishlist, enable sharing, operate the service,
            and keep it secure. We do not sell your personal information and we do not use it for
            targeted advertising.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Third-party infrastructure</h2>
          <p>
            We use third-party cloud infrastructure providers to operate WishlistGPT (e.g., Vercel
            for hosting and Supabase for database/auth). They process data on our behalf to provide
            the service. Vercel Web Analytics counts page views without cookies; gift page links are
            recorded without their share id.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Cookies</h2>
          <p>We use essential cookies for authentication/session. No advertising cookies.</p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Public sharing</h2>
          <p>
            If you create a gift link, anyone with the link can view that list, including your notes for
            givers and your nickname, and can claim items. Other givers see which items are claimed and
            the name the claimer entered. <strong>The list owner is never shown claims</strong>, so gifts
            stay a surprise. Gift pages are kept out of search engines. Avoid putting sensitive personal
            information in list names or notes.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Your controls</h2>
          <p>
            You can remove items in ChatGPT or on the web, and turn off a gift link at any time from the
            web app. A giver can undo their own claim from the same browser. To delete your account and associated data, contact us using the address below.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Data retention & deletion</h2>
          <p>
            We keep your wishlist and account data while your account is active. When you request
            account deletion, we remove your personal data within 30 days (backup copies are purged
            on our normal backup cycle). Minimal diagnostic logs are retained for roughly 90 days
            and then deleted.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Children</h2>
          <p>
            WishlistGPT is not directed to children. You must be at least 13 years old (or the
            minimum age required in your country) to use it.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 mt-6">Contact</h2>
          <p>
            Questions or deletion requests:{" "}
            <a
              href="mailto:support@wishlistgpt.com"
              className="text-primary underline hover:text-primary/80 dark:text-primary-dark dark:hover:text-primary-dark/80"
            >
              support@wishlistgpt.com
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
