"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactElement,
} from "react";
import { afterLoad, cx } from "@/lib/dom";

// Sloosh's clay critters. One on screen at a time, as company: an empty place, a wait, a welcome.
// On ink a critter stands in a yellow disc; on yellow and on paper it stands bare.

const BASE =
  "https://sloosh-design-system.tech-9ce.workers.dev/brand/clay/loops/";

/** The loops this app uses. */
export type CritterId =
  | "cat-yawn"
  | "cat-groom"
  | "cat-glance"
  | "dog-sniff"
  | "dog-wag"
  | "bird-tilt"
  | "bird-preen"
  | "mouse-sniff"
  | "mouse-wash"
  | "fish-bubble"
  | "squirrel"
  | "lizard"
  | "hen";

function watchTheme(onChange: () => void): () => void {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => mo.disconnect();
}
const isInk = (): boolean => document.documentElement.dataset.theme !== "light";

const STILL = "(prefers-reduced-motion: reduce)";
function watchStill(onChange: () => void): () => void {
  const mq = matchMedia(STILL);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
const isStill = (): boolean => matchMedia(STILL).matches;

export interface CritterProps {
  id: CritterId;
  /** "yellow" on a yellow stage, "brand" on a brand's colour; otherwise it follows the page. */
  ground?: "yellow" | "page" | "brand";
  className?: string;
}

export function Critter({
  id,
  ground = "page",
  className,
}: CritterProps): ReactElement {
  const ink = useSyncExternalStore(watchTheme, isInk, () => true);
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  // The loop waits its turn: the page and its pictures load first, with the still in its place.
  const [moves, setMoves] = useState(false);
  useEffect(() => afterLoad(() => setMoves(true)), []);
  const disc = ground === "brand" || (ground === "page" && ink);
  const src = BASE + id;
  const poster = disc ? `${src}.jpg` : `${src}-bare.png`;
  const cls = cx("critter", disc && "critter--disc", className);
  if (still || !moves)
    // eslint-disable-next-line @next/next/no-img-element -- a hosted still, sized by CSS
    return <img className={cls} src={poster} alt="" />;
  return (
    <video
      // A new source needs a new element: a playing video ignores changed <source> tags.
      key={poster}
      className={cls}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      aria-hidden="true"
    >
      {disc ? (
        <>
          <source src={`${src}.webm`} type="video/webm" />
          <source src={`${src}.mp4`} type="video/mp4" />
        </>
      ) : (
        <>
          <source src={`${src}-bare.mov`} type='video/mp4; codecs="hvc1"' />
          <source src={`${src}-bare.webm`} type="video/webm" />
        </>
      )}
    </video>
  );
}
