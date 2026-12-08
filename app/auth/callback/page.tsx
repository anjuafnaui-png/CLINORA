"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { HeroBackground, MarketingHeader } from "@/components/frame";
import { FieldError, field, fieldError, fieldInput, fieldLabel } from "@/components/form";
import { pullAccount, saveHospitalAndRole } from "@/lib/cloud";
import { supabase } from "@/lib/supabase";
import { store } from "@/lib/store";

const ROLES = ["CEO", "COO", "Hospital Administrator", "Operations Head"];

/* Where Google sends people back: finish sign-in, ask for the hospital once, then continue. */
export default function AuthCallback() {
  const router = useRouter();
  const [stage, setStage] = useState<"working" | "hospital" | "error">("working");
  const [problem, setProblem] = useState("");
  const [name, setName] = useState("");
  const [hospital, setHospital] = useState("");
  const [role, setRole] = useState("CEO");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search + "&" + window.location.hash.slice(1));
    const err = q.get("error_description") || q.get("error");
    if (err) {
      setProblem(/denied|cancel/i.test(err) ? "Google sign-in was cancelled." : `Google sign-in didn't complete: ${err.replace(/\+/g, " ")}`);
      setStage("error");
      return;
    }
    let done = false;
    const finish = async () => {
      if (done) return;
      const { data } = await supabase().auth.getSession();
      if (!data.session) return;
      done = true;
      const ok = await pullAccount(true);
      const p = store.get().profile;
      setName(p?.name?.split(" ")[0] ?? "");
      setOnboarded(ok);
      if (!p?.hospital?.trim()) {
        setRole(p?.role || "CEO");
        setStage("hospital");
      } else router.replace(ok ? "/dashboard" : "/onboarding/focus");
    };
    const { data: sub } = supabase().auth.onAuthStateChange((e) => (e === "SIGNED_IN" || e === "INITIAL_SESSION") && finish());
    finish();
    const t = window.setTimeout(async () => {
      if (done) return;
      const { data } = await supabase().auth.getSession();
      if (!data.session) {
        setProblem("We couldn't finish signing you in with Google. Please try again.");
        setStage("error");
      }
    }, 8000);
    return () => {
      sub.subscription.unsubscribe();
      window.clearTimeout(t);
    };
  }, [router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!hospital.trim() || busy) return;
    setBusy(true);
    const r = await saveHospitalAndRole(hospital.trim(), role);
    setBusy(false);
    if (r.error) return setProblem(r.error);
    router.replace(onboarded ? "/dashboard" : "/onboarding/focus");
  };

  const hospitalErr = touched && !hospital.trim() ? "Enter your hospital name." : null;

  return (
    <div className="relative min-h-screen flex flex-col">
      <HeroBackground />
      <MarketingHeader />
      <main className="relative flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[562px] bg-white border-[1.089px] border-[#eaf1f9] rounded-[30.496px] shadow-[0px_0px_15.03px_-8.713px_rgba(0,0,0,0.25)] px-6 sm:px-[42.48px] pt-[42px] pb-[44px]">
          {stage === "working" && (
            <div className="flex flex-col items-center text-center py-[24px]" role="status">
              <span className="size-[44px] rounded-full border-[4px] border-solid border-[#e5f0ff] border-t-[#4071fe] animate-spin" />
              <p className="m-0 mt-[20px] font-bold text-[24px] text-[#101727]">Signing you in with Google…</p>
              <p className="m-0 mt-[8px] font-semibold text-[17px] text-[#758197]">This only takes a moment.</p>
            </div>
          )}

          {stage === "error" && (
            <div className="text-center py-[8px]">
              <p className="m-0 font-bold text-[28px] text-[#101727]">Couldn&apos;t sign you in</p>
              <p className="m-0 mt-[12px] font-semibold text-[17px] leading-[1.45] text-[#52637d]">{problem}</p>
              <Link
                href="/login"
                className="mt-[28px] flex items-center justify-center w-full h-[56.636px] bg-[#101722] rounded-[10.892px] font-bold text-[19.605px] text-white no-underline hover:bg-[#1d242f]"
              >
                Back to log in
              </Link>
            </div>
          )}

          {stage === "hospital" && (
            <form onSubmit={submit} noValidate>
              <h1 className="font-bold leading-[1.05] text-[#101727] text-[34px] sm:text-[40px] m-0">{name ? `Welcome, ${name}` : "Welcome to Clinora"}</h1>
              <p className="font-semibold leading-[1.4] text-[#758197] text-[17px] m-0 mt-[12px] mb-[26px]">One last thing before we set up your workspace.</p>

              <label htmlFor="hospital" className={fieldLabel}>Hospital</label>
              <div className={`${field} ${hospitalErr ? fieldError : ""}`}>
                <input id="hospital" autoFocus autoComplete="organization" value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="Hospital name" aria-invalid={!!hospitalErr} className={fieldInput} />
              </div>
              <FieldError id="hospital-error">{hospitalErr}</FieldError>

              <label htmlFor="role" className={`${fieldLabel} mt-[24px]`}>Your role</label>
              <div className={`${field} relative`}>
                <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className={`${fieldInput} appearance-none bg-transparent border-0 outline-none pr-[30px] cursor-pointer`}>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <svg className="pointer-events-none absolute right-[18px]" width="14" height="8" viewBox="0 0 14 8" fill="none" aria-hidden>
                  <path d="M1 1l6 6 6-6" stroke="#101727" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {problem && <p role="alert" className="m-0 mt-[16px] font-semibold text-[15px] text-[#d14343]">{problem}</p>}

              <button type="submit" className="mt-[30px] w-full h-[56.636px] bg-[#101722] border-0 rounded-[10.892px] font-bold text-[19.605px] text-white cursor-pointer hover:bg-[#1d242f]">
                {busy ? "Saving…" : "Continue"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
