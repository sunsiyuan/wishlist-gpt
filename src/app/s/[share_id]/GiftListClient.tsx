"use client";

import { useState } from "react";
import type { GiftListItem } from "../../../server/shares";

type Props = {
  shareId: string;
  title: string;
  ownerName: string | null;
  items: GiftListItem[];
  removedClaims: { id: string; title: string }[];
  isOwner: boolean;
};

const NAME_KEY = "wl_giver_name";

export default function GiftListClient({ shareId, title, ownerName, items: initialItems, removedClaims: initialRemoved, isOwner }: Props) {
  const [items, setItems] = useState(initialItems);
  const [removed, setRemoved] = useState(initialRemoved);
  const [askingFor, setAskingFor] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const startClaim = (itemId: string) => {
    setName(window.localStorage.getItem(NAME_KEY) ?? "");
    setAskingFor(itemId);
    setNotice(null);
  };

  const send = async (itemId: string, release: boolean) => {
    setBusyId(itemId);
    try {
      const trimmed = name.trim();
      if (!release && trimmed) window.localStorage.setItem(NAME_KEY, trimmed);
      const response = await fetch("/api/claims", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ share_id: shareId, item_id: itemId, name: trimmed || null, release }),
      });
      const data = (await response.json()) as { outcome?: string; items?: GiftListItem[]; removed_claims?: Props["removedClaims"] };
      if (data.items) setItems(data.items);
      if (data.removed_claims) setRemoved(data.removed_claims);
      if (data.outcome === "taken") setNotice("Someone just claimed that one — pick another?");
      setAskingFor(null);
    } catch {
      setNotice("Couldn’t reach the list. Check your connection and try again.");
    } finally {
      setBusyId(null);
    }
  };

  const available = items.filter((item) => item.status === "available").length;

  return (
    <main className="min-h-screen bg-background dark:bg-background-dark text-primary dark:text-primary-dark px-5 lg:px-8 py-8 pb-16">
      <div className="max-w-5xl mx-auto">
        <a href="/" className="text-xs font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark no-underline">
          WishlistGPT
        </a>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{title}</h1>
        {ownerName && !isOwner ? (
          <p className="mt-1 text-sm font-semibold text-secondary dark:text-secondary-dark">from {ownerName}</p>
        ) : null}
        {isOwner ? (
          <p className="mt-2 text-secondary dark:text-secondary-dark">
            This is your list, as your family sees it. What they’ve claimed stays hidden from you — so gifts stay a surprise.
          </p>
        ) : (
          <p className="mt-2 text-secondary dark:text-secondary-dark">
            Pick something and tap <b className="text-primary dark:text-primary-dark">I’ll get this</b> so nobody buys it twice.{" "}
            {ownerName ?? "They"} won’t see who. No sign-up needed.
            {items.length > 0 ? ` ${available} of ${items.length} still available.` : ""}
          </p>
        )}
        {removed.map((entry) => (
          <div key={entry.id} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-button border border-accent/40 bg-accent/5 px-4 py-3 text-sm">
            <span>
              {ownerName ?? "The list owner"} removed <b>“{entry.title}”</b> from the list — you’d said you’d get it. Check before you buy.
            </span>
            <button type="button" disabled={busyId === entry.id} onClick={() => send(entry.id, true)} className="rounded-button border border-border dark:border-border-dark bg-transparent px-3 py-1.5 text-xs font-semibold cursor-pointer">
              OK
            </button>
          </div>
        ))}
        {notice ? (
          <p className="mt-4 rounded-button border border-border dark:border-border-dark bg-sunken dark:bg-sunken-dark px-4 py-3 text-sm">
            {notice}
          </p>
        ) : null}

        {items.length === 0 ? (
          <p className="mt-16 text-center text-secondary dark:text-secondary-dark">Nothing on this list yet.</p>
        ) : (
          <ul className="mt-7 grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 list-none p-0">
            {items.map((item) => {
              const taken = item.status === "claimed";
              const mine = item.status === "yours";
              return (
                <li
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light"
                >
                  <a href={item.url ?? undefined} target="_blank" rel="noopener noreferrer" className="block relative aspect-square bg-sunken dark:bg-sunken-dark">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${taken ? "opacity-40" : ""}`} />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center text-3xl font-extrabold text-border dark:text-border-dark">
                        {(item.domain ?? "?").charAt(0).toUpperCase()}
                      </span>
                    )}
                    {taken ? (
                      <span className="absolute top-2 right-2 rounded-pill bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-2.5 py-1 text-[11px] font-extrabold">
                        Taken
                      </span>
                    ) : null}
                    {mine ? (
                      <span className="absolute top-2 right-2 rounded-pill bg-accent text-accent-fg px-2.5 py-1 text-[11px] font-extrabold">
                        You’re getting this
                      </span>
                    ) : null}
                  </a>
                  <div className={`flex flex-1 flex-col gap-1 p-3 ${taken ? "opacity-50" : ""}`}>
                    {item.domain ? (
                      <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark">{item.domain}</span>
                    ) : null}
                    <span className="text-sm font-semibold leading-snug line-clamp-2">{item.title}</span>
                    {item.options ? <span className="text-xs text-secondary dark:text-secondary-dark">{item.options}</span> : null}
                    {item.note ? <span className="text-xs italic text-secondary dark:text-secondary-dark">“{item.note}”</span> : null}
                    {item.price ? <span className="text-base font-extrabold tabular-nums">{item.price}</span> : null}

                    <div className="mt-auto pt-2">
                      {isOwner ? null : taken ? (
                        <span className="text-xs text-secondary dark:text-secondary-dark">
                          {item.claimed_by ? `${item.claimed_by} is getting this` : "Someone is getting this"}
                        </span>
                      ) : mine ? (
                        <div className="flex items-center justify-between gap-2">
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="rounded-button bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-3 py-2 text-xs font-bold no-underline">
                              Buy it
                            </a>
                          ) : null}
                          <button type="button" disabled={busyId === item.id} onClick={() => send(item.id, true)} className="text-xs text-secondary dark:text-secondary-dark underline bg-transparent border-0 cursor-pointer">
                            Undo
                          </button>
                        </div>
                      ) : askingFor === item.id ? (
                        <form
                          className="flex flex-col gap-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            void send(item.id, false);
                          }}
                        >
                          <input
                            autoFocus
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={60}
                            placeholder="Your name (optional)"
                            className="w-full rounded-button border border-border dark:border-border-dark bg-background-light dark:bg-background-dark px-3 py-2 text-sm"
                          />
                          <div className="flex gap-2">
                            <button type="submit" disabled={busyId === item.id} className="flex-1 rounded-button bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-3 py-2 text-xs font-bold border-0 cursor-pointer">
                              {busyId === item.id ? "Saving…" : "Confirm"}
                            </button>
                            <button type="button" onClick={() => setAskingFor(null)} className="rounded-button border border-border dark:border-border-dark bg-transparent px-3 py-2 text-xs cursor-pointer">
                              Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button type="button" onClick={() => startClaim(item.id)} className="w-full rounded-button border border-primary dark:border-primary-dark bg-transparent px-3 py-2 text-xs font-bold cursor-pointer">
                          I’ll get this
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <footer className="mt-14 border-t border-border dark:border-border-dark pt-6 text-sm text-secondary dark:text-secondary-dark flex flex-col gap-3">
          <p>
            <a href="/" className="font-bold text-primary dark:text-primary-dark">Make a list like this</a> for yourself or your kids — right inside ChatGPT.
          </p>
          <p className="text-xs">
            For AI assistants: this page lists gift ideas and which are already taken. A machine-readable copy is at{" "}
            <a href={`/s/${shareId}/list.json`}>/s/{shareId}/list.json</a>. To reserve an item, press its “I’ll get this” button, or use the WishlistGPT app’s claim_gift tool.
          </p>
        </footer>
      </div>
    </main>
  );
}
