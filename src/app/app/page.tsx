import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import { getSiteUrl } from "../../lib/siteUrl";
import { listListsForUser } from "../../server/lists/store";
import { listItemsForList } from "../../server/items/store";
import { buildShareUrl, getActiveSharesForUser } from "../../server/shares";
import {
  formatOptions,
  getCardTitle,
  getPriceText,
  getSourceUrl,
  resolveDomain,
} from "../../lib/itemDisplay";
import ListsClient, { type OwnerList } from "./ListsClient";

export const dynamic = "force-dynamic";

/** The owner's lists on the web: view, copy/turn off gift links, remove items. Never claim state. */
export default async function AppPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }
  const locale = (await headers()).get("accept-language")?.split(",")[0]?.trim() || "en-US";
  const [lists, shares] = await Promise.all([listListsForUser(userId), getActiveSharesForUser(userId)]);
  const view: OwnerList[] = await Promise.all(
    lists.map(async (list) => {
      const share = shares.get(list.id);
      const items = await listItemsForList({ listId: list.id });
      return {
        id: list.id,
        name: list.name,
        share: share ? { id: share.id, url: buildShareUrl(getSiteUrl(), share.id) } : null,
        items: items.map((item) => ({
          id: item.id,
          title: getCardTitle(item),
          url: getSourceUrl(item),
          domain: resolveDomain(item),
          image: item.image_url,
          price: getPriceText(item, locale),
          options: formatOptions(item),
          note: item.personal_note,
        })),
      };
    }),
  );
  return <ListsClient lists={view} mcpUrl={`${getSiteUrl()}/api/mcp`} />;
}
