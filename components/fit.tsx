"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const MIN_ZOOM = 0.6;
const DESKTOP = 1024;

/**
 * On laptop/desktop widths, scales the page down (CSS zoom) just enough that
 * the whole screen fits the window height, so there is no scrolling.
 * The layout stays fluid, so it still fills the full window width.
 * Below 1024px (tablets, phones) the page scrolls normally.
 */
export function FitScreen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  useIso(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < DESKTOP) {
        el.style.zoom = "1";
        el.style.height = "";
        el.style.setProperty("--fit-h", "100vh");
        setZoom(1);
        return;
      }
      // Measure at a few zoom levels: narrower zoom = wider layout = shorter content.
      let z = 1;
      for (let i = 0; i < 4; i++) {
        el.style.zoom = String(z);
        el.style.height = "auto";
        el.style.setProperty("--fit-h", `${vh / z}px`);
        const natural = el.scrollHeight; // CSS px at this zoom
        const needed = vh / natural;
        const next = Math.max(MIN_ZOOM, Math.min(1, needed));
        if (Math.abs(next - z) < 0.005) break;
        z = next;
      }
      z = Math.floor(z * 1000) / 1000;
      el.style.zoom = String(z);
      el.style.setProperty("--fit-h", `${vh / z}px`);
      el.style.height = z > MIN_ZOOM ? `${vh / z}px` : "";
      setZoom(z);
    };
    fit();
    setReady(true);
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit).catch(() => {});
    const late = window.setTimeout(fit, 400); // after images settle
    return () => {
      window.removeEventListener("resize", fit);
      window.clearTimeout(late);
    };
  }, [pathname]);

  return (
    <div
      ref={ref}
      data-zoom={zoom}
      className="w-full lg:overflow-hidden"
      style={{ opacity: ready ? 1 : 0 }}
    >
      {children}
    </div>
  );
}
