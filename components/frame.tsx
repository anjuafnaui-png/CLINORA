"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { DEFAULT_PROFILE, store, type Profile } from "@/lib/store";
import { SupportCard } from "@/components/support-card";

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
      <a href="/" className="font-extrabold leading-[1.25] text-[#101727] text-[22px] md:text-[26px] m-0 no-underline">CLINORA</a>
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

/** "Need a hand setting up?" card at the bottom of the sidebar (dashboard styling, see support-card.tsx). */
export function HelpCard({ firstName, className = "", style }: { firstName: string; className?: string; style?: CSSProperties }) {
  return <SupportCard firstName={firstName} className={className} style={style} />;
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
