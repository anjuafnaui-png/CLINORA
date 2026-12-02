"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, HelpCard, Img, StepProgress, UserMenu, asset, useProfile } from "./frame";

const Saved = ({ circle, check, text }: { circle: [number, number]; check: [number, number]; text: [number, number] }) => (
  <>
    <p
      className="absolute font-medium leading-[24px] text-[#52637d] text-[17px] w-[126px] whitespace-pre-wrap m-0"
      style={{ left: text[0], top: text[1] }}
    >{`Progress saved          automatically`}</p>
    <Img src="68f4e.svg" className="size-[30px]" style={{ left: circle[0], top: circle[1] }} />
    <Check left={check[0]} top={check[1]} />
  </>
);

const Num = ({ n, top, active }: { n: number; top: number; active?: boolean }) => (
  <p
    className={`-translate-x-1/2 absolute font-medium leading-[25px] left-[53px] text-[16px] text-center w-[28px] m-0 ${active ? "text-white" : "text-[#52637d]"}`}
    style={{ top }}
  >
    {n}
  </p>
);

const Label = ({ text, top, state }: { text: string; top: number; state: "active" | "done" | "todo" }) => (
  <p
    className={`absolute leading-[26px] left-[80px] text-[18px] w-[174px] m-0 ${
      state === "active" ? "font-bold text-white" : state === "done" ? "font-medium text-[#101727]" : "font-medium text-[#52637d]"
    }`}
    style={{ top }}
  >
    {text}
  </p>
);

const ActiveBox = ({ top }: { top: number }) => (
  <div className="absolute bg-[#101727] h-[62px] left-[22px] rounded-[16px] w-[246px]" style={{ top }} />
);

/**
 * Connecting line between two steps: the dashed track from Figma, with a green
 * line that draws itself downwards when the step before it is reached.
 */
function Connector({ top, h, filled, delay = 0 }: { top: number; h: number; filled: boolean; delay?: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // Start from empty on mount so the line visibly animates in.
    const t = window.setTimeout(() => setOn(filled), 60);
    return () => window.clearTimeout(t);
  }, [filled]);
  return (
    <div className="absolute w-[2px]" style={{ left: 52, top, height: h }} aria-hidden>
      <div className="absolute inset-y-0 left-[0.5px] w-0 border-l border-dashed border-[#9ea5ac]" />
      <div
        className="absolute inset-y-0 left-0 w-[1.5px] rounded-full bg-[#10c58a] origin-top transition-transform ease-out"
        style={{ transform: `scaleY(${on ? 1 : 0})`, transitionDuration: "700ms", transitionDelay: `${on ? delay : 0}ms` }}
      />
    </div>
  );
}

/** Done / active / to-do marker in the 28px step circle (Figma assets). */
function Marker({ n, top, state }: { n: number; top: number; state: "active" | "done" | "todo" }) {
  if (state === "done") {
    return (
      <>
        <Img src="9d957.svg" className="left-[39px] size-[28px] animate-[pop_400ms_ease-out]" style={{ top }} />
        <Check left={48} top={top + 9} />
      </>
    );
  }
  return (
    <>
      <Img src={state === "active" ? "b5fbd.svg" : "891eb.svg"} className="left-[39px] size-[28px]" style={{ top }} />
      <Num n={n} top={top + 1} active={state === "active"} />
    </>
  );
}

/** Step list for the desktop rail; positions follow the Figma frames. */
export function Steps({ step, started }: { step: 1 | 2 | 3; started: boolean }) {
  const rows = [
    { n: 1, text: "Your focus", top: 149 },
    { n: 2, text: "Connect data", top: 219 },
    { n: 3, text: "First insight", top: 289 },
  ];
  const stateOf = (n: number) => (n < step ? "done" : n === step ? (started ? "active" : "todo") : "todo") as "active" | "done" | "todo";
  const activeRow = rows[step - 1];
  return (
    <>
      {/* Line 1→2 fills once step 1 has a choice (or is done); line 2→3 once step 2 is done. */}
      <Connector top={179} h={38} filled={step > 1 || started} />
      <Connector top={249} h={38} filled={step > 2} delay={step === 3 ? 500 : 0} />

      {/* Highlight for the current step: fades in, and only after a choice on step 1 */}
      <div
        className="absolute bg-[#101727] h-[62px] left-[22px] rounded-[16px] w-[246px] transition-opacity duration-300"
        style={{ top: activeRow.top - 17, opacity: stateOf(step) === "active" ? 1 : 0 }}
      />

      {rows.map((r) => (
        <div key={r.n}>
          <Marker n={r.n} top={r.top} state={stateOf(r.n)} />
          <Label text={r.text} top={r.top + 1} state={stateOf(r.n)} />
        </div>
      ))}

      {step === 1 && <Saved circle={[39, 359]} check={[48, 369]} text={[81, 360]} />}
      {step === 2 && <Saved circle={[32, 352]} check={[41, 361]} text={[75, 342]} />}
      {step === 3 && <Saved circle={[39, 370]} check={[48, 380]} text={[82, 360]} />}
    </>
  );
}

