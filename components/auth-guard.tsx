"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

/** Onboarding and the dashboard are for signed-in CEOs; anyone else is sent to log in. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    supabase()
      .auth.getSession()
      .then(({ data }) => {
        if (!data.session) router.replace("/login");
      });
    const { data } = supabase().auth.onAuthStateChange((e) => e === "SIGNED_OUT" && router.replace("/login"));
    return () => data.subscription.unsubscribe();
  }, [router]);
  return <>{children}</>;
}
