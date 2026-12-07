"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useProfile } from "@/components/exact/frame";
import { DashShell } from "@/components/dashboard/shell";
import { DashSidebar } from "@/components/dashboard/sidebar";
import { DashProfile, DashTopbar } from "@/components/dashboard/topbar";
import { AiEngine, AiRecommendation, DepartmentRevenue, KpiRow, TopDoctors, dashLayout } from "@/components/dashboard/panels";
import { Toast, useToast } from "@/components/dashboard/ui";
import { ChatAssistant } from "@/components/dashboard/chat";
import { LIVE_NOTES, NoteToast, NotificationsPanel, appliedNote, recById, seedNotes, type Done, type Note } from "@/components/dashboard/notifications";
import { ALL, engine, kpis, recsFor, type Period, type Rec } from "@/components/dashboard/data";
import { KPI_SOURCE, SOURCE_LABEL, connectedSources, readApplied, saveApplied, type KpiKey } from "@/lib/flow";
import { store } from "@/lib/store";
import { AuthGuard } from "@/components/auth-guard";
import { loadDataset, loadNoteState, pullAccount, saveApplied as saveAppliedCloud, saveNoteState } from "@/lib/cloud";

const READ_KEY = "clinora-read-notes";
const DISMISS_KEY = "clinora-dismissed-notes";
const DONE_KEY = "clinora-note-actions";

function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(window.localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage unavailable */
  }
}

