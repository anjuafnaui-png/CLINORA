"use client";

import { useEffect, useState } from "react";
import { DIcon, DImg, Menu, dash, useOutside } from "./ui";
import { ALL, DEPTS, chart, monthList, topDoctors, type EngineStats, type Kpis, type Metric, type Period, type Rec } from "./data";

/* ---------- fluid layout: extra design-px width (wd − 1440) is shared by the panels ---------- */

export function dashLayout(wd: number) {
  const extra = Math.max(0, wd - 1440);
  const leftW = 736 + (extra * 736) / 1136;
  const rightW = 400 + (extra * 400) / 1136;
  return { extra, cardW: 279 + extra / 4, leftW, rightW, rightX: 264 + leftW + 16 };
}

/* ---------- KPI cards (Figma 25:168 / 25:408 / 25:648 / 25:888) ---------- */

type KpiDef = { key: "revenue" | "consults" | "util" | "nps"; title: string; iconBg: string; icon: string; vsLeft: number; chart: string };

const KPIS: KpiDef[] = [
  { key: "revenue", title: "Total OPD Revenue", iconBg: "#e2fbee", icon: "7f6b0.svg", vsLeft: 61, chart: "chart-revenue.svg" },
  { key: "consults", title: "Total Consultations", iconBg: "#e5f0ff", icon: "ba9b6.svg", vsLeft: 61, chart: "chart-consult.svg" },
  { key: "util", title: "Slot Utilization", iconBg: "#fff6db", icon: "bd802.svg", vsLeft: 60, chart: "chart-slot.svg" },
  { key: "nps", title: "Patient NPS", iconBg: "#e5f0ff", icon: "694a1.svg", vsLeft: 61, chart: "chart-nps.svg" },
];

