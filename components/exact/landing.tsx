"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import { W, H } from "@/components/exact/frame";
import { AVATARS, DASH_PREVIEW, DEMO_HREF, HERO_BG, NAV } from "@/components/landing-parts";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* Figma frame 34:15 "hero final", scaled to fit the window like the other desktop screens. */
export default function Landing() {
  const [s, setS] = useState<number | null>(null);
  useIsoLayoutEffect(() => {
    // Whole frame always visible, no scrolling (same fit as the login page).
    const fit = () => setS(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const k = s ?? 1;

  return (
    <main className="fixed inset-0 overflow-hidden bg-white" style={{ opacity: s === null ? 0 : 1 }}>
      {/* one window-wide photo; header strip and bottom fade continue past the frame on wide windows */}
      <img alt="" src={HERO_BG} className="absolute inset-0 w-full h-full object-cover opacity-[0.86] pointer-events-none" />
      <div className="absolute left-0 right-0 top-0 bg-white border-b border-[#dce8f5]" style={{ height: 96 * k }} />
      <div className="absolute left-0 right-0 bg-gradient-to-b from-[rgba(223,232,247,0)] to-[#dfe8f7]" style={{ top: 949 * k, height: 79 * k }} />
      <div className="absolute left-0 right-0 bottom-0 bg-[#dfe8f7]" style={{ top: 1024 * k }} />

      <div className="relative mx-auto" style={{ width: W * k, height: H * k }}>
        <div data-frame="hero" className="absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width: W, height: H, transform: `scale(${k})` }}>
          {/* 34:2877 top bar */}
          <header className="absolute left-0 top-0 h-[96px] w-[1440px] bg-white border-b border-[#dce8f5]">
            <Link href="/" className="absolute left-[60px] top-[28px] font-bold leading-[1.25] text-[#101727] text-[26px] whitespace-nowrap no-underline">
              CLINORA
            </Link>
            {NAV.map((label, i) => (
              <span
                key={label}
                className="absolute top-[39px] font-semibold leading-[18.75px] text-[#1c1c1b] text-[15px] tracking-[0.15px] whitespace-nowrap"
                style={{ left: [453, 559, 671, 801][i] }}
              >
                {label}
              </span>
            ))}
            <Link href="/login" className="absolute left-[1110px] top-[39px] font-semibold leading-[18.75px] text-[#1c1c1b] text-[15px] tracking-[0.15px] no-underline hover:underline">
              Log in
            </Link>
            <a
              href={DEMO_HREF}
              className="absolute left-[1204px] top-[23px] h-[48px] w-[164px] rounded-[12px] bg-gradient-to-b from-[#383838] to-[#1b1b1b] flex items-center justify-center font-bold text-[#f3f3f1] text-[16px] tracking-[0.16px] no-underline hover:opacity-90"
            >
              Book a demo
            </a>
          </header>

          {/* 34:2909 trusted-by row */}
          <div className="absolute left-[541px] top-[146px] h-[39.34px] w-[136.351px] opacity-[0.88]">
            {AVATARS.map((src, i) => (
              <img key={src} alt="" src={src} className="absolute top-0 size-[39.34px]" style={{ left: [0, 32.34, 64.68, 97.01][i] }} />
            ))}
          </div>
          <p className="absolute left-[690px] top-[157px] m-0 font-semibold text-[16px] text-black tracking-[0.32px] whitespace-nowrap">
            Trusted by 100+ Hospital Leaders
          </p>

          {/* 34:2887 headline */}
          <h1 className="absolute left-[200px] top-[197px] w-[1040px] m-0 font-semibold text-[78px] leading-[1.05] text-[#101727] text-center">
            Your entire hospital.
            <br />
            One clear view.
          </h1>

          {/* 34:2888 sub-copy */}
          <p className="absolute left-[310px] top-[377px] w-[820px] m-0 font-medium text-[17px] leading-[28px] tracking-[0.34px] text-black text-center">
            Connect revenue, operations and patient experience in one intelligent platform.
            <br />
            Give every leadership decision a clearer picture.
          </p>

          {/* 34:2889 calls to action */}
          <Link
            href="/signup"
            className="absolute left-[520px] top-[451px] h-[52px] w-[184px] rounded-[10px] bg-[#101722] no-underline hover:opacity-90"
          >
            <span className="absolute left-[24px] top-[16px] w-[136px] font-bold leading-[20px] text-[16px] text-white tracking-[0.16px]">Get started free</span>
            <img alt="" src="/landing/arrow.svg" width={20} height={20} className="absolute left-[146px] top-[16px]" />
          </Link>
          <Link
            href="/login"
            className="absolute left-[716px] top-[451px] h-[52px] w-[204px] rounded-[10px] bg-white border border-[#dce8f5] flex items-center justify-center font-semibold leading-[20px] text-[#101727] text-[16px] tracking-[0.16px] no-underline hover:bg-[#f7faff]"
          >
            Explore the platform
          </Link>

          {/* 34:17 frosted tray + 34:18 dashboard preview */}
          <div className="absolute left-[91px] top-[547px] h-[477px] w-[1258px] rounded-[27.78px] bg-[rgba(0,0,0,0.03)] border border-white/70 backdrop-blur-[18px] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]" />
          <img alt="Clinora dashboard" src={DASH_PREVIEW} className="absolute left-[115px] top-[571px] h-[452px] w-[1209px] max-w-none rounded-t-[18px]" />

          {/* 34:2907 bottom fade */}
          <div className="absolute left-0 top-[949px] h-[79px] w-[1440px] bg-gradient-to-b from-[rgba(223,232,247,0)] to-[#dfe8f7]" />
        </div>
      </div>
    </main>
  );
}
