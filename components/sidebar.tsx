"use client";

import { Check, HelpCard, Img, VLine, useProfile } from "./frame";

const Logo = () => (
  <p className="absolute font-extrabold leading-[42px] left-[32px] text-[#101727] text-[34px] top-[40px] w-[225px] m-0">
    CLINORA
  </p>
);

const Divider = () => <div className="absolute bg-[#e3e9f3] h-[1024px] left-[289px] top-0 w-px" />;

const Saved = ({ circle, check, text }: { circle: [number, number]; check: [number, number]; text: [number, number] }) => (
  <>
    <p
      className="absolute font-medium leading-[24px] text-[#52637d] text-[17px] w-[126px] whitespace-pre-wrap m-0"
      style={{ left: text[0], top: text[1] }}
    >{`Progress saved          automatically`}</p>
    <Img src="68f4e.svg" className="size-[30px]" style={{ left: circle[0], top: circle[1] }} />
    <Check left={check[0]} top={check[1]} />
  </>
);

const Num = ({ n, top, active }: { n: number; top: number; active?: boolean }) => (
  <p
    className={`-translate-x-1/2 absolute font-medium leading-[25px] left-[53px] text-[16px] text-center w-[28px] m-0 ${
      active ? "text-white" : "text-[#52637d]"
    }`}
    style={{ top }}
  >
    {n}
  </p>
);

const Label = ({ text, top, state }: { text: string; top: number; state: "active" | "done" | "todo" }) => (
  <p
    className={`absolute leading-[26px] left-[80px] text-[18px] w-[174px] m-0 ${
      state === "active" ? "font-bold text-white" : state === "done" ? "font-medium text-[#101727]" : "font-medium text-[#52637d]"
    }`}
    style={{ top }}
  >
    {text}
  </p>
);

const ActiveBox = ({ top }: { top: number }) => (
  <div className="absolute bg-[#101727] h-[62px] left-[22px] rounded-[16px] w-[246px]" style={{ top }} />
);

/** Left rail for the three onboarding steps; geometry per Figma frame. */
export function Sidebar({ step }: { step: 1 | 2 | 3 }) {
  const firstName = useProfile().name.split(" ")[0] || "Serine";

  if (step === 1) {
    // Figma node 3:35 (frame shifted 6px left)
    return (
      <>
        <div className="absolute h-[1024px] left-[-6px] top-0 w-[290px]">
          <div className="absolute bg-white h-[1024px] left-0 opacity-97 top-0 w-[290px]" />
          <HelpCard firstName={firstName} />
          <VLine src="74c64.svg" left={58} top={249} h={37} />
        </div>
        <Divider />
        <Logo />
        <div className="absolute bg-[#101727] h-[62px] left-[22px] rounded-[16px] top-[132px] w-[246px]">
          <Img src="a9c20.svg" className="left-[17px] size-[28px] top-[17px]" />
          <p className="-translate-x-1/2 absolute font-medium leading-[25px] left-[31.5px] text-[16px] text-center text-white top-[18px] whitespace-nowrap m-0">
            1
          </p>
          <p className="absolute font-bold leading-[26px] left-[58px] text-[18px] text-white top-[18px] w-[174px] m-0">Your focus</p>
          <VLine src="d0db2.svg" left={29} top={65} h={20} />
        </div>
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[219px]" />
        <Num n={2} top={220} />
        <Label text="Connect data" top={220} state="todo" />
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[289px]" />
        <Num n={3} top={290} />
        <Label text="First insight" top={290} state="todo" />
        <Saved circle={[39, 359]} check={[48, 369]} text={[81, 360]} />
      </>
    );
  }

  if (step === 2) {
    // Figma nodes 3:119 – 3:149 (step 2 and loading screen)
    return (
      <>
        <div className="absolute h-[1024px] left-0 top-0 w-[290px]">
          <div className="absolute bg-white h-[1024px] left-0 opacity-97 top-0 w-[290px]" />
          <HelpCard firstName={firstName} />
          <VLine src="59267.svg" left={50} top={179} h={21} />
          <VLine src="823e9.svg" left={52} top={267} h={20} />
        </div>
        <Saved circle={[32, 352]} check={[41, 361]} text={[75, 342]} />
        <Divider />
        <Logo />
        <Img src="9d957.svg" className="left-[39px] size-[28px] top-[149px]" />
        <Check left={48} top={158} />
        <Label text="Your focus" top={150} state="done" />
        <ActiveBox top={202} />
        <Img src="b5fbd.svg" className="left-[39px] size-[28px] top-[219px]" />
        <Num n={2} top={220} active />
        <Label text="Connect data" top={220} state="active" />
        <Img src="891eb.svg" className="left-[39px] size-[28px] top-[289px]" />
        <Num n={3} top={290} />
        <Label text="First insight" top={290} state="todo" />
      </>
    );
  }

  // Step 3 – Figma node 3:412 and siblings
  return (
    <>
      <div className="absolute h-[1024px] left-0 top-[-4px] w-[290px]">
        <div className="absolute bg-white h-[1024px] left-0 opacity-97 top-0 w-[290px]" />
        <HelpCard firstName={firstName} />
        <VLine src="13c6b.svg" left={51} top={181} h={40} />
        <VLine src="2dd25.svg" left={51} top={252} h={22} />
      </div>
      <Saved circle={[39, 370]} check={[48, 380]} text={[82, 360]} />
      <Divider />
      <Logo />
      <Img src="9d957.svg" className="left-[39px] size-[28px] top-[149px]" />
      <Check left={48} top={158} />
      <Label text="Your focus" top={150} state="done" />
      <ActiveBox top={272} />
      <Img src="9d957.svg" className="left-[39px] size-[28px] top-[219px]" />
      <Check left={48} top={228} />
      <Label text="Connect data" top={220} state="done" />
      <Img src="b5fbd.svg" className="left-[39px] size-[28px] top-[289px]" />
      <Num n={3} top={290} active />
      <Label text="First insight" top={290} state="active" />
    </>
  );
}
