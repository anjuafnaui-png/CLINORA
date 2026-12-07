"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Canvas, Check, Img, StepProgress, UserMenu } from "@/components/exact/frame";
import { Sidebar } from "@/components/exact/sidebar";
import { store, type Focus } from "@/lib/store";
import { saveFocus, saveSources } from "@/lib/cloud";

type Option = { id: Focus; title: string; body: string; left: number; top: number; icon: ReactNode };

const OPTIONS: Option[] = [
  {
    id: "operational",
    title: "Operational visibility",
    body: "Find bottlenecks, overloaded rooms and idle capacity.",
    left: 330,
    top: 275,
    icon: <Img src="cd1ca.svg" className="h-[54px] left-0 top-0 w-[50px]" />,
  },
  {
    id: "performance",
    title: "Performance visibility",
    body: "See which departments and doctors need attention.",
    left: 880,
    top: 275,
    icon: <Img src="db56b.svg" className="h-[54px] left-0 top-0 w-[50px]" />,
  },
  {
    id: "financial",
    title: "Financial visibility",
    body: "Spot revenue leakage and what can be recovered.",
    left: 330,
    top: 485,
    icon: (
      <div className="absolute bg-[#dcf7ec] h-[54px] left-0 rounded-[14px] top-0 w-[50px]">
        <p className="absolute font-medium leading-[34px] left-[17px] text-[#008b63] text-[26px] top-[10px] w-[26px] m-0">₹</p>
      </div>
    ),
  },
  {
    id: "patient",
    title: "Patient experience",
    body: "Understand drop-offs, complaints, NPS and follow-ups.",
    left: 880,
    top: 480,
    icon: <Img src="6c6f2.svg" className="h-[54px] left-0 top-0 w-[50px]" />,
  },
];

function FocusCard({ o, selected, onToggle }: { o: Option; selected: boolean; onToggle: () => void }) {
  const pad = selected ? 24 : 25; // selected cards use a 2px border, others 1px (as in Figma)
  return (
    <>
      {selected && (
        <div
          aria-hidden
          className="absolute border-[5px] border-[#c5ebdd] border-solid rounded-[29px] pointer-events-none"
          style={{ left: o.left - 5, top: o.top - 5, width: 526, height: 194 }}
        />
      )}
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        onClick={onToggle}
        className={`absolute bg-white border-solid drop-shadow-[0px_6px_12px_rgba(41,61,102,0.04)] h-[184px] opacity-97 rounded-[26px] w-[516px] p-0 text-left transition-colors ${
          selected ? "border-2 border-[#10c58a]" : "border border-[#e3e9f3] hover:border-[#bcc9df]"
        }`}
        style={{ left: o.left, top: o.top }}
      >
        <div className="absolute h-[54px] w-[50px]" style={{ left: pad, top: pad }}>
          {o.icon}
        </div>
        {selected ? (
          <>
            <Img src="68f4e.svg" className="left-[464px] size-[30px] top-[20px]" />
            <Check left={473} top={30} />
          </>
        ) : (
          <Img src="14cfd.svg" className="left-[465px] size-[30px] top-[21px]" />
        )}
        <span className="absolute font-bold leading-[28px] text-[#101727] text-[21px] w-[462px]" style={{ left: pad, top: pad + 74 }}>
          {o.title}
        </span>
        <span className="absolute font-normal leading-[25px] text-[#52637d] text-[18px] w-[464px]" style={{ left: pad, top: pad + 108 }}>
          {o.body}
        </span>
      </button>
    </>
  );
}

/* Figma frame 3:34 "step 1" */
export default function FocusStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<Focus[]>([]);


  const toggle = (id: Focus) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const next = () => {
    if (!selected.length) return;
    store.setFocus(selected);
    void saveFocus(selected);
    router.push("/onboarding/connect");
  };

  return (
    <Canvas name="step 1" sidebar={<Sidebar step={1} started={selected.length > 0} />} profile={<UserMenu portraitLeft={1198} />}>
      <div className="bg-[#edf2fc] relative size-full">
        <StepProgress left={343} fill={selected.length ? 209 : 0} label="Step 1 of 3 · about 2 min left" />

        <p className="absolute font-medium leading-[26px] left-[330px] text-[#52637d] text-[18px] top-[132px] w-[850px] m-0">
          Welcome to Clinora · takes about 3 minutes
        </p>
        <h1 className="absolute font-bold leading-[54px] left-[330px] text-[#101727] text-[44px] top-[162px] w-[1050px] m-0">
          What should Clinora help you fix first?
        </h1>
        <p className="absolute font-normal leading-[30px] left-[330px] text-[#52637d] text-[22px] top-[224px] w-[1050px] m-0">
          We use this to set your default dashboard and first insight.
        </p>

        <div role="group" aria-label="Focus areas">
          {OPTIONS.map((o) => (
            <FocusCard key={o.id} o={o} selected={selected.includes(o.id)} onToggle={() => toggle(o.id)} />
          ))}
        </div>

        <button
          type="button"
          onClick={() => { store.setSources(["appointments", "billing", "feedback"]); void saveSources(["appointments", "billing", "feedback"]); router.push("/onboarding/insight?demo=1"); }}
          className="absolute font-semibold leading-[26px] left-[374px] text-[#52637d] text-[18px] top-[946px] w-[252px] whitespace-pre-wrap bg-transparent border-0 p-0 text-left hover:text-[#101727]"
        >{`Skip  explore a demo hospital`}</button>

        <button
          type="button"
          onClick={next}
          disabled={!selected.length}
          className="absolute bg-[#101727] h-[60px] left-[1232px] rounded-[16px] top-[922px] w-[168px] border-0 p-0 text-left hover:bg-[#1d242f] disabled:bg-[#90949b]"
        >
          <span className="absolute font-bold leading-[26px] left-[28px] text-[18px] text-white top-[17px] w-[100px]">Continue</span>
          <Img src="df81e.svg" className="h-[12px] left-[128px] top-[24px] w-[14px]" inset="-7.08% -6.07%" />
        </button>
      </div>
    </Canvas>
  );
}
