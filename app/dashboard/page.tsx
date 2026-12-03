"use client";

import { useEffect, useState } from "react";
import { Canvas, useProfile } from "@/components/exact/frame";
import { DashSidebar } from "@/components/dashboard/sidebar";
import { DashProfile, DashTopbar } from "@/components/dashboard/topbar";
import { AiEngine, AiRecommendation, DepartmentRevenue, KpiRow, TopDoctors } from "@/components/dashboard/panels";
import { Toast, useToast } from "@/components/dashboard/ui";

/* Figma: CLINORA › dashboard › "Dashboard" (node 25:27), 1440×1008 */
export default function DashboardPage() {
  const profile = useProfile();
  const [toast, showToast] = useToast();
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("This Month");
  const [dept, setDept] = useState("All Departments");
  const [today, setToday] = useState("Thursday, 13 Aug 2026");

  useEffect(() => {
    const d = new Date();
    setToday(
      `${d.toLocaleDateString("en-GB", { weekday: "long" })}, ${d.getDate()} ${d.toLocaleDateString("en-GB", { month: "short" })} ${d.getFullYear()}`,
    );
  }, []);

  const soon = (what: string) => showToast(`${what} is coming soon.`);

  return (
    <Canvas
      name="dashboard"
      layout={{ h: 1008, rail: 240, profileW: 310, profileH: 84, bg: "#f5f9fd", railBg: "#fcfdfe", railBorder: "#eaf0f7", scrollWhenNarrow: true }}
      sidebar={<DashSidebar onSoon={soon} />}
      profile={<DashProfile onSoon={soon} />}
    >
      <div className="relative size-full bg-[#f5f9fd]">
        {/* Hero photo behind the welcome header (node 25:28) */}
        <div className="absolute h-[258px] left-[calc(50%+90.91px)] opacity-48 top-[58px] w-[669.126px]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img alt="" className="absolute h-[125.08%] left-0 max-w-none top-[-4.79%] w-full" src="/dash/5e959.png" />
          </div>
        </div>
        <div className="absolute bg-gradient-to-r from-[#f5f9fd] via-[rgba(245,249,253,0.31)] via-[15.167%] to-[rgba(245,249,253,0.19)] to-[43.333%] h-[180px] left-[calc(50%+70px)] top-[68px] w-[626px]" />

        <DashTopbar query={query} setQuery={setQuery} period={period} setPeriod={setPeriod} dept={dept} setDept={setDept} />

        {/* Welcome (node 25:163) */}
        <div className="absolute left-[268px] top-[103px] h-[86px] w-[640px] leading-[1.25] whitespace-nowrap">
          <p className="absolute font-medium left-0 text-[#101727] text-[14px] top-0 m-0">{today}</p>
          <h1 className="absolute font-bold left-0 text-[#101727] text-[32px] top-[22px] m-0 leading-[1.25]">Welcome, {profile.name}</h1>
          <p className="absolute font-medium left-0 text-[#758197] text-[16px] top-[66px] m-0">Here&apos;s what&apos;s happening across your hospital today.</p>
        </div>

        <KpiRow />
        <DepartmentRevenue dept={dept} />
        <TopDoctors query={query} onSoon={soon} />
        <AiEngine />
        <AiRecommendation onSoon={soon} onApplied={() => showToast("Recommendation applied. We'll track the waiting-time impact.")} />

        <Toast text={toast} />
      </div>
    </Canvas>
  );
}
