"use client";

import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactElement,
} from "react";
import { cx } from "@/lib/dom";

// Sloosh's objects. One on screen at a time, doing one thing: an empty place, a wait, a welcome.
// They are crisp SVG, moved by lib/toys/objects.js (the same file as Sloosh Spaces), loaded after the
// page. They stop off screen, and hold still for anyone who asked for less motion.

/** crate: the brand goes in. gum: nothing here yet. mail: check your email. plug: connect.
 *  toaster: reading a file. unplugged: something failed. */
export type ToyId =
  | "crate"
  | "gum"
  | "mail"
  | "plug"
  | "toaster"
  | "unplugged";

interface Engine {
  mount: (el: HTMLElement) => void;
  stop: (el: HTMLElement) => void;
}

let engine: Promise<Engine> | undefined;
/** One download, shared by every object. A failed one can be tried again. */
function load(): Promise<Engine> {
  engine ??= import("@/lib/toys/objects")
    .then(() => (window as unknown as { Ob: Engine }).Ob)
    .catch((e: unknown) => {
      engine = undefined;
      throw e;
    });
  return engine;
}

function watchTheme(onChange: () => void): () => void {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => mo.disconnect();
}
const isInk = (): boolean => document.documentElement.dataset.theme !== "light";

export interface ToyProps {
  id: ToyId;
  /** "ink" on a stage that is always dark; otherwise it follows the page. */
  ground?: "ink" | "page";
  className?: string;
}

export function Toy({
  id,
  ground = "page",
  className,
}: ToyProps): ReactElement {
  const ink = useSyncExternalStore(watchTheme, isInk, () => true);
  const black = ground === "page" && !ink; // on paper the gold parts turn black
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    let gone = false;
    load().then(
      (ob) => {
        if (!gone && el) ob.mount(el);
      },
      () => {}, // company, not content: the page works without it
    );
    return () => {
      gone = true;
      if (el) void engine?.then((ob) => ob.stop(el));
    };
  }, [id, black]);
  // Another object, or another ground, starts afresh.
  return (
    <i
      key={id + String(black)}
      ref={ref}
      className={cx("toy", className)}
      data-ob={id}
      data-on={black ? "yellow" : undefined}
      aria-hidden="true"
    />
  );
}
