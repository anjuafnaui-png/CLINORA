"use client";

import { useEffect, useRef, useState } from "react";
import { DIcon } from "./ui";
import { RECS, type Rec } from "./data";

/* ---------- model ---------- */

export type Kind = "critical" | "warning" | "ai" | "success" | "info";
export type NAction = { label: string } & ({ type: "dept"; dept: string } | { type: "apply"; rec: string } | { type: "ask"; q: string });
export type Note = { id: string; kind: Kind; title: string; body: string; at: number; action?: NAction };

const MIN = 60_000;

/** Alerts the hospital would raise right now, derived from the dashboard's data. */
export function seedNotes(now: number): Note[] {
  return [
    { id: "beds-neuro", kind: "critical", title: "Neurology beds almost full", body: "Occupancy is at 96% with only 2 beds free. Consider routing elective admissions.", at: now - 6 * MIN, action: { label: "View Neurology", type: "dept", dept: "Neurology" } },
    { id: "wait-neuro", kind: "warning", title: "OPD wait time rising", body: "Neurology patients are waiting 31 min on average, 9 min more than last week.", at: now - 14 * MIN, action: { label: "Ask why", type: "ask", q: "Why is the OPD wait time high?" } },
    { id: "rec-neuro", kind: "ai", title: "New AI recommendation", body: "Reallocate 2 neurologists to OPD to cut waiting time by 18%.", at: now - 21 * MIN, action: { label: "Apply now", type: "apply", rec: "neuro" } },
    { id: "rev-ent", kind: "warning", title: "ENT revenue below last month", body: "Revenue is down 3%. 22 patients missed appointments last week.", at: now - 64 * MIN, action: { label: "View ENT", type: "dept", dept: "ENT" } },
    { id: "ortho-up", kind: "success", title: "Orthopedics consultations up 8%", body: "Highest growth this month, driven by new follow-up slots.", at: now - 2.2 * 60 * MIN, action: { label: "View Orthopedics", type: "dept", dept: "Orthopedics" } },
    { id: "report-oct", kind: "info", title: "October performance report is ready", body: "Revenue +11%, consultations +9%, slot utilization 87%.", at: now - 3.5 * 60 * MIN, action: { label: "Get summary", type: "ask", q: "How is the hospital doing this month?" } },
    { id: "nps-up", kind: "success", title: "Patient NPS improved to 72", body: "Up 4 points vs last month. Pediatrics leads patient satisfaction.", at: now - 26 * 60 * MIN },
  ];
}

/** Alerts that arrive while the CEO has the dashboard open. */
export const LIVE_NOTES: Omit<Note, "at">[] = [
  { id: "rec-peds", kind: "ai", title: "New AI recommendation", body: "38 families have pending vaccination follow-ups in Pediatrics (₹1.1L recoverable).", action: { label: "Apply now", type: "apply", rec: "peds" } },
  { id: "card-demand", kind: "warning", title: "Cardiology evening demand spike", body: "Evening slots are 100% booked for the next 3 days.", action: { label: "View Cardiology", type: "dept", dept: "Cardiology" } },
];

export function appliedNote(r: Rec, now: number): Note {
  return { id: `applied-${r.id}-${now}`, kind: "success", title: `Applied in ${r.dept}`, body: `${r.done}. Clinora is tracking the impact (${r.impact}).`, at: now };
}

/* ---------- view ---------- */

const KIND: Record<Kind, { bg: string; fg: string; label: string }> = {
  critical: { bg: "#ffecee", fg: "#ff313b", label: "Critical" },
  warning: { bg: "#fff6db", fg: "#e0a800", label: "Warning" },
  ai: { bg: "#f0f6ff", fg: "#4071fe", label: "AI" },
  success: { bg: "#e2fbee", fg: "#00af64", label: "Good news" },
  info: { bg: "#e5f0ff", fg: "#4296ff", label: "Report" },
};

function KindIcon({ kind }: { kind: Kind }) {
  const c = KIND[kind].fg;
  const p = { stroke: c, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <span className="shrink-0 flex items-center justify-center size-[40px] rounded-[12px]" style={{ background: KIND[kind].bg }}>
      {kind === "ai" ? (
        <DIcon src="40e5c.svg" size={22} />
      ) : (
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
          {kind === "critical" && (<><path d="M10 3.2 17.5 16H2.5L10 3.2Z" {...p} /><path d="M10 8v3.6M10 13.8h.01" {...p} /></>)}
          {kind === "warning" && (<><circle cx="10" cy="10" r="7" {...p} /><path d="M10 6.2V10l2.6 1.6" {...p} /></>)}
          {kind === "success" && (<><path d="M3 13.5 7.5 9l3 3L17 5.5" {...p} /><path d="M12.5 5.5H17V10" {...p} /></>)}
          {kind === "info" && (<><path d="M5.5 2.8h6l3.5 3.5v10.9h-9.5V2.8Z" {...p} /><path d="M11.5 2.8v3.5H15M8 10.5h4.5M8 13.5h4.5" {...p} /></>)}
        </svg>
      )}
    </span>
  );
}

