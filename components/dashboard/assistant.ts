/**
 * Clinora Assistant — answers the CEO's questions instantly from the same
 * hospital data the dashboard shows (components/dashboard/data.ts).
 * Rule-based for now; swap `answer()` for an LLM call once a backend exists.
 */
import { ALL, DEPTS, PERIODS, RECS, chart, currentMonth, engine, kpis, topDoctors, type Dept, type Period } from "./data";

export type Fact = { label: string; value: string; tone?: "up" | "down" | "neutral" };
export type Reply = { text: string; facts?: Fact[]; follow?: string[] };
export type Ctx = { period: Period; waitFactor: Record<string, number>; applied: Record<string, number> };

const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x));
const pct = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n)}%`;
const tone = (n: number): Fact["tone"] => (n > 0 ? "up" : n < 0 ? "down" : "neutral");

const DEPT_ALIASES: Record<string, Dept> = {
  cardio: "Cardiology", heart: "Cardiology", ortho: "Orthopedics", bone: "Orthopedics", pediatric: "Pediatrics", paediatric: "Pediatrics", child: "Pediatrics", kids: "Pediatrics",
  neuro: "Neurology", brain: "Neurology", gyn: "Gynecology", gyna: "Gynecology", obst: "Gynecology", ent: "ENT", ear: "ENT", derm: "Dermatology", skin: "Dermatology",
};

function findDept(q: string): Dept | null {
  for (const d of DEPTS) if (q.includes(d.toLowerCase())) return d;
  for (const [k, d] of Object.entries(DEPT_ALIASES)) if (new RegExp(`\\b${k}`).test(q)) return d;
  return null;
}

function findPeriod(q: string, fallback: Period): Period {
  if (has(q, "today", "yesterday")) return "Today";
  if (has(q, "week")) return "This Week";
  if (has(q, "quarter")) return "This Quarter";
  if (has(q, "year", "annual", "ytd")) return "This Year";
  if (has(q, "month")) return "This Month";
  return fallback;
}

const vsLabel = (p: Period) => (p === "Today" ? "yesterday" : p === "This Week" ? "last week" : p === "This Quarter" ? "last quarter" : p === "This Year" ? "last year" : "last month");
const inP = (p: Period) => p.toLowerCase().replace("this ", "this ");

function ranking(metric: "Revenue" | "Consultations" | "Utilization", p: Period) {
  const c = chart(metric, p, currentMonth());
  return DEPTS.map((d, i) => ({ d, v: c.values[i], label: c.labels[i] })).sort((a, b) => b.v - a.v);
}

export const STARTERS = [
  "How is the hospital doing this month?",
  "Which department is underperforming?",
  "Why is the OPD wait time high?",
  "Who are the top doctors in Neurology?",
];

export function answer(raw: string, ctx: Ctx): Reply {
  const q = raw.toLowerCase().trim();
  const dept = findDept(q);
  const p = findPeriod(q, ctx.period);
  const scope = dept ?? ALL;
  const k = kpis(scope, p);
  const where = dept ? dept : "the hospital";

  if (!q) return { text: "Ask me anything about your hospital's performance." };

  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q) && q.split(" ").length <= 4) {
    return { text: "Hello! I'm watching every department in real time. What would you like to know?", follow: STARTERS.slice(0, 3) };
  }

  // Recommendations / actions
  if (has(q, "recommend", "suggest", "what should", "action", "improve", "fix", "advice")) {
    const list = (dept ? RECS.filter((r) => r.dept === dept) : RECS).slice(0, 3);
    return {
      text: dept
        ? `Here's what I'd do in ${dept}:`
        : "These are the highest-impact actions right now, ordered by urgency:",
      facts: list.map((r) => ({ label: `${r.dept}${ctx.applied[r.id] ? " · applied" : ""}`, value: `${r.text} (${r.impact})`, tone: ctx.applied[r.id] ? "up" : "neutral" })),
      follow: ["Why is the OPD wait time high?", "Which department is underperforming?"],
    };
  }

  // Under / over performance, comparisons
  if (has(q, "underperform", "worst", "lowest", "weak", "lagging", "behind", "poor", "struggl", "best", "highest", "top department", "strongest", "compare", "comparison", "rank")) {
    const m = has(q, "consult", "patient", "visit") ? "Consultations" : has(q, "utili", "slot") ? "Utilization" : "Revenue";
    const r = ranking(m, p);
    const low = r[r.length - 1];
    const high = r[0];
    const wantLow = has(q, "underperform", "worst", "lowest", "weak", "lagging", "behind", "poor", "struggl");
    return {
      text: wantLow
        ? `${low.d} is the lowest on ${m.toLowerCase()} ${inP(p)} at ${low.label}${low.d === "ENT" ? ", and it's the only department below last period (−3% revenue). Re-booking last week's 22 no-shows would recover about ₹0.9L." : "."} ${high.d} leads with ${high.label}.`
        : `${high.d} leads ${m.toLowerCase()} ${inP(p)} with ${high.label}, followed by ${r[1].d} (${r[1].label}). ${low.d} is lowest at ${low.label}.`,
      facts: r.map((x, i) => ({ label: `${i + 1}. ${x.d}`, value: x.label, tone: i === 0 ? "up" : i === r.length - 1 ? "down" : "neutral" })),
      follow: [`What should we do in ${low.d}?`, `Top doctors in ${high.d}`],
    };
  }

  // Doctors
  if (has(q, "doctor", "physician", "consultant", "surgeon", "dr.", "dr ")) {
    const list = topDoctors(scope, p);
    return {
      text: `Top doctors ${dept ? `in ${dept}` : "across the hospital"} ${inP(p)}, by revenue:`,
      facts: list.map((d, i) => ({ label: `${i + 1}. ${d.name}${dept ? "" : ` · ${d.dept}`}`, value: `${d.revLabel} · ${d.consLabel} consults · ${d.util}% utilised` })),
      follow: dept ? ["Which department is underperforming?"] : ["Top doctors in Cardiology", "Top doctors in Orthopedics"],
    };
  }

  // Beds / occupancy
  if (has(q, "bed", "occupan", "admission", "capacity", "icu", "ward")) {
    const e = engine(scope, ctx.waitFactor);
    return {
      text: `Bed occupancy in ${where} is ${e.occupancy}% with ${e.free} beds free.${!dept ? " Neurology is the tightest at 96% (2 free)." : e.occupancy >= 90 ? " That's close to full; consider routing elective admissions elsewhere." : ""}`,
      facts: [
        { label: "Bed occupancy", value: `${e.occupancy}%`, tone: e.occupancy >= 90 ? "down" : "neutral" },
        { label: "Free beds", value: `${e.free}` },
      ],
      follow: ["Why is the OPD wait time high?", "What do you recommend?"],
    };
  }

  // Wait time
  if (has(q, "wait", "queue", "delay", "waiting")) {
    const e = engine(scope, ctx.waitFactor);
    const neuroDone = ctx.applied["neuro"];
    return {
      text: dept
        ? `Average OPD wait in ${dept} is ${e.wait} min.`
        : `Average OPD wait is ${e.wait} min. Neurology is driving it (${engine("Neurology", ctx.waitFactor).wait} min) because demand is up 14% while staffing is flat.${neuroDone ? " The neurologist reallocation you applied is already bringing it down." : " Reallocating 2 neurologists to OPD should cut waiting time by about 18%."}`,
      facts: DEPTS.map((d) => ({ d, w: engine(d, ctx.waitFactor).wait }))
        .sort((a, b) => b.w - a.w)
        .slice(0, 3)
        .map((x) => ({ label: x.d, value: `${x.w} min`, tone: x.w >= 25 ? "down" : "neutral" })),
      follow: neuroDone ? ["What else do you recommend?"] : ["What do you recommend?"],
    };
  }

  // Single metrics
  if (has(q, "revenue", "income", "earning", "money", "billing", "collection", "financ")) {
    const r = ranking("Revenue", p);
    return {
      text: `OPD revenue for ${where} ${inP(p)} is ${k.revenue}, ${pct(k.d.revenue)} vs ${vsLabel(p)}.${dept ? "" : ` ${r[0].d} contributes the most (${r[0].label}).`}`,
      facts: [
        { label: "OPD revenue", value: k.revenue, tone: tone(k.d.revenue) },
        { label: `Change vs ${vsLabel(p)}`, value: pct(k.d.revenue), tone: tone(k.d.revenue) },
      ],
      follow: ["Which department is underperforming?", "Revenue this quarter"],
    };
  }
  if (has(q, "consult", "patient", "visit", "footfall", "opd volume", "appointments")) {
    return {
      text: `${where === "the hospital" ? "The hospital" : dept} handled ${k.consults} consultations ${inP(p)}, ${pct(k.d.consults)} vs ${vsLabel(p)}.`,
      facts: [{ label: "Consultations", value: k.consults, tone: tone(k.d.consults) }],
      follow: ["Which department sees the most patients?", "Why is the OPD wait time high?"],
    };
  }
  if (has(q, "utili", "slot", "schedule", "booking")) {
    return {
      text: `Slot utilization for ${where} ${inP(p)} is ${k.util} (${pct(k.d.util)} vs ${vsLabel(p)}).`,
      facts: [{ label: "Slot utilization", value: k.util, tone: tone(k.d.util) }],
      follow: ["Which department has the lowest utilization?"],
    };
  }
  if (has(q, "nps", "satisf", "experience", "feedback", "review", "happy", "complain")) {
    return {
      text: `Patient NPS for ${where} is ${k.nps} (${pct(k.d.nps)} vs ${vsLabel(p)}).${dept === "Neurology" ? " It's dipping because of longer waits." : ""}`,
      facts: [{ label: "Patient NPS", value: k.nps, tone: tone(k.d.nps) }],
      follow: ["Why is the OPD wait time high?"],
    };
  }

  // Overview (default for "how are we doing", a department name, or a period)
  if (has(q, "how", "overview", "summary", "status", "doing", "update", "brief", "report", "today", "performance", "kpi") || dept || PERIODS.some((x) => q.includes(x.toLowerCase()))) {
    const e = engine(scope, ctx.waitFactor);
    const hot = dept ? { d: dept, w: e.wait } : DEPTS.map((d) => ({ d, w: engine(d, ctx.waitFactor).wait })).sort((x, y) => y.w - x.w)[0];
    return {
      text: `Here's ${dept ? dept : "the hospital"} ${inP(p)}: revenue is ${pct(k.d.revenue)} and consultations ${pct(k.d.consults)} vs ${vsLabel(p)}. ${hot && hot.w >= 25 ? `The main concern is ${hot.d}, where OPD wait has reached ${hot.w} min.` : `Things look healthy; average OPD wait is ${e.wait} min.`}`,
      facts: [
        { label: "OPD revenue", value: k.revenue, tone: tone(k.d.revenue) },
        { label: "Consultations", value: k.consults, tone: tone(k.d.consults) },
        { label: "Slot utilization", value: k.util, tone: tone(k.d.util) },
        { label: "Patient NPS", value: k.nps, tone: tone(k.d.nps) },
        { label: "Bed occupancy", value: `${e.occupancy}%` },
        { label: "Avg. wait", value: `${e.wait} min`, tone: e.wait >= 25 ? "down" : "neutral" },
      ],
      follow: ["What do you recommend?", "Which department is underperforming?"],
    };
  }

  return {
    text: "I can answer questions about revenue, consultations, slot utilization, patient NPS, beds, wait times, doctors and departments. Try one of these:",
    follow: STARTERS,
  };
}
