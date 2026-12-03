"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const W = 1440; // Figma frame width
const H = 1008; // Figma frame height
const RAIL = 240; // sidebar width
const BAR = 84; // top navigation height
const MAX_SCALE = 1.5;

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Dashboard page shell. The 1440×1008 Figma frame is scaled to the window width
 * (all spacing kept in proportion) and the page scrolls vertically like a normal
 * dashboard. The top navigation spans the full width and stays pinned while scrolling.
 *
 * - `sidebar`: design x 0–240, flush left
 * - `nav`: top bar contents in frame coordinates (search/filters on the left, cluster on the right)
 * - `children`: the rest of the frame
 */
export function DashShell({ sidebar, nav, children }: { sidebar: ReactNode; nav: ReactNode; children: ReactNode }) {
  const [vw, setVw] = useState<number | null>(null);
  const ref = useRef<HTMLElement>(null);

  useIso(() => {
    const el = ref.current;
    if (!el) return;
    // Width available inside the scroll area (excludes the vertical scrollbar, if any)
    const fit = () => setVw(el.clientWidth);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const w = vw ?? W;
  const s = Math.min(w / W, MAX_SCALE);
  const extra = Math.max(0, w - W * s); // only on very wide screens (scale capped)
  const frameLeft = extra / 2; // content centred beside the rail; rail stays flush left

  return (
    <main ref={ref} className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#f5f9fd]" style={{ opacity: vw === null ? 0 : 1 }}>
      <div className="relative" style={{ width: w, height: H * s }}>
        {/* page content (frame), scrolls */}
        <div className="absolute top-0 overflow-hidden" style={{ left: frameLeft, width: W * s, height: H * s }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H, transform: `scale(${s})` }}>
            {children}
          </div>
        </div>

        {/* top navigation: full width, pinned */}
        <div className="sticky top-0 z-30" style={{ height: BAR * s, marginLeft: RAIL * s, width: w - RAIL * s }}>
          <div className="absolute inset-0 bg-[#f3f7fc]" />
          <div className="absolute top-0" style={{ left: frameLeft - RAIL * s, width: W * s, height: BAR * s }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: BAR, transform: `scale(${s})` }}>
              {nav}
            </div>
          </div>
        </div>

        {/* sidebar: flush left, full page height */}
        <div className="absolute left-0 top-0 z-40 bg-[#fcfdfe] border-r border-solid border-[#eaf0f7]" style={{ width: RAIL * s, height: Math.max(H * s, 0), minHeight: "100vh" }}>
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: RAIL, height: H, transform: `scale(${s})` }}>
            {sidebar}
          </div>
        </div>
      </div>
    </main>
  );
}

export const DASH = { W, H, RAIL, BAR };
