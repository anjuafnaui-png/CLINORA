"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Canvas, Img, StepProgress, UserMenu } from "@/components/exact/frame";
import { Sidebar } from "@/components/exact/sidebar";
import { store, type Source } from "@/lib/store";
import { saveSources } from "@/lib/cloud";

type Def = { id: Source; title: string; body: string; connectedBody: string; icon: string };

const SOURCES: Def[] = [
  {
    id: "appointments",
    title: "Appointments & OPD",
    body: "Unlocks waiting time, slot utilisation and demand pressure.",
    connectedBody: "1,284 consultations · 7 departments found",
    icon: "cb383.svg",
  },
  {
    id: "billing",
    title: "Billing & revenue",
    body: "Unlocks department revenue and recoverable revenue.",
    connectedBody: "Department revenue and recoverable revenue unlocked",
    icon: "bafea.svg",
  },
  {
    id: "feedback",
    title: "Patient feedback",
    body: "Unlocks NPS, reviews and follow up tracking.",
    connectedBody: "NPS, reviews and follow up tracking unlocked",
    icon: "09245.svg",
  },
];

const Pill = () => (
  <span className="relative inline-block bg-[#dff8ed] h-[28px] rounded-[14px] w-[98px] ml-[18px] align-top">
    <span className="absolute inset-0 font-semibold leading-[22px] text-[#008b63] text-[15px] text-center pt-[3px]">Connected</span>
  </span>
);

function ConnectedRow({ d, top, onManage }: { d: Def; top: number; onManage: () => void }) {
  return (
    <>
      <Img src="ef55e.svg" className="h-[124.5px] left-[337px] w-[1060px] pointer-events-none" style={{ top: top - 4 }} />
      <div className="absolute bg-white border-2 border-[#10c58a] border-solid h-[116px] left-[341px] opacity-97 rounded-[26px] w-[1052px]" style={{ top }}>
        <Img src={d.icon} className="h-[56px] left-[24px] top-[28px] w-[50px]" />
        <p className="absolute font-bold leading-[28px] left-[90px] text-[#101727] text-[21px] top-[24px] whitespace-nowrap m-0">
          {d.title}
          <Pill />
        </p>
        <p className="absolute font-normal leading-[25px] left-[90px] text-[#52637d] text-[18px] top-[62px] w-[760px] m-0">{d.connectedBody}</p>
        <button
          type="button"
          onClick={onManage}
          className="absolute font-semibold leading-[26px] left-[952px] text-[#52637d] text-[18px] top-[43px] w-[72px] bg-transparent border-0 p-0 text-left hover:text-[#101727]"
        >
          Manage
        </button>
      </div>
    </>
  );
}

