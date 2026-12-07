"use client";

import { useEffect, useRef, useState } from "react";
import { DIcon, dash } from "./ui";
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

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-[rgba(16,23,39,0.18)] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />
      <aside
        role="dialog"
        aria-label="Clinora Assistant"
        aria-hidden={!open}
        className={`fixed z-[61] top-[12px] right-[12px] bottom-[12px] w-[min(420px,calc(100vw-24px))] flex flex-col bg-[#f5f9fd] border border-solid border-[#eaf0f7] rounded-[20px] shadow-[0px_12px_40px_0px_rgba(66,90,130,0.22)] overflow-hidden transition-[transform,opacity] duration-300 ease-out ${
          open ? "translate-x-0 opacity-100" : "translate-x-[calc(100%+24px)] opacity-0 pointer-events-none"
        }`}
      >
        {/* header */}
        <header className="relative shrink-0 px-[18px] pt-[16px] pb-[14px] bg-gradient-to-b from-[#f7faff] via-[#eaf3ff] to-[#f5faff] border-b border-solid border-[#eaf0f7]">
          <div className="flex items-center gap-[12px]">
            <img alt="" src={dash("bfc79.svg")} className="h-[44px] w-[40px] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="m-0 font-bold text-[18px] leading-[1.25] text-[#101727]">Clinora Assistant</p>
              <p className="m-0 mt-[3px] flex items-center gap-[6px] font-medium text-[13px] leading-[1.25] text-[#52637d]">
                <span className="relative flex size-[8px]">
                  <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
                  <span className="relative size-[8px] rounded-full bg-[#15c977]" />
                </span>
                Online 24/7 · answers from live hospital data
              </p>
            </div>
            <button
              type="button"
              aria-label="Close assistant"
              onClick={onClose}
              className="shrink-0 flex items-center justify-center size-[36px] rounded-full bg-white border border-solid border-[#eaf0f7] p-0 cursor-pointer hover:bg-[#f5f7fa]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M2 2l10 10M12 2L2 12" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        {/* conversation */}
        <div ref={list} className="flex-1 overflow-y-auto px-[16px] py-[16px] flex flex-col gap-[12px]" aria-live="polite">
          <Bubble from="ai">
            <p className="m-0">
              Hi {first}, I&apos;m your Clinora Assistant. Ask me anything about revenue, patients, doctors, beds or wait times. I reply instantly, any time of day.
            </p>
          </Bubble>
          {msgs.length === 0 && (
            <div className="flex flex-col gap-[8px] pl-[2px]">
              <p className="m-0 font-semibold text-[12px] text-[#7b8ba5] uppercase tracking-[0.04em]">Try asking</p>
              {STARTERS.map((s) => (
                <Chip key={s} onClick={() => ask(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          )}

          {msgs.map((m) =>
            m.from === "ceo" ? (
              <div key={m.id} className="self-end max-w-[85%] animate-[fadein_250ms_ease-out]">
                <div className="bg-[#101722] text-white rounded-[16px] rounded-br-[6px] px-[14px] py-[10px] font-medium text-[15px] leading-[1.45]">{m.text}</div>
                <p className="m-0 mt-[4px] text-right font-medium text-[11px] text-[#7b8ba5]">{time(m.at)}</p>
              </div>
            ) : (
              <div key={m.id} className="flex flex-col gap-[8px] animate-[fadein_300ms_ease-out]">
                <Bubble from="ai" at={m.at}>
                  <p className="m-0">{m.text}</p>
                  {m.facts && m.facts.length > 0 && (
                    <div className="mt-[10px] flex flex-col bg-white border border-solid border-[#eaf0f7] rounded-[12px] overflow-hidden">
                      {m.facts.map((f, i) => (
                        <div
                          key={i}
                          className={`flex gap-[12px] px-[12px] py-[9px] ${f.value.length > 24 ? "flex-col gap-[3px]" : "items-center justify-between"} ${i ? "border-t border-solid border-[#eaf0f7]" : ""}`}
                        >
                          <span className={`font-medium leading-[1.35] text-[#52637d] ${f.value.length > 24 ? "text-[12px]" : "text-[13px]"}`}>{f.label}</span>
                          <span
                            className={`leading-[1.4] ${f.value.length > 24 ? "font-semibold text-[14px]" : "font-bold text-[14px] whitespace-nowrap text-right"} ${
                              f.tone === "up" ? "text-[#00af64]" : f.tone === "down" ? "text-[#ff313b]" : "text-[#101727]"
                            }`}
                          >
                            {f.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Bubble>
                {m.follow && m.follow.length > 0 && m.id === seq.current && !typing && (
                  <div className="flex flex-wrap gap-[8px] pl-[40px]">
                    {m.follow.map((s) => (
                      <Chip key={s} onClick={() => ask(s)} small>
                        {s}
                      </Chip>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}

          {typing && (
            <Bubble from="ai">
              <span className="flex gap-[5px] py-[4px]" aria-label="Assistant is typing">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-[7px] rounded-full bg-[#4296ff] animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
            </Bubble>
          )}
        </div>

        {/* composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
          className="shrink-0 px-[14px] pt-[10px] pb-[14px] bg-[#f5f9fd]"
        >
          <div className="flex items-end gap-[8px] bg-white border border-solid border-[#dce8f5] rounded-[16px] pl-[14px] pr-[6px] py-[6px] focus-within:shadow-[0_0_0_1px_#4296ff] focus-within:border-[#4296ff]">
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
              className="dash-input flex-1 resize-none py-[8px] max-h-[96px] font-medium text-[15px] leading-[1.4] text-[#101727]"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim() || typing}
              className="shrink-0 flex items-center justify-center size-[38px] rounded-[12px] border-0 p-0 cursor-pointer bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff] hover:brightness-105 disabled:opacity-40 disabled:cursor-default"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <p className="m-0 mt-[8px] text-center font-medium text-[11px] text-[#7b8ba5]">Based on Clinora&apos;s live hospital data · press Enter to send</p>
        </form>
      </aside>
    </>
  );
}

function Bubble({ from, at, children }: { from: "ai"; at?: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-[8px] max-w-[94%]" data-from={from}>
      <span className="shrink-0 mt-[2px] flex items-center justify-center size-[32px] rounded-[10px] bg-[#f0f6ff]">
        <DIcon src="40e5c.svg" size={18} />
      </span>
      <div className="min-w-0">
        <div className="bg-white border border-solid border-[#eaf0f7] rounded-[16px] rounded-tl-[6px] px-[14px] py-[11px] font-medium text-[15px] leading-[1.5] text-[#101727] shadow-[0px_4px_20px_0px_rgba(142,172,202,0.08)]">
          {children}
        </div>
        {at && <p className="m-0 mt-[4px] font-medium text-[11px] text-[#7b8ba5]">Clinora AI · {time(at)}</p>}
      </div>
    </div>
  );
}

function Chip({ children, onClick, small }: { children: React.ReactNode; onClick: () => void; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`self-start text-left bg-white border border-solid border-[#dce8f5] rounded-[100px] cursor-pointer font-semibold text-[#101727] hover:border-[#4296ff] hover:text-[#4071fe] transition-colors ${
        small ? "px-[12px] py-[6px] text-[13px]" : "px-[14px] py-[8px] text-[14px]"
      }`}
    >
      {children}
    </button>
  );
}
