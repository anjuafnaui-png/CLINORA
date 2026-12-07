"use client";

/**
 * The thread that ties onboarding to the dashboard.
 * Both read the same sample hospital data (components/dashboard/data.ts) and the
 * same saved choices (lib/store.ts), so what the CEO sees on "Your first insight"
 * is exactly what the dashboard opens with.
 */
import { ALL, DEPTS, RECS, engine, kpis, waitTarget, type Kpis } from "@/components/dashboard/data";
import { saveApplied as saveAppliedCloud } from "@/lib/cloud";
import { store, type Source } from "@/lib/store";

export type KpiKey = keyof Kpis["d"];

/* Which connected system each KPI is computed from */
export const KPI_SOURCE: Record<KpiKey, Source> = { revenue: "billing", consults: "appointments", util: "appointments", nps: "feedback" };
export const SOURCE_LABEL: Record<Source, string> = { appointments: "appointments", billing: "billing", feedback: "feedback" };
const ALL_SOURCES: Source[] = ["appointments", "billing", "feedback"];

/** Connected sources. A dashboard opened without onboarding (the design demo) shows everything. */
export function connectedSources(): Source[] {
  return store.get().sources ?? ALL_SOURCES;
}
export const isOnboarded = () => !!store.get().sources?.length;

/* The insight step's headline numbers: hospital-wide, this month */
export function insight() {
  const k = kpis(ALL, "This Month");
  const rec = RECS[0];
  return {
    kpis: k,
    consults: k.consults,
    depts: DEPTS.length,
    wait: engine(ALL, {}).wait,
    target: waitTarget(),
    busiest: rec.dept,
    rec,
  };
}

/* Applied recommendations are shared: applying one during onboarding shows as applied on the dashboard */
export const APPLIED_KEY = "clinora-applied-recs";
export function readApplied(): Record<string, number> {
  try {
    return JSON.parse(window.localStorage.getItem(APPLIED_KEY) || "{}");
  } catch {
    return {};
  }
}
export function saveApplied(next: Record<string, number>) {
  try {
    window.localStorage.setItem(APPLIED_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: applied for this visit only */
  }
}
export function applyRec(id: string): Record<string, number> {
  const next = { ...readApplied(), [id]: Date.now() };
  saveApplied(next);
  void saveAppliedCloud(id, next[id]);
  return next;
}
