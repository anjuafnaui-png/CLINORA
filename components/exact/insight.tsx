"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Canvas, Img, StepProgress, UserMenu } from "@/components/exact/frame";
import { Sidebar } from "@/components/exact/sidebar";
import type { Kpis } from "@/components/dashboard/data";
import { KPI_SOURCE, SOURCE_LABEL, applyRec, connectedSources, insight, readApplied, type KpiKey } from "@/lib/flow";
import type { Source } from "@/lib/store";
import { loadDataset } from "@/lib/cloud";

type Kpi = {
  key: KpiKey;
  left: number;
  top: number;
  inner: number; // 18 for the first card, 19 for the others (Figma)
  iconBg: string;
  icon: string;
  lockIcon: string;
  title: string;
  rowLeft: number;
  badgeW?: number;
  vsLeft: number;
  valueFrameLeft: number;
  valueTop: number;
  valueLeft: number;
  chart: string;
};

/* Card slots from the Figma frame; figures come from the dashboard's data (same numbers on both screens) */
const KPIS: Kpi[] = [
  { key: "revenue", left: 337, top: 256, inner: 18, iconBg: "#e2fbee", icon: "7f6b0.svg", lockIcon: "7f6b0.svg", title: "Total OPD Revenue", rowLeft: 10, vsLeft: 61, valueFrameLeft: 108, valueTop: 1, valueLeft: 31, chart: "chart-revenue.svg" },
  { key: "consults", left: 607, top: 257, inner: 19, iconBg: "#e5f0ff", icon: "ba9b6.svg", lockIcon: "ba9b6.svg", title: "Total Consultations", rowLeft: 19, vsLeft: 61, valueFrameLeft: 105, valueTop: -1, valueLeft: 44, chart: "chart-consult.svg" },
  { key: "util", left: 877, top: 258, inner: 19, iconBg: "#fff6db", icon: "bd802.svg", lockIcon: "bd802.svg", title: "Slot Utilization", rowLeft: 19, badgeW: 52, vsLeft: 60, valueFrameLeft: 105, valueTop: -1, valueLeft: 55, chart: "chart-slot.svg" },
  { key: "nps", left: 1147, top: 259, inner: 19, iconBg: "#e5f0ff", icon: "694a1.svg", lockIcon: "b6f03.svg", title: "Patient NPS", rowLeft: 19, badgeW: 52, vsLeft: 60, valueFrameLeft: 105, valueTop: -1, valueLeft: 70, chart: "chart-nps.svg" },
];

const pct = (d: number) => `${d >= 0 ? "+" : "−"}${Math.abs(d)}%`;

function KpiCard({ k, data }: { k: Kpi; data: Kpis }) {
  const o = k.inner;
  return (
    <div
      className="absolute bg-white border border-[#eaf1f9] border-solid overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.04)] h-[198px] w-[248px]"
      style={{ left: k.left, top: k.top }}
    >
      <div className="absolute overflow-clip rounded-[8px] size-[40px]" style={{ left: o, top: o, background: k.iconBg }}>
        <Img src={k.icon} className="left-[8px] size-[24px] top-[8px]" />
      </div>
      <p className="absolute font-bold leading-[1.25] text-[#101727] text-[14px] m-0" style={{ left: o, right: o, top: o + 48 }}>
        {k.title}
      </p>
      <div className="absolute h-[30px] overflow-clip w-[212px]" style={{ left: k.rowLeft, top: o + 74 }}>
        <div
          className="absolute bg-[#e2fbee] flex gap-[4px] items-center left-0 overflow-clip px-[8px] py-[4px] rounded-[100px] top-[3.5px]"
          style={{ width: k.badgeW }}
        >
          <div className="relative shrink-0 size-[10px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src="/figma/e3d6e.svg" />
          </div>
          <p className="font-semibold leading-[1.25] relative shrink-0 text-[#279f68] text-[12px] whitespace-nowrap m-0">{pct(data.d[k.key])}</p>
        </div>
        <p className="absolute font-semibold leading-[1.25] text-[#7b8ba5] text-[11px] top-[8px] whitespace-nowrap m-0" style={{ left: k.vsLeft }}>
          vs last month
        </p>
        <div className="absolute h-[30px] overflow-clip w-[109px]" style={{ left: k.valueFrameLeft, top: k.valueTop }}>
          <p className="absolute font-bold leading-[1.25] text-[#101727] text-[24px] top-0 whitespace-nowrap m-0" style={{ left: k.valueLeft }}>
            {data[k.key]}
          </p>
        </div>
      </div>
      <Img src={k.chart} className="h-[48px] w-[210px]" style={{ left: o, top: o + 112 }} />
    </div>
  );
}

