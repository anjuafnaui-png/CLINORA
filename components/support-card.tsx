import type { CSSProperties } from "react";

/**
 * "Need a hand setting up?" card at the bottom of the onboarding sidebar.
 * Drawn in the dashboard's design language so onboarding and dashboard feel like
 * one product: the AI panel gradient (#f7faff → #eaf3ff → #f5faff) with a white
 * border, 16px radius and soft blue shadow, a 40px icon tile, the green "live" dot,
 * ink #101727 / slate #52637d type, and the AI gradient button (#11bfb1 → #4071fe → #adb3ff).
 * Same 246×205 footprint as the Figma card, so the sidebar layout is unchanged.
 */
export function SupportCard({ firstName, className = "", style }: { firstName: string; className?: string; style?: CSSProperties }) {
  return (
    <div
      role="complementary"
      aria-label="Setup support"
      className={`absolute h-[205px] w-[246px] overflow-clip rounded-[16px] border border-solid border-white bg-gradient-to-b from-[#f7faff] via-[#eaf3ff] via-[65%] to-[#f5faff] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.18)] ${className}`}
      style={style}
    >
      {/* header: support tile + status */}
      <div className="absolute left-[16px] right-[16px] top-[16px] flex items-center gap-[12px]">
        <span className="relative flex shrink-0 items-center justify-center size-[40px] rounded-[10px] bg-white border border-solid border-[#dce8f5]">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="#4071fe" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="3" y="13" width="4" height="6" rx="1.6" stroke="#4071fe" strokeWidth="1.8" />
            <rect x="17" y="13" width="4" height="6" rx="1.6" stroke="#4071fe" strokeWidth="1.8" />
            <path d="M19 19c0 1.5-1.6 2.5-4 2.5h-2" stroke="#4071fe" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="absolute -right-[3px] -bottom-[3px] size-[11px] rounded-full bg-[#15c977] border-2 border-solid border-white" />
        </span>
        <span className="min-w-0">
          <span className="block font-bold text-[16px] leading-[1.25] text-[#101727]">Setup support</span>
          <span className="mt-[3px] flex items-center gap-[6px] font-medium text-[12.5px] leading-[1.25] text-[#52637d] whitespace-nowrap">
            <span className="relative flex size-[7px]">
              <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
              <span className="relative size-[7px] rounded-full bg-[#15c977]" />
            </span>
            Online · replies in 2 min
          </span>
        </span>
      </div>

      <div className="absolute left-[16px] right-[16px] top-[68px] h-px bg-[#dce8f5]" />

      <p className="absolute left-[16px] right-[16px] top-[80px] m-0 font-semibold text-[15px] leading-[1.4] text-[#101727] [text-wrap:balance]">
        Hi {firstName}, need a hand setting up?
      </p>

      <a
        href="mailto:setup@clinora.app?subject=Book%20a%2015-min%20setup%20call"
        className="absolute left-[16px] right-[16px] top-[149px] h-[40px] flex items-center justify-center gap-[8px] rounded-[12px] bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] font-bold text-[14px] text-white no-underline hover:brightness-105"
      >
        Book a 15-min setup call
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="M4.5 2.5L8 6l-3.5 3.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  );
}
