import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;
const mockStore = new Map<string, Record<string, unknown>[]>();

function createMockSupabase(): SupabaseClient {
  console.warn(
    "[AI Studio] Supabase env vars not configured — using in-memory mock store"
  );
  return {
    from(table: string) {
      return {
        insert: async (row: Record<string, unknown>) => {
          const rows = mockStore.get(table) ?? [];
          rows.push({ ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() });
          mockStore.set(table, rows);
          return { data: rows[rows.length - 1], error: null };
        },
        select: async () => ({
          data: mockStore.get(table) ?? [],
          error: null,
        }),
      };
    },
  } as unknown as SupabaseClient;
}

export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    client = createMockSupabase();
    return client;
  }
  client = createClient(url, anonKey);
  return client;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_t, prop) {
    return Reflect.get(getSupabase(), prop);
  },
});
