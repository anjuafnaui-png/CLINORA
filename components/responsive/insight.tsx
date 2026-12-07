"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, asset } from "@/components/frame";
import { FooterRow, OnboardingShell, PrimaryButton, StepHeading, TextButton } from "@/components/sidebar";
import type { Kpis } from "@/components/dashboard/data";
import { KPI_SOURCE, SOURCE_LABEL, applyRec, connectedSources, insight, readApplied, type KpiKey } from "@/lib/flow";
import type { Source } from "@/lib/store";
import { loadDataset } from "@/lib/cloud";

type Kpi = { key: KpiKey; iconBg: string; icon: string; lockIcon: string; title: string; chart: string };

/* Figures come from the dashboard's data, so onboarding and dashboard show the same numbers */
const KPIS: Kpi[] = [
  { key: "revenue", iconBg: "#e2fbee", icon: "7f6b0.svg", lockIcon: "7f6b0.svg", title: "Total OPD Revenue", chart: "chart-revenue.svg" },
  { key: "consults", iconBg: "#e5f0ff", icon: "ba9b6.svg", lockIcon: "ba9b6.svg", title: "Total Consultations", chart: "chart-consult.svg" },
  { key: "util", iconBg: "#fff6db", icon: "bd802.svg", lockIcon: "bd802.svg", title: "Slot Utilization", chart: "chart-slot.svg" },
  { key: "nps", iconBg: "#e5f0ff", icon: "694a1.svg", lockIcon: "b6f03.svg", title: "Patient NPS", chart: "chart-nps.svg" },
];

const pct = (d: number) => `${d >= 0 ? "+" : "−"}${Math.abs(d)}%`;

function KpiCard({ k, data }: { k: Kpi; data: Kpis }) {
  return (
    <div className="bg-white border border-[#eaf1f9] rounded-[16px] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.04)] h-[198px] p-[18px] flex flex-col">
      <span className="relative block rounded-[8px] size-[40px] shrink-0" style={{ background: k.iconBg }}>
        <Icon src={k.icon} size={[24, 24]} className="absolute left-[8px] top-[8px]" />
      </span>
      <p className="font-bold leading-[1.25] text-[#101727] text-[14px] m-0 mt-[8px]">{k.title}</p>
      <div className="flex items-center gap-[8px] mt-[8px] h-[30px]">
        <span className="bg-[#e2fbee] flex gap-[4px] items-center px-[8px] py-[4px] rounded-[100px]">
          <Icon src="e3d6e.svg" size={[10, 10]} />
          <span className="font-semibold leading-[1.25] text-[#279f68] text-[12px] whitespace-nowrap">{pct(data.d[k.key])}</span>
        </span>
        <span className="font-semibold leading-[1.25] text-[#7b8ba5] text-[11px] whitespace-nowrap">vs last month</span>
        <span className="ml-auto font-bold leading-[1.25] text-[#101727] text-[24px] whitespace-nowrap">{data[k.key]}</span>
      </div>
      <img alt="" src={asset(k.chart)} className="mt-auto h-[48px] w-[210px] max-w-full object-left object-contain" />
    </div>
  );
}

