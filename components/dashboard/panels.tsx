"use client";

import { useState } from "react";
import { DIcon, DImg, Menu, dash, useOutside } from "./ui";

/* ---------- KPI cards (Figma 25:168 / 25:408 / 25:648 / 25:888) ---------- */

type Kpi = { title: string; iconBg: string; icon: string; delta: string; badgeW?: number; vsLeft: number; valueBoxLeft: number; valueBoxW: number; valueLeft: number; value: string; chart: string };

const KPIS: Kpi[] = [
  { title: "Total OPD Revenue", iconBg: "#e2fbee", icon: "7f6b0.svg", delta: "+11%", vsLeft: 61, valueBoxLeft: 134, valueBoxW: 109, valueLeft: 37, value: "₹62.6L", chart: "chart-revenue.svg" },
  { title: "Total Consultations", iconBg: "#e5f0ff", icon: "ba9b6.svg", delta: "+9%", vsLeft: 61, valueBoxLeft: 134, valueBoxW: 109, valueLeft: 54, value: "1,284", chart: "chart-consult.svg" },
  { title: "Slot Utilization", iconBg: "#fff6db", icon: "bd802.svg", delta: "+3%", badgeW: 52, vsLeft: 60, valueBoxLeft: 133, valueBoxW: 110, valueLeft: 65, value: "87%", chart: "chart-slot.svg" },
  { title: "Patient NPS", iconBg: "#e5f0ff", icon: "694a1.svg", delta: "+4%", vsLeft: 61, valueBoxLeft: 134, valueBoxW: 109, valueLeft: 82, value: "72", chart: "chart-nps.svg" },
];

export function KpiRow() {
  return (
    <div className="absolute left-[264px] top-[205px] h-[196px] w-[1152px]">
      {KPIS.map((k, i) => (
        <div
          key={k.title}
          className="absolute h-[198px] w-[279px] top-0 bg-gradient-to-b from-[rgba(255,255,255,0.49)] to-[rgba(250,252,255,0.46)] border border-solid border-[#eaf1f9] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.04)]"
          style={{ left: i * 295 }}
        >
          <div className="absolute overflow-clip rounded-[8px] size-[40px] left-[18px] top-[18px]" style={{ background: k.iconBg }}>
            <DImg src={k.icon} className="left-[8px] size-[24px] top-[8px]" />
          </div>
          <p className="absolute font-medium leading-[1.25] left-[18px] right-[18px] text-[#101727] text-[14px] top-[66px] m-0">{k.title}</p>
          <div className="absolute h-[30px] left-[18px] overflow-clip right-[18px] top-[92px]">
            <div className="absolute bg-[#e2fbee] flex gap-[4px] items-center left-0 overflow-clip px-[8px] py-[4px] rounded-[100px] top-[3.5px]" style={{ width: k.badgeW }}>
              <DIcon src="bd158.svg" size={10} />
              <span className="font-semibold leading-[1.25] text-[#15c977] text-[12px] whitespace-nowrap">{k.delta}</span>
            </div>
            <p className="absolute font-medium leading-[1.25] text-[#7b8ba5] text-[11px] top-[8px] whitespace-nowrap m-0" style={{ left: k.vsLeft }}>
              vs last month
            </p>
            <div className="absolute h-[30px] overflow-clip top-0" style={{ left: k.valueBoxLeft, width: k.valueBoxW }}>
              <p className="absolute font-bold leading-[1.25] text-[#101727] text-[24px] top-0 whitespace-nowrap m-0" style={{ left: k.valueLeft }}>
                {k.value}
              </p>
            </div>
          </div>
          <img alt="" src={dash(k.chart)} className="absolute left-[18px] top-[130px] h-[48px] w-[241px]" />
        </div>
      ))}
    </div>
  );
}

/* ---------- Department revenue (Figma 25:1129) ---------- */

export const DEPTS = ["Cardiology", "Orthopedics", "Pediatrics", "Neurology", "Gynecology", "ENT", "Dermatology"];

type Series = { axis: string[]; labels: string[]; heights: number[]; top: number };

