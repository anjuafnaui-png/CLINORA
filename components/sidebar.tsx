"use client";

import type { ReactNode } from "react";
import { Check, HelpCard, Img, StepProgress, UserMenu, VLine, asset, useProfile } from "./frame";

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

/** Step list for the desktop rail; coordinates follow the Figma frames. */
function Steps({ step }: { step: 1 | 2 | 3 }) {
  if (step === 1) {
    return (
      <>
        <VLine src="74c64.svg" left={52} top={249} h={37} />
        <div className="absolute bg-[#101727] h-[62px] left-[22px] rounded-[16px] top-[132px] w-[246px]">
          <Img src="a9c20.svg" className="left-[17px] size-[28px] top-[17px]" />
          <p className="-translate-x-1/2 absolute font-medium leading-[25px] left-[31.5px] text-[16px] text-center text-white top-[18px] whitespace-nowrap m-0">1</p>
          <p className="absolute font-bold leading-[26px] left-[58px] text-[18px] text-white top-[18px] w-[174px] m-0">Your focus</p>
          <VLine src="d0db2.svg" left={29} top={65} h={20} />
        </div>
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[219px]" />
        <Num n={2} top={220} />
        <Label text="Connect data" top={220} state="todo" />
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[289px]" />
        <Num n={3} top={290} />
        <Label text="First insight" top={290} state="todo" />
        <Saved circle={[39, 359]} check={[48, 369]} text={[81, 360]} />
      </>
    );
  }
  if (step === 2) {
    return (
      <>
        <VLine src="59267.svg" left={50} top={179} h={21} />
        <VLine src="823e9.svg" left={52} top={267} h={20} />
        <Saved circle={[32, 352]} check={[41, 361]} text={[75, 342]} />
        <Img src="9d957.svg" className="left-[39px] size-[28px] top-[149px]" />
        <Check left={48} top={158} />
        <Label text="Your focus" top={150} state="done" />
        <ActiveBox top={202} />
        <Img src="b5fbd.svg" className="left-[39px] size-[28px] top-[219px]" />
        <Num n={2} top={220} active />
        <Label text="Connect data" top={220} state="active" />
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[289px]" />
        <Num n={3} top={290} />
        <Label text="First insight" top={290} state="todo" />
      </>
    );
  }
  return (
    <>
      <VLine src="13c6b.svg" left={51} top={177} h={40} />
      <VLine src="2dd25.svg" left={51} top={248} h={22} />
      <Saved circle={[39, 370]} check={[48, 380]} text={[82, 360]} />
      <Img src="9d957.svg" className="left-[39px] size-[28px] top-[149px]" />
      <Check left={48} top={158} />
      <Label text="Your focus" top={150} state="done" />
      <ActiveBox top={272} />
      <Img src="9d957.svg" className="left-[39px] size-[28px] top-[219px]" />
      <Check left={48} top={228} />
      <Label text="Connect data" top={220} state="done" />
      <Img src="b5fbd.svg" className="left-[39px] size-[28px] top-[289px]" />
      <Num n={3} top={290} active />
      <Label text="First insight" top={290} state="active" />
    </>
  );
}

/** Compact step indicator for small screens. */
function MobileSteps({ step }: { step: 1 | 2 | 3 }) {
  const names = ["Your focus", "Connect data", "First insight"];
  return (
    <ol className="flex items-center gap-[8px] m-0 p-0 list-none overflow-x-auto">
      {names.map((n, i) => {
        const s = i + 1;
        const state = s < step ? "done" : s === step ? "active" : "todo";
        return (
          <li
            key={n}
            className={`flex items-center gap-[8px] rounded-[14px] px-[10px] py-[6px] whitespace-nowrap text-[14px] leading-[20px] ${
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
  progress,
  progressLabel,
  children,
  footer,
}: {
  step: 1 | 2 | 3;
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
        <Steps step={step} />
        <HelpCard firstName={firstName} className="left-[21px] bottom-[43px] [@media(max-height:760px)]:hidden" />
      </aside>

      <div className="flex-1 min-w-0 flex flex-col min-h-[var(--fit-h,100vh)]">
        <div className="lg:hidden bg-white border-b border-[#e3e9f3] px-4 sm:px-6 pt-[14px] pb-[12px] flex flex-col gap-[12px]">
          <div className="flex items-center justify-between">
            <p className="font-extrabold text-[#101727] text-[24px] leading-[32px] m-0">CLINORA</p>
            <UserMenu />
          </div>
          <MobileSteps step={step} />
        </div>

        <div className="w-full flex-1 flex flex-col px-4 sm:px-6 lg:pl-[56px] lg:pr-[40px] pb-6 lg:pb-[42px]">
          <div className="flex items-start justify-between gap-6 pt-5 lg:pt-[31px]">
            <StepProgress pct={progress} label={progressLabel} />
            <div className="hidden lg:block pt-[1px]">
              <UserMenu />
            </div>
          </div>
          <div className="flex-1">{children}</div>
          <div className="pt-8">{footer}</div>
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
