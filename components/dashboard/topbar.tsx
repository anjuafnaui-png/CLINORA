"use client";

import { useState } from "react";
import { DImg, Menu, useOutside } from "./ui";
import { useProfile } from "@/components/exact/frame";

export const PERIODS = ["Today", "This Week", "This Month", "This Quarter", "This Year"];
export const DEPARTMENTS = ["All Departments", "Cardiology", "Orthopedics", "Pediatrics", "Neurology", "Gynecology", "ENT", "Dermatology"];

function Dropdown({
  left,
  width,
  icon,
  value,
  items,
  onPick,
  labelW,
  caretLeft,
}: {
  left: number;
  width: number;
  icon: string;
  value: string;
  items: string[];
  onPick: (v: string) => void;
  labelW: number;
  caretLeft: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="absolute top-[14px]" style={{ left, width }}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative block bg-white h-[44px] w-full overflow-clip rounded-[16px] border-0 p-0 text-left cursor-pointer hover:shadow-[0_0_0_1px_#dce8f5]"
      >
        <DImg src={icon} className="left-[12px] size-[18px] top-[13px]" />
        <span className="absolute font-bold leading-[1.25] left-[38px] text-[#101727] text-[14px] top-[13px] whitespace-nowrap overflow-hidden text-ellipsis" style={{ width: labelW }}>
          {value}
        </span>
        <DImg src="9ec00.svg" className="size-[14px] top-[15px] transition-transform" style={{ left: caretLeft, transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      {open && (
        <Menu
          items={items}
          value={value}
          onPick={(v) => {
            onPick(v);
            setOpen(false);
          }}
          className="left-0 top-[50px]"
          style={{ width: Math.max(width, 168) }}
        />
      )}
    </div>
  );
}

/* Figma node 25:129 (left part: search + filters), drawn in frame coordinates */
export function DashTopbar({
  query,
  setQuery,
  period,
  setPeriod,
  dept,
  setDept,
  extra = 0,
}: {
  query: string;
  setQuery: (v: string) => void;
  period: string;
  setPeriod: (v: string) => void;
  dept: string;
  setDept: (v: string) => void;
  extra?: number;
}) {
  return (
    <div className="absolute bg-[#f3f7fc] h-[72px] left-[240px] top-0" style={{ width: 1200 + extra }}>
      <label className="absolute bg-white h-[44px] left-[28px] overflow-clip rounded-[16px] top-[14px] cursor-text focus-within:shadow-[0_0_0_1px_#4296ff]" style={{ width: 491 + extra / 2 }}>
        <DImg src="bb7e5.svg" className="left-[18px] size-[20px] top-[12px]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search patients, doctors, departments..."
          aria-label="Search patients, doctors, departments"
          style={{ width: 417 + extra / 2 }}
          className="dash-input dash-search absolute left-[50px] top-[10px] h-[24px] font-semibold leading-[1.25] text-[16px] text-[#101727]"
        />
      </label>
      <Dropdown left={535 + extra / 2} width={148} icon="256f9.svg" value={period} items={PERIODS} onPick={setPeriod} labelW={82} caretLeft={124} />
      <Dropdown left={699 + extra / 2} width={178} icon="a7b3f.svg" value={dept} items={DEPARTMENTS} onPick={setDept} labelW={114} caretLeft={154} />
    </div>
  );
}

/* Right cluster of node 25:129: chat, notifications, divider, profile (pinned to the window's right edge) */
export function DashProfile({ onSoon, onChat, onBell, unread = 0, extra = 0 }: { onSoon: (what: string) => void; onChat: () => void; onBell: () => void; unread?: number; extra?: number }) {
  const p = useProfile();
  const [open, setOpen] = useState(false);
  const ref = useOutside<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div style={{ left: 240 + extra }} className="absolute top-0 h-[72px] w-[1200px] pointer-events-none [&>*]:pointer-events-auto">
      <button type="button" aria-label="Open Clinora Assistant (24/7)" title="Clinora Assistant · 24/7" onClick={onChat} className="absolute left-[898px] top-[24px] size-[24px] border-0 bg-transparent p-0 cursor-pointer">
        <DImg src="d0382.svg" className="" style={{ inset: "8.33% 8.33% 8.33% 8.34%" }} inset="-3.75%" />
      </button>
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        onClick={onBell}
        className="absolute left-[934px] top-[18px] h-[36px] w-[32px] border-0 bg-transparent p-0 cursor-pointer"
      >
        <DImg src="bell.svg" className="inset-0" />
        {unread > 0 && (
          <span
            key={unread}
            className="absolute left-[16px] top-[0px] min-w-[17px] h-[17px] px-[4px] rounded-full bg-[#ff313b] border-[1.5px] border-solid border-white text-white font-bold text-[10px] leading-[14px] text-center animate-[pop_350ms_ease-out]"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <div className="absolute bg-[#eaf0f7] h-[32px] left-[975px] top-[20px] w-px" />
      <div ref={ref} className="absolute left-[992px] top-[16px] h-[40px] w-[180px]">
        <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="relative block h-[40px] w-[180px] border-0 bg-transparent p-0 text-left cursor-pointer">
          <span className="absolute left-0 top-0 size-[40px] rounded-full overflow-hidden">
            <img alt="" src="/dash/ffb49.png" className="absolute inset-0 size-full" />
          </span>
          <span className="absolute flex flex-col gap-[4px] h-[38px] left-[50px] top-[1px] w-[110px] leading-[1.25] whitespace-nowrap overflow-hidden">
            <span className="font-bold text-[#101727] text-[15px] overflow-hidden text-ellipsis">{p.name}</span>
            <span className="font-semibold text-[#52637d] text-[13px]">{p.role}</span>
          </span>
          <DImg src="9ec00.svg" className="left-[168px] size-[14px] top-[13px] transition-transform" style={{ transform: open ? "rotate(180deg)" : "none" }} />
        </button>
        {open && (
          <Menu
            items={["Profile", "Settings", "Log out"]}
            value=""
            onPick={(v) => {
              setOpen(false);
              if (v === "Log out") window.location.href = "/";
              else onSoon(v);
            }}
            className="right-0 top-[48px] w-[168px]"
          />
        )}
      </div>
    </div>
  );
}
