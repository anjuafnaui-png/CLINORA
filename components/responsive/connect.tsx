"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/frame";
import { FooterRow, OnboardingShell, PrimaryButton, StepHeading, TextButton } from "@/components/sidebar";
import { store, type Source } from "@/lib/store";
import { saveSources } from "@/lib/cloud";

type Def = { id: Source; title: string; body: string; connectedBody: string; icon: string };

const SOURCES: Def[] = [
  { id: "appointments", title: "Appointments & OPD", body: "Unlocks waiting time, slot utilisation and demand pressure.", connectedBody: "1,284 consultations · 7 departments found", icon: "cb383.svg" },
  { id: "billing", title: "Billing & revenue", body: "Unlocks department revenue and recoverable revenue.", connectedBody: "Department revenue and recoverable revenue unlocked", icon: "bafea.svg" },
  { id: "feedback", title: "Patient feedback", body: "Unlocks NPS, reviews and follow up tracking.", connectedBody: "NPS, reviews and follow up tracking unlocked", icon: "09245.svg" },
];

function SourceRow({ d, connected, busy, onConnect, onManage }: { d: Def; connected: boolean; busy: boolean; onConnect: () => void; onManage: () => void }) {
  return (
    <div className={`rounded-[29px] ${connected ? "p-[4px] bg-[#c5ebdd] -mx-[4px]" : ""}`}>
      <div
        className={`bg-white rounded-[26px] flex flex-wrap items-center gap-[16px] ${
          connected ? "border-2 border-[#10c58a] px-[22px] py-[26px]" : "border border-[#e3e9f3] px-[24px] py-[24px]"
        }`}
      >
        <Icon src={d.icon} size={[50, 56]} />
        <div className="flex-1 min-w-[190px]">
          <p className="font-bold leading-[28px] text-[#101727] text-[19px] md:text-[21px] m-0 flex flex-wrap items-center gap-x-[18px] gap-y-1">
            {d.title}
            {connected && (
              <span className="inline-flex items-center justify-center bg-[#dff8ed] h-[28px] rounded-[14px] w-[98px] font-semibold text-[#008b63] text-[15px] leading-[22px]">Connected</span>
            )}
          </p>
          <p className="font-normal leading-[25px] text-[#52637d] text-[16px] md:text-[18px] m-0 mt-[8px]">{connected ? d.connectedBody : d.body}</p>
        </div>
        {connected ? (
          <button type="button" onClick={onManage} className="font-semibold leading-[26px] text-[#52637d] text-[18px] bg-transparent border-0 p-0 hover:text-[#101727] shrink-0 ml-[66px] sm:ml-0 sm:mr-[6px]">
            Manage
          </button>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            disabled={busy}
            className="shrink-0 ml-[66px] sm:ml-0 bg-white border border-[#bcc9df] h-[56px] min-w-[112px] px-3 rounded-[16px] font-bold text-[#171e2d] text-[18px] leading-[26px] hover:bg-[#f2f5fc] disabled:cursor-wait"
          >
            {busy ? "Connecting…" : "Connect"}
          </button>
        )}
      </div>
    </div>
  );
}

/* Figma frame 3:118 "step 2" */
export default function ConnectStep() {
  const router = useRouter();
  const [connected, setConnected] = useState<Source[]>([]);
  const [busy, setBusy] = useState<Source | null>(null);
  // Coming back from the insight step or the dashboard: show what's already connected
  useEffect(() => {
    const saved = store.get().sources;
    if (saved?.length) setConnected(saved);
  }, []);


  const connect = (id: Source) => {
    setBusy(id);
    setTimeout(() => {
      setConnected((c) => (c.includes(id) ? c : [...c, id]));
      setBusy(null);
    }, 1200);
  };
  const disconnect = (id: Source) => {
    if (window.confirm("Disconnect this data source?")) setConnected((c) => c.filter((x) => x !== id));
  };

  const n = connected.length;
  const next = () => {
    if (!n) return;
    store.setSources(connected);
    void saveSources(connected);
    router.push("/onboarding/loading");
  };

  return (
    <OnboardingShell
      step={2}
      started={connected.length > 0}
      progress={connected.length ? 62 : 28}
      progressLabel="Step 2 of 3 · about 2 min left"
      footer={
        <FooterRow
          left={<TextButton onClick={() => router.push("/onboarding/focus")}>Back</TextButton>}
          right={<PrimaryButton onClick={next} disabled={!n}>{n ? `Continue with ${n} source${n > 1 ? "s" : ""}` : "Continue"}</PrimaryButton>}
        />
      }
    >
      <StepHeading eyebrow="Step 2 of 3" title="Connect your first data source" sub="One source is enough. We detect your departments automatically." />
      <div className="flex flex-col gap-[14px] max-w-[1052px]">
        {SOURCES.map((d) => (
          <SourceRow
            key={d.id}
            d={d}
            connected={connected.includes(d.id)}
            busy={busy === d.id}
            onConnect={() => connect(d.id)}
            onManage={() => disconnect(d.id)}
          />
        ))}
      </div>

      <div className="bg-white rounded-[31px] mt-[46px] max-w-[1068px] px-[25px] py-[16px] pb-[22px]">
        <p className="font-bold leading-[28px] text-[#101727] text-[20px] m-0">What happens when you continue</p>
        <ol className="list-none m-0 p-0 mt-[10px] grid grid-cols-1 md:grid-cols-3 xl:grid-cols-[351px_388px_1fr] gap-x-4 xl:gap-x-0 gap-y-2">
          {["We import your data.", "We build your workspace.", "You see your first insight."].map((t, i) => (
            <li key={t} className="flex items-center gap-[12px] font-semibold text-[#101727] text-[17px] md:text-[18px] leading-[25px]">
              <span className="flex items-center justify-center size-[28px] rounded-full bg-[#101727] text-white font-bold text-[15.714px] shrink-0">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
        <p className="font-normal leading-[24px] text-[#52637d] text-[16px] md:text-[17px] m-0 mt-[10px]">
          About 2 minutes. You can leave and we will email you when its ready
        </p>
      </div>
    </OnboardingShell>
  );
}
