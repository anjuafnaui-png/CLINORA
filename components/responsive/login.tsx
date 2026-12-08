"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HeroBackground, MarketingHeader } from "@/components/frame";
import { Checkbox, FieldError, field, fieldError, fieldInput, fieldLabel } from "@/components/form";
import { signIn } from "@/lib/cloud";
import { AuthNotice } from "@/components/auth-notice";
import { GoogleButton, OrDivider } from "@/components/google-button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Figma frame 3:8 "login" */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });

  const emailError = !email.trim()
    ? "Enter your work email."
    : !EMAIL_RE.test(email.trim())
      ? "Enter a valid email address, like name@hospital.com."
      : null;
  const passwordError = !password ? "Enter your password." : null;
  const showEmail = touched.email ? emailError : null;
  const showPassword = touched.password ? passwordError : null;

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    if (emailError || passwordError) {
      document.getElementById(emailError ? "email" : "password")?.focus();
      return;
    }
    if (busy) return;
    setBusy(true);
    setNotice(null);
    const r = await signIn(email.trim(), password);
    setBusy(false);
    if (r.error) return setNotice(r.error);
    router.push(r.onboarded ? "/dashboard" : "/onboarding/focus"); // returning users go straight to their dashboard
  };

  return (
    <div className="relative min-h-[var(--fit-h,100vh)] flex flex-col">
      <HeroBackground />
      <MarketingHeader />

      <main className="relative flex-1 flex flex-col items-center justify-center px-4 py-10">
        <form
          onSubmit={submit}
          noValidate
          className="w-full max-w-[562px] bg-white border-[1.089px] border-[#eaf1f9] rounded-[30.496px] shadow-[0px_0px_15.03px_-8.713px_rgba(0,0,0,0.25)] px-6 sm:px-[42.48px] pt-[42px] pb-[44px]"
        >
          <h1 className="font-bold leading-[1.05] text-[#101727] text-[34px] sm:text-[43.566px] m-0">Welcome back</h1>
          <p className="font-semibold leading-[21.783px] text-[#758197] text-[16px] sm:text-[17.426px] tracking-[0.1743px] m-0 mt-[13px] mb-[26px]">
            Log into your hospital intelligence workdspace
          </p>

          <label htmlFor="email" className={fieldLabel}>Work Email</label>
          <div className={`${field} ${showEmail ? fieldError : ""}`}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => email && setTouched((t) => ({ ...t, email: true }))}
              placeholder="name@hospital.com"
              aria-invalid={!!showEmail}
              aria-describedby="email-error"
              className={fieldInput}
            />
          </div>
          <FieldError id="email-error">{showEmail}</FieldError>

          <label htmlFor="password" className={`${fieldLabel} mt-[26px]`}>Password</label>
          <div className={`${field} ${showPassword ? fieldError : ""}`}>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter you password"
              aria-invalid={!!showPassword}
              aria-describedby="password-error"
              className={fieldInput}
            />
          </div>
          <FieldError id="password-error">{showPassword}</FieldError>

          <div className="flex items-center justify-between gap-3 mt-[21px] font-semibold text-[16px] sm:text-[17.426px] leading-[21.783px] tracking-[0.1743px] text-[#101727]">
            <span className="flex items-center gap-[13px]">
              <Checkbox checked={keep} onToggle={() => setKeep(!keep)} label="Keep me signed in" />
              <span className="cursor-pointer select-none" onClick={() => setKeep(!keep)}>Keep me signed in</span>
            </span>
            <span className="whitespace-nowrap">
              <a href="mailto:support@clinora.app?subject=Reset%20password" className="text-inherit underline decoration-[4.5%] [text-underline-position:from-font]">
                Forgot password
              </a>{" "}?
            </span>
          </div>

          <button
            type="submit"
            className="mt-[29px] w-full h-[56.636px] bg-[#101722] border-[1.089px] border-[#dce8f5] rounded-[10.892px] font-bold text-[19.605px] tracking-[0.196px] text-white hover:bg-[#1d242f]"
          >
            {busy ? "Logging in…" : "Log in"}
          </button>
          <OrDivider className="mt-[22px]" />
          <GoogleButton className="mt-[22px] w-full" onError={setNotice} />
        <AuthNotice text={notice} onClose={() => setNotice(null)} />
        </form>

        <div className="text-[#758197] text-center mt-[31px]">
          <p className="font-semibold tracking-[0.18px] m-0 text-[18px] leading-[20px]">
            <span className="font-bold">New to CLINORA?</span>{" "}
            <Link href="/signup" className="decoration-[7%] font-extrabold text-[#101727] underline">Get started free</Link>
          </p>
          <p className="font-bold leading-[20px] text-[16px] tracking-[0.16px] m-0 mt-[8px]">Trusted by 100+ hospital leaders</p>
        </div>
      </main>
    </div>
  );
}
