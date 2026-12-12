// Domain verification for the OpenAI plugin directory: serve the challenge token from the
// Plugins dashboard as plain text. The token lives only in the OPENAI_APPS_CHALLENGE env var.
export const dynamic = "force-dynamic";

export function GET() {
  const token = (process.env.OPENAI_APPS_CHALLENGE || "").trim();
  if (!token) {
    return new Response("Not found", { status: 404 });
  }
  return new Response(token, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
