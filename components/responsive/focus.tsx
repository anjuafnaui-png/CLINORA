"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { CheckCircle, Icon } from "@/components/frame";
import { FooterRow, OnboardingShell, PrimaryButton, StepHeading, TextButton } from "@/components/sidebar";
import { store, type Focus } from "@/lib/store";
import { saveFocus, saveSources } from "@/lib/cloud";

type Option = { id: Focus; title: string; body: string; icon: ReactNode };

const OPTIONS: Option[] = [
  { id: "operational", title: "Operational visibility", body: "Find bottlenecks, overloaded rooms and idle capacity.", icon: <Icon src="cd1ca.svg" size={[50, 54]} /> },
  { id: "performance", title: "Performance visibility", body: "See which departments and doctors need attention.", icon: <Icon src="db56b.svg" size={[50, 54]} /> },
  {
    id: "financial",
    title: "Financial visibility",
    body: "Spot revenue leakage and what can be recovered.",
    icon: (
      <span className="relative inline-block bg-[#dcf7ec] h-[54px] w-[50px] rounded-[14px]">
        <span className="absolute font-medium leading-[34px] left-[17px] text-[#008b63] text-[26px] top-[10px]">₹</span>
      </span>
    ),
  },
  { id: "patient", title: "Patient experience", body: "Understand drop-offs, complaints, NPS and follow-ups.", icon: <Icon src="6c6f2.svg" size={[50, 54]} /> },
];

function FocusCard({ o, selected, onToggle }: { o: Option; selected: boolean; onToggle: () => void }) {
  return (
    <div className={`rounded-[29px] p-[5px] ${selected ? "bg-[#c5ebdd]" : ""}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        onClick={onToggle}
        className={`relative w-full min-h-[184px] bg-white rounded-[26px] text-left drop-shadow-[0px_6px_12px_rgba(41,61,102,0.04)] transition-colors ${
          selected ? "border-2 border-[#10c58a] p-[22px]" : "border border-[#e3e9f3] p-[23px] hover:border-[#bcc9df]"
        }`}
      >
        <span className="absolute right-[20px] top-[20px]">
          {selected ? <CheckCircle /> : <Icon src="14cfd.svg" size={[30, 30]} />}
        </span>
        <span className="block">{o.icon}</span>
        <span className="block font-bold leading-[28px] text-[#101727] text-[21px] mt-[20px] pr-[40px]">{o.title}</span>
        <span className="block font-normal leading-[25px] text-[#52637d] text-[17px] md:text-[18px] mt-[6px]">{o.body}</span>
      </button>
    </div>
  );
}

/* Figma frame 3:34 "step 1" */
export default function FocusStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<Focus[]>([]);


  const toggle = (id: Focus) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const next = () => {
    if (!selected.length) return;
    store.setFocus(selected);
    void saveFocus(selected);
    router.push("/onboarding/connect");
  };

  return (
    <OnboardingShell
      step={1}
      started={selected.length > 0}
      progress={selected.length ? 28 : 0}
      progressLabel="Step 1 of 3 · about 2 min left"
      footer={
        <FooterRow
          left={<TextButton onClick={() => { store.setSources(["appointments", "billing", "feedback"]); void saveSources(["appointments", "billing", "feedback"]); router.push("/onboarding/insight?demo=1"); }}>{`Skip  explore a demo hospital`}</TextButton>}
          right={<PrimaryButton onClick={next} disabled={!selected.length}>Continue</PrimaryButton>}
        />
      }
    >
      <StepHeading eyebrow="Welcome to Clinora · takes about 3 minutes" title="What should Clinora help you fix first?" sub="We use this to set your default dashboard and first insight." />
      <div role="group" aria-label="Focus areas" className="grid grid-cols-1 md:grid-cols-2 gap-x-[24px] gap-y-[11px] md:-ml-[5px] max-w-[1076px]">
        {OPTIONS.map((o) => (
          <FocusCard key={o.id} o={o} selected={selected.includes(o.id)} onToggle={() => toggle(o.id)} />
        ))}
      </div>
    </OnboardingShell>
  );
}
