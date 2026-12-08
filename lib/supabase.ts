"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/* Public project URL + publishable key (safe in the browser; access is enforced by row-level security). */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ejuyrchfujxxitbwyzey.supabase.co";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_81flCNkcvtQFWf_7TWn8kA_SoMIZQvf";

/* Legacy anon JWT: lets the browser call the project's Edge Functions (public, row-level security still applies) */
export const ANON_JWT =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVqdXlyY2hmdWp4eGl0Ynd5emV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NjEzNzcsImV4cCI6MjExMjIzNzM3N30.a5pzQ881yIS4YiDNDiCSUmqofbfIlIl0Mcs5vxmX93g";
export const SUPABASE_URL = URL;

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient {
  if (!client) client = createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" } });
  return client;
}
