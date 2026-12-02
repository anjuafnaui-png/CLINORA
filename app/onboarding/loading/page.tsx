"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle, asset } from "@/components/frame";
import { FooterRow, OnboardingShell, PrimaryButton, StepHeading, TextButton } from "@/components/sidebar";
import { store } from "@/lib/store";

const DURATION_MS = 7000;

// Progress (%) at which each task completes. At 87% this matches the Figma frame.
const TASKS = [
  { label: "Reading your records", done: 20 },
  { label: "Organising by department", done: 45 },
  { label: "Measuring waiting time", done: 90, note: "Checking how busy each schedule is" },
  { label: "Finding what needs attention", done: 100 },
];

const R = 85.915; // centre-line radius of the Figma ring (outer 92.88, inner 78.95)
const C = 2 * Math.PI * R;

const BARS: [number, number][] = [
  [17.3, 11.4], [35.23, 16.3], [53.16, 13.6], [71.09, 20.8], [89.02, 18.2], [106.95, 27.2],
  [124.88, 25], [142.81, 34.4], [160.74, 32.2], [178.67, 43.1], [196.6, 38.6], [214.53, 50.7],
];

function Skeleton() {
  const g = "absolute bg-gradient-to-r from-[#f3f6fa] to-[#e5eaf2] animate-pulse";
  return (
    <div className="relative bg-white border border-[#eaf1f9] h-[224px] overflow-clip rounded-[27px] w-full">
      <div className={`${g} h-[39.4px] left-[17.3px] rounded-[12px] top-[17.5px] w-[38.8px]`} />
      <div className={`${g} h-[14px] left-[67px] rounded-[7px] top-[30px] w-[102px]`} />
      <div className={`${g} h-[32.5px] left-[17.3px] rounded-[12px] top-[72.4px] w-[109px]`} />
      <div className={`${g} h-[20.8px] left-[17.3px] rounded-[10.4px] top-[116.3px] w-[82px]`} />
      {BARS.map(([l, h]) => (
        <div key={l} className={`${g} rounded-tl-[5px] rounded-tr-[5px] w-[13.8px] bottom-[20.7px]`} style={{ left: l, height: h }} />
      ))}
    </div>
  );
}

function Spinner() {
  return (
    <span className="relative inline-block size-[27.36px] shrink-0 animate-spin [animation-duration:1.1s]">
      <img alt="" src={asset("0d08d.svg")} className="absolute inset-0 size-full" />
      <span className="absolute" style={{ inset: "0 1.02% 58.52% 19.3%" }}>
        <img alt="" src={asset("2917a.svg")} className="block size-full" />
      </span>
    </span>
  );
}

/* Figma frame 3:207 "loading screen" */
export default function LoadingStep() {
  const router = useRouter();
  const [pct, setPct] = useState(0);
  const [sources, setSources] = useState(1);

  useEffect(() => {
    setSources(store.get().sources?.length || 1);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(100, Math.round(((t - start) / DURATION_MS) * 100));
      setPct(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (pct < 100) return;
    const t = setTimeout(() => router.push("/onboarding/insight"), 900);
    return () => clearTimeout(t);
  }, [pct, router]);

  const current = TASKS.findIndex((t) => pct < t.done);

  return (
    <OnboardingShell
      step={2}
      progress={62}
      progressLabel="Step 2 of 3 · almost there."
      footer={
        <FooterRow
          left={<TextButton onClick={() => router.push("/onboarding/connect")}>Back</TextButton>}
          right={<PrimaryButton onClick={() => router.push("/onboarding/insight")}>Continue with {sources} source{sources > 1 ? "s" : ""}</PrimaryButton>}
        />
      }
    >
      <StepHeading eyebrow="One moment" title="Getting your first insight ready" sub="About a minute. You do not need to do anything" />

      <div className="bg-white rounded-[21px] max-w-[1048px] px-6 sm:pl-[52px] sm:pr-8 py-8 sm:py-[40px] flex flex-col sm:flex-row items-center sm:items-start gap-8 sm:gap-[54px]" aria-live="polite">
        <div className="relative size-[185.764px] shrink-0 sm:mt-[30px]">
          <img alt="" src={asset("4ae43.svg")} className="absolute inset-0 size-full" />
          <svg className="absolute inset-0" viewBox="0 0 185.764 185.764" aria-hidden>
            <circle cx="92.882" cy="92.882" r={R} fill="none" stroke="#10C58A" strokeWidth="13.932" strokeDasharray={C} strokeDashoffset={C * (1 - pct / 100)} transform="rotate(-95 92.882 92.882)" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-bold text-[#101727] text-[56px] leading-[1.25] -mt-[8px]">{pct}%</span>
            <span className="font-medium text-[#52637d] text-[16px] leading-[18px]">{pct < 100 ? "about 1 min left" : "done"}</span>
          </div>
        </div>

        <ul className="list-none m-0 p-0 flex flex-col gap-[25px] w-full sm:w-auto">
          {TASKS.map((t, i) => {
            const state = pct >= t.done ? "done" : i === current ? "running" : "todo";
            return (
              <li key={t.label} className="flex items-start gap-[13px]">
                {state === "done" && <CheckCircle size={28} src="0a743.svg" />}
                {state === "running" && <Spinner />}
                {state === "todo" && <img alt="" src={asset("81916.png")} className="size-[28px] shrink-0" />}
                <span>
                  <span className="block font-semibold leading-[26px] text-[#101727] text-[18px]">{t.label}</span>
                  {t.note && <span className="block font-medium leading-[26px] text-[#52637d] text-[16px]">{t.note}</span>}
                </span>
              </li>
            );
          })}
          <li className="font-medium leading-[26px] text-[#52637d] text-[16px] sm:pl-[41px] -mt-[10px]">Clinora only reads your data. Nothing changed.</li>
        </ul>
      </div>

      <p className="font-bold leading-[26px] text-[#52637d] text-[16px] uppercase m-0 mt-[20px] mb-[16px] ml-[8px] whitespace-pre">{`Your dash board is taking  shape`}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[16px] xl:gap-[17px] max-w-[1043px]">
        <Skeleton />
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </OnboardingShell>
  );
}
