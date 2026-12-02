"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/loading";
import Mobile from "@/components/responsive/loading";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