/** Compact step indicator for small screens. */
function MobileSteps({ step, started }: { step: 1 | 2 | 3; started: boolean }) {
  const names = ["Your focus", "Connect data", "First insight"];
  return (
    <ol className="flex items-center gap-[8px] m-0 p-0 list-none overflow-x-auto">
      {names.map((n, i) => {
        const s = i + 1;
        const state = s < step ? "done" : s === step && started ? "active" : "todo";
        return (
          <li
            key={n}
            className={`flex items-center gap-[8px] rounded-[14px] px-[10px] py-[6px] whitespace-nowrap text-[14px] leading-[20px] transition-colors duration-300 ${
              state === "active" ? "bg-[#101727] text-white font-bold" : state === "done" ? "text-[#101727] font-medium" : "text-[#52637d] font-medium"
            }`}
          >
            {state === "done" ? (
              <span className="relative size-[22px] shrink-0">
                <img alt="" src={asset("9d957.svg")} className="absolute inset-0 size-full" />
                <img alt="" src={asset("fba7f.svg")} className="absolute left-[5px] top-[6px] w-[12px] h-[10px]" />
              </span>
            ) : (
              <span
                className={`flex items-center justify-center size-[22px] rounded-full border-[1.5px] text-[12px] ${
                  state === "active" ? "border-[#9ba7b9] text-white" : "border-[#c4d0e3] text-[#52637d]"
                }`}
              >
                {s}
              </span>
            )}
            {n}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Onboarding page shell: a 290px rail on wide screens (as in Figma),
 * a compact top bar on tablets and phones, then the step content.
 */
export function OnboardingShell({
  step,
  started = true,
  progress,
  progressLabel,
  children,
  footer,
}: {
  step: 1 | 2 | 3;
  /** Step 1 only: false until the user has chosen something. */
  started?: boolean;
  progress: number;
  progressLabel: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  const firstName = useProfile().name.split(" ")[0] || "Serine";
  return (
    <div className="min-h-[var(--fit-h,100vh)] bg-[#edf2fc] lg:flex">
      <aside className="hidden lg:block sticky top-0 h-[var(--fit-h,100vh)] min-h-[640px] w-[290px] shrink-0 bg-white/97 border-r border-[#e3e9f3] overflow-hidden">
        <p className="absolute font-extrabold leading-[42px] left-[32px] text-[#101727] text-[34px] top-[40px] w-[225px] m-0">CLINORA</p>
        <Steps step={step} started={started} />
        <HelpCard firstName={firstName} className="left-[21px] bottom-[43px] [@media(max-height:760px)]:hidden" />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col min-h-[var(--fit-h,100vh)]">
        <div className="lg:hidden bg-white border-b border-[#e3e9f3] px-4 sm:px-6 pt-[14px] pb-[12px] flex flex-col gap-[12px]">
          <div className="flex items-center justify-between">
            <p className="font-extrabold text-[#101727] text-[24px] leading-[32px] m-0">CLINORA</p>
            <UserMenu />
          </div>
          <MobileSteps step={step} started={started} />
        </div>

        <div className="w-full max-w-[1164px] mx-auto flex-1 flex flex-col px-4 sm:px-6 lg:pl-[56px] lg:pr-[40px] pb-6 lg:pb-[42px]">
          <div className="flex items-start justify-between gap-6 pt-5 lg:pt-[31px]">
            <StepProgress pct={progress} label={progressLabel} />
            <div className="hidden lg:block pt-[1px]">
              <UserMenu />
            </div>
          </div>
          <div className="flex-1">{children}</div>
          <div className="pt-8 max-w-[1068px]">{footer}</div>
        </div>
      </div>
    </div>
  );
}

/** Dark primary button with the arrow icon (Continue / Go to Dashboard). */
export function PrimaryButton({ children, onClick, disabled, bg = "#101727" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; bg?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-[60px] rounded-[16px] border-0 px-[28px] flex items-center gap-[20px] font-bold text-[18px] leading-[26px] text-white hover:brightness-125 disabled:opacity-50 w-full sm:w-auto justify-center sm:justify-start"
      style={{ background: bg }}
    >
      <span className="whitespace-nowrap">{children}</span>
      <span className="relative inline-block h-[12px] w-[14px] shrink-0">
        <span className="absolute" style={{ inset: "-7.08% -6.07%" }}>
          <img alt="" src={asset("df81e.svg")} className="block size-full" />
        </span>
      </span>
    </button>
  );
}

export function TextButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-semibold leading-[26px] text-[#52637d] text-[18px] bg-transparent border-0 p-0 hover:text-[#101727] whitespace-pre-wrap"
    >
      {children}
    </button>
  );
}

export function FooterRow({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="flex flex-col-reverse sm:flex-row items-center sm:items-center justify-between gap-4 sm:pl-[8px]">
      <div>{left}</div>
      <div className="w-full sm:w-auto">{right}</div>
    </div>
  );
}

export function StepHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="mt-[30px] lg:mt-[42px] mb-[24px]">
      <p className="font-medium leading-[26px] text-[#52637d] text-[16px] md:text-[18px] m-0">{eyebrow}</p>
      <h1 className="font-bold text-[#101727] text-[30px] leading-[38px] md:text-[44px] md:leading-[54px] m-0 mt-[3px]">{title}</h1>
      <p className="font-normal text-[#52637d] text-[18px] leading-[26px] md:text-[22px] md:leading-[30px] m-0 mt-[6px]">{sub}</p>
    </div>
  );
}
