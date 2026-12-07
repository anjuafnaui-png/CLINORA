"use client";

/** Message from the auth service (wrong password, check your inbox…), shown above the page. */
export function AuthNotice({ text, tone = "error", onClose }: { text: string | null; tone?: "error" | "info"; onClose: () => void }) {
  if (!text) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`fixed left-1/2 top-[20px] z-[80] -translate-x-1/2 flex items-start gap-[12px] max-w-[min(560px,calc(100vw-32px))] px-[18px] py-[14px] rounded-[14px] shadow-[0px_12px_40px_0px_rgba(66,90,130,0.22)] border border-solid ${
        tone === "error" ? "bg-[#fff5f5] border-[#ffd0d2]" : "bg-white border-[#dce8f5]"
      }`}
    >
      <span className={`mt-[6px] size-[8px] shrink-0 rounded-full ${tone === "error" ? "bg-[#ff313b]" : "bg-[#15c977]"}`} />
      <p className="m-0 font-semibold text-[16px] leading-[1.4] text-[#101727]">{text}</p>
      <button type="button" aria-label="Dismiss" onClick={onClose} className="shrink-0 bg-transparent border-0 p-0 text-[#52637d] text-[20px] leading-none cursor-pointer">
        ×
      </button>
    </div>
  );
}
