"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ReactElement } from "react";
import { afterLoad } from "@/lib/dom";
import { useUi } from "@/lib/store";

const Dialogs = dynamic(
  () => import("@/components/dialogs/DialogHost").then((m) => m.DialogHost),
  { ssr: false },
);
const Palette = dynamic(
  () => import("@/components/palette/Palette").then((m) => m.Palette),
  { ssr: false },
);

/**
 * The dialogs and the search palette. Nobody needs them to see a page, so their code comes once
 * the page has loaded, or at once when something opens one first.
 */
export function Later(): ReactElement | null {
  const [on, setOn] = useState(false);
  const wanted = useUi((s) => s.modal !== null);
  // Once opened, they stay: closing one still needs its code for the way out.
  if (wanted && !on) setOn(true);
  useEffect(() => (on ? undefined : afterLoad(() => setOn(true))), [on]);
  return on ? (
    <>
      <Dialogs />
      <Palette />
    </>
  ) : null;
}
