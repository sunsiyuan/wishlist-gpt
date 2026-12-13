"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

// A gift page URL is the claim capability, so it never leaves our origin: all gift pages
// report as one path.
function redactShareId(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.pathname = url.pathname.replace(/^\/s\/[^/]+/, "/s/[share_id]");
  return { ...event, url: url.toString() };
}

export function WebAnalytics() {
  return <Analytics beforeSend={redactShareId} />;
}