/* Figma: CLINORA › dashboard › "Dashboard" (node 25:27), 1440×1008.
   Opens with the same hospital data, sources and applied actions as onboarding (lib/flow.ts). */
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
  const [hospital, setHospital] = useState("");
  const [locked, setLocked] = useState<Partial<Record<KpiKey, string>>>({});
  const [dataVersion, setDataVersion] = useState(0); // bumps when the hospital's figures arrive from Supabase

  useEffect(() => {
    const d = new Date();
    setToday(`${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.getDate()} ${d.toLocaleDateString("en-GB", { month: "short" })} ${d.getFullYear()}`);
    setApplied(readApplied()); // includes anything applied on the onboarding insight step
    setHospital(store.get().profile?.hospital?.trim() ?? "");
    // KPIs whose data source wasn't connected during onboarding stay locked, as on the insight step
    const on = connectedSources();
    const lock: Partial<Record<KpiKey, string>> = {};
    (Object.keys(KPI_SOURCE) as KpiKey[]).forEach((k) => {
      if (!on.includes(KPI_SOURCE[k])) lock[k] = SOURCE_LABEL[KPI_SOURCE[k]];
    });
    setLocked(lock);
    // Signed-in hospital: profile, onboarding choices and figures from Supabase
    (async () => {
      await pullAccount();
      setHospital(store.get().profile?.hospital?.trim() ?? "");
      const on2 = connectedSources();
      const lock2: Partial<Record<KpiKey, string>> = {};
      (Object.keys(KPI_SOURCE) as KpiKey[]).forEach((k) => {
        if (!on2.includes(KPI_SOURCE[k])) lock2[k] = SOURCE_LABEL[KPI_SOURCE[k]];
      });
      setLocked(lock2);
      const ds = await loadDataset();
      if (ds) {
        setApplied(ds.applied);
        setDataVersion((v) => v + 1);
      }
      const ns = await loadNoteState();
      if (ns) {
        setRead((r) => ({ ...r, ...ns.read }));
        setDismissed((d) => ({ ...d, ...ns.dismissed }));
        setDone((d) => ({ ...d, ...ns.done }));
      }
    })();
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
    saveApplied(next);
    void saveAppliedCloud(r.id, next[r.id]);
    showToast(`Applied for ${r.dept}: ${r.done}.`);
    const note = appliedNote(r, Date.now());
    setNotes((list) => [note, ...list]);
    markRead([note.id]);
  };

  const [chatOpen, setChatOpen] = useState(false);
  const [chatQ, setChatQ] = useState<{ q: string; n: number } | undefined>();
  const [notifOpen, setNotifOpen] = useState(false);
  const [allNotes, setNotes] = useState<Note[]>([]);
  const [read, setRead] = useState<Record<string, boolean>>({});
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState<Done>({});
  const [incoming, setIncoming] = useState<Note | null>(null);
  const notes = allNotes.filter((n) => !dismissed[n.id]);
  const isRead = (n: Note) => read[n.id] ?? !!n.read;
  const unread = notes.filter((n) => !isRead(n)).length;

  useEffect(() => {
    setNotes(seedNotes(Date.now()));
    setRead(load(READ_KEY, {}));
    setDismissed(load(DISMISS_KEY, {}));
    setDone(load(DONE_KEY, {}));
    // New alerts arrive while the dashboard is open, with a toast
    const timers = LIVE_NOTES.map(({ delay, ...n }) =>
      window.setTimeout(() => {
        const note = { ...n, at: Date.now() };
        setNotes((list) => (list.some((x) => x.id === n.id) ? list : [note, ...list]));
        setIncoming(note);
      }, delay),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const markRead = (ids: string[]) =>
    setRead((r) => {
      const next = { ...r };
      ids.forEach((id) => {
        if (!next[id]) void saveNoteState(id, { read: true });
        next[id] = true;
      });
      save(READ_KEY, next);
      return next;
    });
  const dismiss = (id: string) =>
    setDismissed((d) => {
      const next = { ...d, [id]: true };
      save(DISMISS_KEY, next);
      void saveNoteState(id, { dismissed: true, read: true });
      return next;
    });
  const markDone = (id: string, label: string) =>
    setDone((d) => {
      const next = { ...d, [id]: { label, at: Date.now() } };
      save(DONE_KEY, next);
      void saveNoteState(id, { done_label: label, done_at: new Date().toISOString(), read: true });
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
    } else if (a.type === "assign") {
      markDone(n.id, `Assigned to ${a.to}, ${a.role}`);
      showToast(`${a.to} (${a.role}) has been notified.`);
    } else if (a.type === "approve") {
      markDone(n.id, `${a.ref} approved by you`);
      showToast(`${a.ref} approved and sent to the supplier.`);
    } else {
      setNotifOpen(false);
      setChatQ((c) => ({ q: a.q, n: (c?.n ?? 0) + 1 }));
      setChatOpen(true);
    }
  };
  const closeIncoming = useCallback(() => setIncoming(null), []);
  const soon = (what: string) => (what === "AI Assistant" ? setChatOpen(true) : showToast(`${what} is coming soon.`));
  const pickPeriod = (p: string) => setPeriod(p as Period);

  return (
    <AuthGuard>
    <DashShell key={dataVersion}>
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
              <p className="absolute font-semibold left-0 text-[#52637d] text-[17px] top-[64px] m-0 max-w-[540px] overflow-hidden text-ellipsis">
                {dept === ALL ? `Here's what's happening across ${hospital || "your hospital"} today.` : `Here's what's happening in ${dept} today.`}
              </p>
            </div>

            <KpiRow data={kpis(dept, period)} period={period} cardW={L.cardW} locked={locked} />
            <DepartmentRevenue dept={dept} setDept={setDept} period={period} width={L.leftW} />
            <TopDoctors dept={dept} period={period} query={query} onSoon={soon} x={L.rightX} width={L.rightW} />
            <AiEngine dept={dept} stats={engine(dept, waitFactor)} records={records} width={L.leftW} />
            <AiRecommendation key={dept} recs={recsFor(dept)} applied={applied} onApply={apply} updatedAt={updatedAt} now={now} x={L.rightX} width={L.rightW} />
          </div>
        );
      }}
    </DashShell>
    <ChatAssistant open={chatOpen} onClose={() => setChatOpen(false)} ctx={{ period, waitFactor, applied }} name={profile.name} question={chatQ} />
    <NoteToast
      note={notifOpen ? null : incoming}
      onOpen={() => {
        setIncoming(null);
        setChatOpen(false);
        setNotifOpen(true);
      }}
      onClose={closeIncoming}
    />
    <NotificationsPanel
      open={notifOpen}
      onClose={() => setNotifOpen(false)}
      notes={notes}
      read={read}
      done={done}
      now={now}
      applied={applied}
      onRead={(id) => markRead([id])}
      onReadAll={() => markRead(notes.map((n) => n.id))}
      onDismiss={dismiss}
      onAction={onNoteAction}
    />
    <div className="fixed inset-x-0 bottom-0 z-[70] pointer-events-none">
      <Toast text={toast} />
    </div>
    </AuthGuard>
  );
}
