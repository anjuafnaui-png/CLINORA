"use client";

import { ByDevice } from "@/components/device";
import Desktop from "@/components/exact/login";
import Mobile from "@/components/responsive/login";

export default function Page() {
  return <ByDevice Desktop={Desktop} Mobile={Mobile} />;
}
