"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AddToChatGpt } from "../AddToChatGpt";

export type OwnerItem = {
  id: string;
  title: string;
  url: string | null;
  domain: string | null;
  image: string | null;
  price: string | null;
  options: string | null;
  note: string | null;
};

export type OwnerList = {
  id: string;
  name: string;
  share: { id: string; url: string } | null;
  items: OwnerItem[];
};

function GiftLink({ list, onChange }: { list: OwnerList; onChange: (share: OwnerList["share"]) => void }) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const create = async () => {
    setBusy(true);
    const response = await fetch("/api/shares", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ list_id: list.id }),
    });
    if (response.ok) {
      const data = (await response.json()) as { share_id: string; share_url: string };
      onChange({ id: data.share_id, url: data.share_url });
    }
    setBusy(false);
  };

  const turnOff = async () => {
    if (!list.share || !window.confirm("Turn off this gift link? People who have it won’t be able to open the list.")) return;
    setBusy(true);
    const response = await fetch(`/api/shares/${list.share.id}/revoke`, { method: "POST" });
    if (response.ok) onChange(null);
    setBusy(false);
  };

  const copy = async () => {
    if (!list.share) return;
    await navigator.clipboard.writeText(list.share.url).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (!list.share) {
    return (
      <button type="button" disabled={busy} onClick={create} className="rounded-button border border-primary dark:border-primary-dark bg-transparent px-4 py-2 text-sm font-bold cursor-pointer">
        {busy ? "Creating…" : "Get gift link"}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-button border border-border dark:border-border-dark bg-sunken dark:bg-sunken-dark p-1.5 pl-3">
      <a href={list.share.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm font-semibold">
        {list.share.url}
      </a>
      <button type="button" onClick={copy} className="rounded-[7px] bg-primary dark:bg-primary-dark text-background-light dark:text-background-dark px-3 py-1.5 text-xs font-bold border-0 cursor-pointer">
        {copied ? "Copied ✓" : "Copy"}
      </button>
      <button type="button" disabled={busy} onClick={turnOff} className="bg-transparent border-0 px-2 text-xs text-secondary dark:text-secondary-dark underline cursor-pointer">
        Turn off
      </button>
    </div>
  );
}

export default function ListsClient({ lists: initialLists, mcpUrl }: { lists: OwnerList[]; mcpUrl: string }) {
  const [lists, setLists] = useState(initialLists);

  const update = (listId: string, patch: Partial<OwnerList>) =>
    setLists((prev) => prev.map((list) => (list.id === listId ? { ...list, ...patch } : list)));

  const remove = async (list: OwnerList, item: OwnerItem) => {
    if (!window.confirm(`Remove “${item.title}” from ${list.name}?`)) return;
    const response = await fetch(`/api/items/${item.id}/delete`, { method: "POST" });
    if (response.ok) update(list.id, { items: list.items.filter((entry) => entry.id !== item.id) });
  };

  return (
    <main className="min-h-screen bg-background dark:bg-background-dark text-primary dark:text-primary-dark px-5 lg:px-8 py-6 pb-16">
      <div className="max-w-5xl mx-auto">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 no-underline text-primary dark:text-primary-dark">
            <Image src="/logo-64.png" alt="" width={26} height={26} className="rounded-[7px]" />
            <span className="font-semibold tracking-tight">WishlistGPT</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-secondary dark:text-secondary-dark">
            <Link href="/app/settings">Settings</Link>
            <a href="/logout">Sign out</a>
          </nav>
        </header>

        <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Your lists</h1>
        <p className="mt-2 text-secondary dark:text-secondary-dark">
          Add and change things by chatting in ChatGPT. Send a list’s gift link to family — what they claim stays hidden from you.
        </p>

        {lists.length === 0 ? (
          <div className="mt-10 rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light p-8 text-center">
            <p className="font-semibold">No lists yet.</p>
            <p className="mt-1 text-secondary dark:text-secondary-dark">
              In ChatGPT, say “start a Christmas list for Mia and add the LEGO Classic box”.
            </p>
            <div className="mt-6 flex justify-center">
              <AddToChatGpt mcpUrl={mcpUrl} />
            </div>
          </div>
        ) : (
          lists.map((list) => (
            <section key={list.id} className="mt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-xl font-bold">
                  {list.name}{" "}
                  <span className="text-sm font-medium text-secondary dark:text-secondary-dark">
                    · {list.items.length} item{list.items.length === 1 ? "" : "s"}
                  </span>
                </h2>
              </div>
              <div className="mt-3">
                <GiftLink list={list} onChange={(share) => update(list.id, { share })} />
              </div>
              {list.items.length === 0 ? (
                <p className="mt-4 text-sm text-secondary dark:text-secondary-dark">Nothing here yet — add things in ChatGPT.</p>
              ) : (
                <ul className="mt-4 grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 list-none p-0">
                  {list.items.map((item) => (
                    <li key={item.id} className="flex flex-col overflow-hidden rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light">
                      <a href={item.url ?? undefined} target="_blank" rel="noopener noreferrer" className="block relative aspect-square bg-sunken dark:bg-sunken-dark">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                          <span className="absolute inset-0 grid place-items-center text-3xl font-extrabold text-border dark:text-border-dark">
                            {(item.domain ?? "?").charAt(0).toUpperCase()}
                          </span>
                        )}
                      </a>
                      <div className="flex flex-1 flex-col gap-1 p-3">
                        {item.domain ? (
                          <span className="text-[10px] font-extrabold tracking-[0.08em] uppercase text-secondary dark:text-secondary-dark">{item.domain}</span>
                        ) : null}
                        <span className="text-sm font-semibold leading-snug line-clamp-2">{item.title}</span>
                        {item.options ? <span className="text-xs text-secondary dark:text-secondary-dark">{item.options}</span> : null}
                        {item.note ? <span className="text-xs italic text-secondary dark:text-secondary-dark">“{item.note}”</span> : null}
                        {item.price ? <span className="text-base font-extrabold tabular-nums">{item.price}</span> : null}
                        <button type="button" onClick={() => remove(list, item)} className="mt-auto self-start bg-transparent border-0 p-0 pt-2 text-xs text-secondary dark:text-secondary-dark underline cursor-pointer">
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))
        )}
      </div>
    </main>
  );
}
