"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/components/exact/frame";
import { DashShell } from "@/components/dashboard/shell";
import { DashSidebar } from "@/components/dashboard/sidebar";
import { DashProfile, DashTopbar } from "@/components/dashboard/topbar";
import { AiEngine, AiRecommendation, DepartmentRevenue, KpiRow, TopDoctors, dashLayout } from "@/components/dashboard/panels";
import { Toast, useToast } from "@/components/dashboard/ui";
import { ChatAssistant } from "@/components/dashboard/chat";
import { LIVE_NOTES, NotificationsPanel, appliedNote, recById, seedNotes, type Note } from "@/components/dashboard/notifications";
import { ALL, engine, kpis, recsFor, type Period, type Rec } from "@/components/dashboard/data";

const APPLIED_KEY = "clinora-applied-recs";
const READ_KEY = "clinora-read-notes";

function readApplied(): Record<string, number> {
  try {
    return JSON.parse(window.localStorage.getItem(APPLIED_KEY) || "{}");
  } catch {
    return {};
  }
}

/* Figma: CLINORA › dashboard › "Dashboard" (node 25:27), 1440×1008 */
export default function DashboardPage() {
  const profile = useProfile();
  const [toast, showToast] = useToast();
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<Period>("This Month");
  const [dept, setDept] = useState<string>(ALL); // nothing selected until the user picks a department
  const [today, setToday] = useState("Thursday, 13 Aug 2026");
  const [applied, setApplied] = useState<Record<string, number>>({});
  const [records, setRecords] = useState(120_482);
  const [now, setNow] = useState(() => Date.now());
  const [updatedAt] = useState(() => Date.now() - 2 * 60_000);

  useEffect(() => {
    const d = new Date();
    setToday(`${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.getDate()} ${d.toLocaleDateString("en-GB", { month: "short" })} ${d.getFullYear()}`);
    setApplied(readApplied());
    // Live analysis: records keep streaming in; "updated" times keep ticking
    const t = window.setInterval(() => {
      setRecords((r) => r + 3 + Math.floor(Math.random() * 9));
      setNow(Date.now());
    }, 2500);
    return () => window.clearInterval(t);
  }, []);

  const waitFactor = useMemo(() => {
    const f: Record<string, number> = {};
    for (const r of recsFor(ALL)) if (applied[r.id] && r.waitFactor) f[r.dept] = r.waitFactor;
    return f;
  }, [applied]);

  const apply = (r: Rec) => {
    const next = { ...applied, [r.id]: Date.now() };
    setApplied(next);
    try {
      window.localStorage.setItem(APPLIED_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: still applied for this visit */
    }
    showToast(`Applied for ${r.dept}: ${r.done}.`);
    const note = appliedNote(r, Date.now());
    setNotes((list) => [note, ...list]);
    markRead([note.id]);
  };

  const [chatOpen, setChatOpen] = useState(false);
  const [chatQ, setChatQ] = useState<{ q: string; n: number } | undefined>();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [read, setRead] = useState<Record<string, boolean>>({});
  const unread = notes.filter((n) => !read[n.id]).length;

  useEffect(() => {
    setNotes(seedNotes(Date.now()));
    try {
      setRead(JSON.parse(window.localStorage.getItem(READ_KEY) || "{}"));
    } catch {
      /* no stored read state */
    }
    // New alerts arrive while the dashboard is open
    const timers = LIVE_NOTES.map((n, i) =>
      window.setTimeout(() => setNotes((list) => (list.some((x) => x.id === n.id) ? list : [{ ...n, at: Date.now() }, ...list])), (i + 1) * 40_000),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const markRead = (ids: string[]) =>
    setRead((r) => {
      const next = { ...r };
      ids.forEach((id) => (next[id] = true));
      try {
        window.localStorage.setItem(READ_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });

  const onNoteAction = (n: Note) => {
    markRead([n.id]);
    const a = n.action;
    if (!a) return;
    if (a.type === "dept") {
      setDept(a.dept);
      setNotifOpen(false);
    } else if (a.type === "apply") {
      const rec = recById(a.rec);
      if (rec && !applied[rec.id]) apply(rec);
    } else {
      setNotifOpen(false);
      setChatQ((c) => ({ q: a.q, n: (c?.n ?? 0) + 1 }));
      setChatOpen(true);
    }
  };
  const soon = (what: string) => (what === "AI Assistant" ? setChatOpen(true) : showToast(`${what} is coming soon.`));
  const pickPeriod = (p: string) => setPeriod(p as Period);

  return (
    <>
    <DashShell>
      {(wd) => {
        const L = dashLayout(wd);
        return (
          <div className="relative size-full bg-[#f5f9fd]">
            {/* Hero photo behind the welcome header (node 25:28) */}
            <div className="absolute h-[258px] opacity-48 top-[44px] w-[669.126px]" style={{ left: 810.91 + L.extra }}>
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <img alt="" className="absolute h-[125.08%] left-0 max-w-none top-[-4.79%] w-full" src="/dash/5e959.png" />
              </div>
            </div>
            <div
              className="absolute bg-gradient-to-r from-[#f5f9fd] via-[rgba(245,249,253,0.31)] via-[15.167%] to-[rgba(245,249,253,0.19)] to-[43.333%] h-[180px] top-[54px] w-[626px]"
              style={{ left: 790 + L.extra }}
            />

            <DashSidebar onSoon={soon} />
            <DashTopbar query={query} setQuery={setQuery} period={period} setPeriod={pickPeriod} dept={dept} setDept={setDept} extra={L.extra} />
            <DashProfile onSoon={soon} onChat={() => { setNotifOpen(false); setChatOpen(true); }} onBell={() => setNotifOpen((o) => !o)} unread={unread} extra={L.extra} />

            {/* Welcome (node 25:163) — personalised */}
            <div className="absolute left-[268px] top-[90px] h-[86px] w-[640px] leading-[1.25] whitespace-nowrap">
              <p className="absolute font-semibold left-0 text-[#101727] text-[15px] top-[-2px] m-0">{today}</p>
              <h1 className="absolute font-bold left-0 text-[#101727] text-[32px] top-[22px] m-0 leading-[1.25]">
                Welcome, {profile.name}
              </h1>
              <p className="absolute font-semibold left-0 text-[#52637d] text-[17px] top-[64px] m-0">
                {dept === ALL ? "Here's what's happening across your hospital today." : `Here's what's happening in ${dept} today.`}
              </p>
            </div>

            <KpiRow data={kpis(dept, period)} period={period} cardW={L.cardW} />
            <DepartmentRevenue dept={dept} setDept={setDept} period={period} width={L.leftW} />
            <TopDoctors dept={dept} period={period} query={query} onSoon={soon} x={L.rightX} width={L.rightW} />
            <AiEngine dept={dept} stats={engine(dept, waitFactor)} records={records} width={L.leftW} />
            <AiRecommendation key={dept} recs={recsFor(dept)} applied={applied} onApply={apply} updatedAt={updatedAt} now={now} x={L.rightX} width={L.rightW} />
          </div>
        );
      }}
    </DashShell>
    <ChatAssistant open={chatOpen} onClose={() => setChatOpen(false)} ctx={{ period, waitFactor, applied }} name={profile.name} question={chatQ} />
    <NotificationsPanel
      open={notifOpen}
      onClose={() => setNotifOpen(false)}
      notes={notes}
      read={read}
      now={now}
      applied={applied}
      onRead={(id) => markRead([id])}
      onReadAll={() => markRead(notes.map((n) => n.id))}
      onAction={onNoteAction}
    />
    <div className="fixed inset-x-0 bottom-0 z-[70] pointer-events-none">
      <Toast text={toast} />
    </div>
    </>
  );
}
