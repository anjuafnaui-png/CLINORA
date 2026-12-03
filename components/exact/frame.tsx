"use client";

import { useEffect, useLayoutEffect, useState, type CSSProperties, type ReactNode } from "react";
import { DEFAULT_PROFILE, store, type Profile } from "@/lib/store";

export const W = 1440;
export const H = 1024;
export const asset = (name: string) => `/figma/${name}`;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Renders a 1440×1024 Figma frame at its exact design size and scales it
 * uniformly to fit the window (no scrolling, no distortion).
 *
 * The space the frame doesn't cover is filled with the frame's own surfaces:
 * - "app": sidebar stays flush left (white rail continues), rest is the page background
 * - "marketing": frame is centred over a full-bleed photo with a full-width header strip
 */
export function Canvas({
  children,
  name,
  variant = "app",
  sidebar,
  profile,
  layout = {},
}: {
  children: ReactNode;
  name: string;
  variant?: "app" | "marketing";
  /** Frame geometry for app screens (defaults: onboarding frames). */
  layout?: { h?: number; rail?: number; profileW?: number; profileH?: number; bg?: string; railBg?: string; railBorder?: string; scrollWhenNarrow?: boolean };
  /** App screens: the 290px rail, kept flush left while the content is centred beside it. */
  sidebar?: ReactNode;
  /** App screens: the profile menu, kept at the top-right corner of the window. */
  profile?: ReactNode;
}) {
  const [box, setBox] = useState<{ s: number; vw: number } | null>(null);

  useIsoLayoutEffect(() => {
    const fit = () => {
      const vw = window.innerWidth;
      // Narrow screens (when allowed): fit the width and let the page scroll, so text stays readable.
      const narrow = !!layout.scrollWhenNarrow && vw < 1024;
      setBox({ s: narrow ? vw / W : Math.min(vw / W, window.innerHeight / (layout.h ?? H)), vw });
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [layout.h, layout.scrollWhenNarrow]);

  const s = box?.s ?? 1;
  const vw = box?.vw ?? W;
  const hidden = { opacity: box === null ? 0 : 1 };

  if (variant === "marketing") {
    return (
      <main className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#edf2fc]" style={hidden}>
        <img alt="" src={asset("3551d.png")} className="absolute inset-0 w-full h-full object-cover pointer-events-none" />
        <div className="absolute left-0 right-0 top-0 bg-white border-b border-[#dce8f5]" style={{ height: 96 * s }} />
        <div style={{ width: W * s, height: H * s }} className="relative shrink-0">
          <div data-frame={name} className="absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width: W, height: H, transform: `scale(${s})` }}>
            {children}
          </div>
        </div>
      </main>
    );
  }

  // App screens: rail (design x 0–290) flush left; content (design x 290–1440) centred in the rest.
  const FH = layout.h ?? H;
  const RAIL = layout.rail ?? 290;
  const PROFILE = layout.profileW ?? 250;
  const PH = layout.profileH ?? 96;
  const free = vw - RAIL * s - (W - RAIL) * s;
  const shift = Math.max(0, free / 2); // extra space split evenly left/right of the content
  return (
    <main
      className={`fixed inset-0 ${layout.scrollWhenNarrow && vw < 1024 ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden"}`}
      style={{ ...hidden, background: layout.bg ?? "#edf2fc" }}
    >
      <div
        className="absolute left-0 top-0 border-r"
        style={{ width: RAIL * s, minHeight: "100%", height: FH * s, background: layout.railBg ?? "#ffffff", borderColor: layout.railBorder ?? "#e3e9f3" }}
      />
      <div className="absolute top-0" style={{ left: shift, width: W * s, height: FH * s }}>
        <div data-frame={name} className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: FH, transform: `scale(${s})` }}>
          {children}
        </div>
      </div>
      {profile && (
        // Design x 1190–1440 (profile block + its 36px right margin), pinned to the window's right edge
        <div className="absolute right-0 top-0 pointer-events-none z-20" style={{ width: PROFILE * s, height: PH * s }}>
          <div className="absolute top-0 origin-top-left pointer-events-none" style={{ left: -(W - PROFILE) * s, width: W, height: PH, transform: `scale(${s})` }}>
            {profile}
          </div>
        </div>
      )}
      {sidebar && (
        <div className="absolute left-0 top-0 overflow-hidden" style={{ width: RAIL * s, height: FH * s }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: RAIL, height: FH, transform: `scale(${s})` }}>
            {sidebar}
          </div>
        </div>
      )}
    </main>
  );
}

