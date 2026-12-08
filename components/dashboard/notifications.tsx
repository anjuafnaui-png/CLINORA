"use client";

import { useEffect, useRef, useState } from "react";
import { DIcon } from "./ui";
import { RECS, currentMonth, type Rec } from "./data";

/* ---------- model ---------- */

export type Kind = "critical" | "warning" | "ai" | "success" | "info";
export type NAction = { label: string } & (
  | { type: "dept"; dept: string }
  | { type: "apply"; rec: string }
  | { type: "ask"; q: string }
  | { type: "assign"; to: string; role: string }
  | { type: "approve"; ref: string }
);
export type Note = {
  id: string;
  kind: Kind;
  source: string; // the hospital system / team that raised it
  title: string;
  body: string;
  meta?: string; // where / what it concerns
  at: number;
  read?: boolean; // initial state (older alerts have usually been seen)
  action?: NAction;
};

const MIN = 60_000;
const HOUR = 60 * MIN;

/** A timestamp `daysAgo` days back at a given local clock time. */
function dayAt(now: number, daysAgo: number, h: number, m: number) {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/**
 * The CEO's alert feed: hospital-level events from the systems Clinora is
 * connected to (bed management, OPD queue, billing/TPA, pharmacy, rostering,
 * quality). Figures match the dashboard's data. No patient-identifiable detail.
 */
export function seedNotes(now: number): Note[] {
  const today = (minsAgo: number) => now - minsAgo * MIN;
  return [
    {
      id: "beds-neuro", kind: "critical", source: "Bed Management", at: today(6),
      title: "Neurology ward at 96% occupancy",
      body: "Only 2 of 48 beds free in Ward 4B, with 3 admissions waiting in Emergency.",
      meta: "Ward 4B · Neurology",
      action: { label: "View Neurology", type: "dept", dept: "Neurology" },
    },
    {
      id: "wait-neuro", kind: "warning", source: "OPD Queue", at: today(14),
      title: "Neurology OPD wait crossed 30 min",
      body: "Average wait is 31 min against a 20 min target. 47 patients in queue; Dr. Arun Kumar is running 35 min behind.",
      meta: "OPD Block B · Neurology",
      action: { label: "Ask why", type: "ask", q: "Why is the OPD wait time high?" },
    },
    {
      id: "rec-neuro", kind: "ai", source: "Clinora AI", at: today(21),
      title: "Recommended: move 2 neurologists to OPD",
      body: "Shifting Dr. Meera Iyer and Dr. Rohan Mehta to OPD from 2–5 PM should cut waiting time by about 18%.",
      meta: "Neurology · est. impact −18% wait",
      action: { label: "Apply now", type: "apply", rec: "neuro" },
    },
    {
      id: "claims-star", kind: "warning", source: "Billing & TPA", at: today(52),
      title: "₹3.4L in insurance claims returned",
      body: "11 cashless claims were sent back by the insurer for missing discharge summaries. The resubmission window closes Friday.",
      meta: "11 claims · Star Health",
      action: { label: "Assign to Billing", type: "assign", to: "Priya Nair", role: "Billing Head" },
    },
    {
      id: "po-2291", kind: "info", source: "Pharmacy", at: today(78),
      title: "Purchase order awaiting your approval",
      body: "Inj. Levetiracetam 500 mg is down to 12 vials (about 2 days of use). PO-2291 for 400 vials, ₹68,400.",
      meta: "PO-2291 · Central Pharmacy",
      action: { label: "Approve PO", type: "approve", ref: "PO-2291" },
    },
    {
      id: "mri-2", kind: "warning", source: "Biomedical Engineering", at: today(124), read: true,
      title: "MRI-2 down for unplanned maintenance",
      body: "The service engineer is on site; expected back by 4:30 PM. 6 scans have been moved to MRI-1 or rescheduled.",
      meta: "Radiology · MRI-2",
    },
    {
      id: "roster-2a", kind: "warning", source: "Nursing Roster", at: dayAt(now, 1, 18, 40),
      title: "Night-shift cover at 78% for Ward 2A",
      body: "3 nurses have taken unplanned leave tomorrow night. The roster suggests calling in 2 float nurses.",
      meta: "Ward 2A · Night shift",
      action: { label: "Assign to Nursing", type: "assign", to: "Sr. Lissy Thomas", role: "Nursing Superintendent" },
    },
    {
      id: "report-oct", kind: "info", source: "Clinora AI", at: dayAt(now, 1, 9, 5), read: true,
      title: `${currentMonth(new Date(now))} month-to-date report is ready`,
      body: "Revenue +11%, consultations +9% and slot utilization 87%. ENT is the only department below last month.",
      meta: `Monthly report · ${currentMonth(new Date(now))}`,
      action: { label: "Get summary", type: "ask", q: "How is the hospital doing this month?" },
    },
    {
      id: "nps-up", kind: "success", source: "Patient Experience", at: dayAt(now, 1, 8, 20), read: true,
      title: "Patient NPS rose to 72",
      body: "Up 4 points on last month, from 1,036 survey responses. Pediatrics leads at 76.",
      meta: "Hospital-wide",
    },
    {
      id: "ortho-up", kind: "success", source: "Operations", at: dayAt(now, 3, 17, 10), read: true,
      title: "Orthopedics consultations up 8%",
      body: "The highest growth of any department this month, driven by the new evening follow-up slots.",
      meta: "Orthopedics",
      action: { label: "View Orthopedics", type: "dept", dept: "Orthopedics" },
    },
    {
      id: "nabh", kind: "info", source: "Quality & Accreditation", at: dayAt(now, 4, 11, 30), read: true,
      title: "NABH surveillance audit in 11 days",
      body: "The readiness checklist is 82% complete, with 9 items pending across Pharmacy, Radiology and Ward 2A.",
      meta: "Quality",
    },
  ];
}

/** Alerts that arrive while the CEO has the dashboard open (delay in ms). */
export const LIVE_NOTES: (Omit<Note, "at"> & { delay: number })[] = [
  {
    delay: 35_000, id: "er-surge", kind: "critical", source: "Emergency Dept", read: false,
    title: "Emergency arrivals 2× normal",
    body: "18 arrivals in the last hour after a road accident on NH-66. Triage wait is 14 min; 2 trauma bays free.",
    meta: "Emergency · Trauma",
    action: { label: "Notify ER head", type: "assign", to: "Dr. Faisal Rahman", role: "Head of Emergency" },
  },
  {
    delay: 90_000, id: "rec-peds", kind: "ai", source: "Clinora AI", read: false,
    title: "Recommended: remind 38 families",
    body: "38 children have overdue vaccination follow-ups in Pediatrics. Automated reminders could recover about ₹1.1L.",
    meta: "Pediatrics · est. ₹1.1L",
    action: { label: "Apply now", type: "apply", rec: "peds" },
  },
];

export function appliedNote(r: Rec, now: number): Note {
  return {
    id: `applied-${r.id}-${now}`, kind: "success", source: "Clinora AI", at: now, read: true,
    title: `Applied in ${r.dept}`, body: `${r.done}. Clinora will track the impact (${r.impact}).`, meta: r.dept,
  };
}

/* ---------- view helpers ---------- */

const KIND: Record<Kind, { bg: string; fg: string; label: string }> = {
  critical: { bg: "#ffecee", fg: "#ff313b", label: "Critical" },
  warning: { bg: "#fff6db", fg: "#c98a00", label: "Needs attention" },
  ai: { bg: "#f0f6ff", fg: "#4071fe", label: "AI insight" },
  success: { bg: "#e2fbee", fg: "#00af64", label: "Positive" },
  info: { bg: "#e5f0ff", fg: "#4296ff", label: "Update" },
};

export function KindIcon({ kind, size = 40 }: { kind: Kind; size?: number }) {
  const c = KIND[kind].fg;
  const p = { stroke: c, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <span className="shrink-0 flex items-center justify-center rounded-[12px]" style={{ background: KIND[kind].bg, width: size, height: size }}>
      {kind === "ai" ? (
        <DIcon src="40e5c.svg" size={size * 0.55} />
      ) : (
        <svg width={size / 2} height={size / 2} viewBox="0 0 20 20" aria-hidden>
          {kind === "critical" && (<><path d="M10 3.2 17.5 16H2.5L10 3.2Z" {...p} /><path d="M10 8v3.6M10 13.8h.01" {...p} /></>)}
          {kind === "warning" && (<><circle cx="10" cy="10" r="7" {...p} /><path d="M10 6.2V10l2.6 1.6" {...p} /></>)}
          {kind === "success" && (<><path d="M3 13.5 7.5 9l3 3L17 5.5" {...p} /><path d="M12.5 5.5H17V10" {...p} /></>)}
          {kind === "info" && (<><path d="M5.5 2.8h6l3.5 3.5v10.9h-9.5V2.8Z" {...p} /><path d="M11.5 2.8v3.5H15M8 10.5h4.5M8 13.5h4.5" {...p} /></>)}
        </svg>
      )}
    </span>
  );
}

const clock = (t: number) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).replace("am", "AM").replace("pm", "PM");
const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

