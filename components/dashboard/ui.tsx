"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export const dash = (name: string) => `/dash/${name}`;

/** Image placed like the Figma export: absolute box, optional bleed inset. */
export function DImg({ src, className = "", style, inset }: { src: string; className?: string; style?: CSSProperties; inset?: string }) {
  return (
    <div className={`absolute ${className}`} style={style}>
      {inset ? (
        <div className="absolute" style={{ inset }}>
          <img alt="" className="block max-w-none size-full" src={dash(src)} />
        </div>
      ) : (
        <img alt="" className="absolute block inset-0 max-w-none size-full" src={dash(src)} />
      )}
    </div>
  );
}

/** Inline icon of a fixed size (for flex rows). */
export function DIcon({ src, size, className = "" }: { src: string; size: number; className?: string }) {
  return <img alt="" src={dash(src)} className={`block shrink-0 ${className}`} style={{ width: size, height: size }} />;
}

/** Closes a popover when clicking outside it. */
export function useOutside<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => {
      document.removeEventListener("mousedown", h);
      document.removeEventListener("keydown", k);
    };
  }, [open, onClose]);
  return ref;
}

/** Menu list styled with the dashboard's own surfaces (white, #eaf0f7 border, 12px radius). */
export function Menu({
  items,
  value,
  onPick,
  className = "",
  style,
}: {
  items: string[];
  value: string;
  onPick: (v: string) => void;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <ul
      role="listbox"
      className={`absolute z-30 m-0 p-[6px] list-none bg-white border border-[#eaf0f7] rounded-[12px] shadow-[0px_8px_24px_0px_rgba(41,61,102,0.10)] ${className}`}
      style={style}
    >
      {items.map((it) => (
        <li key={it}>
          <button
            type="button"
            role="option"
            aria-selected={it === value}
            onClick={() => onPick(it)}
            className={`w-full text-left border-0 rounded-[8px] px-[10px] py-[8px] text-[12px] leading-[1.25] font-semibold cursor-pointer ${
              it === value ? "bg-[#101722] text-white" : "bg-transparent text-[#101727] hover:bg-[#f5f7fa]"
            }`}
          >
            {it}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Small toast in the dashboard's dark surface colour. */
export function Toast({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div
      role="status"
      className="absolute left-1/2 -translate-x-1/2 bottom-[28px] z-40 bg-[#101722] text-white font-semibold text-[13px] leading-[18px] px-[16px] py-[10px] rounded-[10px] shadow-lg whitespace-nowrap"
    >
      {text}
    </div>
  );
}

export function useToast(): [string | null, (t: string) => void] {
  const [t, setT] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = (text: string) => {
    setT(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setT(null), 2400);
  };
  return [t, show];
}

export type Children = { children?: ReactNode };
