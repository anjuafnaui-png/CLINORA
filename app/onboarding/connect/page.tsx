"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/connect";
import Mobile from "@/components/responsive/connect";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
