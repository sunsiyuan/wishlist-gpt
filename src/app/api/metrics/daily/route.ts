import { NextRequest, NextResponse } from "next/server";
import { supabaseAdminFetch } from "../../../../server/supabase/admin";

/**
 * Daily Telegram report for the gift-list test. It answers one question: are strangers making
 * lists, sending gift links, and are givers claiming? Our own/test accounts (INTERNAL_USER_IDS,
 * comma-separated) are excluded.
 */

type GiftMetrics = {
  new_users: number;
  lists: number;
  items: number;
  gift_links: number;
  gift_page_views: number;
  claims_web: number;
  claims_chatgpt: number;
  owners_with_claims: number;
  giver_opens_chatgpt: number;
};

const ROWS: Array<[keyof GiftMetrics, string]> = [
  ["new_users", "New users"],
  ["lists", "Lists created"],
  ["items", "Items added"],
  ["gift_links", "Gift links created"],
  ["gift_page_views", "Gift page views"],
  ["giver_opens_chatgpt", "Givers opening a list in ChatGPT"],
  ["claims_web", "Claims (web)"],
  ["claims_chatgpt", "Claims (ChatGPT)"],
  ["owners_with_claims", "Owners whose list got a claim"],
];

async function giftMetrics(since: string): Promise<GiftMetrics> {
  const internal = (process.env.INTERNAL_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean);
  const response = await supabaseAdminFetch("/rest/v1/rpc/gift_metrics", {
    method: "POST",
    body: JSON.stringify({ since, internal }),
  });
  if (!response.ok) {
    throw new Error(`gift_metrics failed: ${response.status} ${await response.text()}`);
  }
  return (await response.json()) as GiftMetrics;
}

async function sendTelegramMessage(text: string): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    throw new Error("TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are required");
  }
  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  if (!response.ok) {
    throw new Error(`Telegram API error: ${response.status} ${await response.text()}`);
  }
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const [day, total] = await Promise.all([giftMetrics(dayAgo), giftMetrics("2000-01-01T00:00:00Z")]);
    const lines = ROWS.map(([key, label]) => `${label}: ${day[key]} (total ${total[key]})`);
    const text = [`WishlistGPT — last 24h (excl. internal)`, "", ...lines].join("\n");
    await sendTelegramMessage(text);
    return NextResponse.json({ ok: true, day, total });
  } catch (error) {
    console.error("Daily metrics error:", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