/** An image placed exactly like the Figma export (absolute box + optional bleed inset). */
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
export function MarketingHeader({ onDemo }: { onDemo?: () => void }) {
  return (
    <div className="absolute bg-white border-[#dce8f5] border-b border-solid h-[96px] left-[-1px] overflow-clip top-0 w-[1440px]">
      <button
        type="button"
        onClick={onDemo}
        className="absolute bg-[#101722] h-[48px] left-[1204px] overflow-clip rounded-[12px] top-[23px] w-[164px] border-0 p-0 hover:opacity-90"
      >
        <span className="-translate-x-1/2 absolute font-bold leading-[20px] left-1/2 text-[#f3f3f1] text-[16px] text-center top-[calc(50%-10px)] tracking-[0.16px] w-[164px]">
          Book a demo
        </span>
      </button>
      <div className="absolute h-[36px] left-[44px] overflow-clip top-[28px] w-[200px]">
        <p className="absolute font-extrabold leading-[1.25] left-[16px] text-[#101727] text-[26px] top-0 whitespace-nowrap m-0">
          CLINORA
        </p>
      </div>
    </div>
  );
}

/** "Hi Serine, need a hand setting up?" card at the bottom of the sidebar. */
export function HelpCard({ left = 21, top = 776, firstName }: { left?: number; top?: number; firstName: string }) {
  return (
    <div
      className="absolute bg-[#f2f5fc] border border-[#e3e9f3] border-solid h-[205px] overflow-clip rounded-[22px] w-[246px]"
      style={{ left, top }}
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
        className=""
        style={{ inset: "calc(31.71% - 0.37px) calc(76.63% + 0.53px) calc(58.05% + 0.16px) calc(15.45% - 0.69px)" }}
      />
      <Img src="04bec.svg" className="left-[62px] size-[12px] top-[86px]" />
    </div>
  );
}

/** Name, role, caret and portrait in the top-right of onboarding steps. */
export function UserMenu({ portraitLeft, nameLeft = 1254 }: { portraitLeft: number; nameLeft?: number }) {
  const p = useProfile();
  return (
    <>
      <p className="absolute font-bold leading-[25px] text-[#101727] text-[18px] top-[30px] w-[142px] m-0 whitespace-nowrap overflow-hidden text-ellipsis" style={{ left: nameLeft }}>
        {p.name}
      </p>
      <p className="absolute font-medium leading-[23px] text-[#52637d] text-[17px] top-[55px] w-[130px] m-0" style={{ left: nameLeft }}>
        {p.role}
      </p>
      <Img src="84d4b.svg" className="h-[6px] left-[calc(100%-48px)] top-[52px] w-[12px]" inset="-14.17% -7.08%" />
      <Img src="ffb49.png" className="size-[40px] top-[32px] rounded-full overflow-hidden" style={{ left: portraitLeft }} />
    </>
  );
}

/** Progress label + bar at the top of each onboarding step. */
export function StepProgress({ left, fill, label }: { left: number; fill: number; label: string }) {
  return (
    <>
      <div className="absolute h-[9px] top-[67px] w-[743px]" style={{ left }}>
        <div className="absolute bg-[#e5ebf4] h-[9px] left-0 rounded-[5px] top-0 w-[749px]" />
        <div
          className="absolute bg-[#10c58a] h-[9px] left-0 rounded-[5px] top-0 transition-[width] duration-700"
          style={{ width: fill }}
        />
      </div>
      <p className="absolute font-semibold leading-[24px] text-[#52637d] text-[17px] top-[31px] w-[235px] m-0" style={{ left }}>
        {label}
      </p>
    </>
  );
}

export const Check = ({ left, top }: { left: number; top: number }) => (
  <Img src="fba7f.svg" className="h-[9px] w-[11px]" style={{ left, top }} inset="-10% -8.18%" />
);
