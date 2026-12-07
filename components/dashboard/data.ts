/**
 * Sample hospital data for the dashboard (no backend yet).
 * "All Departments · This Month" reproduces the Figma frame exactly, and the
 * onboarding "first insight" step reads the same figures, so both screens agree;
 * every other selection is derived from the same per-department figures.
 */

export const DEPTS = ["Cardiology", "Orthopedics", "Pediatrics", "Neurology", "Gynecology", "ENT", "Dermatology"] as const;
export type Dept = (typeof DEPTS)[number];
export const ALL = "All Departments";

export const PERIODS = ["Today", "This Week", "This Month", "This Quarter", "This Year"] as const;
export type Period = (typeof PERIODS)[number];

/* The chart's month picker: the last 5 months, ending with the current one ("This Month") */
const fmtMonth = (d: Date) => `${d.toLocaleDateString("en-GB", { month: "short" })} ${d.getFullYear()}`;
export function monthList(now = new Date()): string[] {
  return [4, 3, 2, 1, 0].map((k) => fmtMonth(new Date(now.getFullYear(), now.getMonth() - k, 1)));
}
export const currentMonth = (now = new Date()) => fmtMonth(now);
/* Revenue/volume relative to the current month, oldest first; last month = 1/1.11 (the +11% KPI) */
const MONTH_SCALES = [0.86, 0.89, 0.93, 0.9, 1];

/* Current-month figures per department, in DEPTS order */
const REVENUE_L = [8.2, 10.1, 9.4, 13.8, 8.9, 7.6, 8.1]; // total department revenue, ₹ lakh (chart)
const CONSULT_W = [182, 236, 208, 305, 197, 168, 179]; // consultation mix
const UTIL = [84, 88, 86, 94, 85, 82, 83]; // slot utilisation %
const NPS = [70, 74, 76, 68, 73, 71, 75];
const OCCUPANCY = [82, 79, 74, 96, 81, 70, 68]; // bed occupancy %
const FREE_BEDS = [6, 8, 9, 2, 6, 5, 6]; // sums to 42
const WAIT = [19, 21, 16, 31, 22, 15, 14]; // avg OPD wait, minutes

/* Hospital-wide headline figures (This Month) */
const H = { revenue: 62.6, consults: 1284, util: 87, nps: 72, occupancy: 87, free: 42, wait: 24, target: 20 };
let OPD_SHARE = H.revenue / REVENUE_L.reduce((a, b) => a + b, 0); // OPD part of revenue (KPI)
let CONSULTS = CONSULT_W.map((w) => (w / CONSULT_W.reduce((a, b) => a + b, 0)) * H.consults);
export const waitTarget = () => H.target;

const PERIOD_SCALE: Record<Period, number> = { Today: 0.0335, "This Week": 0.234, "This Month": 1, "This Quarter": 2.95, "This Year": 11.8 };
const PERIOD_UTIL: Record<Period, number> = { Today: -3, "This Week": -1, "This Month": 0, "This Quarter": -1, "This Year": -2 };
const PERIOD_NPS: Record<Period, number> = { Today: 1, "This Week": 0, "This Month": 0, "This Quarter": -1, "This Year": -2 };

/* Change vs previous period, per department (All = design values) */
const DELTA = {
  revenue: { all: 11, dept: [6, 9, 4, 18, 7, -3, 5] },
  consults: { all: 9, dept: [5, 8, 6, 14, 4, -2, 3] },
  util: { all: 3, dept: [2, 4, 1, 6, 2, -1, 1] },
  nps: { all: 4, dept: [3, 5, 6, -2, 4, 2, 5] },
};
const PERIOD_DELTA_ADJ: Record<Period, number> = { Today: -4, "This Week": -2, "This Month": 0, "This Quarter": 2, "This Year": 5 };

export const fmtL = (lakh: number) => (lakh >= 100 ? `₹${(lakh / 100).toFixed(1)}Cr` : `₹${lakh.toFixed(1)}L`);
export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-IN");

export type Kpis = { revenue: string; consults: string; util: string; nps: string; d: { revenue: number; consults: number; util: number; nps: number } };

export function kpis(dept: string, period: Period): Kpis {
  const f = PERIOD_SCALE[period];
  const adj = PERIOD_DELTA_ADJ[period];
  const i = DEPTS.indexOf(dept as Dept);
  if (i < 0) {
    return {
      revenue: fmtL(H.revenue * f),
      consults: fmtInt(H.consults * f),
      util: `${H.util + PERIOD_UTIL[period]}%`,
      nps: `${H.nps + PERIOD_NPS[period]}`,
      d: { revenue: DELTA.revenue.all + adj, consults: DELTA.consults.all + adj, util: DELTA.util.all, nps: DELTA.nps.all },
    };
  }
  return {
    revenue: fmtL(REVENUE_L[i] * OPD_SHARE * f),
    consults: fmtInt(CONSULTS[i] * f),
    util: `${UTIL[i] + PERIOD_UTIL[period]}%`,
    nps: `${NPS[i] + PERIOD_NPS[period]}`,
    d: { revenue: DELTA.revenue.dept[i] + adj, consults: DELTA.consults.dept[i] + adj, util: DELTA.util.dept[i], nps: DELTA.nps.dept[i] },
  };
}

