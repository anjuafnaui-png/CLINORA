"use client";

import Link from "next/link";
import { AVATARS, DASH_PREVIEW, DEMO_HREF, HERO_BG } from "@/components/landing-parts";

/* Tablet/phone version of Figma frame 34:15 "hero final". */
export default function Landing() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-white">
      <img alt="" src={HERO_BG} className="absolute inset-0 w-full h-full object-cover opacity-[0.86] pointer-events-none" />

      <header className="relative z-10 bg-white border-b border-[#dce8f5] h-[72px] flex items-center justify-between px-4 sm:px-8">
        <Link href="/" className="font-bold text-[#101727] text-[22px] no-underline">CLINORA</Link>
        <div className="flex items-center gap-4">
          <Link href="/login" className="font-semibold text-[#1c1c1b] text-[15px] no-underline">Log in</Link>
          <a
            href={DEMO_HREF}
            className="h-[40px] px-4 rounded-[12px] bg-gradient-to-b from-[#383838] to-[#1b1b1b] flex items-center font-bold text-[#f3f3f1] text-[15px] no-underline"
          >
            Book a demo
          </a>
        </div>
      </header>

      <section className="relative z-10 px-4 sm:px-8 pt-10 pb-0 flex flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <div className="relative h-[34px] w-[118px] opacity-[0.88] shrink-0">
            {AVATARS.map((src, i) => (
              <img key={src} alt="" src={src} className="absolute top-0 size-[34px]" style={{ left: i * 28 }} />
            ))}
          </div>
          <p className="m-0 font-semibold text-[14px] sm:text-[16px] text-black tracking-[0.32px]">Trusted by 100+ Hospital Leaders</p>
        </div>

        <h1 className="mt-5 mb-0 font-semibold text-[42px] sm:text-[60px] leading-[1.05] text-[#101727]">
          Your entire hospital.
          <br />
          One clear view.
        </h1>
        <p className="mt-4 mb-0 max-w-[620px] font-medium text-[16px] leading-[26px] tracking-[0.3px] text-black">
          Connect revenue, operations and patient experience in one intelligent platform. Give every leadership decision a clearer picture.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Link href="/signup" className="h-[52px] px-6 rounded-[10px] bg-[#101722] flex items-center justify-center gap-2 font-bold text-[16px] text-white no-underline">
            Get started free
            <img alt="" src="/landing/arrow.svg" width={20} height={20} />
          </Link>
          <Link href="/login" className="h-[52px] px-6 rounded-[10px] bg-white border border-[#dce8f5] flex items-center justify-center font-semibold text-[16px] text-[#101727] no-underline">
            Explore the platform
          </Link>
        </div>

        <div className="mt-10 w-full max-w-[900px] rounded-[20px] bg-[rgba(0,0,0,0.03)] border border-white/70 backdrop-blur-[18px] p-3 pb-0 sm:p-5 sm:pb-0">
          <img alt="Clinora dashboard" src={DASH_PREVIEW} className="block w-full h-auto rounded-t-[12px]" />
        </div>
      </section>
      <div className="relative z-10 h-[60px] -mt-[60px] bg-gradient-to-b from-[rgba(223,232,247,0)] to-[#dfe8f7]" />
    </main>
  );
}
