"use client";

import { useState, type CSSProperties } from "react";
import { signInWithGoogle } from "@/lib/cloud";

/** "Continue with Google" — same size, radius and border as the auth form fields/buttons. */
export function GoogleButton({ className = "", style, onError }: { className?: string; style?: CSSProperties; onError: (msg: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const r = await signInWithGoogle();
        if (r.error) {
          setBusy(false);
          onError(r.error);
        }
      }}
      className={`flex items-center justify-center gap-[12px] h-[56.636px] bg-white border-[1.089px] border-solid border-[#dce8f5] rounded-[10.892px] p-0 cursor-pointer hover:bg-[#f7faff] hover:border-[#bcc9df] disabled:cursor-default disabled:opacity-70 transition-colors ${className}`}
      style={style}
    >
      <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      <span className="font-bold text-[19.605px] leading-[21.783px] tracking-[0.196px] text-[#101727] whitespace-nowrap">
        {busy ? "Opening Google…" : "Continue with Google"}
      </span>
    </button>
  );
}

/** Thin rule with "or" between the email form and Google. */
export function OrDivider({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`flex items-center gap-[14px] ${className}`} style={style} aria-hidden>
      <span className="h-px flex-1 bg-[#e3e9f3]" />
      <span className="font-semibold text-[15px] leading-none text-[#758197]">or</span>
      <span className="h-px flex-1 bg-[#e3e9f3]" />
    </div>
  );
}
