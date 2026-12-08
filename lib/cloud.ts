"use client";

/**
 * Clinora ⇄ Supabase.
 * Auth, the CEO's profile + hospital, onboarding choices, hospital figures,
 * applied recommendations and notification state all live in Supabase.
 * lib/store.ts stays as a fast local cache so screens render instantly.
 */
import { ANON_JWT, SUPABASE_URL, supabase } from "@/lib/supabase";
import { store, type Focus, type Profile, type Source } from "@/lib/store";
import { hydrate, type Dataset } from "@/components/dashboard/data";

export type Result = { error?: string };

const friendly = (m?: string) =>
  !m
    ? "Something went wrong. Please try again."
    : /invalid login/i.test(m)
      ? "That email and password don't match an account. New to Clinora? Create an account first."
      : /already registered|already been registered/i.test(m)
        ? "An account with this email already exists. Log in instead."
        : /not confirmed/i.test(m)
          ? "Please confirm your email first. Check your inbox for the link."
          : /rate limit/i.test(m)
            ? "We couldn't send your confirmation email because the hourly email limit was reached. Please try again later."
            : m;

/* ---------- auth ---------- */

export async function signUp(p: Profile & { password: string }): Promise<Result & { confirm?: boolean }> {
  // Accounts are created confirmed by the project's "signup" Edge Function, so no
  // confirmation email is needed; then we sign straight in.
  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/functions/v1/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: ANON_JWT, Authorization: `Bearer ${ANON_JWT}` },
      body: JSON.stringify({ email: p.email, password: p.password, name: p.name, role: p.role, hospital: p.hospital }),
    });
  } catch {
    return { error: "We couldn't reach Clinora. Check your connection and try again." };
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { error: friendly(body.error) };
  const { error } = await supabase().auth.signInWithPassword({ email: p.email, password: p.password });
  if (error) return { error: friendly(error.message) };
  store.startFresh({ name: p.name, role: p.role, hospital: p.hospital, email: p.email });
  return {};
}

