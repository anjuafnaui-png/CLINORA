"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const W = 1440; // Figma frame width
const H = 892; // frame height: Figma 1008, vertical rhythm tightened so type renders larger

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Dashboard page shell — no scrolling.
 * The 1008px-tall Figma frame is scaled to fit the window height (and width on
 * narrow windows). Extra width is handed to the layout as a wider design canvas
 * (`wd`, in design px ≥ 1440), so panels widen instead of leaving side gaps.
 * Phones/tablets (< 1024px) fit the width and scroll, since the design is desktop-only.
 */
export function DashShell({ children }: { children: (wd: number) => ReactNode }) {
  const [box, setBox] = useState<{ vw: number; vh: number } | null>(null);
  const ref = useRef<HTMLElement>(null);

  useIso(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setBox({ vw: el.clientWidth, vh: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const vw = box?.vw ?? W;
  const vh = box?.vh ?? H;
  const narrow = vw < 1024;
  const s = narrow ? vw / W : Math.min(vw / W, vh / H);
  const wd = narrow ? W : Math.max(W, vw / s); // design-px width available

  return (
    <main
      ref={ref}
      className={`fixed inset-0 overflow-x-hidden bg-[#f5f9fd] ${narrow ? "overflow-y-auto" : "overflow-y-hidden"}`}
      style={{ opacity: box === null ? 0 : 1 }}
    >
      <div className="absolute left-0 top-0 bottom-0 bg-[#fcfdfe] border-r border-solid border-[#eaf0f7]" style={{ width: 240 * s }} />
      <div className="relative overflow-hidden" style={{ width: wd * s, height: H * s }}>
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: wd, height: H, transform: `scale(${s})` }}>
          {children(wd)}
        </div>
      </div>
    </main>
  );
}

export const DASH = { W, H };
