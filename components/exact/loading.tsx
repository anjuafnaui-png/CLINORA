"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Canvas, Img, StepProgress, UserMenu } from "@/components/exact/frame";
import { Sidebar } from "@/components/exact/sidebar";
import { store } from "@/lib/store";

const DURATION_MS = 7000;

// Progress (%) at which each task completes. 87% reproduces the Figma frame's state.
const TASKS = [
  { label: "Reading your records", done: 20, circle: [291, 43], check: [299, 52], text: [332, 44] },
  { label: "Organising by department", done: 45, circle: [293, 98], check: [301, 107], text: [334, 99] },
  { label: "Measuring waiting time", done: 90, circle: [293, 149], check: [301, 158], text: [334, 152] },
  { label: "Finding what needs attention", done: 100, circle: [293, 220], check: [301, 229], text: [334, 221] },
] as const;

const R = 85.915; // centre-line radius of the Figma ring (outer 92.88, inner 78.95)
const C = 2 * Math.PI * R;

function Skeleton({ left }: { left: string }) {
  const bars = [
    [17.3, 191.9, 11.4], [35.23, 187, 16.3], [53.16, 189.7, 13.6], [71.09, 182.5, 20.8], [89.02, 185.1, 18.2],
    [106.95, 176.1, 27.2], [124.88, 178.3, 25], [142.81, 168.9, 34.4], [160.74, 171.1, 32.2], [178.67, 160.2, 43.1],
    [196.6, 164.7, 38.6], [214.53, 152.6, 50.7],
  ];
  const g = "absolute bg-gradient-to-r from-[#f3f6fa] to-[#e5eaf2] animate-pulse";
  return (
    <div className="absolute bg-white border border-[#eaf1f9] border-solid h-[224px] overflow-clip rounded-[27px] top-[652px] w-[248px]" style={{ left }}>
      <div className={`${g} h-[39.4px] left-[17.3px] rounded-[12px] top-[17.5px] w-[38.8px]`} />
      <div className={`${g} h-[14px] left-[67px] rounded-[7px] top-[30px] w-[102px]`} />
      <div className={`${g} h-[32.5px] left-[17.3px] rounded-[12px] top-[72.4px] w-[109px]`} />
      <div className={`${g} h-[20.8px] left-[17.3px] rounded-[10.4px] top-[116.3px] w-[82px]`} />
      {bars.map(([l, t, h]) => (
        <div key={l} className={`${g} rounded-tl-[5px] rounded-tr-[5px] w-[13.8px]`} style={{ left: l, top: t, height: h }} />
      ))}
    </div>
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
    <Canvas name="loading screen" sidebar={<Sidebar step={2} />} profile={<UserMenu portraitLeft={1206} />}>
      <div className="bg-[#edf2fc] relative size-full">

        <p className="absolute font-medium leading-[26px] left-[346px] text-[#52637d] text-[18px] top-[118px] w-[850px] m-0">One moment</p>
        <h1 className="absolute font-bold leading-[54px] left-[346px] text-[#101727] text-[44px] top-[147px] w-[1050px] m-0">
          Getting your first insight ready
        </h1>
        <p className="absolute font-normal leading-[30px] left-[346px] text-[#52637d] text-[22px] top-[208px] w-[1050px] m-0">
          About a minute. You do not need to do anything
        </p>

        <div className="absolute bg-white h-[326px] left-[348px] overflow-clip rounded-[21px] top-[264px] w-[1048px]" aria-live="polite">
          <Img src="b6b4f.svg" className="left-[60px] size-[162px] top-[81px]" />

          {/* Progress ring (Figma "75%" component, nodes 3:265–3:271) */}
          <div className="-translate-x-1/2 -translate-y-1/2 absolute left-[calc(50%-379.1px)] overflow-clip size-[185.764px] top-[calc(50%-0.14px)]">
            <Img src="4ae43.svg" className="inset-0" />
            <svg className="absolute inset-0" viewBox="0 0 185.764 185.764" aria-hidden>
              <circle
                cx="92.882"
                cy="92.882"
                r={R}
                fill="none"
                stroke="#10C58A"
                strokeWidth="13.932"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - pct / 100)}
                transform="rotate(-95 92.882 92.882)"
              />
            </svg>
            <p className="absolute font-medium h-[23px] leading-[26px] left-[calc(50%-55.91px)] text-[#52637d] text-[16px] top-[calc(50%+19.09px)] w-[114px] m-0 text-center">
              {pct < 100 ? "about 1 min left" : "done"}
            </p>
            <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-bold justify-center left-[calc(50%+0.1px)] text-[#101727] text-[56px] text-center top-[calc(50%-7.9px)] whitespace-nowrap">
              <p className="leading-[1.25] m-0">{pct}%</p>
            </div>
          </div>

          {TASKS.map((t, i) => {
            const state = pct >= t.done ? "done" : i === current ? "running" : "todo";
            return (
              <div key={t.label}>
                {state === "done" && (
                  <>
                    <Img src="0a743.svg" className="size-[28px]" style={{ left: t.circle[0], top: t.circle[1] }} />
                    <Img src="fba7f.svg" className="h-[9px] w-[11px]" style={{ left: t.check[0], top: t.check[1] }} inset="-10% -8.18%" />
                  </>
                )}
                {state === "running" && (
                  <div className="absolute overflow-clip size-[27.36px] animate-spin [animation-duration:1.1s]" style={{ left: t.circle[0], top: t.circle[1] }}>
                    <Img src="0d08d.svg" className="inset-0" />
                    <Img src="2917a.svg" className="" style={{ inset: "0 1.02% 58.52% 19.3%" }} />
                  </div>
                )}
                {state === "todo" && <Img src="81916.png" className="size-[28px]" style={{ left: t.circle[0], top: t.circle[1] }} />}
                <p
                  className="absolute font-semibold leading-[26px] text-[#101727] text-[18px] w-[260px] m-0"
                  style={{ left: t.text[0], top: t.text[1] }}
                >
                  {t.label}
                </p>
              </div>
            );
          })}
          <p className="absolute font-medium leading-[26px] left-[332px] text-[#52637d] text-[16px] top-[179px] w-[304px] m-0">
            Checking how busy each schedule is
          </p>
          <p className="absolute font-medium leading-[26px] left-[334px] text-[#52637d] text-[16px] top-[263px] whitespace-nowrap m-0">
            Clinora only reads your data. Nothing changed.
          </p>
        </div>

        <p className="absolute font-bold leading-[26px] left-[354px] text-[#52637d] text-[16px] top-[610px] uppercase whitespace-pre m-0">{`Your dash board is taking  shape`}</p>
        <Skeleton left="346px" />
        <Skeleton left="calc(40% + 35px)" />
        <Skeleton left="calc(60% + 12px)" />
        <Skeleton left="calc(80% - 11px)" />

        <button
          type="button"
          onClick={() => router.push("/onboarding/connect")}
          className="absolute font-semibold leading-[26px] left-[354px] text-[#52637d] text-[18px] top-[944px] bg-transparent border-0 p-0 text-left hover:text-[#101727]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => router.push("/onboarding/insight")}
          className="absolute bg-[#101727] h-[60px] left-[1126px] rounded-[16px] top-[922px] w-[274px] border-0 p-0 text-left hover:bg-[#1d242f]"
        >
          <span className="absolute font-bold leading-[26px] left-[28px] text-[18px] text-white top-[17px] w-[220px]">Continue with {sources} source{sources > 1 ? "s" : ""}</span>
          <Img src="df81e.svg" className="h-[12px] left-[234px] top-[24px] w-[14px]" inset="-7.08% -6.07%" />
        </button>

        <StepProgress left={348} fill={462} label="Step 2 of 3 · almost there." />
      </div>
    </Canvas>
  );
}
