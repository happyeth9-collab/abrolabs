import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

let browserClient: SupabaseClient | null = null;

/** Browser client (keeps the admin session in localStorage). */
export function getBrowserClient(): SupabaseClient | null {
  if (!hasSupabase) return null;
  if (!browserClient) browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return browserClient;
}

/** Stateless client for server-side reads. */
export function getServerClient(): SupabaseClient | null {
  if (!hasSupabase) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
