"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { DEFAULT_PROFILE, store, type Profile } from "@/lib/store";

export const asset = (name: string) => `/figma/${name}`;

/** An image placed like the Figma export (box + optional bleed inset). */
export function Img({
  src,
  className = "",
  inset,
  style,
}: {
  src: string;
  className?: string;
  inset?: string;
  style?: CSSProperties;
}) {
  if (inset) {
    return (
      <div className={`absolute ${className}`} style={style}>
        <div className="absolute" style={{ inset }}>
          <img alt="" className="block max-w-none size-full" src={asset(src)} />
        </div>
      </div>
    );
  }
  return (
    <div className={`absolute ${className}`} style={style}>
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={asset(src)} />
    </div>
  );
}

/** Inline (flow) icon box of a fixed size. */
export function Icon({ src, size, className = "", inset }: { src: string; size: [number, number]; className?: string; inset?: string }) {
  return (
    <span className={`${className.includes("absolute") ? "" : "relative "}inline-block shrink-0 ${className}`} style={{ width: size[0], height: size[1] }}>
      {inset ? (
        <span className="absolute" style={{ inset }}>
          <img alt="" className="block max-w-none size-full" src={asset(src)} />
        </span>
      ) : (
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={asset(src)} />
      )}
    </span>
  );
}

