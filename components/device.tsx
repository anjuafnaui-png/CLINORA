"use client";

import { useEffect, useState, type ComponentType } from "react";

const QUERY = "(min-width: 1024px)";

/**
 * Laptops/desktops get the pixel-exact Figma frame (scaled to fit the window);
 * tablets/phones get the stacked layout, since the Figma file has desktop frames only.
 */
export function ByDevice({ Desktop, Mobile }: { Desktop: ComponentType; Mobile: ComponentType }) {
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  if (desktop === null) return null;
  return desktop ? <Desktop /> : <Mobile />;
}