/* Locked KPI (node 3:1177): the source behind this figure isn't connected yet */
function LockedCard({ k, onConnect }: { k: Kpi; onConnect: () => void }) {
  return (
    <div data-locked={k.key} className="bg-gradient-to-b from-[rgba(255,255,255,0.49)] to-[rgba(250,252,255,0.46)] border-2 border-dashed border-[#b8c4d8] rounded-[16px] h-[198px] p-[15px] flex flex-col">
      <span className="relative block bg-white border border-[#e3e9f3] rounded-[8px] size-[40px] shrink-0">
        <Icon src={k.lockIcon} size={[24, 24]} className="absolute left-[7px] top-[7px]" />
      </span>
      <p className="font-semibold leading-[1.25] text-[#101727] text-[14px] m-0 mt-[8px]">{k.title}</p>
      <p className="font-medium leading-[1.25] text-[#7b8ba5] text-[14px] m-0 mt-[8px]">Connect {SOURCE_LABEL[KPI_SOURCE[k.key]]} to apply</p>
      <button
        type="button"
        onClick={onConnect}
        className="mt-auto bg-white border border-[#bcc9df] h-[45px] w-[112px] rounded-[16px] font-bold text-[#171e2d] text-[18px] leading-[26px] hover:bg-[#f2f5fc]"
      >
        Connect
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
    <OnboardingShell
      step={3}
      progress={100}
      progressLabel="Step 3 of 3 · all set"
      footer={
        <FooterRow
          left={<TextButton onClick={() => router.push("/onboarding/connect")}>Back</TextButton>}
          right={<PrimaryButton bg="#1d242f" onClick={() => router.push("/dashboard")}>Go to Dashboard</PrimaryButton>}
        />
      }
    >
      <StepHeading eyebrow="Step 3 of 3" title="Your first insight is ready" sub={`Built from ${ins.consults} consultations across ${ins.depts} departments.`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[22px] max-w-[1058px]">
        {KPIS.map((k) =>
          sources.includes(KPI_SOURCE[k.key]) ? (
            <KpiCard key={k.key} k={k} data={ins.kpis} />
          ) : (
            <LockedCard key={k.key} k={k} onConnect={() => router.push("/onboarding/connect")} />
          ),
        )}
      </div>

      {/* AI recommendation (node 3:1185) */}
      <div
        className="mt-[20px] max-w-[1061px] border border-white rounded-[16px] p-[16px] sm:p-[23px] lg:pr-[30px] flex flex-col lg:flex-row gap-6 lg:gap-[40px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.2) 100%), linear-gradient(180deg, rgb(247,250,255) 0%, rgb(234,243,255) 65%, rgb(245,250,255) 100%)",
        }}
      >
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex items-center gap-[8px] -ml-[7px]">
            <span className="relative bg-[#edf2fc] rounded-[10px] size-[40px] shrink-0">
              <Icon src="de567.svg" size={[24, 24]} className="absolute left-[8px] top-[8px]" />
            </span>
            <p className="font-bold leading-[28px] text-[#101727] text-[19px] sm:text-[21px] m-0">Clinora AI Recommendation</p>
          </div>
          <p className="font-bold leading-[28px] text-[#101727] text-[19px] sm:text-[21px] m-0 mt-[18px] max-w-[433px]">
            {ins.rec.text.replace(/\.$/, "")}
          </p>
          <div className="flex flex-wrap items-end justify-between gap-4 mt-auto pt-[40px]">
            <div className="font-normal text-[18px] leading-[26px]">
              <p className="text-[#52637d] m-0">Estimated impact</p>
              <p className="text-[#0ba472] font-medium m-0">{ins.rec.impact}</p>
              <p className="text-[#52637d] m-0 mt-[11px]">Updated 2 min ago.</p>
            </div>
            <button
              type="button"
              disabled={applied}
              onClick={() => {
                applyRec(ins.rec.id);
                setApplied(true);
                flash("Applied. Your dashboard will track the waiting-time impact.");
              }}
              className="bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] h-[52px] w-[112px] rounded-[16px] border-0 font-bold text-[18px] text-white hover:brightness-105 disabled:cursor-default lg:mb-[8px]"
            >
              {applied ? "Applied" : "Apply"}
            </button>
          </div>
        </div>

        <div className="bg-white border border-white rounded-[16px] lg:w-[475px] shrink-0 px-[19px] pt-[14px] pb-[20px]">
          <p className="font-extrabold leading-[28px] text-[#101727] text-[18px] m-0">Why Clinora suggests this</p>
          <ul className="list-none p-0 m-0 mt-[4px] flex flex-col gap-[6px] pb-[14px] border-b border-[#e3e9f3]">
            {[
              `OPD waits average ${ins.wait} min, above your ${ins.target} min target`,
              `${ins.busiest} has the busiest schedule this month.`,
              `Slot utilization is ${ins.kpis.util}, leaving little spare capacity.`,
            ].map((t) => (
              <li key={t} className="flex gap-[15px] font-medium text-[#101727] text-[15px] sm:text-[16px] tracking-[0.32px] leading-[22px]">
                <Icon src="1477e.svg" size={[11, 9]} inset="-10% -8.18%" className="mt-[7px] ml-[4px]" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="font-bold leading-[28px] text-[#52637d] text-[16px] m-0 mt-[5px]">DATA USED</p>
          <div className="flex items-center gap-[12px] mt-[4px] ml-[4px]">
            <span className="relative bg-[#e2fbee] rounded-[8px] size-[40px] shrink-0">
              <Icon src="2ca6b.svg" size={[24, 24]} className="absolute left-[8px] top-[8px]" />
            </span>
            <span>
              <span className="block font-bold leading-[24px] text-[#101727] text-[16px]">Appointments &amp; OPD</span>
              <span className="block font-medium leading-[22px] text-[#7b8ba5] text-[16px] tracking-[0.32px]">{ins.consults} consultations this month</span>
            </span>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-[110px] z-20 bg-[#101727] text-white font-semibold text-[16px] leading-[22px] px-[20px] py-[12px] rounded-[12px] shadow-lg max-w-[90vw] text-center">
          {toast}
        </div>
      )}
    </OnboardingShell>
  );
}
