"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { STARTERS, answer, type Ctx, type Reply } from "./assistant";

type Msg = { id: number; from: "ceo" | "ai"; at: number } & Partial<Reply> & { text: string };

const time = (t: number) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

/* Design-system tokens used here: ink #101722 / #101727, AI gradient #11bfb1 → #4071fe → #adb3ff,
   info #4296ff, live #15c977, alert #ff313b, Urbanist. */
const AI_GRADIENT = "bg-gradient-to-b from-[#11bfb1] via-[#4071fe] via-[49.519%] to-[#adb3ff]";

/* ---------- browser speech recognition (Chrome / Edge / Safari) ---------- */

type SR = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};
const getSR = (): (new () => SR) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/**
 * Clinora Assistant — a 24/7 chat drawer opened from the top bar.
 * Three screens: home (greeting, suggestions, composer), voice (listening orb + live
 * transcript) and conversation. Answers come from live hospital data (assistant.ts).
 */
export function ChatAssistant({ open, onClose, ctx, name, question }: { open: boolean; onClose: () => void; ctx: Ctx; name: string; question?: { q: string; n: number } }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [voice, setVoice] = useState<{ final: string; interim: string; on: boolean; error?: string } | null>(null);
  const [canVoice, setCanVoice] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(0);
  const rec = useRef<SR | null>(null);

  useEffect(() => setCanVoice(!!getSR()), []);

  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) {
      rec.current?.abort();
      rec.current = null;
      setVoice(null);
      return;
    }
    input.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (rec.current) {
        rec.current.abort();
        rec.current = null;
        setVoice(null);
      } else close.current();
    };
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
    }, 650);
  };

  // A question handed over from elsewhere (e.g. a notification's "Ask why")
  const asked = useRef(0);
  useEffect(() => {
    if (open && question && question.n !== asked.current) {
      asked.current = question.n;
      ask(question.q);
    }
  });

  /* voice */
  const listen = () => {
    const Ctor = getSR();
    if (!Ctor) return;
    rec.current?.abort();
    const r = new Ctor();
    r.lang = "en-IN";
    r.interimResults = true;
    r.continuous = false;
    let final = "";
    setVoice({ final: "", interim: "", on: true });
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setVoice({ final: final.trim(), interim: interim.trim(), on: true });
    };
    r.onerror = (e) =>
      setVoice((v) =>
        v && {
          final: v.final,
          interim: "",
          on: false,
          error:
            e.error === "not-allowed" || e.error === "service-not-allowed"
              ? "Microphone access is blocked. Allow it in your browser to talk to Clinora."
              : e.error === "no-speech"
                ? "I didn't catch that. Tap the mic and try again."
                : e.error === "aborted"
                  ? undefined
                  : "Voice input isn't available right now. You can type your question instead.",
        },
      );
    r.onend = () => {
      if (rec.current === r) rec.current = null;
      setVoice((v) => (v ? { ...v, final: [v.final, v.interim].filter(Boolean).join(" "), interim: "", on: false } : v));
    };
    rec.current = r;
    try {
      r.start();
    } catch {
      setVoice({ final: "", interim: "", on: false, error: "Voice input isn't available right now. You can type your question instead." });
    }
  };
  const stopVoice = () => rec.current?.stop();
  const cancelVoice = () => {
    const r = rec.current;
    rec.current = null;
    r?.abort();
    setVoice(null);
  };
  const sendVoice = () => {
    const t = [voice?.final, voice?.interim].filter(Boolean).join(" ");
    cancelVoice();
    ask(t);
  };

  const reset = () => {
    if (typing) return;
    setMsgs([]);
    setDraft("");
    input.current?.focus();
  };

  const first = name.split(" ")[0] || "there";
  const screen: "home" | "voice" | "chat" = voice ? "voice" : msgs.length || typing ? "chat" : "home";

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-[60] bg-[rgba(16,23,39,0.28)] backdrop-blur-[3px] transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      />
      <aside
        role="dialog"
        aria-label="Clinora Assistant"
        aria-hidden={!open}
        className={`fixed z-[61] top-[12px] right-[12px] bottom-[12px] w-[min(440px,calc(100vw-24px))] flex flex-col bg-[#101722] text-white rounded-[30px] shadow-[0px_28px_70px_0px_rgba(16,23,39,0.45)] overflow-hidden isolate transition-[transform,opacity] duration-300 ease-out ${
          open ? "translate-x-0 opacity-100" : "translate-x-[calc(100%+24px)] opacity-0 pointer-events-none"
        }`}
      >
        <Backdrop strong={screen !== "chat"} />

        {screen === "home" && (
          <div key="home" className="relative flex-1 min-h-0 flex flex-col animate-[blurin_450ms_ease-out]">
            <header className="flex items-center gap-[12px] px-[20px] pt-[20px]">
              <Orb size={42} />
              <div className="min-w-0 flex-1 leading-[1.3]">
                <p className="m-0 font-medium text-[14px] text-white/60 truncate">{first},</p>
                <p className="m-0 font-semibold text-[15px] text-white">Welcome back</p>
              </div>
              <GlassIcon label="Close assistant" onClick={onClose}>
                <path d="M3 3l8 8M11 3L3 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </GlassIcon>
            </header>

            <div className="flex-1 min-h-0 flex flex-col justify-end px-[20px] pb-[16px]">
              <h2 className="m-0 font-semibold text-[38px] leading-[1.06] tracking-[-0.035em]">
                <Words text="What should we look into" />{" "}
                <Words text="today?" delay={5} className="text-white/45" />
              </h2>
              <div className="mt-[20px] -mx-[20px] px-[20px] flex gap-[10px] overflow-x-auto no-scrollbar snap-x">
                {STARTERS.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    style={{ animationDelay: `${300 + i * 90}ms` }}
                    className="group/s snap-start shrink-0 w-[148px] h-[124px] flex flex-col justify-between text-left p-[14px] rounded-[20px] bg-white/[0.06] border border-solid border-white/[0.08] backdrop-blur-[12px] cursor-pointer transition-[background-color,border-color,transform] hover:bg-white/[0.10] hover:border-white/[0.16] hover:-translate-y-[2px] animate-[blurin_500ms_ease-out_both]"
                  >
                    <Sparkle />
                    <span className="font-medium text-[13.5px] leading-[1.3] text-white/85 group-hover/s:text-white">{s}</span>
                  </button>
                ))}
              </div>
            </div>

            <Composer
              big
              inputRef={input}
              draft={draft}
              setDraft={setDraft}
              onSend={() => ask(draft)}
              onMic={canVoice ? listen : undefined}
              busy={typing}
              context={`Live data · ${ctx.period}`}
            />
          </div>
        )}

        {screen === "voice" && voice && (
          <div key="voice" className="relative flex-1 min-h-0 flex flex-col items-center px-[24px] pt-[20px] pb-[26px] animate-[blurin_450ms_ease-out]">
            <ClosePill onClick={cancelVoice}>Close voice</ClosePill>
            <div className="flex-1 min-h-0 w-full flex flex-col items-center justify-center">
              <Orb size={220} live={voice.on} />
              <p className={`m-0 mt-[22px] font-medium text-[13px] ${voice.on ? "ai-shimmer-dark" : "text-white/45"}`}>
                {voice.on ? "Clinora is listening…" : voice.error ? "Not listening" : "Tap send to ask, or the mic to keep talking"}
              </p>
              <p className="m-0 mt-[22px] min-h-[96px] max-w-[340px] text-center font-semibold text-[23px] leading-[1.3] tracking-[-0.02em]">
                {voice.error ? (
                  <span className="text-white/60 text-[16px] font-medium">{voice.error}</span>
                ) : voice.final || voice.interim ? (
                  <>
                    <Words text={voice.final} instant className="text-white" /> <Words text={voice.interim} instant className="text-white/40" />
                  </>
                ) : (
                  <span className="text-white/30">Ask about revenue, patients, doctors or wait times</span>
                )}
              </p>
            </div>
            <div className="flex items-center justify-center gap-[34px]">
              <RoundGhost label="Cancel" onClick={cancelVoice}>
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </RoundGhost>
              <span className="flex items-center justify-center size-[92px] rounded-full border border-solid border-white/[0.10] bg-white/[0.03]">
                <button
                  type="button"
                  aria-label={voice.on ? "Stop listening" : "Start listening"}
                  onClick={voice.on ? stopVoice : listen}
                  className={`relative flex items-center justify-center size-[68px] rounded-full border-0 p-0 cursor-pointer ${AI_GRADIENT} shadow-[0px_10px_30px_0px_rgba(64,113,254,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]`}
                >
                  {voice.on && <span aria-hidden className="absolute inset-[-6px] rounded-full border-2 border-solid border-[#4296ff]/50 animate-ping" />}
                  {voice.on ? <span className="size-[18px] rounded-[5px] bg-white" /> : <MicIcon size={24} />}
                </button>
              </span>
              <RoundGhost label="Send" onClick={sendVoice} disabled={!(voice.final || voice.interim)}>
                <path d="M14 2 7 9M14 2l-4.5 12-2.5-5-5-2.5L14 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
              </RoundGhost>
            </div>
          </div>
        )}

        {screen === "chat" && (
          <div key="chat" className="relative flex-1 min-h-0 flex flex-col animate-[blurin_400ms_ease-out]">
            <div className="relative flex items-center justify-center px-[16px] pt-[18px] pb-[8px]">
              <ClosePill onClick={onClose}>Close chat</ClosePill>
              <span className="absolute right-[16px] top-[16px]">
                <GlassIcon label="New conversation" onClick={reset}>
                  <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </GlassIcon>
              </span>
            </div>

            <div ref={list} className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-[18px] pt-[10px] pb-[18px] flex flex-col gap-[16px]" aria-live="polite">
              {msgs.map((m) =>
                m.from === "ceo" ? (
                  <div key={m.id} className="self-end max-w-[80%] animate-[blurin_350ms_ease-out]">
                    <div className="bg-gradient-to-br from-[#4071fe] to-[#11bfb1] rounded-[20px] rounded-br-[6px] px-[16px] py-[11px] font-medium text-[14.5px] leading-[1.45] text-white shadow-[0px_10px_28px_0px_rgba(64,113,254,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]">
                      {m.text}
                    </div>
                    <p className="m-0 mt-[5px] text-right font-medium text-[11px] text-white/35">{time(m.at)}</p>
                  </div>
                ) : (
                  <div key={m.id} className="flex flex-col gap-[10px] animate-[blurin_450ms_ease-out]">
                    <div className="flex items-start gap-[10px] max-w-[92%]">
                      <span className="mt-[4px]">
                        <Orb size={26} />
                      </span>
                      <div className="min-w-0">
                        <div className="bg-white/[0.06] border border-solid border-white/[0.08] backdrop-blur-[12px] rounded-[20px] rounded-tl-[6px] px-[15px] py-[12px] font-medium text-[14.5px] leading-[1.55] text-white/90">
                          <p className="m-0">{m.text}</p>
                          {m.facts && m.facts.length > 0 && (
                            <div className="mt-[12px] rounded-[14px] bg-black/20 border border-solid border-white/[0.08] overflow-hidden">
                              {m.facts.map((f, i) => (
                                <div
                                  key={i}
                                  className={`flex gap-[12px] px-[12px] py-[9px] ${f.value.length > 24 ? "flex-col gap-[3px]" : "items-center justify-between"} ${i ? "border-t border-solid border-white/[0.06]" : ""}`}
                                >
                                  <span className={`font-medium leading-[1.35] text-white/55 ${f.value.length > 24 ? "text-[12px]" : "text-[13px]"}`}>{f.label}</span>
                                  <span
                                    className={`leading-[1.4] tabular-nums ${f.value.length > 24 ? "font-semibold text-[14px]" : "font-bold text-[14px] whitespace-nowrap text-right"} ${
                                      f.tone === "up" ? "text-[#15c977]" : f.tone === "down" ? "text-[#ff313b]" : "text-white"
                                    }`}
                                  >
                                    {f.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <p className="m-0 mt-[5px] font-medium text-[11px] text-white/35">Clinora AI · {time(m.at)}</p>
                      </div>
                    </div>
                    {m.follow && m.follow.length > 0 && m.id === seq.current && !typing && (
                      <div className="flex flex-wrap gap-[8px] pl-[36px]">
                        {m.follow.map((s, i) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => ask(s)}
                            style={{ animationDelay: `${150 + i * 80}ms` }}
                            className="inline-flex items-center gap-[6px] text-left rounded-full px-[13px] py-[7px] bg-white/[0.06] border border-solid border-white/[0.10] cursor-pointer font-semibold text-[12.5px] text-white/85 transition-colors hover:border-[#4296ff] hover:text-white animate-[blurin_400ms_ease-out_both]"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ),
              )}

              {typing && (
                <div className="flex items-center gap-[10px] animate-[blurin_300ms_ease-out]">
                  <Orb size={26} live />
                  <span className="ai-shimmer-dark font-semibold text-[13.5px]" aria-label="Assistant is typing">
                    Clinora is working…
                  </span>
                </div>
              )}
            </div>

            <Composer inputRef={input} draft={draft} setDraft={setDraft} onSend={() => ask(draft)} onMic={canVoice ? listen : undefined} busy={typing} />
          </div>
        )}
      </aside>
    </>
  );
}

/* ---------- pieces ---------- */

/** Dark ink surface lit from the top by the AI gradient, with film grain. */
function Backdrop({ strong }: { strong: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      <div className={`absolute inset-x-0 top-0 transition-[height,opacity] duration-700 ${strong ? "h-[72%] opacity-100" : "h-[42%] opacity-80"}`}>
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,#4071fe_0%,rgba(64,113,254,0.55)_35%,rgba(16,23,34,0)_75%)]" />
        <div className="absolute -left-[30%] -top-[10%] size-[80%] rounded-full bg-[#11bfb1] opacity-50 blur-[70px] animate-[drift_18s_ease-in-out_infinite]" />
        <div className="absolute -right-[25%] top-[5%] size-[70%] rounded-full bg-[#adb3ff] opacity-40 blur-[70px] animate-[drift_22s_ease-in-out_infinite_reverse]" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[radial-gradient(90%_80%_at_50%_120%,rgba(64,113,254,0.35)_0%,rgba(16,23,34,0)_70%)]" />
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
    </div>
  );
}

/** Glossy AI sphere: AI-gradient body with drifting light inside, rim and specular highlight. */
export function Orb({ size, live }: { size: number; live?: boolean }) {
  const blur = Math.max(2, size / 9);
  return (
    <span
      className={`relative shrink-0 block rounded-full ${live ? "animate-[breathe_2.4s_ease-in-out_infinite]" : ""}`}
      style={{ width: size, height: size, boxShadow: `0 0 ${size / 2.5}px rgba(64,113,254,${live ? 0.6 : 0.4})` }}
    >
    <span
      className="absolute inset-0 block rounded-full overflow-hidden"
      style={{
        clipPath: "circle(50% at 50% 50%)",
        background: "radial-gradient(circle at 32% 28%, #ffffff 0%, #adb3ff 16%, #4071fe 48%, #1b2a6b 82%, #101722 100%)",
      }}
    >
      <span
        className="absolute rounded-full bg-[#11bfb1] mix-blend-screen animate-[drift_7s_ease-in-out_infinite]"
        style={{ width: size * 0.7, height: size * 0.7, left: size * 0.2, top: size * 0.35, filter: `blur(${blur}px)`, opacity: 0.75, animationDuration: live ? "3s" : "7s" }}
      />
      <span
        className="absolute rounded-full bg-[#adb3ff] mix-blend-screen animate-[drift_9s_ease-in-out_infinite_reverse]"
        style={{ width: size * 0.55, height: size * 0.55, left: size * 0.05, top: size * 0.05, filter: `blur(${blur}px)`, opacity: 0.7, animationDuration: live ? "4s" : "9s" }}
      />
      <span className="absolute rounded-full bg-white" style={{ width: size * 0.28, height: size * 0.18, left: size * 0.2, top: size * 0.14, filter: `blur(${blur * 0.8}px)`, opacity: 0.85 }} />
      <span className="absolute inset-0 rounded-full" style={{ boxShadow: `inset 0 -${size / 8}px ${size / 4}px rgba(16,23,34,0.55), inset 0 0 0 1px rgba(255,255,255,0.22)` }} />
    </span>
    </span>
  );
}

/** Text that appears word by word (blur → sharp), like the headline in the reference. */
function Words({ text, delay = 0, instant, className = "" }: { text: string; delay?: number; instant?: boolean; className?: string }) {
  if (!text) return null;
  return (
    <span className={className}>
      {text.split(/\s+/).map((w, i, a) => (
        <span key={`${i}-${w}`} className="inline-block animate-[wordin_500ms_ease-out_both]" style={{ animationDelay: instant ? "0ms" : `${(delay + i) * 90}ms` }}>
          {w}
          {i < a.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

function Composer({
  big,
  inputRef,
  draft,
  setDraft,
  onSend,
  onMic,
  busy,
  context,
}: {
  big?: boolean;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  draft: string;
  setDraft: (v: string) => void;
  onSend: () => void;
  onMic?: () => void;
  busy: boolean;
  context?: string;
}) {
  const has = !!draft.trim();
  const sending = has || !onMic;
  const action = (
    <button
      type={sending ? "submit" : "button"}
      aria-label={sending ? "Send" : "Talk to Clinora"}
      onClick={sending ? undefined : onMic}
      disabled={sending && (!has || busy)}
      className={`shrink-0 flex items-center justify-center rounded-full border-0 p-0 cursor-pointer ${AI_GRADIENT} shadow-[0px_8px_22px_0px_rgba(64,113,254,0.50),inset_0_1px_0_rgba(255,255,255,0.35)] transition-[filter,opacity] hover:brightness-110 disabled:opacity-35 disabled:shadow-none disabled:cursor-default ${
        big ? "size-[46px]" : "size-[38px]"
      }`}
    >
      {sending ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <MicIcon size={big ? 20 : 17} />
      )}
    </button>
  );
  const field = (
    <textarea
      ref={inputRef}
      rows={big ? 3 : 1}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          onSend();
        }
      }}
      placeholder={big ? "Ask Clinora a question or describe what you need" : "Ask Clinora a question"}
      aria-label="Message Clinora Assistant"
      className={`dash-input dash-dark flex-1 resize-none font-medium text-white ${big ? "text-[16px] leading-[1.45] min-h-[72px]" : "text-[15px] leading-[1.4] py-[9px] max-h-[96px]"}`}
    />
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className={big ? "px-[12px] pb-[12px]" : "px-[14px] pb-[14px] pt-[4px]"}
    >
      {big ? (
        <div className="rounded-[26px] bg-white/[0.05] border border-solid border-white/[0.09] backdrop-blur-[18px] p-[16px] pb-[12px] flex flex-col gap-[12px] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] focus-within:border-white/[0.18] transition-colors">
          {field}
          <div className="flex items-center gap-[8px]">
            {context && (
              <span className="inline-flex items-center gap-[7px] h-[34px] px-[12px] rounded-full bg-white/[0.07] border border-solid border-white/[0.08] font-semibold text-[12px] text-white/75">
                <span className="relative flex size-[7px]">
                  <span className="absolute inset-0 rounded-full bg-[#15c977] opacity-60 animate-ping" />
                  <span className="relative size-[7px] rounded-full bg-[#15c977]" />
                </span>
                {context}
              </span>
            )}
            <span className="ml-auto">{action}</span>
          </div>
        </div>
      ) : (
        <div className="flex items-end gap-[8px] rounded-[26px] bg-white/[0.06] border border-solid border-white/[0.10] backdrop-blur-[18px] pl-[18px] pr-[6px] py-[6px] focus-within:border-white/[0.20] transition-colors">
          {field}
          {action}
        </div>
      )}
      <p className="m-0 mt-[8px] text-center font-medium text-[11px] text-white/35">Answers use your connected hospital systems</p>
    </form>
  );
}

function ClosePill({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-[7px] h-[34px] px-[14px] rounded-full bg-white/[0.08] border border-solid border-white/[0.12] backdrop-blur-[12px] font-semibold text-[13px] text-white/85 cursor-pointer transition-colors hover:bg-white/[0.14] hover:text-white"
    >
      <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden>
        <path d="M3 3l8 8M11 3L3 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {children}
    </button>
  );
}

function GlassIcon({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="shrink-0 flex items-center justify-center size-[38px] rounded-full bg-white/[0.08] border border-solid border-white/[0.12] backdrop-blur-[12px] p-0 cursor-pointer text-white/85 transition-colors hover:bg-white/[0.14] hover:text-white"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function RoundGhost({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center size-[44px] rounded-full border border-solid border-white/[0.10] bg-white/[0.04] p-0 cursor-pointer text-white/75 transition-colors hover:text-white hover:bg-white/[0.10] disabled:opacity-30 disabled:cursor-default"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function MicIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="7" y="2.5" width="6" height="10" rx="3" fill="white" />
      <path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function Sparkle() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden>
      <defs>
        <linearGradient id="spk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#11bfb1" />
          <stop offset="0.5" stopColor="#4071fe" />
          <stop offset="1" stopColor="#adb3ff" />
        </linearGradient>
      </defs>
      <path d="M10 2c.6 3.9 2.1 5.4 6 6-3.9.6-5.4 2.1-6 6-.6-3.9-2.1-5.4-6-6 3.9-.6 5.4-2.1 6-6Z" fill="url(#spk)" />
      <path d="M15.5 12.5c.25 1.5.8 2.05 2.3 2.3-1.5.25-2.05.8-2.3 2.3-.25-1.5-.8-2.05-2.3-2.3 1.5-.25 2.05-.8 2.3-2.3Z" fill="url(#spk)" opacity="0.7" />
    </svg>
  );
}
