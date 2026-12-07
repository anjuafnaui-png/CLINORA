import type { CSSProperties } from "react";

const TEAM = ["/dash/43c1b.png", "/dash/87137.png", "/dash/3619f.png"];

/**
 * "Need a hand setting up?" card at the bottom of the onboarding sidebar,
 * drawn in the dashboard's design language: the AI panel gradient with soft
 * teal/blue glows, portrait stack + green live status (as in Top Doctors and the
 * assistant), a chat bubble like the Clinora Assistant, and the AI gradient button.
 * Same 246×205 footprint as the Figma card, so the sidebar layout is unchanged.
 */
export function SupportCard({ firstName, className = "", style }: { firstName: string; className?: string; style?: CSSProperties }) {
  return (
    <div
      role="complementary"
      aria-label="Setup support"
      className={`absolute h-[205px] w-[246px] overflow-clip rounded-[18px] border border-solid border-white bg-gradient-to-br from-[#f7faff] via-[#eaf3ff] to-[#eef0ff] shadow-[0px_10px_30px_0px_rgba(64,113,254,0.16)] ${className}`}
      style={style}
    >
      {/* glows + rings (decor) */}
      <span aria-hidden className="absolute -right-[46px] -top-[52px] size-[150px] rounded-full bg-[radial-gradient(circle,rgba(17,191,177,0.32)_0%,rgba(17,191,177,0)_70%)]" />
      <span aria-hidden className="absolute -left-[40px] -bottom-[70px] size-[170px] rounded-full bg-[radial-gradient(circle,rgba(64,113,254,0.22)_0%,rgba(64,113,254,0)_70%)]" />
      <span aria-hidden className="absolute -left-[34px] -top-[34px] size-[120px] rounded-full border border-solid border-[rgba(64,113,254,0.14)]" />
      <span aria-hidden className="absolute -left-[58px] -top-[58px] size-[168px] rounded-full border border-solid border-[rgba(64,113,254,0.08)]" />

      {/* team + status */}
      <div className="absolute left-[14px] right-[14px] top-[14px] flex items-center justify-between">
        <div className="flex items-center">
          {TEAM.map((src, i) => (
            <img
              key={src}
              alt=""
              src={src}
              className="size-[34px] rounded-full border-2 border-solid border-white bg-[#e5f0ff] object-cover shadow-[0_2px_6px_rgba(66,90,130,0.18)]"
              style={{ marginLeft: i ? -10 : 0, zIndex: 3 - i }}
            />
          ))}
          <span className="relative -ml-[10px] flex size-[34px] items-center justify-center rounded-full border-2 border-solid border-white bg-gradient-to-b from-[#11bfb1] via-[#4071fe] to-[#adb3ff] shadow-[0_2px_6px_rgba(66,90,130,0.18)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
              <rect x="3" y="13" width="4" height="6" rx="1.6" fill="white" />
              <rect x="17" y="13" width="4" height="6" rx="1.6" fill="white" />
            </svg>
          </span>
        </div>
        <span className="flex items-center gap-[5px] rounded-full bg-[#e2fbee] px-[8px] py-[4px] font-bold text-[11.5px] leading-none text-[#00a35d]">
          <span className="relative flex size-[6px]">
            <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-70 animate-ping" />
            <span className="relative size-[6px] rounded-full bg-[#15c977]" />
          </span>
          Online
        </span>
      </div>

      {/* message bubble */}
      <div className="absolute left-[14px] right-[14px] top-[60px] rounded-[14px] rounded-tl-[4px] bg-white px-[12px] pt-[9px] pb-[8px] shadow-[0px_4px_14px_0px_rgba(142,172,202,0.22)]">
        <p className="m-0 font-bold text-[14.5px] leading-[1.35] text-[#101727]">
          Hi {firstName}, need a hand setting up?
        </p>
        <p className="m-0 mt-[4px] font-medium text-[11.5px] leading-[1.3] text-[#52637d]">Clinora setup team · replies in ~2 min</p>
      </div>

      {/* CTA */}
      <a
        href="mailto:setup@clinora.app?subject=Book%20a%2015-min%20setup%20call"
        className="group absolute left-[14px] right-[14px] bottom-[14px] h-[42px] flex items-center gap-[8px] pl-[6px] pr-[12px] rounded-[12px] bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] no-underline shadow-[0_6px_16px_rgba(64,113,254,0.32)] hover:brightness-105"
      >
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[rgba(255,255,255,0.22)]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="white" strokeWidth="2" />
            <path d="M3.5 10h17M8 3v4M16 3v4" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <span className="flex-1 font-bold text-[13.5px] leading-none text-white whitespace-nowrap">Book a 15-min setup call</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="transition-transform group-hover:translate-x-[2px]">
          <path d="M4.5 2.5L8 6l-3.5 3.5" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  );
}
