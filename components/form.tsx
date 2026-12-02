"use client";

export const field =
  "h-[56.636px] w-full bg-white border-[1.089px] border-[#dce8f5] rounded-[10.892px] px-[19.6px] flex items-center focus-within:border-[#2563eb]";
export const fieldInput =
  "figma-input w-full h-[21.783px] leading-[21.783px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727]";
export const fieldLabel = "block font-semibold leading-[21.783px] text-[#101727] text-[19.605px] tracking-[0.196px] mb-[13px]";

export function Checkbox({ id, checked, onToggle, label, size = 21.783, radius = 5.446, invalid }: { id?: string; checked: boolean; onToggle: () => void; label: string; size?: number; radius?: number; invalid?: boolean }) {
  return (
    <button
      id={id}
      type="button"
      role="checkbox"
      aria-invalid={invalid || undefined}
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`shrink-0 border-[1.089px] border-solid p-0 flex items-center justify-center ${
        checked ? "bg-[#101722] border-[#101722]" : `bg-white ${invalid ? "border-[#d14343]" : "border-[#767676]"}`
      }`}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {checked && (
        <svg width="12" height="10" viewBox="0 0 12.8 10.8" fill="none" aria-hidden>
          <path d="M0.9 5.9L4.9 9.9L11.9 0.9" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}


export const fieldError = "!border-[#d14343]";

export function FieldError({ id, children }: { id: string; children?: string | null }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="m-0 mt-[6px] font-semibold text-[14px] leading-[18px] text-[#d14343]">
      {children}
    </p>
  );
}
