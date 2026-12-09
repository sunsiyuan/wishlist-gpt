import "server-only";

import { supabaseAdminFetch } from "../supabase/admin";

export type ListRecord = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  deleted_at: string | null;
};

const LIST_SELECT = "id,user_id,name,created_at,deleted_at";
export const DEFAULT_LIST_NAME = "My wishlist";

export async function listListsForUser(userId: string): Promise<ListRecord[]> {
  const search = new URLSearchParams({
    user_id: `eq.${userId}`,
    deleted_at: "is.null",
    order: "created_at.asc,id.asc",
    select: LIST_SELECT,
  });
  const response = await supabaseAdminFetch(`/rest/v1/lists?${search.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to list lists: ${response.status}`);
  }
  return (await response.json()) as ListRecord[];
}

export async function getListById(listId: string): Promise<ListRecord | null> {
  const search = new URLSearchParams({
    id: `eq.${listId}`,
    deleted_at: "is.null",
    select: LIST_SELECT,
  });
  const response = await supabaseAdminFetch(`/rest/v1/lists?${search.toString()}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch list: ${response.status}`);
  }
  const data = (await response.json()) as ListRecord[];
  return data[0] ?? null;
}

async function createList(userId: string, name: string): Promise<ListRecord> {
  const response = await supabaseAdminFetch("/rest/v1/lists", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ user_id: userId, name }),
  });
  if (response.status === 409) {
    // Lost a race with a concurrent create of the same name.
    const existing = findByName(await listListsForUser(userId), name);
    if (existing) return existing;
  }
  if (!response.ok) {
    throw new Error(`Failed to create list: ${response.status}`);
  }
  const data = (await response.json()) as ListRecord[];
  return data[0];
}

function findByName(lists: ListRecord[], name: string): ListRecord | undefined {
  const wanted = name.trim().toLowerCase();
  return lists.find((list) => list.name.trim().toLowerCase() === wanted);
}

export class ListChoiceError extends Error {
  constructor(public readonly names: string[]) {
    super(
      `This user has several lists (${names.map((n) => `"${n}"`).join(", ")}). ` +
        "Ask which one they mean, then call again with `list` set to its name.",
    );
    this.name = "ListChoiceError";
  }
}

/**
 * Resolve the list a tool call targets.
 * - `name` given: that list, created if `createIfMissing` (otherwise null when absent).
 * - no `name`: the user's only list (a default one is created for a brand-new user);
 *   with several lists the choice is the user's, so throw ListChoiceError.
 */
export async function resolveList(params: {
  userId: string;
  name?: string | null;
  createIfMissing: boolean;
}): Promise<ListRecord | null> {
  const lists = await listListsForUser(params.userId);
  const name = params.name?.trim();
  if (name) {
    const found = findByName(lists, name);
    if (found) return found;
    return params.createIfMissing ? createList(params.userId, name) : null;
  }
  if (lists.length === 1) return lists[0];
  if (lists.length === 0) {
    return params.createIfMissing ? createList(params.userId, DEFAULT_LIST_NAME) : null;
  }
  throw new ListChoiceError(lists.map((list) => list.name));
}

/** The list the web app writes to (its UI has no list picker): the user's oldest list. */
export async function getOrCreateDefaultList(userId: string): Promise<ListRecord> {
  const lists = await listListsForUser(userId);
  return lists[0] ?? createList(userId, DEFAULT_LIST_NAME);
}
