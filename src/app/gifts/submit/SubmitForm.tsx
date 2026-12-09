"use client";

import { useState } from "react";

const FIELD = "w-full rounded-button border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light px-3 py-2.5 text-sm";

export default function SubmitForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("sending");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const response = await fetch("/api/merchant-submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    setState(response?.ok ? "sent" : "error");
  };

  if (state === "sent") {
    return <p className="mt-8 rounded-card border border-border dark:border-border-dark p-5">Thanks — we got it and will reply by email.</p>;
  }
  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4 max-w-xl">
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Brand or shop
        <input name="brand" required maxLength={120} className={FIELD} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Product link
        <input name="url" type="url" required maxLength={500} placeholder="https://" className={FIELD} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Who is it a great gift for?
        <textarea name="note" rows={3} maxLength={1000} className={FIELD} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        Your email
        <input name="email" type="email" required maxLength={200} className={FIELD} />
      </label>
      <button type="submit" disabled={state === "sending"} className="self-start rounded-button bg-accent text-accent-fg px-5 py-2.5 text-sm font-semibold border-0 cursor-pointer">
        {state === "sending" ? "Sending…" : "Send"}
      </button>
      {state === "error" ? <p className="text-sm text-error">Something went wrong — please try again.</p> : null}
    </form>
  );
}
