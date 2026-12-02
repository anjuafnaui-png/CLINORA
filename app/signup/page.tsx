"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/signup";
import Mobile from "@/components/responsive/signup";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
