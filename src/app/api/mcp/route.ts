import { createMcpHandler, withMcpAuth } from "mcp-handler";
import { registerWishlistApp } from "../../../server/mcp/tools";
import { verifyMcpToken } from "../../../server/mcp/auth";

const handler = createMcpHandler(
  (server) => {
    registerWishlistApp(server);
  },
  {
    serverInfo: { name: "wishlist-gpt", version: "1.0.0" },
    instructions:
      "WishlistGPT keeps gift lists that friends and family can buy from without double-gifting. " +
      "OWNERS: a user can have several named lists (e.g. one per kid: \"Mia's Christmas\"). When they want something, share a product link, or ask to start a list, use add_to_wishlist — pass the exact URL (never altered), the title, the product's main image URL (include it whenever you've seen the product), price, merchant, and any size/color you know; never invent values. Pass `list` with the list's name whenever they have more than one or name one; a new name creates that list. Use list_wishlist to show lists, share_wishlist for the gift link they send to family, remove_from_wishlist / update_wishlist_item to edit. A list's note is shown to givers. The owner never sees what has been claimed — don't try to find out for them. " +
      "GIVERS: when someone pastes a WishlistGPT gift link (wishlistgpt.com/s/…) or asks what to get the person, use open_gift_list, help them choose among items that are still available, and when they decide, claim_gift so nobody else buys the same thing; release_gift undoes it. Then give them the item's link to buy. " +
      "Never say something was saved or claimed unless the tool returned it.",
  },
  { basePath: "/api" },
);

const authHandler = withMcpAuth(handler, verifyMcpToken, {
  required: true,
  resourceMetadataPath: "/.well-known/oauth-protected-resource",
});

export { authHandler as GET, authHandler as POST, authHandler as DELETE };