function when(now: number, at: number) {
  const m = Math.max(0, Math.round((now - at) / MIN));
  const sameDay = startOfDay(now) === startOfDay(at);
  if (m < 1) return "Just now";
  if (sameDay && m < 60) return `${m} min ago`;
  if (sameDay) return `${clock(at)} · ${Math.round(m / 60)} hr ago`;
  if (startOfDay(now) - startOfDay(at) === 86_400_000) return `Yesterday, ${clock(at)}`;
  return `${new Date(at).toLocaleDateString("en-GB", { weekday: "short" })}, ${clock(at)}`;
}

function group(now: number, at: number) {
  const diff = Math.round((startOfDay(now) - startOfDay(at)) / 86_400_000);
  return diff <= 0 ? "Today" : diff === 1 ? "Yesterday" : "Earlier this week";
}

export type Done = Record<string, { label: string; at: number }>;

/* ---------- panel ---------- */

export function NotificationsPanel({
  open,
  onClose,
  notes,
  read,
  done,
  now,
  applied,
  onRead,
  onReadAll,
  onDismiss,
  onAction,
}: {
  open: boolean;
  onClose: () => void;
  notes: Note[];
  read: Record<string, boolean>;
  done: Done;
  now: number;
  applied: Record<string, number>;
  onRead: (id: string) => void;
  onReadAll: () => void;
  onDismiss: (id: string) => void;
  onAction: (n: Note) => void;
}) {
  const [tab, setTab] = useState<"all" | "unread" | "critical">("all");
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);

  const isRead = (n: Note) => read[n.id] ?? !!n.read;
  const unread = notes.filter((n) => !isRead(n)).length;
  const shown = notes
    .filter((n) => (tab === "unread" ? !isRead(n) : tab === "critical" ? n.kind === "critical" || n.kind === "warning" : true))
    .sort((a, b) => b.at - a.at);
  const groups = ["Today", "Yesterday", "Earlier this week"]
    .map((g) => ({ g, items: shown.filter((n) => group(now, n.at) === g) }))
    .filter((x) => x.items.length);

  const counts = {
    critical: notes.filter((n) => n.kind === "critical" && !isRead(n)).length,
    warning: notes.filter((n) => n.kind === "warning" && !isRead(n)).length,
    ai: notes.filter((n) => n.kind === "ai" && !isRead(n)).length,
  };

  const Item = (n: Note) => {
    const r = isRead(n);
    const a = n.action;
    const applyDone = a?.type === "apply" && applied[a.rec];
    const status = done[n.id];
    const k = KIND[n.kind];
    return (
      <li key={n.id} className="list-none group/n animate-[fadein_250ms_ease-out]">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onRead(n.id)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onRead(n.id)}
          className={`relative overflow-hidden flex gap-[12px] p-[14px] rounded-[16px] border border-solid cursor-pointer transition-[border-color,box-shadow,background-color] ${
            r
              ? "bg-white/70 border-[#eef3f8] hover:bg-white hover:border-[#dce8f5]"
              : "bg-white border-[#dce8f5] shadow-[0px_6px_20px_0px_rgba(66,90,130,0.08)] hover:shadow-[0px_10px_28px_0px_rgba(66,90,130,0.12)]"
          }`}
        >
          {!r && <span aria-hidden className="absolute left-0 top-[14px] bottom-[14px] w-[3px] rounded-r-full" style={{ background: n.kind === "ai" ? "linear-gradient(#11bfb1,#4071fe,#adb3ff)" : k.fg }} />}
          <KindIcon kind={n.kind} size={36} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[6px] pr-[24px]">
              <span className="font-bold text-[12px] leading-[1.2] text-[#52637d] truncate">{n.source}</span>
              <span className="size-[3px] rounded-full bg-[#c3cddb] shrink-0" />
              <span className="font-medium text-[12px] leading-[1.2] text-[#7b8ba5] whitespace-nowrap">{when(now, n.at)}</span>
              {!r && (
                <span aria-label="Unread" className="ml-auto relative flex size-[8px] shrink-0">
                  <span className="absolute inset-0 rounded-full bg-[#4296ff] opacity-50 animate-ping" />
                  <span className="relative size-[8px] rounded-full bg-[#4296ff]" />
                </span>
              )}
            </div>
            <p className={`m-0 mt-[6px] text-[15px] leading-[1.3] tracking-[-0.005em] text-[#101727] ${r ? "font-semibold" : "font-bold"}`}>{n.title}</p>
            <p className={`m-0 mt-[4px] font-medium text-[13.5px] leading-[1.5] ${r ? "text-[#7b8ba5]" : "text-[#52637d]"}`}>{n.body}</p>
            <div className="mt-[10px] flex items-center gap-[8px] flex-wrap">
              <span className="inline-flex items-center gap-[5px] font-bold text-[10.5px] uppercase tracking-[0.06em] px-[8px] py-[3px] rounded-full" style={{ background: k.bg, color: k.fg }}>
                <span className="size-[5px] rounded-full" style={{ background: k.fg }} />
                {k.label}
              </span>
              {n.meta && <span className="font-medium text-[12px] text-[#7b8ba5] truncate">{n.meta}</span>}
            </div>
            {(a || status) && (
              <div className="mt-[12px] flex items-center gap-[8px]">
                {status ? (
                  <span className="inline-flex items-center gap-[6px] h-[30px] px-[10px] rounded-full bg-[#e2fbee] font-semibold text-[12.5px] text-[#00af64]">
                    <svg width="13" height="13" viewBox="0 0 20 20" aria-hidden>
                      <path d="M4.5 10.5 8 14l7.5-8" stroke="#00af64" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    {status.label} · {clock(status.at)}
                  </span>
                ) : (
                  a && (
                    <button
                      type="button"
                      disabled={!!applyDone}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAction(n);
                      }}
                      className={`shrink-0 inline-flex items-center gap-[6px] h-[32px] px-[14px] rounded-full font-bold text-[13px] cursor-pointer transition-[filter,border-color,color] disabled:cursor-default ${
                        a.type === "apply" || a.type === "approve"
                          ? applyDone
                            ? "border-0 bg-[#e2fbee] text-[#00af64]"
                            : "border-0 text-white bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] shadow-[0px_6px_16px_0px_rgba(64,113,254,0.30)] hover:brightness-105"
                          : "bg-white text-[#101727] border border-solid border-[#dce8f5] hover:border-[#4296ff] hover:text-[#4071fe]"
                      }`}
                    >
                      {applyDone ? "Applied" : a.label}
                      {!applyDone && (
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                          <path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label={`Dismiss: ${n.title}`}
            onClick={(e) => {
              e.stopPropagation();
              onDismiss(n.id);
            }}
            className="absolute right-[10px] top-[10px] flex items-center justify-center size-[26px] rounded-full border-0 bg-[#f5f7fa] p-0 cursor-pointer opacity-0 group-hover/n:opacity-100 focus-visible:opacity-100 hover:bg-[#eaf0f7]"
          >
            <svg width="9" height="9" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M2 2l10 10M12 2L2 12" stroke="#52637d" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </li>
    );
  };

  return (
    <>
      <div aria-hidden onClick={onClose} className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} />
      <section
        role="dialog"
        aria-label="Notifications"
        aria-hidden={!open}
        className={`fixed z-[61] top-[12px] right-[12px] w-[min(460px,calc(100vw-24px))] max-h-[calc(100vh-24px)] flex flex-col bg-[rgba(245,249,253,0.94)] backdrop-blur-[24px] border border-solid border-white rounded-[24px] shadow-[0px_24px_64px_0px_rgba(66,90,130,0.28)] overflow-hidden origin-top-right transition-[transform,opacity] duration-200 ease-out ${
          open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <span aria-hidden className="pointer-events-none absolute -top-[120px] -right-[80px] size-[260px] rounded-full bg-[#4071fe] opacity-[0.09] blur-[60px]" />
        <span aria-hidden className="pointer-events-none absolute top-0 left-[24px] right-[24px] h-px bg-gradient-to-r from-transparent via-[#4071fe]/50 to-transparent" />

        <header className="relative shrink-0 px-[18px] pt-[18px] pb-[12px]">
          <div className="flex items-center gap-[10px]">
            <p className="m-0 font-bold text-[19px] leading-[1.25] tracking-[-0.01em] text-[#101727]">Notifications</p>
            {unread > 0 && <span className="font-bold text-[11.5px] leading-none text-white bg-[#ff313b] rounded-full px-[8px] py-[4px] shadow-[0px_4px_10px_0px_rgba(255,49,59,0.30)]">{unread} new</span>}
            <button
              type="button"
              onClick={onReadAll}
              disabled={!unread}
              className="ml-auto inline-flex items-center gap-[5px] h-[30px] px-[10px] rounded-full border-0 bg-transparent font-bold text-[12.5px] text-[#4071fe] cursor-pointer hover:bg-[#f0f6ff] disabled:text-[#9aa7bb] disabled:bg-transparent disabled:cursor-default"
            >
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path d="M2.5 10.5 6 14l7-8M9.5 13l1 1 7-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Mark all read
            </button>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={onClose}
              className="shrink-0 flex items-center justify-center size-[34px] rounded-full bg-white/80 border border-solid border-[#eaf0f7] p-0 cursor-pointer hover:bg-white hover:border-[#dce8f5]"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M3 3l8 8M11 3L3 11" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* at-a-glance: unread by severity */}
          <div className="mt-[14px] grid grid-cols-3 gap-[8px]">
            {([["critical", counts.critical, "Critical"], ["warning", counts.warning, "Attention"], ["ai", counts.ai, "AI insights"]] as const).map(([kind, c, label]) => (
              <div key={kind} className="flex items-center gap-[10px] px-[10px] py-[9px] rounded-[14px] bg-white/80 border border-solid border-[#eaf0f7]">
                <span className="size-[8px] rounded-full shrink-0" style={{ background: kind === "ai" ? "linear-gradient(#11bfb1,#4071fe)" : KIND[kind].fg, boxShadow: c ? `0 0 0 4px ${KIND[kind].bg}` : "none" }} />
                <span className="min-w-0">
                  <span className={`block font-bold text-[17px] leading-[1.1] tabular-nums ${c ? "text-[#101727]" : "text-[#9aa7bb]"}`}>{c}</span>
                  <span className="block font-medium text-[11.5px] leading-[1.2] text-[#7b8ba5] truncate">{label}</span>
                </span>
              </div>
            ))}
          </div>

          <div role="tablist" aria-label="Filter notifications" className="mt-[12px] grid grid-cols-3 bg-white/80 border border-solid border-[#eaf0f7] rounded-full p-[3px]">
            {([["all", "All"], ["unread", `Unread${unread ? ` (${unread})` : ""}`], ["critical", "Needs action"]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`h-[30px] px-[10px] rounded-full border-0 font-semibold text-[13px] cursor-pointer transition-colors ${tab === id ? "bg-[#101722] text-white shadow-[0px_4px_12px_0px_rgba(16,23,34,0.20)]" : "bg-transparent text-[#52637d] hover:text-[#101727]"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <div className="relative flex-1 overflow-y-auto px-[12px] pb-[12px]">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center text-center px-[24px] py-[48px]">
              <span className="relative flex items-center justify-center size-[64px] rounded-full bg-white border border-solid border-[#eaf0f7] shadow-[0px_8px_24px_0px_rgba(0,175,100,0.15)]">
                <svg width="26" height="26" viewBox="0 0 20 20" aria-hidden>
                  <path d="M5 10.5 8.5 14 15 6.5" stroke="#00af64" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </span>
              <p className="m-0 mt-[16px] font-bold text-[17px] text-[#101727]">You&apos;re all caught up</p>
              <p className="m-0 mt-[4px] font-medium text-[14px] text-[#52637d]">New alerts from your hospital will appear here.</p>
            </div>
          ) : (
            groups.map(({ g, items }) => (
              <div key={g}>
                <div className="flex items-center gap-[10px] px-[4px] pt-[12px] pb-[8px]">
                  <span className="font-bold text-[11px] uppercase tracking-[0.08em] text-[#7b8ba5]">{g}</span>
                  <span className="flex-1 h-px bg-gradient-to-r from-[#dce8f5] to-transparent" />
                  <span className="font-semibold text-[11px] text-[#9aa7bb] tabular-nums">{items.length}</span>
                </div>
                <ul className="m-0 p-0 flex flex-col gap-[8px]">{items.map(Item)}</ul>
              </div>
            ))
          )}
        </div>
        <footer className="relative shrink-0 px-[18px] py-[11px] border-t border-solid border-[#eaf0f7] bg-white/60 flex items-center gap-[8px]">
          <span className="relative flex size-[8px]">
            <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
            <span className="relative size-[8px] rounded-full bg-[#15c977]" />
          </span>
          <span className="font-medium text-[12px] text-[#52637d] truncate">Live from Bed Management, OPD, Billing, Pharmacy, HR and Quality</span>
        </footer>
      </section>
    </>
  );
}

/* ---------- incoming toast ---------- */

export function NoteToast({ note, onOpen, onClose }: { note: Note | null; onOpen: () => void; onClose: () => void }) {
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(onClose, 7000);
    return () => window.clearTimeout(t);
  }, [note, onClose]);
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed z-[65] top-[76px] right-[16px] w-[min(380px,calc(100vw-32px))] transition-[transform,opacity] duration-300 ease-out ${
        note ? "translate-y-0 opacity-100" : "-translate-y-[12px] opacity-0 pointer-events-none"
      }`}
    >
      {note && (
        <div className="relative overflow-hidden flex gap-[12px] p-[14px] bg-[rgba(255,255,255,0.94)] backdrop-blur-[20px] border border-solid border-white rounded-[18px] shadow-[0px_18px_44px_0px_rgba(66,90,130,0.26)]">
          <span aria-hidden className="absolute left-0 top-[14px] bottom-[14px] w-[3px] rounded-r-full" style={{ background: note.kind === "ai" ? "linear-gradient(#11bfb1,#4071fe,#adb3ff)" : KIND[note.kind].fg }} />
          <KindIcon kind={note.kind} size={36} />
          <div className="min-w-0 flex-1">
            <p className="m-0 font-bold text-[12px] text-[#52637d]">
              {note.source} <span className="font-medium text-[#7b8ba5]">· now</span>
            </p>
            <p className="m-0 mt-[3px] font-bold text-[14px] leading-[1.3] text-[#101727]">{note.title}</p>
            <p className="m-0 mt-[3px] font-medium text-[13px] leading-[1.4] text-[#52637d] line-clamp-2">{note.body}</p>
            <button type="button" onClick={onOpen} className="mt-[8px] inline-flex items-center gap-[5px] border-0 bg-transparent p-0 font-bold text-[13px] text-[#4071fe] cursor-pointer hover:underline">
              View notification
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M2.5 6h7M6.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="shrink-0 self-start flex items-center justify-center size-[24px] rounded-full border-0 bg-transparent p-0 cursor-pointer hover:bg-[#f5f7fa]">
            <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M2 2l10 10M12 2L2 12" stroke="#52637d" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

export const recById = (id: string) => RECS.find((r) => r.id === id);