/* Locked KPI (node 3:1177): the source behind this figure isn't connected yet */
function LockedCard({ k, onConnect }: { k: Kpi; onConnect: () => void }) {
  return (
    <div
      className="absolute bg-gradient-to-b border-2 border-[#b8c4d8] border-dashed from-[rgba(255,255,255,0.49)] to-[rgba(250,252,255,0.46)] overflow-clip rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.04)] h-[198px] w-[248px]"
      style={{ left: k.left, top: k.top }}
      data-locked={k.key}
    >
      <div className="absolute bg-white border border-[#e3e9f3] border-solid left-[17px] opacity-97 overflow-clip rounded-[8px] size-[40px] top-[17px]">
        <Img src={k.lockIcon} className="left-[7px] size-[24px] top-[7px]" />
      </div>
      <p className="absolute font-semibold leading-[1.25] left-[17px] right-[17px] text-[#101727] text-[14px] top-[65px] m-0">{k.title}</p>
      <p className="absolute font-medium leading-[1.25] left-[17px] right-[17px] text-[#7b8ba5] text-[14px] top-[91px] m-0">Connect {SOURCE_LABEL[KPI_SOURCE[k.key]]} to apply</p>
      <button
        type="button"
        onClick={onConnect}
        className="absolute bg-white border border-[#bcc9df] border-solid h-[45px] left-[17px] rounded-[16px] top-[131px] w-[112px] p-0 hover:bg-[#f2f5fc]"
      >
        <span className="-translate-x-1/2 absolute font-bold leading-[26px] left-[55px] text-[#171e2d] text-[18px] text-center top-[calc(50%-12.5px)] w-[112px]">
          Connect
        </span>
      </button>
    </div>
  );
}

