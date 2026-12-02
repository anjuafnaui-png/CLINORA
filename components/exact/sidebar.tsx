"use client";

import { Steps } from "@/components/sidebar";
import { HelpCard, useProfile } from "./frame";

/**
 * Left rail of the onboarding frames (Figma nodes 3:35 / 3:119 / 3:412),
 * drawn at design coordinates inside the 1440×1024 canvas.
 * `started` = false keeps the current step un-highlighted until the user acts.
 */
export function Sidebar({ step, started = true }: { step: 1 | 2 | 3; started?: boolean }) {
  const firstName = useProfile().name.split(" ")[0] || "Serine";
  return (
    <>
      <div className="absolute bg-white h-[1024px] left-0 top-0 w-[290px]" />
      {/* Figma: step 1 rail is offset 6px left, step 3 rail 4px up */}
      <HelpCard firstName={firstName} left={step === 1 ? 15 : 21} top={step === 3 ? 772 : 776} />
      <div className="absolute bg-[#e3e9f3] h-[1024px] left-[289px] top-0 w-px" />
      <p className="absolute font-extrabold leading-[42px] left-[32px] text-[#101727] text-[34px] top-[40px] w-[225px] m-0">CLINORA</p>
      <Steps step={step} started={started} />
    </>
  );
}
