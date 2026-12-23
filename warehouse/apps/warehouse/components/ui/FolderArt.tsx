import type { ReactElement, ReactNode } from "react";
import type { KitView } from "@/lib/contract";
import { Icon } from "./Icon";

// What a folder looks like: up to three prints fanned out of a pocket. The prints are always what is
// really inside: pictures, the brand's own logo, colours and type, or sheets of paper.

/** What the prints are when a folder has no pictures. */
export type Sheets = "rules" | "reviews" | "files";

export interface PrintsProps {
  pics: readonly string[];
  /** The Brand kit only. */
  kit?: KitView | null;
  sheets?: Sheets;
  /** The pictures are on their way: blank prints hold their place. */
  waiting?: boolean;
  /** Nothing in the folder: one outline waiting for a picture. */
  empty?: boolean;
}

function kitPrints(kit: KitView): ReactNode[] {
  const [first, second] = kit.palette;
  const out: ReactNode[] = [];
  if (kit.palette.length)
    out.push(
      <span className="print print--inks">
        {kit.palette.slice(0, 5).map((c, i) => (
          <i key={`${c.hex}-${i}`} style={{ background: c.hex }} />
        ))}
      </span>,
    );
  if (kit.fonts.length)
    out.push(
      <span
        className="print print--type"
        style={{ background: second?.hex ?? first?.hex }}
      >
        Aa
      </span>,
    );
  if (kit.logos[0])
    out.push(
      <span className="print print--logo">
        {/* eslint-disable-next-line @next/next/no-img-element -- a signed logo URL */}
        <img src={kit.logos[0].url} alt="" />
      </span>,
    );
  return out;
}

const SHEET_ICON: Readonly<Record<Sheets, string>> = {
  rules: "tick",
  reviews: "voice",
  files: "doc",
};

const sheet = (kind: Sheets): ReactNode => (
  <span className="print print--sheet">
    <Icon name={SHEET_ICON[kind]} />
    <i />
    <i />
    <i />
    <i />
  </span>
);

/** The fan on its own: left, right, then the front one. */
export function Prints({
  pics,
  kit,
  sheets = "files",
  waiting = false,
  empty = false,
}: PrintsProps): ReactElement {
  let list: ReactNode[];
  if (kit?.status === "ready" && (kit.logos.length || kit.palette.length))
    list = kitPrints(kit);
  else if (pics.length > 0)
    // The first picture is the front one, so it is drawn last.
    list = [...pics.slice(0, 3)].reverse().map((src) => (
      <span key={src} className="print">
        {/* eslint-disable-next-line @next/next/no-img-element -- a signed preview URL */}
        <img src={src} alt="" loading="lazy" decoding="async" />
      </span>
    ));
  else if (waiting)
    list = [0, 1, 2].map((i) => <span key={i} className="print" />);
  else if (empty)
    list = [
      <span key="empty" className="print print--empty">
        <Icon name="plus" />
      </span>,
    ];
  else list = [sheet(sheets), sheet(sheets), sheet(sheets)];
  return (
    <span className="prints" data-n={list.length} aria-hidden="true">
      {list.map((p, i) => (
        <span key={i} className="prints__at">
          {p}
        </span>
      ))}
    </span>
  );
}

/** A small folder with nothing written on it: a folder's tile, or the head of its page. */
export function FolderArt(props: PrintsProps): ReactElement {
  return (
    <span className="fold">
      <Prints {...props} />
      <span className="fold__lip" />
    </span>
  );
}