function ago(now: number, at: number) {
  const m = Math.max(0, Math.round((now - at) / MIN));
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  return h < 48 ? "Yesterday" : `${Math.round(h / 24)} days ago`;
}

export function NotificationsPanel({
  open,
  onClose,
  notes,
  read,
  now,
  applied,
  onRead,
  onReadAll,
  onAction,
}: {
  open: boolean;
  onClose: () => void;
  notes: Note[];
  read: Record<string, boolean>;
  now: number;
  applied: Record<string, number>;
  onRead: (id: string) => void;
  onReadAll: () => void;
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

  const unread = notes.filter((n) => !read[n.id]).length;
  const shown = notes.filter((n) => (tab === "unread" ? !read[n.id] : tab === "critical" ? n.kind === "critical" || n.kind === "warning" : true));
  const today = shown.filter((n) => now - n.at < 12 * 60 * MIN);
  const earlier = shown.filter((n) => now - n.at >= 12 * 60 * MIN);

  const Item = (n: Note) => {
    const isRead = read[n.id];
    const a = n.action;
    const done = a?.type === "apply" && applied[a.rec];
    return (
      <li key={n.id} className="list-none">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onRead(n.id)}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onRead(n.id)}
          className={`relative flex gap-[12px] px-[16px] py-[14px] rounded-[14px] cursor-pointer transition-colors ${isRead ? "hover:bg-[#f5f9fd]" : "bg-[#f3f8ff] hover:bg-[#eaf3ff]"}`}
        >
          <KindIcon kind={n.kind} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-[8px]">
              <p className={`m-0 flex-1 text-[15px] leading-[1.3] text-[#101727] ${isRead ? "font-semibold" : "font-bold"}`}>{n.title}</p>
              {!isRead && <span aria-label="Unread" className="shrink-0 mt-[5px] size-[8px] rounded-full bg-[#4296ff]" />}
            </div>
            <p className="m-0 mt-[4px] font-medium text-[14px] leading-[1.45] text-[#52637d]">{n.body}</p>
            <div className="mt-[10px] flex items-center gap-[10px]">
              <span className="font-semibold text-[12px] px-[8px] py-[2px] rounded-full" style={{ background: KIND[n.kind].bg, color: KIND[n.kind].fg }}>
                {KIND[n.kind].label}
              </span>
              <span className="font-medium text-[12px] text-[#7b8ba5]">{ago(now, n.at)}</span>
              {a && (
                <button
                  type="button"
                  disabled={!!done}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAction(n);
                  }}
                  className={`ml-auto shrink-0 h-[32px] px-[14px] rounded-[10px] border-0 font-bold text-[13px] cursor-pointer disabled:cursor-default ${
                    a.type === "apply"
                      ? done
                        ? "bg-[#e2fbee] text-[#00af64]"
                        : "text-white bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] hover:brightness-105"
                      : "bg-white text-[#101727] border border-solid border-[#dce8f5] hover:border-[#4296ff] hover:text-[#4071fe]"
                  }`}
                >
                  {done ? "Applied" : a.label}
                </button>
              )}
            </div>
          </div>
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
        className={`fixed z-[61] top-[12px] right-[12px] w-[min(440px,calc(100vw-24px))] max-h-[calc(100vh-24px)] flex flex-col bg-white border border-solid border-[#dce8f5] rounded-[20px] shadow-[0px_16px_48px_0px_rgba(66,90,130,0.24)] overflow-hidden origin-top-right transition-[transform,opacity] duration-200 ease-out ${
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
            {([["all", "All"], ["unread", `Unread${unread ? ` (${unread})` : ""}`], ["critical", "Alerts"]] as const).map(([id, label]) => (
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

        <div className="flex-1 overflow-y-auto px-[8px] py-[8px]">
          {shown.length === 0 ? (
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
            <>
              {today.length > 0 && (
                <>
                  <p className="m-0 px-[16px] pt-[8px] pb-[6px] font-bold text-[12px] uppercase tracking-[0.05em] text-[#7b8ba5]">Today</p>
                  <ul className="m-0 p-0 flex flex-col gap-[2px]">{today.map(Item)}</ul>
                </>
              )}
              {earlier.length > 0 && (
                <>
                  <p className="m-0 px-[16px] pt-[14px] pb-[6px] font-bold text-[12px] uppercase tracking-[0.05em] text-[#7b8ba5]">Earlier</p>
                  <ul className="m-0 p-0 flex flex-col gap-[2px]">{earlier.map(Item)}</ul>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export const recById = (id: string) => RECS.find((r) => r.id === id);