/* ---------- chart ---------- */

export type Metric = "Revenue" | "Consultations" | "Utilization";
export type ChartData = { axis: string[]; labels: string[]; heights: number[]; values: number[] };

const BAR_SPACE = 128; // px from ₹0 baseline up to the top gridline in the Figma chart

function niceTop(max: number): number {
  const steps = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7.5, 8, 10];
  const mag = Math.pow(10, Math.floor(Math.log10(max / 4)));
  for (const s of steps) if (s * mag * 4 >= max) return s * mag * 4;
  return 40 * mag;
}

export function chart(metric: Metric, period: Period, month: string): ChartData {
  const k = monthList().indexOf(month);
  const f = PERIOD_SCALE[period] * (k < 0 ? 1 : MONTH_SCALES[k]);
  if (metric === "Utilization") {
    const values = UTIL.map((u) => Math.min(100, u + PERIOD_UTIL[period]));
    return { values, axis: ["100%", "75%", "50%", "25%", "0%"], labels: values.map((v) => `${v}%`), heights: values.map((v) => (v / 100) * BAR_SPACE) };
  }
  const values = metric === "Revenue" ? REVENUE_L.map((v) => v * f) : CONSULTS.map((v) => v * f);
  const top = niceTop(Math.max(...values));
  const fmt = metric === "Revenue" ? (v: number) => (v === 0 ? "₹0" : fmtL(v)) : (v: number) => fmtInt(v);
  return {
    values,
    axis: [top, top * 0.75, top * 0.5, top * 0.25, 0].map(fmt),
    labels: values.map((v) => (metric === "Revenue" ? fmtL(v) : fmtInt(v))),
    heights: values.map((v) => (v / top) * BAR_SPACE),
  };
}

/* ---------- doctors ---------- */

export type Doctor = { name: string; dept: Dept; img: string; rev: number; cons: number; util: number };

const PORTRAITS = ["3619f.png", "43c1b.png", "87137.png"];
const DOCTOR_NAMES: Record<Dept, [string, number, number, number][]> = {
  Cardiology: [["Dr. Vikram Rao", 2.2, 52, 81], ["Dr. Anita Desai", 1.9, 47, 77], ["Dr. Sameer Khan", 1.6, 41, 72]],
  Orthopedics: [["Dr. Kavya Nair", 2.3, 61, 84], ["Dr. Rahul Verma", 2.0, 55, 79], ["Dr. Neha Joshi", 1.7, 49, 74]],
  Pediatrics: [["Dr. Priya Menon", 2.1, 58, 80], ["Dr. Arjun Pillai", 1.8, 50, 76], ["Dr. Sneha Reddy", 1.5, 44, 71]],
  Neurology: [["Dr. Arun Kumar", 3.8, 87, 76], ["Dr. Meera Iyer", 2.9, 64, 68], ["Dr. Rohan Mehta", 2.4, 52, 62]],
  Gynecology: [["Dr. Lakshmi Rao", 2.2, 54, 82], ["Dr. Farah Ali", 1.9, 48, 78], ["Dr. Divya Shah", 1.6, 42, 73]],
  ENT: [["Dr. Karan Malhotra", 1.8, 46, 75], ["Dr. Ishita Bose", 1.5, 40, 70], ["Dr. Manoj Gupta", 1.3, 35, 66]],
  Dermatology: [["Dr. Ritu Kapoor", 2.0, 51, 79], ["Dr. Aditya Sen", 1.7, 45, 74], ["Dr. Pooja Bhatt", 1.4, 38, 69]],
};

export const DOCTORS: Doctor[] = DEPTS.flatMap((d) =>
  DOCTOR_NAMES[d].map(([name, rev, cons, util], k) => ({ name, dept: d, img: PORTRAITS[k], rev, cons, util })),
);

export function topDoctors(dept: string, period: Period): (Doctor & { revLabel: string; consLabel: string })[] {
  const f = PERIOD_SCALE[period];
  const list = (dept === ALL ? DOCTORS : DOCTORS.filter((d) => d.dept === dept)).slice().sort((a, b) => b.rev - a.rev).slice(0, 3);
  return list.map((d) => ({ ...d, revLabel: fmtL(d.rev * f), consLabel: fmtInt(d.cons * f) }));
}

/* ---------- AI engine + recommendations ---------- */

export type EngineStats = { occupancy: number; free: number; wait: number };

export function engine(dept: string, waitFactor: Record<string, number>): EngineStats {
  const i = DEPTS.indexOf(dept as Dept);
  if (i >= 0) return { occupancy: OCCUPANCY[i], free: FREE_BEDS[i], wait: Math.round(WAIT[i] * (waitFactor[DEPTS[i]] ?? 1)) };
  // Hospital-wide: consultation-weighted, calibrated so the untouched state reads 24 min (Figma)
  const base = WAIT.reduce((s, w, k) => s + w * CONSULTS[k], 0);
  const now = WAIT.reduce((s, w, k) => s + w * (waitFactor[DEPTS[k]] ?? 1) * CONSULTS[k], 0);
  return { occupancy: H.occupancy, free: H.free, wait: Math.round((H.wait * now) / base) };
}

