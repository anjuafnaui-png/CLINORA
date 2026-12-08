"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Canvas, Img, MarketingHeader } from "@/components/exact/frame";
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
    <Canvas name="login" variant="marketing">
      <div className="bg-[rgba(255,255,255,0.1)] relative size-full">

        <form
          onSubmit={submit}
          noValidate
          className="-translate-x-1/2 -translate-y-1/2 absolute bg-white border-[#eaf1f9] border-[1.089px] border-solid h-[640px] left-1/2 overflow-clip rounded-[30.496px] shadow-[0px_0px_15.03px_-8.713px_rgba(0,0,0,0.25)] top-[calc(50%-0.16px)] w-[562.002px]"
        >
          <h1 className="-translate-x-1/2 absolute font-bold leading-[1.05] left-[185.98px] text-[#101727] text-[43.566px] text-center top-[42.48px] whitespace-nowrap m-0">
            Welcome back
          </h1>
          <p className="-translate-x-1/2 absolute font-semibold leading-[21.783px] left-[225.48px] text-[#758197] text-[17.426px] text-center top-[101.29px] tracking-[0.1743px] whitespace-nowrap m-0">
            Log into your hospital intelligence workdspace
          </p>
          <label
            htmlFor="email"
            className="-translate-x-1/2 absolute font-semibold leading-[21.783px] left-[92.48px] text-[#101727] text-[19.605px] text-center top-[149.21px] tracking-[0.196px] whitespace-nowrap"
          >
            Work Email
          </label>
          <label
            htmlFor="password"
            className="-translate-x-1/2 absolute font-semibold leading-[21.783px] left-[86.07px] text-[#101727] text-[19.605px] text-center top-[266.84px] tracking-[0.196px] whitespace-nowrap"
          >
            Password
          </label>

          <div className={`absolute bg-[var(--text-tertiary)] border-[1.089px] border-solid h-[56.636px] left-[42.48px] overflow-clip rounded-[10.892px] top-[184.07px] w-[474.869px] focus-within:border-[#2563eb] ${showEmail ? "border-[#d14343]" : "border-[var(--border-subtle)]"}`}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => email && setTouched((t) => ({ ...t, email: true }))}
              aria-invalid={!!showEmail}
              aria-describedby="email-error"
              placeholder="name@hospital.com"
              className="figma-input absolute left-[19.6px] right-[19.6px] top-[calc(50%-10.89px)] h-[21.783px] leading-[21.783px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727]"
            />
          </div>
          <div className={`absolute bg-white border-[1.089px] border-solid h-[56.636px] left-[42.48px] overflow-clip rounded-[10.892px] top-[301.69px] w-[474.869px] focus-within:border-[#2563eb] ${showPassword ? "border-[#d14343]" : "border-[var(--border-subtle)]"}`}>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!showPassword}
              aria-describedby="password-error"
              placeholder="Enter you password"
              className="figma-input absolute left-[19.6px] right-[19.6px] top-[calc(50%-10.89px)] h-[21.783px] leading-[21.783px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727]"
            />
          </div>

          <button
            type="button"
            role="checkbox"
            aria-checked={keep}
            aria-label="Keep me signed in"
            onClick={() => setKeep(!keep)}
            className={`absolute border-[#767676] border-[1.089px] border-solid left-[43.57px] rounded-[5.446px] size-[21.783px] top-[380.11px] p-0 flex items-center justify-center ${
              keep ? "bg-[#101722] border-[#101722]" : "bg-white"
            }`}
          >
            {keep && (
              <svg width="12" height="10" viewBox="0 0 12.8 10.8" fill="none" aria-hidden>
                <path d="M0.9 5.9L4.9 9.9L11.9 0.9" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <p
            onClick={() => setKeep(!keep)}
            className="-translate-x-1/2 absolute font-semibold leading-[21.783px] left-[calc(30%-17.64px)] text-[#101727] text-[17.426px] text-center top-[381.2px] tracking-[0.1743px] w-[152.481px] m-0 cursor-pointer select-none"
          >
            Keep me signed in
          </p>
          <p className="-translate-x-1/2 absolute font-semibold left-[calc(80%-4.03px)] text-[#101727] text-[17.426px] text-center top-[381.2px] tracking-[0.1743px] w-[147.035px] m-0 leading-[21.783px]">
            <a href="mailto:support@clinora.app?subject=Reset%20password" className="text-inherit underline decoration-[4.5%] [text-underline-position:from-font]">
              Forgot password
            </a>
            <span>{` ?`}</span>
          </p>

          {showEmail && (
            <p id="email-error" role="alert" className="absolute left-[43.57px] top-[243px] m-0 font-semibold text-[13px] leading-[16px] text-[#d14343]">
              {showEmail}
            </p>
          )}
          {showPassword && (
            <p id="password-error" role="alert" className="absolute left-[43.57px] top-[360.5px] m-0 font-semibold text-[13px] leading-[16px] text-[#d14343]">
              {showPassword}
            </p>
          )}

          <button
            type="submit"
            className="absolute bg-[#101722] border-[1.089px] border-[var(--border-subtle)] border-solid h-[56.636px] left-[42.48px] overflow-clip rounded-[10.892px] top-[432.39px] w-[474.869px] p-0 hover:bg-[#1d242f]"
          >
            <span className="-translate-x-1/2 absolute font-bold leading-[21.783px] left-1/2 text-[19.605px] text-center text-white top-[calc(50%-10.89px)] tracking-[0.196px] whitespace-nowrap">
              {busy ? "Logging in…" : "Log in"}
            </span>
          </button>
          <OrDivider className="absolute left-[42.48px] top-[508px] w-[474.869px]" />
          <GoogleButton className="absolute left-[42.48px] top-[538px] w-[474.869px]" onError={setNotice} />
        <AuthNotice text={notice} onClose={() => setNotice(null)} />
        </form>

        <div className="text-[#758197] text-center whitespace-nowrap">
          <p className="-translate-x-1/2 absolute font-semibold left-[calc(33.33%+240.5px)] top-[846px] tracking-[0.18px] m-0">
            <span className="font-bold leading-[20px] text-[18px]">New to CLINORA?</span>
            <span className="leading-[20px] text-[18px]">{` `}</span>
            <Link href="/signup" className="decoration-[7%] decoration-solid font-extrabold leading-[20px] text-[#101727] text-[18px] underline">
              Get started free
            </Link>
          </p>
          <p className="-translate-x-1/2 absolute font-bold leading-[20px] left-[calc(41.67%+121px)] text-[16px] top-[874px] tracking-[0.16px] m-0">
            Trusted by 100+ hospital leaders
          </p>
        </div>

        <MarketingHeader onDemo={() => (window.location.href = "mailto:demo@clinora.app?subject=Book%20a%20demo")} />
      </div>
    </Canvas>
  );
}
