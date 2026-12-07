"use client";

export type Profile = { name: string; role: string; hospital: string; email: string };
export type Focus = "operational" | "performance" | "financial" | "patient";
export type Source = "appointments" | "billing" | "feedback";

const KEY = "clinora-onboarding";

type State = { profile?: Profile; focus?: Focus[]; sources?: Source[] };

function read(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as State) : {};
  } catch {
    return {};
  }
}

function write(patch: State) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  } catch {
    /* storage unavailable: the flow still works for this page view */
  }
}

export const store = {
  get: read,
  setProfile: (profile: Profile) => write({ profile }),
  setFocus: (focus: Focus[]) => write({ focus }),
  setSources: (sources: Source[]) => write({ sources }),
  /** A new account starts a fresh onboarding: no sources, focus or dashboard history carried over. */
  startFresh: (profile: Profile) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ profile }));
      ["clinora-applied-recs", "clinora-read-notes", "clinora-dismissed-notes", "clinora-note-actions"].forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* storage unavailable */
    }
  },
};

/* Design defaults (as shown in the Figma frames). */
export const DEFAULT_PROFILE: Profile = {
  name: "Serine Tharine",
  role: "CEO",
  hospital: "",
  email: "",
};
