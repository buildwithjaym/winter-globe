"use client";

import * as React from "react";
import { SnowGlobe } from "@/components/ui/snow-globe";

/** Drag the globe to turn it, flick it or press Space to shake it, and watch the snow settle. */
export default function SnowGlobeDemo() {
  return (
    <main className="relative h-screen min-h-[340px] w-full overflow-hidden">
      <SnowGlobe label="HAPPY HOLIDAYS" demo style={{ width: "100%", height: "100%", minHeight: 0 }} />
    </main>
  );
}
