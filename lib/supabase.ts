"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/* Public project URL + publishable key (safe in the browser; access is enforced by row-level security). */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ejuyrchfujxxitbwyzey.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_81flCNkcvtQFWf_7TWn8kA_SoMIZQvf";

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  return client;
}
