"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/landing";
import Mobile from "@/components/responsive/landing";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
