"use client";

import { useState } from "react";

export default function RecheckButton({ slug }: { slug: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const recheck = async () => {
    setBusy(true);
    const response = await fetch("/api/launch/recheck", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch(() => null);
    const data = (await response?.json().catch(() => null)) as { badge?: string; note?: string } | null;
    setBusy(false);
    if (data?.badge === "dofollow") {
      window.location.reload();
      return;
    }
    setMessage(
      data?.note ??
        (data?.badge === "nofollow"
          ? "Found a link to us, but it’s marked nofollow (or the page is). Remove rel=\"nofollow\" from the badge link."
          : "Still no badge on your site. It can take a few minutes for your site’s cache to update."),
    );
  };
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="button" disabled={busy} onClick={recheck} className="rounded-button bg-accent text-accent-fg px-4 py-2 text-sm font-semibold border-0 cursor-pointer">
        {busy ? "Checking…" : "Check badge again"}
      </button>
      {message ? <span className="text-secondary dark:text-secondary-dark">{message}</span> : null}
    </div>
  );
}
