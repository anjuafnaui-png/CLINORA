"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Canvas, Img, MarketingHeader } from "@/components/exact/frame";
import { signUp } from "@/lib/cloud";
import { AuthNotice } from "@/components/auth-notice";
import { GoogleButton, OrDivider } from "@/components/google-button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_OK = (p: string) => p.length >= 8 && /\d/.test(p) && /[A-Z]/.test(p);
const ROLES = ["CEO", "COO", "Hospital Administrator", "Operations Head"];

const fieldBox =
  "absolute bg-white border-[#dce8f5] border-[1.089px] border-solid h-[57px] overflow-clip rounded-[10.892px] w-[230px] focus-within:border-[#2563eb]";
const inputText =
  "figma-input absolute left-[calc(50%-95.83px)] right-[16px] top-[calc(50%-10.92px)] h-[21.783px] leading-[21.783px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727]";
const labelText = "absolute font-semibold leading-[21.783px] text-[#101727] text-[19.605px] tracking-[0.196px] whitespace-nowrap";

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
    email: !email.trim() ? "Enter your work email." : !EMAIL_RE.test(email.trim()) ? "Enter a valid work email." : null,
    password: !PASSWORD_OK(password) ? "invalid" : null,
    agree: !agree ? "Please accept the Terms and Privacy Policy." : null,
  };
  const valid = Object.values(errors).every((e) => !e);
  const show = (k: keyof typeof errors) => (touched || blurred[k] ? errors[k] : null);
  const blur = (k: string) => setBlurred((b) => ({ ...b, [k]: true }));
  const red = (k: keyof typeof errors) => (show(k) ? "!border-[#d14343]" : "");

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; tone: "error" | "info" } | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) {
      const first = (["name", "hospital", "email", "password", "agree"] as const).find((k) => errors[k]);
      document.getElementById(first!)?.focus();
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

  const pwBad = !!show("password");
  const err = "absolute m-0 font-semibold text-[13px] leading-[16px] text-[#d14343] whitespace-nowrap";

  return (
    <Canvas name="signup" variant="marketing">
      <div className="relative size-full">

        <form
          onSubmit={submit}
          noValidate
          className="-translate-x-1/2 -translate-y-1/2 absolute bg-white border-[#eaf1f9] border-[1.089px] border-solid h-[822px] left-[calc(79.17%-54px)] overflow-clip rounded-[30px] shadow-[0px_0px_15.03px_-8.713px_rgba(0,0,0,0.25)] top-[calc(50%+58px)] w-[562px]"
        >
          <h1 className="absolute font-bold leading-[1.05] left-[42.48px] text-[#101727] text-[43.566px] top-[42.48px] whitespace-nowrap m-0">
            Create Your Account
          </h1>
          <p className="absolute font-semibold leading-[21.783px] left-[42.91px] text-[#758197] text-[17.426px] top-[100.48px] tracking-[0.1743px] whitespace-nowrap m-0">
            Start in under 2 minutes.
          </p>

          <label htmlFor="name" className={`${labelText} left-[43.91px] top-[148.48px]`}>Full name</label>
          <label htmlFor="email" className={`${labelText} left-[42.48px] top-[264.91px]`}>Work Email</label>
          <label htmlFor="hospital" className={`${labelText} left-[calc(40%+62.98px)] top-[148.91px]`}>Hospital</label>
          <label htmlFor="role" className={`${labelText} left-[calc(40%+62.98px)] top-[264.91px]`}>Your role</label>
          <label htmlFor="password" className={`${labelText} left-[43.57px] top-[381.91px]`}>Create a password</label>

          <div className={`${fieldBox} left-[42.91px] top-[182.48px] ${red("name")}`}>
            <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => blur("name")} aria-invalid={!!show("name")} placeholder="Full name" className={inputText} />
          </div>
          {show("name") && <p role="alert" className={`${err} left-[43.91px] top-[242px]`}>{show("name")}</p>}
          <div className={`${fieldBox} left-[42.91px] top-[298.91px] ${red("email")}`}>
            <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => email && blur("email")} aria-invalid={!!show("email")} placeholder="name@hospital.com" className={inputText} />
          </div>
          {show("email") && <p role="alert" className={`${err} left-[43.91px] top-[358.5px]`}>{show("email")}</p>}
          <div className={`${fieldBox} left-[calc(40%+63.42px)] top-[182.91px] ${red("hospital")}`}>
            <input id="hospital" autoComplete="organization" value={hospital} onChange={(e) => setHospital(e.target.value)} onBlur={() => hospital && blur("hospital")} aria-invalid={!!show("hospital")} placeholder="Hospital name" className={inputText} />
          </div>
          {show("hospital") && <p role="alert" className={`${err} left-[calc(40%+64.42px)] top-[242px]`}>{show("hospital")}</p>}
          <div className={`${fieldBox} left-[calc(40%+63.42px)] top-[298.91px]`}>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="appearance-none absolute inset-0 w-full h-full bg-transparent border-0 outline-none pl-[19.17px] pr-[44px] text-[17.426px] leading-[21.783px] tracking-[0.1743px] font-bold text-[#101727] cursor-pointer"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <Img src="1fc2e.svg" className="left-[193.48px] size-[24px] top-[16.21px] pointer-events-none" />
          </div>

          <div
            className={`absolute bg-white border-[1.089px] border-solid font-semibold h-[56.636px] left-[42.48px] overflow-clip right-[42.48px] rounded-[10.892px] top-[415.76px] focus-within:border-[#2563eb] ${
              pwBad ? "border-[#d14343]" : "border-[#dce8f5]"
            }`}
          >
            <input
              id="password"
              type={reveal ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => password && blur("password")}
              aria-invalid={pwBad}
              placeholder="Enter a password"
              aria-describedby="pw-rule"
              className="figma-input absolute left-[calc(50%-217.83px)] right-[80px] top-[calc(50%-10.89px)] h-[21.783px] leading-[21.783px] text-[17.426px] tracking-[0.1743px] font-bold text-[#101727]"
            />
            <button
              type="button"
              onClick={() => setReveal(!reveal)}
              className="-translate-x-1/2 absolute leading-[25px] left-[430.84px] text-[#2563eb] text-[18px] text-center top-[calc(50%-12.17px)] tracking-[0.36px] w-[49px] bg-transparent border-0 p-0 font-semibold"
            >
              {reveal ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="button"
            id="agree"
            role="checkbox"
            aria-checked={agree}
            aria-invalid={!!show("agree")}
            aria-label="I agree to the Terms and Privacy Policy"
            onClick={() => setAgree(!agree)}
            className={`absolute border border-solid rounded-[4px] p-0 flex items-center justify-center ${
              agree ? "bg-[#101722] border-[#101722]" : "bg-white border-[#758197]"
            } ${show("agree") ? "!border-[#d14343]" : ""}`}
            style={{ top: 556, left: 45, width: 20, height: 20 }}
          >
            {agree && (
              <svg width="11" height="9" viewBox="0 0 12.8 10.8" fill="none" aria-hidden>
                <path d="M0.9 5.9L4.9 9.9L11.9 0.9" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <p className="-translate-x-1/2 absolute font-bold left-[222.5px] text-[#758197] text-center top-[556px] tracking-[0.16px] whitespace-nowrap m-0">
            <span className="leading-[20px] text-[16px] cursor-pointer" onClick={() => setAgree(!agree)}>{`I agree to the `}</span>
            <a href="#" onClick={(e) => e.preventDefault()} className="decoration-[7%] decoration-solid font-extrabold leading-[20px] text-[#101727] text-[16px] underline">
              Terms and Privacy Policy.
            </a>
          </p>
          {show("agree") && <p role="alert" className={`${err} left-[77px] top-[578px]`}>{show("agree")}</p>}

          <button
            type="submit"
            aria-disabled={!valid}
            className={`absolute border-[#dce8f5] border-[1.089px] border-solid h-[56.64px] left-[42.48px] overflow-clip rounded-[10.892px] top-[600.91px] w-[475px] p-0 transition-colors ${
              valid ? "bg-[#101722] hover:bg-[#1d242f]" : "bg-[#90949b]"
            }`}
          >
            <span className="-translate-x-1/2 absolute font-bold h-[20px] leading-[21.783px] left-[calc(50%+0.5px)] text-[19.605px] text-center text-white top-[calc(50%-10.32px)] tracking-[0.196px] w-[158px]">
              {busy ? "Creating account…" : "Create account"}
            </span>
          </button>
          <OrDivider className="absolute left-[42.48px] top-[674px] w-[475px]" />
          <GoogleButton className="absolute left-[42.48px] top-[703px] w-[475px]" onError={(m) => setNotice({ text: m, tone: "error" })} />

          <p className="-translate-x-1/2 absolute font-bold left-[calc(20%+168.6px)] text-[#758197] text-center top-[778px] tracking-[0.18px] whitespace-nowrap m-0">
            <span className="leading-[20px] text-[18px]">{`Already have an account? `}</span>
            <Link href="/login" className="decoration-[7%] decoration-solid font-extrabold leading-[20px] text-[#101727] text-[18px] underline">
              Log in
            </Link>
          </p>
        <AuthNotice text={notice?.text ?? null} tone={notice?.tone} onClose={() => setNotice(null)} />
        </form>

        <MarketingHeader onDemo={() => (window.location.href = "mailto:demo@clinora.app?subject=Book%20a%20demo")} />

        <div className="-translate-x-1/2 absolute bg-[#101727] h-[38px] left-[calc(12.5%+47px)] overflow-clip rounded-[17px] top-[227px] w-[296px]">
          <Img src="c115b.svg" className="-translate-y-1/2 left-[13px] size-[12px] top-1/2" />
          <div className="-translate-x-1/2 -translate-y-1/2 absolute flex flex-col font-semibold h-[12px] justify-center left-[calc(50%+6.5px)] text-[16px] text-center text-white top-1/2 tracking-[0.32px] w-[243px]">
            <p className="leading-[12px] m-0">BUILT FOR HOSPITAL LEADERS</p>
          </div>
        </div>
        <div className="absolute font-medium left-[79px] text-[#101727] text-[78px] top-[286px] tracking-[-2.73px] w-[619px]">
          <p className="leading-[1.05] m-0">Your entire hospital.</p>
          <p className="leading-[1.05] m-0">One clear view.</p>
        </div>
        <div className="absolute font-semibold left-[79px] text-[#101727] text-[18px] top-[487px] tracking-[0.36px] w-[820px]">
          <p className="leading-[28px] m-0">Connect revenue, operations and patient experience in one intelligent platform.</p>
          <p className="leading-[28px] m-0">Give every leadership decision a clearer picture.</p>
        </div>
        <p
          id="pw-rule"
          className={`absolute font-semibold leading-[25px] left-[calc(58.33%+9px)] text-[18px] top-[645px] w-[475px] m-0 ${pwBad ? "text-[#d14343]" : "text-[#52637d]"}`}
        >
          Use at least 8 characters, including one number and one upper case letter.
        </p>

        <p className="absolute font-bold leading-[25px] left-[127px] text-[#0b1220] text-[20px] top-[675px] w-[820px] m-0">Read-only access to your data</p>
        <Img src="7bf3c.svg" className="left-[79px] size-[32px] top-[671px]" />
        <p className="absolute font-bold leading-[25px] left-[127px] text-[#0b1220] text-[20px] top-[728px] w-[820px] m-0">Free to get started</p>
        <div className="absolute bg-[#fff6db] left-[79px] overflow-clip rounded-[8px] size-[32px] top-[724px]">
          <Img src="414f2.svg" className="left-[4px] size-[24px] top-[4px]" />
        </div>
        <p className="absolute font-bold leading-[25px] left-[127px] text-[#0b1220] text-[20px] top-[622px] w-[820px] m-0">First insight in about 10 minutes</p>
        <div className="absolute bg-[#e5f0ff] left-[79px] overflow-clip rounded-[8px] size-[32px] top-[618px]">
          <Img src="156cd.svg" className="left-[4px] size-[24px] top-[4px]" />
        </div>
      </div>
    </Canvas>
  );
}
