"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/focus";
import Mobile from "@/components/responsive/focus";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
