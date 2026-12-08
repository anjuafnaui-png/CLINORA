"use client";

import { useEffect, useRef, useState } from "react";
import { dash } from "./ui";
import { STARTERS, answer, type Ctx, type Reply } from "./assistant";

type Msg = { id: number; from: "ceo" | "ai"; at: number } & Partial<Reply> & { text: string };

const time = (t: number) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

/**
 * Clinora Assistant — a 24/7 chat drawer opened from the top bar.
 * Built from the dashboard's own tokens: white cards with #eaf0f7 borders and
 * 16px radii, Urbanist, ink #101727 / slate #52637d, the AI gradient
 * (#11bfb1 → #4071fe → #adb3ff), the AI orb and the green "live" dot.
 * Drawn at real screen size (not scaled with the dashboard) so it stays readable.
 */
export function ChatAssistant({ open, onClose, ctx, name, question }: { open: boolean; onClose: () => void; ctx: Ctx; name: string; question?: { q: string; n: number } }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);

  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { id: ++seq.current, from: "ceo", text: q, at: Date.now() }]);
    setDraft("");
    setTyping(true);
    // Answers are computed instantly from live hospital data; the short beat just reads naturally.
    window.setTimeout(() => {
      const r = answer(q, ctx);
      setMsgs((m) => [...m, { id: ++seq.current, from: "ai", at: Date.now(), ...r }]);
      setTyping(false);
    }, 450);
  };

  // A question handed over from elsewhere (e.g. a notification's "Ask why")
  const asked = useRef(0);
  useEffect(() => {
    if (open && question && question.n !== asked.current) {
      asked.current = question.n;
      ask(question.q);
    }
  });

  const first = name.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const reset = () => {
    if (typing) return;
    setMsgs([]);
    setDraft("");
    input.current?.focus();
  };

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-[rgba(16,23,39,0.16)] backdrop-blur-[2px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />
      <aside
        role="dialog"
        aria-label="Clinora Assistant"
        aria-hidden={!open}
        className={`fixed z-[61] top-[12px] right-[12px] bottom-[12px] w-[min(440px,calc(100vw-24px))] flex flex-col bg-[rgba(245,249,253,0.92)] backdrop-blur-[24px] border border-solid border-white rounded-[24px] shadow-[0px_24px_64px_0px_rgba(66,90,130,0.28)] overflow-hidden transition-[transform,opacity] duration-300 ease-out ${
          open ? "translate-x-0 opacity-100" : "translate-x-[calc(100%+24px)] opacity-0 pointer-events-none"
        }`}
      >
        {/* ambient AI glow */}
        <span aria-hidden className="pointer-events-none absolute -top-[120px] -right-[80px] size-[280px] rounded-full bg-[#4071fe] opacity-[0.10] blur-[60px]" />
        <span aria-hidden className="pointer-events-none absolute -top-[90px] -left-[60px] size-[220px] rounded-full bg-[#11bfb1] opacity-[0.10] blur-[60px]" />
        <span aria-hidden className="pointer-events-none absolute top-0 left-[24px] right-[24px] h-px bg-gradient-to-r from-transparent via-[#4071fe]/50 to-transparent" />

        {/* header */}
        <header className="relative shrink-0 px-[18px] pt-[16px] pb-[14px]">
          <div className="flex items-center gap-[12px]">
            <Orb size={40} />
            <div className="min-w-0 flex-1">
              <p className="m-0 font-bold text-[17px] leading-[1.25] text-[#101727] tracking-[-0.01em]">Clinora Assistant</p>
              <p className="m-0 mt-[3px] flex items-center gap-[6px] font-medium text-[12.5px] leading-[1.25] text-[#52637d]">
                <LiveDot />
                Online 24/7 · live hospital data
              </p>
            </div>
            {msgs.length > 0 && (
              <IconButton label="New conversation" onClick={reset}>
                <path d="M7 2.5v9M2.5 7h9" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" />
              </IconButton>
            )}
            <IconButton label="Close assistant" onClick={onClose}>
              <path d="M3 3l8 8M11 3L3 11" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" />
            </IconButton>
          </div>
        </header>

        {/* conversation */}
        <div ref={list} className="relative flex-1 overflow-y-auto px-[18px] pb-[16px] flex flex-col gap-[18px]" aria-live="polite">
          {msgs.length === 0 ? (
            <div className="flex-1 flex flex-col justify-center py-[8px] animate-[fadein_300ms_ease-out]">
              <div className="flex flex-col items-center text-center">
                <Orb size={72} glow />
                <p className="m-0 mt-[18px] font-bold text-[24px] leading-[1.2] tracking-[-0.02em] text-[#101727]">
                  {greet}, {first}
                </p>
                <p className="m-0 mt-[6px] max-w-[330px] font-medium text-[14px] leading-[1.5] text-[#52637d]">
                  Ask anything about revenue, patients, doctors, beds or wait times. I answer instantly from live data.
                </p>
              </div>
              <div className="mt-[24px] grid grid-cols-2 gap-[10px]">
                {STARTERS.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="group/s text-left flex flex-col gap-[10px] p-[12px] rounded-[16px] bg-white/80 border border-solid border-[#eaf0f7] cursor-pointer transition-[border-color,box-shadow,transform] hover:border-[#c9dcff] hover:shadow-[0px_8px_24px_0px_rgba(64,113,254,0.12)] hover:-translate-y-[1px]"
                  >
                    <span className="flex items-center justify-between">
                      <span className="flex items-center justify-center size-[30px] rounded-[10px] bg-[#f0f6ff]">
                        <StarterIcon i={i} />
                      </span>
                      <Arrow className="opacity-0 -translate-x-[4px] transition-[opacity,transform] group-hover/s:opacity-100 group-hover/s:translate-x-0" />
                    </span>
                    <span className="font-semibold text-[13.5px] leading-[1.35] text-[#101727]">{s}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            msgs.map((m) =>
              m.from === "ceo" ? (
                <div key={m.id} className="self-end max-w-[82%] animate-[fadein_250ms_ease-out]">
                  <div className="bg-[#101722] text-white rounded-[18px] rounded-br-[6px] px-[15px] py-[10px] font-medium text-[15px] leading-[1.45] shadow-[0px_6px_18px_0px_rgba(16,23,34,0.18)]">{m.text}</div>
                  <p className="m-0 mt-[5px] text-right font-medium text-[11px] text-[#7b8ba5]">{time(m.at)}</p>
                </div>
              ) : (
                <div key={m.id} className="flex flex-col gap-[10px] animate-[fadein_300ms_ease-out]">
                  <AiTurn at={m.at}>
                    <p className="m-0">{m.text}</p>
                    {m.facts && m.facts.length > 0 && (
                      <div className="mt-[12px] rounded-[14px] bg-white border border-solid border-[#eaf0f7] overflow-hidden shadow-[0px_4px_20px_0px_rgba(142,172,202,0.10)]">
                        <p className="m-0 flex items-center gap-[6px] px-[12px] pt-[9px] pb-[7px] font-bold text-[10.5px] uppercase tracking-[0.08em] text-[#7b8ba5] border-b border-solid border-[#eaf0f7]">
                          <LiveDot small />
                          Live data
                        </p>
                        {m.facts.map((f, i) => (
                          <div
                            key={i}
                            className={`flex gap-[12px] px-[12px] py-[9px] ${f.value.length > 24 ? "flex-col gap-[3px]" : "items-center justify-between"} ${i ? "border-t border-solid border-[#f1f5fa]" : ""}`}
                          >
                            <span className={`font-medium leading-[1.35] text-[#52637d] ${f.value.length > 24 ? "text-[12px]" : "text-[13px]"}`}>{f.label}</span>
                            <span
                              className={`leading-[1.4] tabular-nums ${f.value.length > 24 ? "font-semibold text-[14px]" : "font-bold text-[14px] whitespace-nowrap text-right"} ${
                                f.tone === "up" ? "text-[#00af64]" : f.tone === "down" ? "text-[#ff313b]" : "text-[#101727]"
                              }`}
                            >
                              {f.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </AiTurn>
                  {m.follow && m.follow.length > 0 && m.id === seq.current && !typing && (
                    <div className="flex flex-wrap gap-[8px] pl-[38px]">
                      {m.follow.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => ask(s)}
                          className="group/f inline-flex items-center gap-[6px] text-left bg-white/80 border border-solid border-[#dce8f5] rounded-full px-[12px] py-[6px] cursor-pointer font-semibold text-[13px] text-[#101727] transition-colors hover:border-[#4296ff] hover:text-[#4071fe]"
                        >
                          {s}
                          <Arrow className="opacity-60 group-hover/f:opacity-100" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )
          )}

          {typing && (
            <div className="flex items-center gap-[10px] animate-[fadein_200ms_ease-out]">
              <Orb size={28} spinning />
              <span className="ai-shimmer font-semibold text-[14px]" aria-label="Assistant is typing">
                Analyzing live hospital data…
              </span>
            </div>
          )}
        </div>

        {/* composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
          className="relative shrink-0 px-[14px] pt-[6px] pb-[14px]"
        >
          <div className="group/c rounded-[18px] p-[1.5px] bg-[#dce8f5] focus-within:bg-gradient-to-r focus-within:from-[#11bfb1] focus-within:via-[#4071fe] focus-within:to-[#adb3ff] transition-colors">
            <div className="flex items-end gap-[8px] bg-white rounded-[16.5px] pl-[16px] pr-[6px] py-[6px] shadow-[0px_8px_24px_0px_rgba(66,90,130,0.10)]">
              <textarea
                ref={input}
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(draft);
                  }
                }}
                placeholder="Ask about your hospital…"
                aria-label="Message Clinora Assistant"
                className="dash-input flex-1 resize-none py-[9px] max-h-[96px] font-medium text-[15px] leading-[1.4] text-[#101727]"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!draft.trim() || typing}
                className="shrink-0 flex items-center justify-center size-[38px] rounded-full border-0 p-0 cursor-pointer bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] shadow-[0px_6px_16px_0px_rgba(64,113,254,0.35)] transition-[filter,opacity,box-shadow] hover:brightness-105 disabled:opacity-35 disabled:shadow-none disabled:cursor-default"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
          <p className="m-0 mt-[8px] text-center font-medium text-[11px] text-[#7b8ba5]">
            Answers use your connected hospital systems · <kbd className="font-semibold font-[inherit]">Enter</kbd> to send
          </p>
        </form>
      </aside>
    </>
  );
}

/** The AI orb (dashboard asset bfc79.svg) inside a rotating AI-gradient ring. */
export function Orb({ size, glow, spinning }: { size: number; glow?: boolean; spinning?: boolean }) {
  const ring = Math.max(1.5, size / 26);
  return (
    <span className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      {glow && <span aria-hidden className="absolute inset-[-10px] rounded-full ai-ring opacity-25 blur-[16px]" />}
      <span
        aria-hidden
        className={`absolute inset-0 rounded-full ai-ring ${spinning || glow ? "animate-[orbspin_6s_linear_infinite]" : ""}`}
        style={spinning ? { animationDuration: "1.4s" } : undefined}
      />
      <span className="relative flex items-center justify-center rounded-full bg-white" style={{ width: size - ring * 2, height: size - ring * 2 }}>
        <img alt="" src={dash("bfc79.svg")} style={{ width: size * 0.55, height: size * 0.6 }} />
      </span>
    </span>
  );
}

function AiTurn({ at, children }: { at?: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-[10px]" data-from="ai">
      <span className="mt-[1px]">
        <Orb size={28} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-medium text-[15px] leading-[1.55] text-[#101727]">{children}</div>
        {at && <p className="m-0 mt-[6px] font-medium text-[11px] text-[#7b8ba5]">Clinora AI · {time(at)}</p>}
      </div>
    </div>
  );
}

function LiveDot({ small }: { small?: boolean }) {
  const s = small ? 6 : 8;
  return (
    <span className="relative flex shrink-0" style={{ width: s, height: s }}>
      <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
      <span className="relative rounded-full bg-[#15c977]" style={{ width: s, height: s }} />
    </span>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="shrink-0 flex items-center justify-center size-[34px] rounded-full bg-white/80 border border-solid border-[#eaf0f7] p-0 cursor-pointer transition-colors hover:bg-white hover:border-[#dce8f5]"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="#4071fe" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Line icons for the four starter questions: month overview, underperformer, wait time, top doctors. */
function StarterIcon({ i }: { i: number }) {
  const p = { stroke: "#4071fe", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden>
      {i === 0 && (<><path d="M3 16.5h14" {...p} /><path d="M5.5 13V9M10 13V5M14.5 13v-6" {...p} /></>)}
      {i === 1 && (<><path d="M3 6.5 8 11.5l3-3 6 6" {...p} /><path d="M17 10.5v4h-4" {...p} /></>)}
      {i === 2 && (<><circle cx="10" cy="10" r="7" {...p} /><path d="M10 6.2V10l2.6 1.6" {...p} /></>)}
      {i === 3 && (<><circle cx="10" cy="7" r="3.2" {...p} /><path d="M4 17c.8-3 3.2-4.6 6-4.6s5.2 1.6 6 4.6" {...p} /></>)}
    </svg>
  );
}