function IdleRow({ d, top, busy, onConnect }: { d: Def; top: number; busy: boolean; onConnect: () => void }) {
  return (
    <div className="absolute bg-white border border-[#e3e9f3] border-solid h-[108px] left-[346px] opacity-97 rounded-[26px] w-[1052px]" style={{ top }}>
      <Img src={d.icon} className="h-[56px] left-[25px] top-[25px] w-[50px]" />
      <p className="absolute font-bold leading-[28px] left-[91px] text-[#101727] text-[21px] top-[24px] w-[760px] m-0">{d.title}</p>
      <p className="absolute font-normal leading-[25px] left-[91px] text-[#52637d] text-[18px] top-[58px] w-[760px] m-0">{d.body}</p>
      <button
        type="button"
        onClick={onConnect}
        disabled={busy}
        className="absolute bg-white border border-[#bcc9df] border-solid h-[56px] left-[915px] rounded-[16px] top-[25px] w-[112px] p-0 hover:bg-[#f2f5fc] disabled:cursor-wait"
      >
        <span className="-translate-x-1/2 absolute font-bold leading-[26px] left-[55px] text-[#171e2d] text-[18px] text-center top-[14px] w-[112px]">
          {busy ? "Connecting…" : "Connect"}
        </span>
      </button>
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

  // Rows keep the Figma rhythm: first card at 258, then 134 / 126px steps.
  const tops = [258, 392, 518];
  const n = connected.length;

  const next = () => {
    if (!n) return;
    store.setSources(connected);
    void saveSources(connected);
    router.push("/onboarding/loading");
  };

  return (
    <Canvas name="step 2" sidebar={<Sidebar step={2} started={connected.length > 0} />} profile={<UserMenu portraitLeft={1206} />}>
      <div className="bg-[#edf2fc] relative size-full">

        <p className="absolute font-medium leading-[26px] left-[346px] text-[#52637d] text-[18px] top-[118px] w-[850px] m-0">Step 2 of 3</p>
        <h1 className="absolute font-bold leading-[54px] left-[346px] text-[#101727] text-[44px] top-[147px] w-[1050px] m-0">
          Connect your first data source
        </h1>
        <p className="absolute font-normal leading-[30px] left-[346px] text-[#52637d] text-[22px] top-[208px] w-[1050px] m-0">
          One source is enough. We detect your departments automatically.
        </p>

        {SOURCES.map((d, i) =>
          connected.includes(d.id) ? (
            <ConnectedRow key={d.id} d={d} top={tops[i] - (i ? 4 : 0)} onManage={() => disconnect(d.id)} />
          ) : (
            <IdleRow key={d.id} d={d} top={tops[i]} busy={busy === d.id} onConnect={() => connect(d.id)} />
          ),
        )}

        <div className="absolute bg-white h-[138px] left-[346px] overflow-clip rounded-[31px] top-[672px] w-[1068px]">
          <p className="absolute font-bold leading-[28px] left-[25px] text-[#101727] text-[20px] top-[16px] whitespace-nowrap m-0">
            What happens when you continue
          </p>
          <p className="absolute font-semibold leading-[25px] left-[65px] text-[#101727] text-[18px] top-[55px] whitespace-nowrap m-0">We import your data.</p>
          <p className="absolute font-semibold leading-[25px] left-[416px] text-[#101727] text-[18px] top-[57px] w-[212px] m-0">We build your workspace.</p>
          <p className="absolute font-semibold leading-[25px] left-[804px] text-[#101727] text-[18px] top-[57px] w-[212px] m-0">You see your first insight.</p>
          <p className="absolute font-normal leading-[24px] left-[25px] text-[#52637d] text-[17px] top-[91px] whitespace-nowrap m-0">
            About 2 minutes. You can leave and we will email you when its ready
          </p>
          <Img src="4c3ab.svg" className="left-[25px] size-[28px] top-[52px]" />
          <p className="absolute font-bold leading-[22px] left-[36px] text-[15.714px] text-white top-[54px] whitespace-nowrap m-0">1</p>
          <Img src="4c3ab.svg" className="left-[376px] size-[28px] top-[55px]" />
          <p className="absolute font-bold leading-[22px] left-[386px] text-[15.714px] text-white top-[57px] whitespace-nowrap m-0">2</p>
          <Img src="4c3ab.svg" className="left-[764px] size-[28px] top-[55px]" />
          <p className="absolute font-bold leading-[22px] left-[774px] text-[15.714px] text-white top-[57px] whitespace-nowrap m-0">3</p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/onboarding/focus")}
          className="absolute font-semibold leading-[26px] left-[354px] text-[#52637d] text-[18px] top-[944px] bg-transparent border-0 p-0 text-left hover:text-[#101727]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!n}
          className="absolute bg-[#101727] h-[60px] left-[1126px] rounded-[16px] top-[922px] w-[274px] border-0 p-0 text-left hover:bg-[#1d242f] disabled:bg-[#90949b]"
        >
          <span className="absolute font-bold leading-[26px] left-[28px] text-[18px] text-white top-[17px] w-[220px]">
            {n ? `Continue with ${n} source${n > 1 ? "s" : ""}` : "Continue"}
          </span>
          <Img src="df81e.svg" className="h-[12px] left-[234px] top-[24px] w-[14px]" inset="-7.08% -6.07%" />
        </button>
        <StepProgress left={348} fill={connected.length ? 462 : 209} label="Step 2 of 3 · about 2 min left" />
      </div>
    </Canvas>
  );
}
