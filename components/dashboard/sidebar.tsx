"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { DIcon, DImg } from "./ui";
import { signOut } from "@/lib/cloud";

type Sub = { label: string; icon: string; tall?: boolean };
type Group = { id: string; label: string; icon: string; chevron: string; subs: Sub[] };

/* Figma node 25:31 — order, icons and sizes as designed */
const GROUPS: (Group | { id: string; label: string; icon: string })[] = [
  {
    id: "ops",
    label: "Operations Center",
    icon: "23b69.svg",
    chevron: "4f07f.svg",
    subs: [
      { label: "Overview", icon: "5b250.svg" },
      { label: "Live View", icon: "bc7d3.svg" },
      { label: "Rooms", icon: "8c38f.svg" },
      { label: "Utilization", icon: "1e716.svg" },
    ],
  },
  { id: "perf", label: "Performance Analytics", icon: "b5b91.svg" },
  {
    id: "rev",
    label: "Revenue Intelligence",
    icon: "28a1d.svg",
    chevron: "4f07f.svg",
    subs: [
      { label: "P&L Overview", icon: "bc7d3.svg" },
      { label: "Revenue Recovery Intelligence", icon: "96006.svg", tall: true },
    ],
  },
  {
    id: "pt",
    label: "Patient Experience",
    icon: "4db5a.svg",
    chevron: "1cf8d.svg",
    subs: [
      { label: "Retention", icon: "1c21e.svg" },
      { label: "NPS", icon: "24bda.svg" },
      { label: "Reviews", icon: "caf72.svg" },
    ],
  },
  {
    id: "ai",
    label: "AI Intelligence",
    icon: "af026.svg",
    chevron: "1cf8d.svg",
    subs: [
      { label: "AI Insights", icon: "ea6a9.svg" },
      { label: "AI Assistant", icon: "039ab.svg" },
    ],
  },
];

const rowBase = "h-[40px] w-[200px] rounded-[10px] border-0 bg-transparent p-0 text-left cursor-pointer hover:bg-[#f2f6fb]";
const row = `relative ${rowBase}`;
const label = "absolute left-[34px] top-[10px] font-bold leading-[1.25] text-[16px] text-[#101727] whitespace-nowrap";

export function DashSidebar({ onSoon }: { onSoon: (what: string) => void }) {
  const router = useRouter();
  const [open, setOpen] = useState<Record<string, boolean>>({ ops: true, rev: true, pt: true, ai: true });

  return (
    <div className="absolute left-0 top-0 bottom-0 w-[240px] bg-[#fcfdfe] border-r border-solid border-[#eaf0f7]">
      <div className="absolute h-[36px] left-[20px] overflow-clip top-[19px] w-[200px]">
        <p className="absolute font-bold leading-[1.25] left-[16px] text-[#101727] text-[26px] top-0 whitespace-nowrap m-0">CLINORA</p>
      </div>
      <div className="absolute bg-[#eaf0f7] h-px left-[20px] top-[72px] w-[200px]" />

      <nav aria-label="Main" className="absolute left-[20px] top-[90px] w-[200px] flex flex-col gap-[6px]">
        <button type="button" aria-current="page" className="relative h-[40px] w-[200px] rounded-[10px] border-0 bg-[#101722] p-0 text-left cursor-default">
          <DImg src="279c8.svg" className="left-[10px] size-[18px] top-[11px]" />
          <span className="absolute left-[34px] top-[10px] font-bold leading-[1.25] text-[16px] text-white">Dashboard</span>
        </button>

        {GROUPS.map((g) =>
          "subs" in g ? (
            <div key={g.id} className="w-[200px] flex flex-col">
              <button
                type="button"
                aria-expanded={open[g.id]}
                onClick={() => setOpen((o) => ({ ...o, [g.id]: !o[g.id] }))}
                className={row}
              >
                <DImg src={g.icon} className="left-[10px] size-[18px] top-[11px]" />
                <span className={label}>{g.label}</span>
                <DImg
                  src={g.chevron}
                  className="left-[189px] size-[12px] top-[14px] transition-transform duration-200"
                  style={{ transform: open[g.id] ? "none" : "rotate(180deg)" }}
                />
              </button>
              {open[g.id] && (
                <div className="flex flex-col">
                  {g.subs.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => onSoon(s.label)}
                      className={`relative ml-[30px] w-[170px] ${s.tall ? "h-[48px]" : "h-[36px]"} border-0 bg-transparent p-0 text-left cursor-pointer rounded-[8px] hover:bg-[#f2f6fb] group`}
                    >
                      <DImg src={s.icon} className="left-0 size-[17px]" style={{ top: s.tall ? 15.5 : 9.5 }} />
                      <span
                        className="absolute left-[26px] font-medium leading-[1.25] text-[15px] text-[#52637d] group-hover:text-[#101727]"
                        style={s.tall ? { top: 5, width: 144 } : { top: 8.5, whiteSpace: "nowrap" }}
                      >
                        {s.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <button key={g.id} type="button" onClick={() => onSoon(g.label)} className={row}>
              <DImg src={g.icon} className="left-[10px] size-[18px] top-[11px]" />
              <span className={label}>{g.label}</span>
            </button>
          ),
        )}
      </nav>

      <div className="absolute h-[89px] left-[20px] bottom-[16px] w-[200px]">
        <div className="absolute bg-[#eaf0f7] h-px left-0 top-0 w-[200px]" />
        <button type="button" onClick={() => onSoon("Settings")} className={`${rowBase} absolute left-0 top-[5px]`}>
          <DImg src="1153c.svg" className="left-[10px] size-[18px] top-[11px]" />
          <span className={label}>Settings</span>
        </button>
        <button type="button" onClick={() => signOut().finally(() => router.push("/"))} className={`${rowBase} absolute left-0 top-[49px] hover:!bg-[#fff1f1]`}>
          <DImg src="8147f.svg" className="left-[10px] size-[18px] top-[11px]" />
          <span className={`${label} !text-[#ff313b]`}>Logout</span>
        </button>
      </div>
    </div>
  );
}

export { DIcon };