/** Google sign-in: leaves for Google, comes back to /auth/callback signed in. */
export async function signInWithGoogle(): Promise<Result> {
  // Don't send people to a raw error page if Google isn't switched on in Supabase yet
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: ANON_JWT } });
    const s = await r.json();
    if (s?.external && !s.external.google) return { error: "Google sign-in isn't switched on yet. Please use your email and password for now." };
  } catch {
    return { error: "We couldn't reach Clinora. Check your connection and try again." };
  }
  const { error } = await supabase().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback`, queryParams: { prompt: "select_account" } },
  });
  if (error) return { error: /provider is not enabled|Unsupported provider/i.test(error.message) ? "Google sign-in isn't switched on yet. Please use your email and password for now." : friendly(error.message) };
  return {};
}

/** First Google sign-in: Google doesn't know the hospital, so the CEO adds it once. */
export async function saveHospitalAndRole(hospital: string, role: string): Promise<Result> {
  const uid = await userId();
  if (!uid) return { error: "Your session has ended. Please sign in again." };
  const db = supabase();
  const a = await db.from("hospitals").update({ name: hospital }).eq("owner_id", uid);
  const b = await db.from("profiles").update({ role }).eq("id", uid);
  if (a.error || b.error) return { error: friendly((a.error ?? b.error)?.message) };
  const p = store.get().profile;
  store.setProfile({ name: p?.name ?? "", email: p?.email ?? "", hospital, role });
  return {};
}

export async function signIn(email: string, password: string): Promise<Result & { onboarded?: boolean }> {
  const { error } = await supabase().auth.signInWithPassword({ email, password });
  if (error) return { error: friendly(error.message) };
  const onboarded = await pullAccount(true);
  return { onboarded };
}

export async function signOut() {
  await supabase().auth.signOut();
  store.startFresh({ name: "", role: "CEO", hospital: "", email: "" });
  try {
    window.localStorage.removeItem("clinora-onboarding");
  } catch {
    /* ignore */
  }
}

export async function userId(): Promise<string | null> {
  const { data } = await supabase().auth.getSession();
  return data.session?.user.id ?? null;
}

/* ---------- profile + hospital ---------- */

/** Copy the signed-in account into the local cache. Returns whether onboarding is complete. */
export async function pullAccount(fresh = false): Promise<boolean> {
  const uid = await userId();
  if (!uid) return false;
  const db = supabase();
  const { data: prof } = await db.from("profiles").select("full_name, role, email, hospital_id").eq("id", uid).maybeSingle();
  const { data: hosp } = await db.from("hospitals").select("id, name, focus, sources").eq("owner_id", uid).maybeSingle();
  if (fresh) store.startFresh({ name: prof?.full_name ?? "", role: prof?.role ?? "CEO", hospital: hosp?.name ?? "", email: prof?.email ?? "" });
  else store.setProfile({ name: prof?.full_name ?? "", role: prof?.role ?? "CEO", hospital: hosp?.name ?? "", email: prof?.email ?? "" });
  if (hosp?.focus?.length) store.setFocus(hosp.focus as Focus[]);
  if (hosp?.sources) store.setSources(hosp.sources as Source[]);
  if (fresh) {
    const { data: recs } = await db.from("recommendations").select("key, applied_at").not("applied_at", "is", null);
    const applied: Record<string, number> = {};
    (recs ?? []).forEach((r) => (applied[r.key] = new Date(r.applied_at as string).getTime()));
    try {
      window.localStorage.setItem("clinora-applied-recs", JSON.stringify(applied));
    } catch {
      /* ignore */
    }
  }
  return !!hosp?.sources?.length;
}

async function updateHospital(patch: Record<string, unknown>) {
  const uid = await userId();
  if (!uid) return;
  await supabase().from("hospitals").update(patch).eq("owner_id", uid);
}
export const saveFocus = (focus: Focus[]) => updateHospital({ focus });
export const saveSources = (sources: Source[]) => updateHospital({ sources, onboarded_at: new Date().toISOString() });

/* ---------- recommendations ---------- */

export async function saveApplied(key: string, at: number) {
  if (!(await userId())) return;
  await supabase().from("recommendations").update({ applied_at: new Date(at).toISOString() }).eq("key", key);
}

/* ---------- hospital figures for the dashboard ---------- */

export async function loadDataset(): Promise<{ applied: Record<string, number> } | null> {
  if (!(await userId())) return null;
  const db = supabase();
  const [h, d, doc, r] = await Promise.all([
    db.from("hospitals").select("*").maybeSingle(),
    db.from("departments").select("*").order("sort"),
    db.from("doctors").select("*").order("id"),
    db.from("recommendations").select("*").order("sort"),
  ]);
  if (h.error || !h.data || !d.data?.length) return null;
  hydrate({ hospital: h.data, departments: d.data, doctors: doc.data ?? [], recommendations: r.data ?? [] } as Dataset);
  const applied: Record<string, number> = {};
  (r.data ?? []).forEach((x) => x.applied_at && (applied[x.key] = new Date(x.applied_at).getTime()));
  return { applied };
}

/* ---------- notification state ---------- */

export type NoteState = { read: Record<string, boolean>; dismissed: Record<string, boolean>; done: Record<string, { label: string; at: number }> };

export async function loadNoteState(): Promise<NoteState | null> {
  const uid = await userId();
  if (!uid) return null;
  const { data } = await supabase().from("notification_state").select("*");
  const s: NoteState = { read: {}, dismissed: {}, done: {} };
  (data ?? []).forEach((n) => {
    if (n.read) s.read[n.note_id] = true;
    if (n.dismissed) s.dismissed[n.note_id] = true;
    if (n.done_label) s.done[n.note_id] = { label: n.done_label, at: new Date(n.done_at).getTime() };
  });
  return s;
}

export async function saveNoteState(noteId: string, patch: { read?: boolean; dismissed?: boolean; done_label?: string; done_at?: string }) {
  const uid = await userId();
  if (!uid) return;
  await supabase().from("notification_state").upsert({ user_id: uid, note_id: noteId, ...patch, updated_at: new Date().toISOString() }, { onConflict: "user_id,note_id" });
}
