import { NextRequest, NextResponse } from "next/server";
import { sendTelegramText } from "../../../server/feedback/notify";
import { trackBestEffort } from "../../../server/tracking/trackBestEffort";

/** "Suggest a product for Gift picks" — goes straight to the team's Telegram for review. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (key: string, max: number) => (typeof body?.[key] === "string" ? (body[key] as string).trim().slice(0, max) : "");
  const brand = field("brand", 120);
  const url = field("url", 500);
  const email = field("email", 200);
  const note = field("note", 1000);
  if (!brand || !/^https?:\/\//i.test(url) || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "brand, a product URL and an email are required" }, { status: 400 });
  }
  await sendTelegramText(["WishlistGPT — gift pick suggestion", `brand: ${brand}`, `url: ${url}`, `email: ${email}`, `note: ${note || "-"}`].join("\n"));
  trackBestEffort({
    event_name: "web.merchant.submit",
    user_id: null,
    share_id: null,
    client_id: null,
    meta: { request_id: crypto.randomUUID(), x_vercel_id: request.headers.get("x-vercel-id"), brand, url },
  });
  return NextResponse.json({ ok: true });
}
