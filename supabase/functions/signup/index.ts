import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * Clinora sign-up (deployed as the "signup" Edge Function on the clinora Supabase project).
 * Creates the CEO's account already confirmed, so sign-up never waits on (or is blocked by)
 * a confirmation email. The database trigger then creates the profile and the hospital.
 */
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["CEO", "COO", "Hospital Administrator", "Operations Head"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const name = String(b.name ?? "").trim().slice(0, 120);
  const hospital = String(b.hospital ?? "").trim().slice(0, 160);
  const role = ROLES.includes(String(b.role)) ? String(b.role) : "CEO";

  if (!name || !hospital) return json({ error: "Enter your name and hospital." }, 400);
  if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "Enter a valid work email." }, 400);
  if (password.length < 8 || password.length > 72 || !/\d/.test(password) || !/[A-Z]/.test(password))
    return json({ error: "Use at least 8 characters, including one number and one upper case letter." }, 400);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, role, hospital },
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return json({ error: exists ? "already registered" : error.message, code: exists ? "exists" : "failed" }, exists ? 409 : 400);
  }
  return json({ ok: true });
});
