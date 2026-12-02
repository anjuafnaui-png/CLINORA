"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/insight";
import Mobile from "@/components/responsive/insight";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