// Revenue: values and bar heights exactly as in Figma. Other tabs: sample data drawn on the same scale.
const scaled = (vals: number[], max: number) => vals.map((v) => (v / max) * 152);
const SERIES: Record<string, Series> = {
  Revenue: {
    axis: ["₹14.0L", "₹10.5L", "₹7.0L", "₹3.5L", "₹0"],
    labels: ["₹8.2L", "₹10.1L", "₹9.4L", "₹13.8L", "₹8.9L", "₹7.6L", "₹8.1L"],
    heights: [86.686, 106.771, 99.371, 145.886, 94.086, 80.343, 85.629],
    top: 3,
  },
  Consultations: {
    axis: ["320", "240", "160", "80", "0"],
    labels: ["182", "236", "208", "305", "197", "168", "179"],
    heights: scaled([182, 236, 208, 305, 197, 168, 179], 320),
    top: 3,
  },
  Utilization: {
    axis: ["100%", "75%", "50%", "25%", "0%"],
    labels: ["72%", "78%", "74%", "91%", "76%", "68%", "70%"],
    heights: scaled([72, 78, 74, 91, 76, 68, 70], 100),
    top: 3,
  },
};
const MONTHS = ["Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"];
const TABS: { id: keyof typeof SERIES; left: number; width?: number }[] = [
  { id: "Revenue", left: 0 },
  { id: "Consultations", left: 62, width: 84 },
  { id: "Utilization", left: 146, width: 68 },
];

