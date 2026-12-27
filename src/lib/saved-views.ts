// The saved views of a table, kept in the visitor's own browser: a client for Atscript UI that answers from localStorage.
// An app with users keeps them on its server with @atscript/moost-ui-presets: https://ui.atscript.dev/tables/server-presets
import { Client } from "@atscript/db-client";
import type { AsPresetEntryRow } from "@atscript/react-table";

/** The `url` of a table's `preset`: the client factory (odata.ts) knows it, and no request leaves the page. */
export const SAVED_VIEWS = "/saved-views";
const KEY = "roastery.saved-views";

type Entry = Pick<AsPresetEntryRow, "id" | "type" | "app" | "tableKey" | "data">;

function read(): Entry[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return []; // the browser does not allow it, or the text is not ours
  }
}

function write(entries: Entry[], answer = {}) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
    return Response.json(answer);
  } catch {
    const message = "This browser has no room for saved views, or does not allow them.";
    return Response.json({ message, statusCode: 507 }, { status: 507 });
  }
}

/** What the endpoint on a server would answer, as far as one visitor needs it. */
const answer: typeof fetch = async (input, init) => {
  const { pathname, searchParams } = new URL(String(input), location.origin);
  const path = decodeURIComponent(pathname.slice(SAVED_VIEWS.length + 1));
  if (path === "capabilities") return Response.json({ canPublish: false, presetLimit: 50, userId: "me" });
  const entries = read();
  const body: Entry | undefined = init?.body ? JSON.parse(String(init.body)) : undefined;
  if (init?.method === "POST" && body) {
    const id = crypto.randomUUID();
    return write([...entries, { ...body, id }], { insertedId: id });
  }
  if (init?.method === "PATCH" && body) {
    const data = (entry: Entry) => ({ ...entry, data: { ...entry.data, ...body.data } });
    return write(entries.map((entry) => (entry.id === body.id ? data(entry) : entry)));
  }
  if (init?.method === "DELETE") return write(entries.filter((entry) => entry.id !== path));
  const own = entries.filter((entry) => entry.tableKey === searchParams.get("tableKey"));
  return Response.json(own.map((entry) => ({ ...entry, user: "me" })));
};

export class SavedViewsClient extends Client {
  constructor() {
    super(SAVED_VIEWS, { fetch: answer });
  }
  /** There is no `/meta` to check a write against: only Atscript UI writes here. */
  override async preflight<T>(data: T): Promise<T> {
    return data;
  }
}