export type Rec = { id: string; dept: Dept; text: string; impact: string; done: string; waitFactor?: number };

/* Ordered by urgency (what the AI engine would surface first hospital-wide) */
export const RECS: Rec[] = [
  { id: "neuro", dept: "Neurology", text: "Reallocate 2 neurologists to reduce patient wait time in OPD.", impact: "18% lower waiting time", done: "2 neurologists reallocated to OPD", waitFactor: 0.82 },
  { id: "gyn", dept: "Gynecology", text: "Add a second ultrasound slot block on Tue and Thu.", impact: "14% shorter scan waits", done: "Ultrasound slots added Tue/Thu", waitFactor: 0.86 },
  { id: "ortho", dept: "Orthopedics", text: "Move routine follow-ups to tele-consults to free clinic slots.", impact: "12% more free slots", done: "Follow-ups moved to tele-consults", waitFactor: 0.9 },
  { id: "card", dept: "Cardiology", text: "Open 6 extra evening cardiology slots to absorb demand.", impact: "9% more slot capacity", done: "6 evening slots opened", waitFactor: 0.92 },
  { id: "ent", dept: "ENT", text: "Re-book 22 no-show patients from last week.", impact: "₹0.9L revenue recovered", done: "22 no-show patients re-booked" },
  { id: "peds", dept: "Pediatrics", text: "Remind 38 families with pending vaccination follow-ups.", impact: "₹1.1L recoverable revenue", done: "Reminders sent to 38 families" },
  { id: "derm", dept: "Dermatology", text: "Offer under-booked Saturday slots to returning patients.", impact: "11% higher utilization", done: "Saturday slots offered" },
];

export function recsFor(dept: string): Rec[] {
  return dept === ALL ? RECS : RECS.filter((r) => r.dept === dept);
}

/* ---------- load a hospital's figures from Supabase (lib/cloud.ts) ---------- */

type Row = Record<string, unknown>;
export type Dataset = { hospital: Row; departments: Row[]; doctors: Row[]; recommendations: Row[] };

const fill = <T,>(arr: T[], next: T[]) => arr.splice(0, arr.length, ...next);

/** Replace the sample figures with the signed-in hospital's rows (same shape, same screens). */
export function hydrate(ds: Dataset) {
  const n = (v: unknown) => Number(v);
  const h = ds.hospital;
  Object.assign(H, {
    revenue: n(h.opd_revenue_l), consults: n(h.consultations), util: n(h.slot_util), nps: n(h.nps),
    occupancy: n(h.occupancy), free: n(h.free_beds), wait: n(h.wait_min), target: n(h.wait_target_min),
  });
  Object.assign(DELTA.revenue, { all: n(h.d_revenue) });
  Object.assign(DELTA.consults, { all: n(h.d_consults) });
  Object.assign(DELTA.util, { all: n(h.d_util) });
  Object.assign(DELTA.nps, { all: n(h.d_nps) });

  const byName = new Map(ds.departments.map((d) => [String(d.name), d]));
  const col = (k: string, prev: number[]) => DEPTS.map((name, i) => (byName.has(name) ? n(byName.get(name)![k]) : prev[i]));
  fill(REVENUE_L, col("revenue_l", REVENUE_L));
  fill(CONSULT_W, col("consult_weight", CONSULT_W));
  fill(UTIL, col("slot_util", UTIL));
  fill(NPS, col("nps", NPS));
  fill(OCCUPANCY, col("occupancy", OCCUPANCY));
  fill(FREE_BEDS, col("free_beds", FREE_BEDS));
  fill(WAIT, col("wait_min", WAIT));
  fill(DELTA.revenue.dept, col("d_revenue", DELTA.revenue.dept));
  fill(DELTA.consults.dept, col("d_consults", DELTA.consults.dept));
  fill(DELTA.util.dept, col("d_util", DELTA.util.dept));
  fill(DELTA.nps.dept, col("d_nps", DELTA.nps.dept));
  OPD_SHARE = H.revenue / REVENUE_L.reduce((a, b) => a + b, 0);
  CONSULTS = CONSULT_W.map((w) => (w / CONSULT_W.reduce((a, b) => a + b, 0)) * H.consults);

  if (ds.doctors.length)
    fill(
      DOCTORS,
      ds.doctors
        .filter((d) => DEPTS.includes(d.department as Dept))
        .map((d) => ({ name: String(d.name), dept: d.department as Dept, img: String(d.portrait), rev: n(d.revenue_l), cons: n(d.consultations), util: n(d.utilization) })),
    );
  if (ds.recommendations.length)
    fill(
      RECS,
      ds.recommendations
        .filter((r) => DEPTS.includes(r.department as Dept))
        .map((r) => ({
          id: String(r.key), dept: r.department as Dept, text: String(r.text), impact: String(r.impact), done: String(r.done_text),
          ...(r.wait_factor != null ? { waitFactor: n(r.wait_factor) } : {}),
        })),
    );
}