export function DepartmentRevenue({ dept }: { dept: string }) {
  const [tab, setTab] = useState<keyof typeof SERIES>("Revenue");
  const [month, setMonth] = useState("Oct 2026");
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(open, () => setOpen(false));
  const s = SERIES[tab];
  const top = s.heights.indexOf(Math.max(...s.heights));
  const hi = dept !== "All Departments" ? DEPTS.indexOf(dept) : top;

  return (
    <div className="absolute left-[264px] top-[417px] h-[312px] w-[736px] bg-white border border-solid border-[#eaf0f7] overflow-clip rounded-[16px]">
      <div className="absolute h-[42px] left-[15px] top-[15px] w-[704px]">
        <div className="absolute bg-[#f0f6ff] left-0 overflow-clip rounded-[10px] size-[40px] top-px">
          <DImg src="bddf8.svg" className="left-[9px] size-[22px] top-[9px]" />
        </div>
        <div className="absolute h-[42px] leading-[1.25] left-[52px] top-0 w-[303px] whitespace-nowrap">
          <p className="absolute font-bold left-0 text-[#101727] text-[19px] top-0 m-0">Department Revenue</p>
          <p className="absolute font-medium left-0 text-[#7b8ba5] text-[13px] top-[26px] m-0">
            {tab === "Revenue" ? "Revenue by department" : tab === "Consultations" ? "Consultations by department" : "Utilization by department"}
          </p>
        </div>
        <div role="tablist" aria-label="Metric" className="absolute bg-[#f5f7fa] h-[32px] left-[367px] overflow-clip rounded-[100px] top-[5px] w-[214px]">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`absolute flex h-[30px] items-center px-[12px] rounded-[100px] top-px border-0 cursor-pointer transition-colors ${
                tab === t.id ? "bg-[#101722] text-white" : "bg-transparent text-[#7b8ba5] hover:text-[#101727]"
              }`}
              style={{ left: t.left, width: tab === t.id && t.id !== "Revenue" ? undefined : t.width }}
            >
              <span className="font-medium leading-[1.25] text-[10px] whitespace-nowrap">{t.id}</span>
            </button>
          ))}
        </div>
        <div ref={ref} className="absolute left-[593px] top-[3px]">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="relative block border border-solid border-[#eaf0f7] h-[36px] w-[111px] overflow-clip rounded-[12px] bg-white p-0 text-left cursor-pointer hover:bg-[#f9fbfd]"
          >
            <DImg src="0cd43.svg" className="left-[11px] size-[16px] top-[9px]" />
            <span className="absolute font-medium leading-[1.25] left-[35px] text-[#101727] text-[11px] top-[10px] whitespace-nowrap">{month}</span>
            <DImg src="40a8f.svg" className="left-[88px] size-[10px] top-[12px]" />
          </button>
          {open && (
            <Menu
              items={MONTHS}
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

      <div className="absolute h-[220px] left-[15px] overflow-clip top-[77px] w-[704px]">
        {/* gridlines + axis labels */}
        {[28, 66, 104, 142, 180].map((y, i) => (
          <div key={y} className="absolute h-[14px] left-0 w-[704px]" style={{ top: y }}>
            <div className={`absolute h-0 left-[48px] top-0 w-[656px] ${i < 4 ? "opacity-70" : ""}`}>
              <div className="absolute inset-[-1px_0_0_0]">
                <img alt="" className="block max-w-none size-full" src={dash(i === 4 ? "93da1.svg" : i === 0 ? "1e4fa.png" : i === 3 ? "c610e.png" : "d1034.png")} />
              </div>
            </div>
            <p className="-translate-x-full absolute font-normal leading-[normal] left-[38px] text-[#7b8ba5] text-[10px] text-right top-[-6px] whitespace-nowrap m-0">{s.axis[i]}</p>
          </div>
        ))}
        <div className="absolute bg-[#dce8f5] h-[152px] left-[48px] top-[28px] w-px" />

        {DEPTS.map((d, i) => {
          const h = s.heights[i];
          const on = i === hi;
          return (
            <div key={d} className="absolute h-[208px] top-0 w-[86px] group" style={{ left: 52 + 92 * i }}>
              <div
                className={`absolute left-[16px] w-[56px] rounded-tl-[6px] rounded-tr-[6px] bg-gradient-to-b transition-all duration-500 ${
                  on ? "from-[#88e6b1] to-[#25cc79]" : "from-[#dfecfb] to-[#d1e3f9] group-hover:from-[#cfe2fa] group-hover:to-[#bdd6f6]"
                }`}
                style={{ height: h, top: 180 - h }}
              />
              <p
                className={`-translate-x-1/2 absolute font-semibold leading-[normal] left-[43px] text-[12px] text-center w-[86px] m-0 transition-all duration-500 ${on ? "text-[#15c977]" : "text-[#52637d]"}`}
                style={{ top: 180 - h - 22 }}
              >
                {s.labels[i]}
              </p>
              <p className={`-translate-x-1/2 absolute font-normal leading-[normal] left-[43px] text-[10px] text-center top-[192px] w-[86px] m-0 ${on ? "text-[#2acd7c]" : "text-[#52637d]"}`}>
                {d}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Top doctors (Figma 25:1192) ---------- */

const DOCTORS = [
  { name: "Dr. Arun Kumar", img: "3619f.png", rev: "₹3.8L", cons: "87", util: 76, color: "#15c977" },
  { name: "Dr. Meera Iyer", img: "43c1b.png", rev: "₹2.9L", cons: "64", util: 68, color: "#4296ff" },
  { name: "Dr. Rohan Mehta", img: "87137.png", rev: "₹2.4L", cons: "52", util: 62, color: "#ffc915" },
];

export function TopDoctors({ query, onSoon }: { query: string; onSoon: (w: string) => void }) {
  const q = query.trim().toLowerCase();
  return (
    <div className="absolute left-[1016px] top-[417px] h-[312px] w-[400px] bg-white border border-solid border-[#eaf0f7] overflow-clip rounded-[16px]">
      <div className="absolute flex h-[36px] items-center justify-between left-[15px] top-[15px] w-[368px]">
        <p className="font-bold leading-[1.25] text-[#101727] text-[18px] whitespace-nowrap m-0">Top Doctors — Neurology</p>
        <button
          type="button"
          aria-label="View all doctors"
          onClick={() => onSoon("Doctor performance")}
          className="bg-white border border-solid border-[#eaf0f7] flex items-center justify-center rounded-[100px] size-[32px] p-0 cursor-pointer hover:bg-[#f5f7fa]"
        >
          <DIcon src="32ef7.svg" size={16} />
        </button>
      </div>
      <div className="absolute font-medium h-[24px] leading-[1.25] left-[15px] text-[#7b8ba5] text-[10px] top-[63px] w-[368px] whitespace-nowrap">
        <p className="absolute left-0 top-[5.5px] m-0">Doctor</p>
        <p className="absolute left-[164px] top-[5.5px] m-0">Revenue</p>
        <p className="absolute left-[229px] top-[5.5px] m-0">Consultations</p>
        <p className="absolute left-[304px] top-[5.5px] m-0">Utilization</p>
      </div>
      <div className="absolute h-[192px] left-[15px] overflow-clip top-[99px] w-[368px]">
        {DOCTORS.map((d, i) => {
          const dim = q && !d.name.toLowerCase().includes(q) && !"neurology".includes(q);
          return (
            <div key={d.name} className={`absolute border-t border-solid border-[#eaf0f7] h-[64px] left-0 w-[368px] transition-opacity ${dim ? "opacity-30" : ""}`} style={{ top: i * 64 }}>
              <p className="absolute font-semibold leading-[1.25] left-0 text-[#101727] text-[11px] top-[24px] m-0">{i + 1}</p>
              <div className="absolute h-[32px] left-[16px] top-[15px] w-[144px]">
                <img alt="" src={dash(d.img)} className="absolute left-0 top-0 size-[32px]" />
                <div className="absolute h-[30px] leading-[1.25] left-[40px] top-px w-[104px] whitespace-nowrap">
                  <p className="absolute font-bold left-0 text-[#101727] text-[10.5px] top-0 m-0">{d.name}</p>
                  <p className="absolute font-medium left-0 text-[#7b8ba5] text-[10px] top-[17px] m-0">Neurology</p>
                </div>
              </div>
              <p className="absolute font-semibold leading-[1.25] left-[164px] text-[#101727] text-[11px] top-[24px] m-0">{d.rev}</p>
              <p className="absolute font-medium leading-[1.25] left-[229px] text-[#101727] text-[11px] top-[24px] m-0">{d.cons}</p>
              <div className="absolute h-[26px] left-[304px] top-[18px] w-[64px]">
                <p className="absolute font-semibold leading-[1.25] left-0 text-[#101727] text-[11px] top-0 m-0">{d.util}%</p>
                <div className="absolute bg-[#edf2f8] h-[6px] left-0 overflow-clip rounded-[100px] top-[20px] w-[64px]">
                  <div className="absolute h-[6px] left-0 rounded-[100px] top-0" style={{ width: (d.util / 100) * 64, background: d.color }} />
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

function StatBars() {
  const ys = [29, 25.5, 22, 18.5, 15, 11.5, 8, 4.5, 1];
  return (
    <div className="absolute left-0 top-0 size-[32px] overflow-clip">
      {ys.map((y, i) => (
        <div key={y} className="absolute h-[1.2px] left-[2px] w-[28px]" style={{ top: y, background: i < 7 ? "#263247" : "#bbc4d1" }} />
      ))}
    </div>
  );
}

export function AiEngine() {
  return (
    <div className="absolute left-[264px] top-[745px] h-[212px] w-[736px] bg-white border border-solid border-[#eaf0f7] overflow-clip rounded-[16px]">
      <div className="absolute left-[16px] top-[12px] h-[40px] w-[704px]">
        <div className="absolute bg-[#f0f6ff] left-0 overflow-clip rounded-[10px] size-[40px] top-0">
          <DImg src="40e5c.svg" className="left-[8px] size-[24px] top-[8px]" />
        </div>
        <p className="absolute font-bold leading-[1.25] left-[52px] text-[#101727] text-[20px] top-[7.5px] whitespace-nowrap m-0">Clinora AI Engine</p>
        <div className="absolute bg-[#e2fbee] h-[26px] left-[219px] overflow-clip rounded-[100px] top-[7px] w-[102px]">
          <DImg src="aa201.svg" className="left-[12px] size-[10px] top-[8px] animate-pulse" />
          <p className="absolute font-semibold leading-[1.25] left-[28px] text-[#00af64] text-[11px] top-[6px] whitespace-nowrap m-0">Live analysis</p>
        </div>
        <div className="absolute h-[14px] left-[333px] top-[13px] w-[371px]">
          <DImg src="8e897.svg" className="left-[205px] size-[7px] top-[3.5px]" />
          <p className="absolute font-medium leading-[1.25] left-[218px] text-[#7b8ba5] text-[11px] top-0 whitespace-nowrap m-0">Analyzed 120K+ patient records</p>
        </div>
      </div>
      <div className="absolute left-[16px] top-[56px] h-[136px] w-[704px]">
        <img alt="" src={dash("neural.svg")} className="absolute left-0 top-[2px] h-[132px] w-[228px]" />
        <div className="absolute bg-[#dce8f5] h-[64px] left-[248px] top-[36px] w-px" />
        <div className="absolute left-[269px] top-[42px] h-[52px] w-[197px]">
          <StatBars />
          <div className="absolute h-[52px] left-[44px] top-0 w-[153px]">
            <p className="absolute font-bold leading-[1.25] left-0 text-[#101727] text-[26px] top-0 whitespace-nowrap m-0">87%</p>
            <div className="absolute h-[15px] left-0 top-[37px] w-[137px]">
              <p className="absolute font-medium leading-[1.25] left-0 text-[#7b8ba5] text-[12px] top-0 whitespace-nowrap m-0">Bed Occupancy</p>
              <div className="absolute bg-[#dce8f5] h-[12px] left-[92px] top-0 w-px" />
              <p className="absolute font-medium leading-[1.25] left-[101px] text-[#7b8ba5] text-[11px] top-0 whitespace-nowrap m-0">42 Free</p>
            </div>
          </div>
        </div>
        <div className="absolute bg-[#dce8f5] h-[64px] left-[486px] top-[36px] w-px" />
        <div className="absolute left-[507px] top-[42px] h-[52px] w-[197px]">
          <StatBars />
          <div className="absolute h-[52px] left-[44px] top-0 w-[153px]">
            <p className="absolute font-bold leading-[1.25] left-0 text-[#101727] text-[26px] top-0 whitespace-nowrap m-0">24 min</p>
            <p className="absolute font-medium leading-[1.25] left-0 text-[#7b8ba5] text-[12px] top-[37px] whitespace-nowrap m-0">Avg. Wait Time</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- AI recommendation (Figma 25:2880) ---------- */

export function AiRecommendation({ onSoon, onApplied }: { onSoon: (w: string) => void; onApplied: () => void }) {
  const [applied, setApplied] = useState(false);
  return (
    <div className="absolute left-[1016px] top-[745px] h-[212px] w-[400px] bg-gradient-to-b from-[#f7faff] via-[#eaf3ff] via-[65%] to-[#f5faff] border border-solid border-white overflow-clip rounded-[16px]">
      <div className="absolute h-[36px] left-[19px] top-[19px] w-[360px]">
        <DImg src="c7f83.svg" className="left-0 size-[24px] top-[6px]" />
        <p className="absolute font-semibold leading-[1.25] left-[40px] text-[#101727] text-[17px] top-[7.5px] whitespace-nowrap m-0">AI Recommendation</p>
        <button
          type="button"
          aria-label="View all recommendations"
          onClick={() => onSoon("AI Insights")}
          className="absolute bg-white border border-solid border-[#eaf0f7] left-[324px] rounded-[100px] size-[36px] top-0 p-0 cursor-pointer hover:bg-[#f5f7fa]"
        >
          <DImg src="32d08.svg" className="left-[9px] size-[16px] top-[9px]" />
        </button>
      </div>
      <div className="absolute h-[48px] left-[19px] top-[71px] w-[280px]">
        <DImg src="bfc79.svg" className="h-[48px] left-0 top-0 w-[44px]" />
        <p className="absolute font-medium leading-[1.4] left-[56px] text-[#101727] text-[13px] top-[6px] w-[224px] m-0">
          Reallocate 2 neurologists to reduce patient wait time in OPD.
        </p>
      </div>
      <button
        type="button"
        disabled={applied}
        onClick={() => {
          setApplied(true);
          onApplied();
        }}
        className="absolute bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] h-[36px] left-[307px] rounded-[10px] top-[77px] w-[72px] border-0 p-0 cursor-pointer hover:brightness-105 disabled:cursor-default"
      >
        <span className="font-semibold leading-[1.25] text-[13px] text-white">{applied ? "Applied" : "Apply"}</span>
      </button>
      <div className="absolute h-0 left-[19px] top-[141px] w-[360px]">
        <div className="absolute inset-[-1px_0_0_0]">
          <img alt="" className="block max-w-none size-full" src={dash("ce8ee.svg")} />
        </div>
      </div>
      <DImg src="6b837.svg" className="left-[19px] size-[24px] top-[158px]" />
      <p className="absolute font-medium leading-[1.25] left-[46px] text-[#7b8ba5] text-[11px] top-[155px] w-[224px] m-0">Estimated Impact</p>
      <DImg src="35c46.svg" className="left-[47px] size-[10px] top-[178.5px]" />
      <p className="absolute font-semibold leading-[1.25] left-[61px] text-[#15c977] text-[12px] top-[176px] whitespace-nowrap m-0">18% lower waiting time</p>
      <div className="-translate-x-1/2 absolute flex h-[46px] items-center justify-center left-[calc(50%+21px)] top-[153px] w-0">
        <div className="flex-none rotate-90">
          <div className="h-0 relative w-[46px]">
            <div className="absolute inset-[-1px_0_0_0]">
              <img alt="" className="block max-w-none size-full" src={dash("ec8d4.svg")} />
            </div>
          </div>
        </div>
      </div>
      <DImg src="03494.svg" className="left-[276px] size-[18px] top-[162px]" />
      <p className="absolute font-medium leading-[1.25] left-[300px] text-[#7b8ba5] text-[11px] top-[155px] w-[224px] m-0">Updated</p>
      <p className="absolute font-semibold leading-[1.25] left-[300px] text-[#101727] text-[12px] top-[175px] whitespace-nowrap m-0">{applied ? "just now" : "2 min ago"}</p>
    </div>
  );
}
