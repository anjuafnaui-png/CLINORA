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

  const Item = (n: Note) => {
    const r = isRead(n);
    const a = n.action;
    const applyDone = a?.type === "apply" && applied[a.rec];
    const status = done[n.id];
    return (
      <li key={n.id} className="list-none group/n">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onRead(n.id)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onRead(n.id)}
          className={`relative flex gap-[12px] pl-[14px] pr-[14px] py-[14px] rounded-[14px] cursor-pointer transition-colors ${r ? "hover:bg-[#f5f9fd]" : "bg-[#f3f8ff] hover:bg-[#eaf3ff]"}`}
        >
          {!r && <span aria-hidden className="absolute left-[4px] top-[30px] size-[6px] rounded-full bg-[#4296ff]" />}
          <KindIcon kind={n.kind} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-[6px] pr-[22px]">
              <span className="font-bold text-[12px] leading-[1.2] text-[#52637d] truncate">{n.source}</span>
              <span className="text-[#c3cddb]">·</span>
              <span className="font-medium text-[12px] leading-[1.2] text-[#7b8ba5] whitespace-nowrap">{when(now, n.at)}</span>
            </div>
            <p className={`m-0 mt-[5px] text-[15px] leading-[1.3] text-[#101727] ${r ? "font-semibold" : "font-bold"}`}>{n.title}</p>
            <p className="m-0 mt-[4px] font-medium text-[14px] leading-[1.45] text-[#52637d]">{n.body}</p>
            <div className="mt-[10px] flex items-center gap-[8px] flex-wrap">
              <span className="font-semibold text-[12px] px-[8px] py-[2px] rounded-full" style={{ background: KIND[n.kind].bg, color: KIND[n.kind].fg }}>
                {KIND[n.kind].label}
              </span>
              {n.meta && <span className="font-medium text-[12px] text-[#7b8ba5]">{n.meta}</span>}
            </div>
            {(a || status) && (
              <div className="mt-[10px] flex items-center gap-[8px]">
                {status ? (
                  <span className="inline-flex items-center gap-[6px] font-semibold text-[13px] text-[#00af64]">
                    <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden>
                      <path d="M4.5 10.5 8 14l7.5-8" stroke="#00af64" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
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
                      className={`shrink-0 h-[32px] px-[14px] rounded-[10px] font-bold text-[13px] cursor-pointer disabled:cursor-default ${
                        a.type === "apply" || a.type === "approve"
                          ? applyDone
                            ? "border-0 bg-[#e2fbee] text-[#00af64]"
                            : "border-0 text-white bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] hover:brightness-105"
                          : "bg-white text-[#101727] border border-solid border-[#dce8f5] hover:border-[#4296ff] hover:text-[#4071fe]"
                      }`}
                    >
                      {applyDone ? "Applied" : a.label}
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
            className="absolute right-[10px] top-[10px] flex items-center justify-center size-[26px] rounded-full border-0 bg-transparent p-0 cursor-pointer opacity-0 group-hover/n:opacity-100 focus-visible:opacity-100 hover:bg-white"
          >
            <svg width="10" height="10" viewBox="0 0 14 14" fill="none" aria-hidden>
              <path d="M2 2l10 10M12 2L2 12" stroke="#52637d" strokeWidth="2" strokeLinecap="round" />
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
        className={`fixed z-[61] top-[12px] right-[12px] w-[min(460px,calc(100vw-24px))] max-h-[calc(100vh-24px)] flex flex-col bg-white border border-solid border-[#dce8f5] rounded-[20px] shadow-[0px_16px_48px_0px_rgba(66,90,130,0.24)] overflow-hidden origin-top-right transition-[transform,opacity] duration-200 ease-out ${
          open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <header className="shrink-0 px-[20px] pt-[18px] pb-[12px] border-b border-solid border-[#eaf0f7]">
          <div className="flex items-center gap-[10px]">
            <p className="m-0 font-bold text-[19px] leading-[1.25] text-[#101727]">Notifications</p>
            {unread > 0 && <span className="font-bold text-[12px] leading-none text-white bg-[#ff313b] rounded-full px-[8px] py-[4px]">{unread} new</span>}
            <button
              type="button"
              onClick={onReadAll}
              disabled={!unread}
              className="ml-auto border-0 bg-transparent p-0 font-bold text-[13px] text-[#4071fe] cursor-pointer hover:underline disabled:text-[#9aa7bb] disabled:no-underline disabled:cursor-default"
            >
              Mark all as read
            </button>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={onClose}
              className="shrink-0 flex items-center justify-center size-[32px] rounded-full bg-white border border-solid border-[#eaf0f7] p-0 cursor-pointer hover:bg-[#f5f7fa]"
            >
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M2 2l10 10M12 2L2 12" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div role="tablist" aria-label="Filter notifications" className="mt-[14px] inline-flex bg-[#f5f7fa] rounded-full p-[3px]">
            {([["all", "All"], ["unread", `Unread${unread ? ` (${unread})` : ""}`], ["critical", "Needs action"]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`h-[30px] px-[14px] rounded-full border-0 font-semibold text-[13px] cursor-pointer transition-colors ${tab === id ? "bg-[#101722] text-white" : "bg-transparent text-[#52637d] hover:text-[#101727]"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-[8px] py-[6px]">
          {groups.length === 0 ? (
            <div className="flex flex-col items-center text-center px-[24px] py-[48px]">
              <span className="flex items-center justify-center size-[56px] rounded-full bg-[#e2fbee]">
                <svg width="26" height="26" viewBox="0 0 20 20" aria-hidden>
                  <path d="M5 10.5 8.5 14 15 6.5" stroke="#00af64" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </span>
              <p className="m-0 mt-[14px] font-bold text-[16px] text-[#101727]">You&apos;re all caught up</p>
              <p className="m-0 mt-[4px] font-medium text-[14px] text-[#52637d]">New alerts from your hospital will appear here.</p>
            </div>
          ) : (
            groups.map(({ g, items }) => (
              <div key={g}>
                <p className="m-0 px-[14px] pt-[12px] pb-[6px] font-bold text-[12px] uppercase tracking-[0.05em] text-[#7b8ba5]">{g}</p>
                <ul className="m-0 p-0 flex flex-col gap-[2px]">{items.map(Item)}</ul>
              </div>
            ))
          )}
        </div>
        <footer className="shrink-0 px-[20px] py-[10px] border-t border-solid border-[#eaf0f7] flex items-center gap-[8px]">
          <span className="relative flex size-[8px]">
            <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
            <span className="relative size-[8px] rounded-full bg-[#15c977]" />
          </span>
          <span className="font-medium text-[12px] text-[#52637d]">Live from Bed Management, OPD, Billing, Pharmacy, HR and Quality</span>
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
        <div className="flex gap-[12px] p-[14px] bg-white border border-solid border-[#dce8f5] rounded-[16px] shadow-[0px_12px_36px_0px_rgba(66,90,130,0.22)]">
          <KindIcon kind={note.kind} size={36} />
          <div className="min-w-0 flex-1">
            <p className="m-0 font-bold text-[12px] text-[#52637d]">
              {note.source} <span className="font-medium text-[#7b8ba5]">· now</span>
            </p>
            <p className="m-0 mt-[3px] font-bold text-[14px] leading-[1.3] text-[#101727]">{note.title}</p>
            <p className="m-0 mt-[3px] font-medium text-[13px] leading-[1.4] text-[#52637d] line-clamp-2">{note.body}</p>
            <button type="button" onClick={onOpen} className="mt-[8px] border-0 bg-transparent p-0 font-bold text-[13px] text-[#4071fe] cursor-pointer hover:underline">
              View notification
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
