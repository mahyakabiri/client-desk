import "server-only";
import { MemoryStore } from "./memory-store";
import type { DataStore } from "./store";

declare global {
  // eslint-disable-next-line no-var
  var __clientDeskStore: DataStore | undefined;
}

/**
 * The one place the rest of the app imports storage from. Swapping to the
 * planned Supabase (Postgres + Row Level Security) store only changes this
 * file: construct that store here instead of `MemoryStore`.
 */
export const store: DataStore = globalThis.__clientDeskStore ?? new MemoryStore();

if (process.env.NODE_ENV !== "production") {
  globalThis.__clientDeskStore = store;
}

export type { DataStore } from "./store";
