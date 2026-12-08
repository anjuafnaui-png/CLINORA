"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HeroBackground, Icon, MarketingHeader, asset } from "@/components/frame";
import { Checkbox, FieldError, field, fieldError, fieldInput, fieldLabel } from "@/components/form";
import { signUp } from "@/lib/cloud";
import { AuthNotice } from "@/components/auth-notice";
import { GoogleButton, OrDivider } from "@/components/google-button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_OK = (p: string) => p.length >= 8 && /\d/.test(p) && /[A-Z]/.test(p);
const ROLES = ["CEO", "COO", "Hospital Administrator", "Operations Head"];

/* Figma frame 3:352 "signup" */
export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("Serine Tharine");
  const [hospital, setHospital] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("CEO"); // Clinora is built for the CEO
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);

  const [blurred, setBlurred] = useState<Record<string, boolean>>({});

  const errors = {
    name: !name.trim() ? "Enter your full name." : null,
    hospital: !hospital.trim() ? "Enter your hospital name." : null,
    email: !email.trim() ? "Enter your work email." : !EMAIL_RE.test(email.trim()) ? "Enter a valid email address, like name@hospital.com." : null,
    password: !password ? "Create a password." : !PASSWORD_OK(password) ? "Password doesn't meet the rules below." : null,
    agree: !agree ? "Please accept the Terms and Privacy Policy to continue." : null,
  };
  const valid = Object.values(errors).every((e) => !e);
  const show = (k: keyof typeof errors) => (touched || blurred[k] ? errors[k] : null);
  const blur = (k: string) => setBlurred((b) => ({ ...b, [k]: true }));
  const pwBad = !!show("password");
  const pwRuleBad = pwBad && !!password;

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: "error" | "info" } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) {
      const first = (["name", "hospital", "email", "password", "agree"] as const).find((k) => errors[k]);
      document.getElementById(first === "agree" ? "agree" : first!)?.focus();
      return;
    }
    if (busy) return;
    setBusy(true);
    setNotice(null);
    const r = await signUp({ name: name.trim(), role, hospital: hospital.trim(), email: email.trim(), password });
    setBusy(false);
    if (r.error) return setNotice({ text: r.error, tone: "error" });
    if (r.confirm) return setNotice({ text: `Almost there. We've sent a confirmation link to ${email.trim()}. Open it to continue setting up Clinora.`, tone: "info" });
    router.push("/onboarding/focus");
  };

  const bad = (k: keyof typeof errors) => (show(k) ? fieldError : "");

  return (
    <div className="relative min-h-[var(--fit-h,100vh)] flex flex-col">
      <HeroBackground />
      <MarketingHeader />

      <main className="relative flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-[79px] lg:pr-[72px] py-10 lg:py-[63px] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
        {/* Hero */}
        <section className="lg:max-w-[640px] lg:-mt-[60px]">
          <div className="inline-flex items-center gap-[10px] bg-[#101727] h-[38px] rounded-[17px] pl-[13px] pr-[24px]">
            <img alt="" src={asset("c115b.svg")} className="size-[12px]" />
            <span className="font-semibold text-[14px] sm:text-[16px] text-white tracking-[0.32px] leading-[12px] whitespace-nowrap">BUILT FOR HOSPITAL LEADERS</span>
          </div>
          <h2 className="font-medium text-[#101727] text-[44px] sm:text-[60px] xl:text-[78px] tracking-[-0.035em] leading-[1.05] m-0 mt-[21px]">
            Your entire hospital.
            <br />
            One clear view.
          </h2>
          <p className="font-semibold text-[#101727] text-[16px] sm:text-[18px] tracking-[0.36px] leading-[28px] m-0 mt-[37px] max-w-[820px]">
            Connect revenue, operations and patient experience in one intelligent platform. Give every leadership decision a clearer picture.
          </p>
          <ul className="list-none p-0 m-0 mt-[40px] lg:mt-[75px] flex flex-col gap-[21px]">
            <li className="flex items-center gap-[16px]">
              <span className="relative bg-[#e5f0ff] rounded-[8px] size-[32px] shrink-0"><Icon src="156cd.svg" size={[24, 24]} className="absolute left-[4px] top-[4px]" /></span>
              <span className="font-bold text-[#0b1220] text-[18px] sm:text-[20px] leading-[25px]">First insight in about 10 minutes</span>
            </li>
            <li className="flex items-center gap-[16px]">
              <Icon src="7bf3c.svg" size={[32, 32]} />
              <span className="font-bold text-[#0b1220] text-[18px] sm:text-[20px] leading-[25px]">Read-only access to your data</span>
            </li>
            <li className="flex items-center gap-[16px]">
              <span className="relative bg-[#fff6db] rounded-[8px] size-[32px] shrink-0"><Icon src="414f2.svg" size={[24, 24]} className="absolute left-[4px] top-[4px]" /></span>
              <span className="font-bold text-[#0b1220] text-[18px] sm:text-[20px] leading-[25px]">Free to get started</span>
            </li>
          </ul>
        </section>

        {/* Form card */}
        <form
          onSubmit={submit}
          noValidate
          className="w-full max-w-[562px] shrink-0 mx-auto lg:mx-0 bg-white border-[1.089px] border-[#eaf1f9] rounded-[30px] shadow-[0px_0px_15.03px_-8.713px_rgba(0,0,0,0.25)] px-6 sm:px-[42.48px] pt-[42px] pb-[38px]"
        >
          <h1 className="font-bold leading-[1.05] text-[#101727] text-[32px] sm:text-[43.566px] m-0">Create Your Account</h1>
          <p className="font-semibold leading-[21.783px] text-[#758197] text-[16px] sm:text-[17.426px] tracking-[0.1743px] m-0 mt-[12px] mb-[26px]">Start in under 2 minutes.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[16px] gap-y-[26px]">
            <div>
              <label htmlFor="name" className={fieldLabel}>Full name</label>
              <div className={`${field} ${bad("name")}`}>
                <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => blur("name")} placeholder="Full name" aria-invalid={!!show("name")} aria-describedby="name-error" className={fieldInput} />
              </div>
              <FieldError id="name-error">{show("name")}</FieldError>
            </div>
            <div>
              <label htmlFor="hospital" className={fieldLabel}>Hospital</label>
              <div className={`${field} ${bad("hospital")}`}>
                <input id="hospital" autoComplete="organization" value={hospital} onChange={(e) => setHospital(e.target.value)} onBlur={() => hospital && blur("hospital")} placeholder="Hospital name" aria-invalid={!!show("hospital")} aria-describedby="hospital-error" className={fieldInput} />
              </div>
              <FieldError id="hospital-error">{show("hospital")}</FieldError>
            </div>
            <div>
              <label htmlFor="email" className={fieldLabel}>Work Email</label>
              <div className={`${field} ${bad("email")}`}>
                <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => email && blur("email")} placeholder="name@hospital.com" aria-invalid={!!show("email")} aria-describedby="email-error" className={fieldInput} />
              </div>
              <FieldError id="email-error">{show("email")}</FieldError>
            </div>
            <div>
              <label htmlFor="role" className={fieldLabel}>Your role</label>
              <div className={`${field} relative`}>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="appearance-none absolute inset-0 w-full h-full bg-transparent border-0 outline-none rounded-[10.892px] pl-[19.6px] pr-[44px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727] cursor-pointer"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <Icon src="1fc2e.svg" size={[24, 24]} className="absolute right-[12px] top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <label htmlFor="password" className={`${fieldLabel} mt-[26px]`}>Create a password</label>
          <div className={`${field} gap-3 ${bad("password")}`}>
            <input
              id="password"
              type={reveal ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => password && blur("password")}
              placeholder="Enter a password"
              aria-invalid={pwBad}
              aria-describedby="password-error pw-rule"
              className={fieldInput}
            />
            <button type="button" onClick={() => setReveal(!reveal)} className="text-[#2563eb] text-[18px] leading-[25px] tracking-[0.36px] font-semibold bg-transparent border-0 p-0">
              {reveal ? "Hide" : "Show"}
            </button>
          </div>
          <FieldError id="password-error">{password ? null : show("password")}</FieldError>
          <p id="pw-rule" className={`font-semibold text-[16px] sm:text-[18px] leading-[25px] m-0 mt-[14px] ${pwRuleBad ? "text-[#d14343]" : "text-[#52637d]"}`}>
            Use at least 8 characters, including one number and one upper case letter.
          </p>

          <div className="flex items-center gap-[12px] mt-[15px] font-bold text-[15px] sm:text-[16px] leading-[20px] tracking-[0.16px] text-[#758197]">
            <Checkbox id="agree" checked={agree} onToggle={() => setAgree(!agree)} label="I agree to the Terms and Privacy Policy" size={20} radius={4} invalid={!!show("agree")} />
            <span>
              <span className="cursor-pointer" onClick={() => setAgree(!agree)}>I agree to the </span>
              <a href="#" onClick={(e) => e.preventDefault()} className="font-extrabold text-[#101727] underline decoration-[7%]">Terms and Privacy Policy.</a>
            </span>
          </div>
          <FieldError id="agree-error">{show("agree")}</FieldError>

          <button
            type="submit"
            aria-disabled={!valid}
            className={`w-full h-[56.64px] mt-[25px] border-[1.089px] border-[#dce8f5] rounded-[10.892px] font-bold text-[19.605px] tracking-[0.196px] text-white transition-colors ${
              valid ? "bg-[#101722] hover:bg-[#1d242f]" : "bg-[#90949b]"
            }`}
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
          <OrDivider className="mt-[22px]" />
          <GoogleButton className="mt-[22px] w-full" onError={(m) => setNotice({ text: m, tone: "error" })} />

          <p className="font-bold text-[#758197] text-center text-[16px] sm:text-[18px] tracking-[0.18px] leading-[20px] m-0 mt-[25px]">
            Already have an account?{" "}
            <Link href="/login" className="font-extrabold text-[#101727] underline decoration-[7%]">Log in</Link>
          </p>
        <AuthNotice text={notice?.text ?? null} tone={notice?.tone} onClose={() => setNotice(null)} />
        </form>
      </main>
    </div>
  );
}
