"use client";

import type { ReactElement } from "react";
import { useLive } from "@/lib/live";

/** The page's polite live region (app.js:224-228). Speak into it with say() from lib/live.ts. */
export function LiveRegion(): ReactElement {
  const text = useLive();
  return (
    <div className="sr" aria-live="polite">
      {text}
    </div>
  );
}