/** Vertical connector line: Figma draws it as a horizontal line rotated 90°. */
export function VLine({ src, left, top, h }: { src: string; left: number; top: number; h: number }) {
  return (
    <div className="absolute flex items-center justify-center w-0" style={{ left, top, height: h }}>
      <div className="flex-none rotate-90">
        <div className="h-0 relative" style={{ width: h }}>
          <div className="absolute inset-[-1px_0_0_0]">
            <img alt="" className="block max-w-none size-full" src={asset(src)} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function useProfile(): Profile {
  const [p, setP] = useState<Profile>(DEFAULT_PROFILE);
  useEffect(() => {
    const saved = store.get().profile;
    if (saved?.name) setP({ ...DEFAULT_PROFILE, ...saved });
  }, []);
  return p;
}

/** Top bar used on login and sign-up (Figma nodes 3:29 / 3:383). */
export function MarketingHeader() {
  return (
    <header className="relative z-10 bg-white border-b border-[#dce8f5] h-[72px] md:h-[96px] flex items-center justify-between px-4 sm:px-[59px] md:pr-[71px]">
      <p className="font-extrabold leading-[1.25] text-[#101727] text-[22px] md:text-[26px] m-0">CLINORA</p>
      <a
        href="mailto:demo@clinora.app?subject=Book%20a%20demo"
        className="bg-[#101722] h-[40px] md:h-[48px] w-[132px] md:w-[164px] rounded-[12px] flex items-center justify-center font-bold text-[#f3f3f1] text-[15px] md:text-[16px] tracking-[0.16px] no-underline hover:opacity-90"
      >
        Book a demo
      </a>
    </header>
  );
}

/** Background photo used on login and sign-up. */
export function HeroBackground() {
  return <img alt="" src={asset("3551d.png")} className="fixed inset-0 w-full h-full object-cover pointer-events-none" />;
}

/** "Hi Serine, need a hand setting up?" card at the bottom of the sidebar. */
export function HelpCard({ firstName, className = "", style }: { firstName: string; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`absolute bg-[#f2f5fc] border border-[#e3e9f3] border-solid h-[205px] overflow-clip rounded-[22px] w-[246px] ${className}`}
      style={style}
    >
      <Img src="47731.svg" className="h-[80.061px] left-[-16px] top-[36.47px] w-[14.5px]" inset="-0.4% -2.65% -0.4% -3.45%" />
      <Img src="04c7a.svg" className="h-[125px] left-[-1.5px] top-[14px] w-[110.5px]" inset="-0.4% -0.45% -0.4% -0.35%" />
      <Img src="e397b.svg" className="left-[2px] size-[90px] top-[30px]" />
      <Img src="323c3.svg" className="left-[19px] size-[55px] top-[48px]" />
      <div className="absolute bg-white border border-[#e3e9f3] border-solid h-[85px] left-[92px] overflow-clip rounded-br-[16px] rounded-tl-[16px] rounded-tr-[16px] top-[25px] w-[142px]">
        <div className="absolute font-medium left-[13px] text-[#52637d] text-[16px] top-[8px] tracking-[0.32px] whitespace-nowrap">
          <p className="leading-[23px] m-0">Hi {firstName}, need</p>
          <p className="leading-[23px] m-0">a hand setting</p>
          <p className="leading-[23px] m-0">up? </p>
        </div>
      </div>
      <a
        href="mailto:setup@clinora.app?subject=Book%20a%2015-min%20setup%20call"
        className="absolute bg-white border border-[#1c69c8] border-solid h-[45px] left-[10px] overflow-clip rounded-[16px] top-[135px] w-[224px] no-underline hover:bg-[#f7faff]"
      >
        <span className="-translate-x-1/2 absolute font-bold h-[18px] leading-[18px] left-[calc(50%-7px)] text-[#263247] text-[16px] text-center top-[calc(50%-8.5px)] w-[184px]">
          Book a 15 - min setup call
        </span>
        <Img src="e0136.svg" className="-translate-y-1/2 left-[199px] size-[14px] top-[calc(50%+0.5px)]" />
      </a>
      <Img
        src="3f17f.svg"
        style={{ inset: "calc(31.71% - 0.37px) calc(76.63% + 0.53px) calc(58.05% + 0.16px) calc(15.45% - 0.69px)" }}
      />
      <Img src="04bec.svg" className="left-[62px] size-[12px] top-[86px]" />
    </div>
  );
}

/** Name, role, caret and portrait in the top-right of onboarding steps. */
export function UserMenu() {
  const p = useProfile();
  return (
    <div className="flex items-center gap-[8px] md:gap-[8px] shrink-0">
      <span className="relative size-[36px] md:size-[40px] rounded-full overflow-hidden shrink-0">
        <img alt="" src={asset("ffb49.png")} className="absolute inset-0 size-full" />
      </span>
      <span className="hidden sm:flex flex-col max-w-[142px]">
        <span className="font-bold leading-[25px] text-[#101727] text-[18px] whitespace-nowrap overflow-hidden text-ellipsis">{p.name}</span>
        <span className="font-medium leading-[23px] text-[#52637d] text-[17px]">{p.role}</span>
      </span>
      <Icon src="84d4b.svg" size={[12, 6]} inset="-14.17% -7.08%" className="ml-[4px] mt-[4px]" />
    </div>
  );
}

/** Progress label + bar at the top of each onboarding step. */
export function StepProgress({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="flex-1 min-w-0 max-w-[743px]">
      <p className="font-semibold leading-[24px] text-[#52637d] text-[15px] md:text-[17px] m-0 mb-[12px]">{label}</p>
      <div className="relative h-[9px] w-full rounded-[5px] bg-[#e5ebf4] overflow-hidden">
        <div className="absolute inset-y-0 left-0 bg-[#10c58a] rounded-[5px] transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export const Check = ({ left, top }: { left: number; top: number }) => (
  <Img src="fba7f.svg" className="h-[9px] w-[11px]" style={{ left, top }} inset="-10% -8.18%" />
);

/** Green circle with a check mark (30px or 28px), used in flow layouts. */
export function CheckCircle({ size = 30, src = "68f4e.svg" }: { size?: number; src?: string }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <img alt="" src={asset(src)} className="absolute inset-0 size-full" />
      <span className="absolute h-[9px] w-[11px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute" style={{ inset: "-10% -8.18%" }}>
          <img alt="" src={asset("fba7f.svg")} className="block size-full" />
        </span>
      </span>
    </span>
  );
}