export function KpiRow({ data, period, cardW = 279, locked = {} }: { data: Kpis; period: string; cardW?: number; locked?: Partial<Record<KpiDef["key"], string>> }) {
  const vs = period === "Today" ? "vs yesterday" : period === "This Week" ? "vs last week" : period === "This Quarter" ? "vs last quarter" : period === "This Year" ? "vs last year" : "vs last month";
  return (
    <div className="absolute left-[264px] top-[188px] h-[178px]" style={{ width: cardW * 4 + 48 }}>
      {KPIS.map((k, i) => {
        const src = locked[k.key];
        if (src)
          return (
            /* Same locked style as onboarding (Figma 3:1177): the source isn't connected yet */
            <div
              key={k.title}
              data-locked={k.key}
              className="absolute h-[178px] top-0 bg-gradient-to-b from-[rgba(255,255,255,0.7)] to-[rgba(250,252,255,0.6)] border-2 border-dashed border-[#b8c4d8] overflow-clip rounded-[16px]"
              style={{ left: i * (cardW + 16), width: cardW }}
            >
              <div className="absolute bg-white border border-solid border-[#e3e9f3] overflow-clip rounded-[8px] size-[40px] left-[17px] top-[17px]">
                <DImg src={k.icon} className="left-[7px] size-[24px] top-[7px]" />
              </div>
              <p className="absolute font-bold leading-[1.25] left-[17px] right-[17px] text-[#101727] text-[18px] top-[65px] m-0">{k.title}</p>
              <p className="absolute font-medium leading-[1.25] left-[17px] right-[17px] text-[#52637d] text-[14px] top-[93px] m-0">Connect {src} to see this</p>
              <a
                href="/onboarding/connect"
                className="absolute flex items-center justify-center bg-white border border-solid border-[#bcc9df] h-[38px] left-[17px] rounded-[12px] top-[122px] w-[104px] font-bold text-[15px] text-[#171e2d] no-underline hover:bg-[#f2f5fc]"
              >
                Connect
              </a>
            </div>
          );
        const d = data.d[k.key];
        const up = d >= 0;
        return (
          <div
            key={k.title}
            className="absolute h-[178px] top-0 bg-white border border-solid border-[#dce8f5] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.14)]"
            style={{ left: i * (cardW + 16), width: cardW }}
          >
            <div className="absolute overflow-clip rounded-[8px] size-[40px] left-[18px] top-[18px]" style={{ background: k.iconBg }}>
              <DImg src={k.icon} className="left-[8px] size-[24px] top-[8px]" />
            </div>
            <p className="absolute font-bold leading-[1.25] left-[18px] right-[18px] text-[#101727] text-[18px] top-[66px] m-0">{k.title}</p>
            {/* Figma order kept: change badge · "vs last month" on the left, figure right-aligned */}
            <div className="absolute h-[38px] left-[18px] right-[18px] top-[92px] flex items-center gap-[6px]">
              <span className={`flex shrink-0 gap-[3px] items-center px-[7px] py-[3px] rounded-[100px] ${up ? "bg-[#15c977]" : "bg-[#ff313b]"}`}>
                <DIcon src="bd158.svg" size={10} className={`brightness-0 invert ${up ? "" : "rotate-180"}`} />
                <span className="font-bold leading-[1.25] text-[13px] whitespace-nowrap text-white">
                  {up ? "+" : "−"}
                  {Math.abs(d)}%
                </span>
              </span>
              <span className="font-semibold leading-[1.25] text-[#3d4b63] text-[12.5px] whitespace-nowrap">{vs}</span>
              <p key={data[k.key]} className="ml-auto shrink-0 font-extrabold leading-[1.2] text-[#101727] text-[30px] whitespace-nowrap m-0 animate-[fadein_400ms_ease-out]">
                {data[k.key]}
              </p>
            </div>
            <img alt="" src={dash(k.chart)} className="absolute left-[18px] top-[134px] h-[30px]" style={{ width: cardW - 38 }} />
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Department revenue (Figma 25:1129) ---------- */

const TABS: { id: Metric; left: number; width?: number }[] = [
  { id: "Revenue", left: 0 },
  { id: "Consultations", left: 62, width: 84 },
  { id: "Utilization", left: 146, width: 68 },
];

export function DepartmentRevenue({ dept, setDept, period, width = 736 }: { dept: string; setDept: (d: string) => void; period: Period; width?: number }) {
  const cw = width - 32; // chart width (704 in Figma)
  const pitch = (cw - 52 - 86 - 14) / 6; // 92 in Figma
  const [tab, setTab] = useState<Metric>("Revenue");
  const [months, setMonths] = useState<string[]>([]);
  const [month, setMonth] = useState<string>("");
  useEffect(() => {
    // Months follow the real calendar; the current month is "This Month" (same figures as onboarding)
    const m = monthList();
    setMonths(m);
    setMonth(m[m.length - 1]);
  }, []);
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(open, () => setOpen(false));
  const s = chart(tab, period, month);
  const sel = DEPTS.indexOf(dept as (typeof DEPTS)[number]); // -1 until the user picks a department
  const best = s.values.indexOf(Math.max(...s.values));
  const worst = s.values.indexOf(Math.min(...s.values));

  return (
    <div style={{ width }} className="absolute left-[264px] top-[382px] h-[276px] bg-white border border-solid border-[#dce8f5] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.14)]">
      <div className="absolute h-[42px] left-[15px] top-[15px]" style={{ width: cw }}>
        <div className="absolute bg-[#f0f6ff] left-0 overflow-clip rounded-[10px] size-[40px] top-px">
          <DImg src="bddf8.svg" className="left-[9px] size-[22px] top-[9px]" />
        </div>
        <div className="absolute h-[42px] leading-[1.25] left-[52px] top-0 w-[303px] whitespace-nowrap">
          <p className="absolute font-bold left-0 text-[#101727] text-[19px] top-[-1px] m-0">Department Revenue</p>
          <p className="absolute font-medium left-0 text-[#52637d] text-[14px] top-[25px] m-0">
            {sel >= 0 ? `${DEPTS[sel]} · ` : ""}
            {tab === "Revenue" ? "Revenue by department" : tab === "Consultations" ? "Consultations by department" : "Utilization by department"}
          </p>
        </div>
        <div role="tablist" aria-label="Metric" className="absolute flex bg-[#f5f7fa] h-[34px] p-[2px] right-[132px] rounded-[100px] top-[4px]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex h-[30px] items-center px-[12px] rounded-[100px] border-0 cursor-pointer transition-colors ${
                tab === t.id ? "bg-[#101722] text-white" : "bg-transparent text-[#52637d] hover:text-[#101727]"
              }`}
            >
              <span className="font-semibold leading-[1.25] text-[12.5px] whitespace-nowrap">{t.id}</span>
            </button>
          ))}
        </div>
        <div ref={ref} className="absolute right-0 top-[3px]">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="relative block border border-solid border-[#eaf0f7] h-[38px] w-[122px] overflow-clip rounded-[12px] bg-white p-0 text-left cursor-pointer hover:bg-[#f9fbfd]"
          >
            <DImg src="0cd43.svg" className="left-[11px] size-[17px] top-[10px]" />
            <span className="absolute font-semibold leading-[1.25] left-[35px] text-[#101727] text-[13px] top-[10px] whitespace-nowrap">{month}</span>
            <DImg src="40a8f.svg" className="left-[100px] size-[10px] top-[14px]" />
          </button>
          {open && (
            <Menu
              items={months}
              value={month}
              onPick={(v) => {
                setMonth(v);
                setOpen(false);
              }}
              className="right-0 top-[42px] w-[140px]"
            />
          )}
        </div>
      </div>

      <div className="absolute h-[196px] left-[15px] overflow-clip top-[70px]" style={{ width: cw }}>
        {[28, 60, 92, 124, 156].map((y, i) => (
          <div key={y} className="absolute h-[14px] left-0" style={{ top: y, width: cw }}>
            <div className={`absolute h-0 left-[48px] top-0 ${i < 4 ? "opacity-70" : ""}`} style={{ width: cw - 48 }}>
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block max-w-none size-full" src={dash(i === 4 ? "93da1.svg" : i === 0 ? "1e4fa.png" : i === 3 ? "c610e.png" : "d1034.png")} />
              </div>
            </div>
            <p className="-translate-x-full absolute font-normal leading-[normal] left-[40px] text-[#52637d] text-[12px] font-medium text-right top-[-8px] whitespace-nowrap m-0">{s.axis[i]}</p>
          </div>
        ))}
        <div className="absolute bg-[#dce8f5] h-[128px] left-[48px] top-[28px] w-px" />

        {DEPTS.map((d, i) => {
          const h = s.heights[i];
          const on = i === sel;
          const tip = i === best ? "Highest" : i === worst ? "Lowest" : "";
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              title={`${d}: ${s.labels[i]}${tip ? ` · ${tip}` : ""}`}
              onClick={() => setDept(on ? ALL : d)}
              className="absolute h-[184px] top-0 w-[86px] group border-0 bg-transparent p-0 cursor-pointer"
              style={{ left: 52 + pitch * i }}
            >
              <span
                className={`absolute left-[16px] w-[56px] rounded-tl-[6px] rounded-tr-[6px] bg-gradient-to-b transition-all duration-500 ${
                  on ? "from-[#88e6b1] to-[#25cc79]" : sel >= 0 ? "from-[#dfecfb] to-[#d1e3f9] opacity-70 group-hover:opacity-100" : "from-[#dfecfb] to-[#d1e3f9] group-hover:from-[#cfe2fa] group-hover:to-[#bdd6f6]"
                }`}
                style={{ height: h, top: 156 - h }}
              />
              <span
                className={`-translate-x-1/2 absolute font-bold leading-[normal] left-[43px] text-[13.5px] text-center w-[86px] transition-all duration-500 ${on ? "text-[#00af64]" : "text-[#101727]"}`}
                style={{ top: 156 - h - 22 }}
              >
                {s.labels[i]}
              </span>
              <span className={`-translate-x-1/2 absolute font-semibold leading-[normal] left-[43px] text-[12px] text-center top-[164px] w-[92px] ${on ? "text-[#00af64]" : "text-[#52637d]"}`}>
                {d}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Top doctors (Figma 25:1192) — follows the selected department ---------- */

const UTIL_COLORS = ["#15c977", "#4296ff", "#ffc915"];

export function TopDoctors({ dept, period, query, onSoon, x = 1016, width = 400 }: { dept: string; period: Period; query: string; onSoon: (w: string) => void; x?: number; width?: number }) {
  const iw = width - 32; // 368 in Figma
  const cUtil = iw - 64, cCons = cUtil - 82, cRev = cCons - 56;
  const q = query.trim().toLowerCase();
  const list = topDoctors(dept, period);
  return (
    <div style={{ left: x, width }} className="absolute top-[382px] h-[276px] bg-white border border-solid border-[#dce8f5] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.14)]">
      <div className="absolute flex h-[36px] items-center justify-between left-[15px] top-[15px]" style={{ width: iw }}>
        <p className="font-bold leading-[1.25] text-[#101727] text-[19px] whitespace-nowrap m-0">Top Doctors — {dept === ALL ? "All Departments" : dept}</p>
        <button
          type="button"
          aria-label="View all doctors"
          onClick={() => onSoon("Doctor performance")}
          className="bg-white border border-solid border-[#eaf0f7] flex items-center justify-center rounded-[100px] size-[32px] p-0 cursor-pointer hover:bg-[#f5f7fa]"
        >
          <DIcon src="32ef7.svg" size={16} />
        </button>
      </div>
      <div className="absolute font-semibold h-[24px] leading-[1.25] left-[15px] text-[#52637d] text-[12px] top-[58px] whitespace-nowrap" style={{ width: iw }}>
        <p className="absolute left-0 top-[5.5px] m-0">Doctor</p>
        <p className="absolute top-[5.5px] m-0" style={{ left: cRev }}>Revenue</p>
        <p className="absolute top-[5.5px] m-0" style={{ left: cCons }}>Consultations</p>
        <p className="absolute top-[5.5px] m-0" style={{ left: cUtil }}>Utilization</p>
      </div>
      <div key={dept + period} className="absolute h-[168px] left-[15px] overflow-clip top-[90px] animate-[fadein_350ms_ease-out]" style={{ width: iw }}>
        {list.map((d, i) => {
          const dim = q && !d.name.toLowerCase().includes(q) && !d.dept.toLowerCase().includes(q);
          return (
            <div key={d.name} className={`absolute border-t border-solid border-[#eaf0f7] h-[56px] left-0 transition-opacity ${dim ? "opacity-30" : ""}`} style={{ top: i * 56, width: iw }}>
              <p className="absolute font-bold leading-[1.25] left-0 text-[#101727] text-[13px] top-[19px] m-0">{i + 1}</p>
              <div className="absolute h-[34px] left-[16px] top-[11px]" style={{ width: cRev - 22 }}>
                <img alt="" src={dash(d.img)} className="absolute left-0 top-0 size-[32px]" />
                <div className="absolute h-[34px] leading-[1.25] left-[40px] top-0 right-0 whitespace-nowrap">
                  <p className="absolute font-bold left-0 text-[#101727] text-[12.5px] top-0 m-0">{d.name}</p>
                  <p className="absolute font-medium left-0 text-[#52637d] text-[12px] top-[18px] m-0">{d.dept}</p>
                </div>
              </div>
              <p className="absolute font-bold leading-[1.25] text-[#101727] text-[13.5px] top-[19px] m-0" style={{ left: cRev }}>{d.revLabel}</p>
              <p className="absolute font-semibold leading-[1.25] text-[#101727] text-[13.5px] top-[19px] m-0" style={{ left: cCons }}>{d.consLabel}</p>
              <div className="absolute h-[28px] top-[12px] w-[64px]" style={{ left: cUtil }}>
                <p className="absolute font-bold leading-[1.25] left-0 text-[#101727] text-[13px] top-0 m-0">{d.util}%</p>
                <div className="absolute bg-[#edf2f8] h-[6px] left-0 overflow-clip rounded-[100px] top-[22px] w-[64px]">
                  <div className="absolute h-[6px] left-0 rounded-[100px] top-0 transition-[width] duration-500" style={{ width: (d.util / 100) * 64, background: UTIL_COLORS[i] }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Clinora AI engine (Figma 25:1242) ---------- */

function StatBars({ filled = 7 }: { filled?: number }) {
  const ys = [29, 25.5, 22, 18.5, 15, 11.5, 8, 4.5, 1];
  return (
    <div className="absolute left-0 top-0 size-[32px] overflow-clip">
      {ys.map((y, i) => (
        <div key={y} className="absolute h-[1.2px] left-[2px] w-[28px]" style={{ top: y, background: i < filled ? "#263247" : "#bbc4d1", transition: "background 400ms" }} />
      ))}
    </div>
  );
}

export function AiEngine({ dept, stats, records, width = 736 }: { dept: string; stats: EngineStats; records: number; width?: number }) {
  const iw = width - 32; // 704 in Figma
  const seg = (iw - 248) / 2; // 238 in Figma
  return (
    <div style={{ width }} className="absolute left-[264px] top-[674px] h-[196px] bg-white border border-solid border-[#dce8f5] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.14)]">
      <div className="absolute left-[16px] top-[12px] h-[40px]" style={{ width: iw }}>
        <div className="absolute bg-[#f0f6ff] left-0 overflow-clip rounded-[10px] size-[40px] top-0">
          <DImg src="40e5c.svg" className="left-[8px] size-[24px] top-[8px]" />
        </div>
        <p className="absolute font-bold leading-[1.25] left-[52px] text-[#101727] text-[19px] top-[8px] whitespace-nowrap m-0">Clinora AI Engine</p>
        <div className="absolute flex items-center gap-[6px] bg-[#e2fbee] h-[28px] left-[212px] px-[12px] rounded-[100px] top-[6px]">
          <DIcon src="aa201.svg" size={10} className="animate-pulse" />
          <p className="font-bold leading-[1.25] text-[#00af64] text-[13px] whitespace-nowrap m-0">Live analysis</p>
        </div>
        <div className="absolute h-[14px] right-0 top-[13px] flex items-center gap-[6px]">
          <DIcon src="8e897.svg" size={7} />
          <p className="font-semibold leading-[1.25] text-[#52637d] text-[13px] whitespace-nowrap m-0">
            Analyzed {records.toLocaleString("en-IN")} patient records{dept !== ALL ? ` · ${dept}` : ""}
          </p>
        </div>
      </div>
      <div className="absolute left-[16px] top-[54px] h-[128px]" style={{ width: iw }}>
        <img alt="" src={dash("neural.svg")} className="absolute left-[6px] top-[4px] h-[120px] w-[207px] animate-[neural_4s_ease-in-out_infinite]" />
        <div className="absolute bg-[#dce8f5] h-[64px] left-[248px] top-[30px] w-px" />
        <div className="absolute top-[36px] h-[56px] w-[197px]" style={{ left: 248 + 21 }}>
          <StatBars filled={Math.floor((stats.occupancy / 100) * 9)} />
          <div className="absolute h-[52px] left-[44px] top-0 w-[153px]">
            <p key={stats.occupancy} className="absolute font-extrabold leading-[1.2] left-0 text-[#101727] text-[30px] top-[-4px] whitespace-nowrap m-0 animate-[fadein_400ms_ease-out]">{stats.occupancy}%</p>
            <div className="absolute left-0 top-[36px] flex items-center gap-[8px] whitespace-nowrap">
              <p className="font-semibold leading-[1.25] text-[#52637d] text-[14px] m-0">Bed Occupancy</p>
              <div className="bg-[#dce8f5] h-[14px] w-px" />
              <p className="font-bold leading-[1.25] text-[#101727] text-[14px] m-0">{stats.free} Free</p>
            </div>
          </div>
        </div>
        <div className="absolute bg-[#dce8f5] h-[64px] top-[30px] w-px" style={{ left: 248 + seg }} />
        <div className="absolute top-[36px] h-[56px] w-[197px]" style={{ left: 248 + seg + 21 }}>
          <StatBars filled={Math.max(1, Math.min(9, Math.round((stats.wait / 31) * 9)))} />
          <div className="absolute h-[52px] left-[44px] top-0 w-[153px]">
            <p key={stats.wait} className="absolute font-extrabold leading-[1.2] left-0 text-[#101727] text-[30px] top-[-4px] whitespace-nowrap m-0 animate-[fadein_400ms_ease-out]">{stats.wait} min</p>
            <p className="absolute font-semibold leading-[1.25] left-0 text-[#52637d] text-[14px] top-[36px] whitespace-nowrap m-0">Avg. Wait Time</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- AI recommendation (Figma 25:2880) — actionable, follows the selected department ---------- */

function ago(ms: number) {
  const m = Math.floor(ms / 60000);
  return m <= 0 ? "just now" : m === 1 ? "1 min ago" : `${m} min ago`;
}

export function AiRecommendation({
  recs,
  applied,
  onApply,
  updatedAt,
  now,
  x = 1016,
  width = 400,
}: {
  recs: Rec[];
  applied: Record<string, number>;
  onApply: (r: Rec) => void;
  updatedAt: number;
  now: number;
  x?: number;
  width?: number;
}) {
  const iw = width - 40; // 360 in Figma
  const [idx, setIdx] = useState(0);
  const i = recs.length ? idx % recs.length : 0;
  const r = recs[i];
  const done = r ? applied[r.id] : undefined;
  const total = recs.length;
  const pending = recs.filter((x) => !applied[x.id]).length;

  return (
    <div style={{ left: x, width }} className="absolute top-[674px] h-[196px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.14)] bg-gradient-to-b from-[#f7faff] via-[#eaf3ff] via-[65%] to-[#f5faff] border border-solid border-white overflow-clip rounded-[16px]">
      <div className="absolute h-[36px] left-[19px] top-[14px]" style={{ width: iw }}>
        <DImg src="c7f83.svg" className="left-0 size-[24px] top-[6px]" />
        <p className="absolute font-bold leading-[1.25] left-[36px] text-[#101727] text-[19px] top-[6.5px] whitespace-nowrap m-0">AI Recommendation</p>
        {total > 1 && (
          <p className="absolute font-semibold leading-[1.25] right-[46px] text-[#52637d] text-[13px] top-[9.5px] whitespace-nowrap m-0">
            {i + 1} of {total} · {pending} open
          </p>
        )}
        <button
          type="button"
          aria-label="Next recommendation"
          disabled={total < 2}
          onClick={() => setIdx((v) => v + 1)}
          className="absolute bg-white border border-solid border-[#eaf0f7] right-0 rounded-[100px] size-[36px] top-0 p-0 cursor-pointer hover:bg-[#f5f7fa] disabled:cursor-default disabled:opacity-60"
        >
          <DImg src="32d08.svg" className="left-[9px] size-[16px] top-[9px]" />
        </button>
      </div>
      {r && (
        <div key={r.id} className="animate-[fadein_350ms_ease-out]">
          <div className="absolute h-[48px] left-[19px] top-[62px]" style={{ width: iw - 80 }}>
            <DImg src="bfc79.svg" className="h-[48px] left-0 top-0 w-[44px]" />
            <p className="absolute font-semibold leading-[1.35] left-[56px] text-[#101727] text-[14px] top-[2px] m-0" style={{ width: iw - 136 }}>{done ? `${r.done}.` : r.text}</p>
          </div>
          <button
            type="button"
            disabled={!!done}
            onClick={() => onApply(r)}
            className={`absolute h-[36px] right-[21px] rounded-[10px] top-[68px] w-[72px] border-0 p-0 cursor-pointer disabled:cursor-default ${
              done ? "bg-[#e2fbee]" : "bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] hover:brightness-105"
            }`}
          >
            <span className={`font-bold leading-[1.25] text-[14px] ${done ? "text-[#00af64]" : "text-white"}`}>{done ? "Applied" : "Apply"}</span>
          </button>
          <div className="absolute h-0 left-[19px] top-[126px]" style={{ width: iw }}>
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={dash("ce8ee.svg")} />
            </div>
          </div>
          <DImg src="6b837.svg" className="left-[19px] size-[24px] top-[144px]" />
          <p className="absolute font-semibold leading-[1.25] left-[48px] text-[#52637d] text-[13px] top-[138px] whitespace-nowrap m-0">{done ? "Tracking impact" : "Estimated Impact"}</p>
          <DImg src="35c46.svg" className="left-[48px] size-[11px] top-[162.5px]" />
          <p className="absolute font-bold leading-[1.25] left-[63px] text-[#00af64] text-[14px] top-[159px] whitespace-nowrap m-0">{r.impact}</p>
          <div className="-translate-x-1/2 absolute flex h-[46px] items-center justify-center left-[calc(50%+21px)] top-[139px] w-0">
            <div className="flex-none rotate-90">
              <div className="h-0 relative w-[46px]">
                <div className="absolute inset-[-1px_0_0_0]">
                  <img alt="" className="block max-w-none size-full" src={dash("ec8d4.svg")} />
                </div>
              </div>
            </div>
          </div>
          <DImg src="03494.svg" className="left-[calc(50%+76px)] size-[18px] top-[148px]" />
          <p className="absolute font-semibold leading-[1.25] left-[calc(50%+100px)] text-[#52637d] text-[13px] top-[138px] whitespace-nowrap m-0">{done ? "Applied" : "Updated"}</p>
          <p className="absolute font-bold leading-[1.25] left-[calc(50%+100px)] text-[#101727] text-[14px] top-[159px] whitespace-nowrap m-0">{ago(now - (done ?? updatedAt))}</p>
        </div>
      )}
    </div>
  );
}