/* Figma frame 3:411 "first insight" */
export default function InsightStep() {
  const router = useRouter();
  const ins = insight(); // recomputed after the hospital data loads
  const [applied, setApplied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // Design default (Figma): appointments + billing connected, feedback not yet
  const [sources, setSources] = useState<Source[]>(["appointments", "billing"]);
  const [, setLoaded] = useState(0);
  useEffect(() => {
    setSources(connectedSources());
    setApplied(!!readApplied()[ins.rec.id]);
    // The hospital's own figures from Supabase (same rows the dashboard reads)
    loadDataset().then((r) => {
      if (!r) return;
      setLoaded((n) => n + 1);
      if (r.applied[ins.rec.id]) setApplied(true);
    });
  }, [ins.rec.id]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <Canvas name="first insight" sidebar={<Sidebar step={3} />} profile={<UserMenu portraitLeft={1206} />}>
      <div className="bg-[#edf2fc] relative size-full">

        <p className="absolute font-medium leading-[26px] left-[338px] text-[#52637d] text-[18px] top-[105px] w-[850px] m-0">Step 3 of 3</p>
        <h1 className="absolute font-bold leading-[54px] left-[331px] text-[#101727] text-[44px] top-[134px] w-[1050px] m-0">
          Your first insight is ready
        </h1>
        <p className="absolute font-normal leading-[30px] left-[338px] text-[#52637d] text-[22px] top-[194px] w-[1050px] m-0">
          Built from {ins.consults} consultations across {ins.depts} departments.
        </p>

        {KPIS.map((k) =>
          sources.includes(KPI_SOURCE[k.key]) ? (
            <KpiCard key={k.key} k={k} data={ins.kpis} />
          ) : (
            <LockedCard key={k.key} k={k} onConnect={() => router.push("/onboarding/connect")} />
          ),
        )}

        {/* AI recommendation (node 3:1185) */}
        <div
          className="absolute border border-solid border-white overflow-clip rounded-[16px] left-[336px] top-[478px] w-[1061px] h-[329px]"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.2) 100%), linear-gradient(180deg, rgb(247, 250, 255) 0%, rgb(234, 243, 255) 65%, rgb(245, 250, 255) 100%)",
          }}
        >
          <p className="absolute font-bold leading-[28px] left-[64px] text-[#101727] text-[21px] top-[29px] whitespace-nowrap m-0">Clinora AI Recommendation</p>
          <p className="absolute font-bold leading-[28px] left-[23px] text-[#101727] text-[21px] top-[78px] w-[433px] m-0">
            {ins.rec.text.replace(/\.$/, "")}
          </p>
          <p className="absolute font-normal h-[22px] leading-[26px] left-[23px] text-[#52637d] text-[18px] top-[182px] w-[159px] m-0">Estimated impact</p>
          <p className="absolute font-medium h-[22px] leading-[26px] left-[23px] text-[#0ba472] text-[18px] top-[208px] w-[193px] m-0">{ins.rec.impact}</p>
          <p className="absolute font-normal h-[22px] leading-[26px] left-[24px] text-[#52637d] text-[18px] top-[245px] w-[193px] m-0">Updated 2 min ago.</p>
          <div className="absolute bg-[#edf2fc] left-[16px] overflow-clip rounded-[10px] size-[40px] top-[23px]">
            <Img src="de567.svg" className="left-[8px] size-[24px] top-[8px]" />
          </div>
          <button
            type="button"
            onClick={() => {
              applyRec(ins.rec.id);
              setApplied(true);
              flash("Applied. Your dashboard will track the waiting-time impact.");
            }}
            disabled={applied}
            className="absolute bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] h-[52px] left-[400px] overflow-clip rounded-[16px] top-[216px] w-[112px] border-0 p-0 hover:brightness-105 disabled:cursor-default"
          >
            <span className="-translate-x-1/2 absolute font-bold leading-[1.25] left-[calc(50%+0.5px)] text-[18px] text-center text-white top-[calc(50%-11px)] whitespace-nowrap">
              {applied ? "Applied" : "Apply"}
            </span>
          </button>

          <div className="-translate-y-1/2 absolute bg-white border border-solid border-white h-[270px] left-[555px] overflow-clip rounded-[16px] top-[calc(50%+0.5px)] w-[475px]">
            <p className="absolute font-extrabold leading-[28px] left-[19px] text-[#101727] text-[18px] top-[14px] whitespace-nowrap m-0">Why Clinora suggests this</p>
            <p className="absolute font-bold leading-[28px] left-[19px] text-[#52637d] text-[16px] top-[168px] whitespace-nowrap m-0">DATA USED</p>
            <p className="absolute font-bold h-[25px] leading-[28px] left-[75px] text-[#101727] text-[16px] top-[197px] w-[153px] m-0">Appointments &amp; OPD</p>
            <Img src="1477e.svg" className="h-[9px] left-[23px] top-[54px] w-[11px]" inset="-10% -8.18%" />
            <Img src="1477e.svg" className="h-[9px] left-[23px] top-[102px] w-[11px]" inset="-10% -8.18%" />
            <Img src="1477e.svg" className="h-[9px] left-[23px] top-[129px] w-[11px]" inset="-10% -8.18%" />
            <div className="absolute font-medium left-[49px] text-[#101727] text-[16px] top-[46px] tracking-[0.32px] whitespace-nowrap">
              <p className="leading-[22px] m-0">OPD waits average {ins.wait} min, above your {ins.target} min</p>
              <p className="leading-[22px] m-0">target </p>
            </div>
            <p className="absolute font-medium leading-[22px] left-[48px] text-[#101727] text-[16px] top-[96px] tracking-[0.32px] whitespace-nowrap m-0">
              {ins.busiest} has the busiest schedule this month.
            </p>
            <p className="absolute font-medium leading-[22px] left-[48px] text-[#101727] text-[16px] top-[124px] tracking-[0.32px] whitespace-nowrap m-0">
              Slot utilization is {ins.kpis.util}, leaving little spare capacity.
            </p>
            <p className="absolute font-medium h-[19px] leading-[22px] left-[75px] text-[#7b8ba5] text-[16px] top-[224px] tracking-[0.32px] w-[221px] m-0">
              {ins.consults} consultations this month
            </p>
            <Img src="2aaa4.svg" className="h-0 left-[13px] top-[162px] w-[414px]" inset="-1px 0 0 0" />
            <div className="absolute bg-[#e2fbee] left-[23px] overflow-clip rounded-[8px] size-[40px] top-[203px]">
              <Img src="2ca6b.svg" className="left-[8px] size-[24px] top-[8px]" />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/onboarding/connect")}
          className="absolute font-semibold leading-[26px] left-[354px] text-[#52637d] text-[18px] top-[944px] bg-transparent border-0 p-0 text-left hover:text-[#101727]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="absolute bg-[#1d242f] rounded-[16px] left-[1146px] top-[922px] w-[254px] h-[60px] border-0 p-0 text-left hover:bg-[#101727]"
        >
          <span className="absolute font-bold leading-[26px] left-[calc(50%-91px)] text-[18px] text-white top-[calc(50%-13px)] w-[220px]">Go to Dashboard</span>
          <Img src="df81e.svg" className="h-[12px] left-[217px] top-[24px] w-[14px]" inset="-7.08% -6.07%" />
        </button>

        {toast && (
          <div role="status" className="absolute left-1/2 -translate-x-1/2 top-[846px] bg-[#101727] text-white font-semibold text-[16px] leading-[22px] px-[20px] py-[12px] rounded-[12px] shadow-lg">
            {toast}
          </div>
        )}

        <StepProgress left={335} fill={749} label="Step 3 of 3 · all set" />
      </div>
    </Canvas>
  );
}
