"use client";

import { useState } from "react";

const FIELD = "w-full rounded-button border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light px-3 py-2.5 text-sm";
const LABEL = "flex flex-col gap-1.5 text-sm font-semibold";

type Result = { url: string; badge: string; snippet: string };

export default function LaunchForm() {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setError(null);
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/launch/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    const body = (await response?.json().catch(() => null)) as (Partial<Result> & { error?: string }) | null;
    setSending(false);
    if (response?.ok && body?.url) setResult(body as Result);
    else setError(body?.error ?? "Something went wrong — please try again.");
  };

  if (result) {
    return (
      <div className="mt-6 rounded-card border border-border dark:border-border-dark p-5 leading-relaxed">
        <p className="m-0 font-semibold">
          Published: <a href={result.url}>{result.url}</a>
        </p>
        <p className="mt-2 mb-0 text-secondary dark:text-secondary-dark">
          {result.badge === "dofollow"
            ? "Badge found — your link is dofollow and the page is indexed."
            : result.badge === "nofollow"
              ? "We found a link to us, but it’s nofollow. Remove rel=\"nofollow\", then use “Check badge again” on your page."
              : "No badge found yet. Add it (this version links to your new page), then use “Check badge again” on your page."}
        </p>
        {result.badge === "dofollow" ? null : (
          <pre className="mt-3 mb-0 overflow-x-auto rounded-[10px] bg-sunken dark:bg-background-dark-light p-3 text-xs whitespace-pre-wrap break-all">{result.snippet}</pre>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <label className={LABEL}>
          Shop or brand
          <input name="brand" required maxLength={80} className={FIELD} />
        </label>
        <label className={LABEL}>
          Product name
          <input name="name" required maxLength={100} className={FIELD} />
        </label>
      </div>
      <label className={LABEL}>
        Product page
        <input name="product_url" type="url" required maxLength={500} placeholder="https://yourshop.com/products/…" className={FIELD} />
      </label>
      <label className={LABEL}>
        Product photo (direct image link)
        <input name="image_url" type="url" required maxLength={1000} placeholder="https://…/photo.jpg" className={FIELD} />
      </label>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className={LABEL}>
          Price
          <input name="price" required maxLength={40} placeholder="$49" className={FIELD} />
        </label>
        <label className={LABEL}>
          A good gift for…
          <input name="gift_for" required maxLength={200} placeholder="new parents, coffee lovers, a best friend" className={FIELD} />
        </label>
      </div>
      <label className={LABEL}>
        Description (at least 80 characters)
        <textarea name="description" required minLength={80} maxLength={1000} rows={4} placeholder="What it is, and why it makes a good gift." className={FIELD} />
      </label>
      <label className={LABEL}>
        Badge is on a page other than your homepage? (optional)
        <input name="badge_url" type="url" maxLength={500} placeholder="https://yourshop.com/pages/press" className={FIELD} />
      </label>
      <label className={LABEL}>
        Your email (not shown)
        <input name="email" type="email" required maxLength={200} className={FIELD} />
      </label>
      <input name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={sending} className="self-start rounded-button bg-accent text-accent-fg px-5 py-2.5 text-sm font-semibold border-0 cursor-pointer">
        {sending ? "Checking your page…" : "Publish"}
      </button>
      {error ? <p className="m-0 text-sm text-error">{error}</p> : null}
    </form>
  );
}
