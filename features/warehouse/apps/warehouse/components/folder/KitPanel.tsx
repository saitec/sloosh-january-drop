"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import { openFor, type Here } from "@/components/dialogs/subject";
import { Btn } from "@/components/ui/Btn";
import { COPIED_MS, copyText } from "@/components/ui/CopyRow";
import { Critter } from "@/components/ui/Critter";
import { Empty } from "@/components/ui/Empty";
import { Icon } from "@/components/ui/Icon";
import { ReadPill } from "@/components/ui/ReadPill";
import type { KitView } from "@/lib/contract";
import { cx } from "@/lib/dom";
import { useRead, useReadUnderWay } from "@/lib/hooks";
import { say } from "@/lib/live";
import { FigureTile } from "./FileTile";
import {
  fontUse,
  hrefOf,
  kitFigures,
  webShots,
  type WebShot,
} from "./view-logic";

// The brand on one page, from GET /kit: logo, colours, type, website, characters, poses and
// backgrounds. A part the read did not find is left out.

function Part({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}): ReactElement {
  return (
    <section className="part">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Colours({ kit }: { kit: KitView }): ReactElement {
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), COPIED_MS);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="swatches">
      {kit.palette.map((c, i) => {
        const done = copied === c.hex;
        return (
          <button
            key={`${c.hex}-${i}`}
            type="button"
            className={cx("swatch", done && "is-done")}
            title={`Copy ${c.hex}`}
            data-sound="tap"
            onClick={() => {
              void copyText(c.hex).then((ok) => {
                if (!ok) return;
                setCopied(c.hex);
                say(`Copied ${c.hex}`);
              });
            }}
          >
            <i style={{ background: c.hex }} />
            <b>{c.name?.trim() || c.hex}</b>
            <span>
              {done ? <Icon name="tick" /> : null}
              {done ? "Copied" : c.hex}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** One website picture: it opens its file; an old screenshot opens its address. */
function Shot({
  shot,
  index,
  here,
}: {
  shot: WebShot;
  index: number;
  here: Here;
}): ReactElement {
  const router = useRouter();
  const { refId, src, label } = shot;
  const open = (): void => {
    if (refId) {
      router.push(hrefOf(here.slug, { type: "ref", id: refId }));
      return;
    }
    if (!src) return;
    const w = window.open(src, "_blank", "noopener,noreferrer");
    if (w) w.opener = null;
  };
  return (
    <button
      type="button"
      className={cx("shot", shot.phone && "shot--phone")}
      data-id={refId ?? undefined}
      data-sound="tap"
      aria-label={
        label ? `Open the ${label} screenshot` : `Open screenshot ${index + 1}`
      }
      onClick={open}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- a signed screenshot URL
        <img src={src} alt="" loading="lazy" decoding="async" />
      ) : null}
      {label ? <span>{shot.phone ? "On a phone" : label}</span> : null}
    </button>
  );
}

/**
 * An owner's "Read the brand again". It stays off for the whole read: research runs on after the
 * kit is ready, and a second read would pay for it twice. Mounted only for an owner.
 */
function ReadAgainBtn({
  here,
  building,
}: {
  here: Here;
  building: boolean;
}): ReactElement {
  const live = useReadUnderWay(useRead());
  if (live) return <ReadPill />;
  return (
    <Btn
      label="Read the brand again"
      icon="sync"
      size="sm"
      disabled={building}
      onClick={() => openFor("kit-refresh", { here })}
    />
  );
}

/** `canRead` (an owner) shows "Read the brand again": the service refuses anyone else. */
export function KitPanel({
  kit,
  here,
  canRead,
}: {
  kit: KitView;
  here: Here;
  canRead: boolean;
}): ReactElement {
  const building = kit.status === "building";
  const line = kit.tagline?.trim();
  const about = kit.overview?.trim();
  const shots = webShots(kit);
  const figures = [
    { title: "Characters", list: kitFigures(kit.characters, "Character") },
    { title: "Poses", list: kitFigures(kit.poses, "Pose") },
    { title: "Backgrounds", list: kitFigures(kit.scenes, "Background") },
  ].filter((f) => f.list.length > 0);
  const again = canRead ? (
    <ReadAgainBtn here={here} building={building} />
  ) : null;
  const blank =
    !building &&
    !kit.logos.length &&
    !kit.palette.length &&
    !kit.fonts.length &&
    !shots.length &&
    !figures.length &&
    !about &&
    !line;
  if (blank)
    return (
      <Empty
        critter={kit.status === "failed" ? "lizard" : "cat-yawn"}
        title={
          kit.status === "failed"
            ? "We couldn’t read the brand"
            : "Nothing found yet"
        }
        text="Add your own files here."
      >
        {again}
      </Empty>
    );
  return (
    <div className="kit">
      {building ? (
        <div className="wait" role="status">
          <Critter id="dog-sniff" />
          <p>Reading the brand. This takes a few minutes.</p>
        </div>
      ) : null}
      {about || line ? (
        <div className="kit__words">
          {line ? <p className="kit__line">{line}</p> : null}
          {about ? <p className="kit__about">{about}</p> : null}
        </div>
      ) : null}
      {shots.length > 0 ? (
        <div className="shots" role="group" aria-label="Website">
          {shots.map((x, i) => (
            <Shot key={x.key} shot={x} index={i} here={here} />
          ))}
        </div>
      ) : null}
      {kit.logos.length > 0 ? (
        <Part title="Logo">
          <div className="logos">
            {kit.logos.map((l, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- a signed logo URL
              <img key={l.url} src={l.url} alt={`Logo ${i + 1}`} />
            ))}
          </div>
        </Part>
      ) : null}
      {kit.palette.length > 0 ? (
        <Part title="Colours">
          <Colours kit={kit} />
        </Part>
      ) : null}
      {kit.fonts.length > 0 ? (
        <Part title="Type">
          <div className="faces">
            {kit.fonts.map((f, i) => (
              <div key={i} className="face">
                <span
                  style={{
                    fontFamily: `"${f.family ?? ""}", var(--font-sans)`,
                  }}
                >
                  Aa
                </span>
                <b>{f.family?.trim() || "Typeface"}</b>
                <small>{fontUse(f)}</small>
              </div>
            ))}
          </div>
        </Part>
      ) : null}
      {figures.map((f) => (
        <Part key={f.title} title={f.title}>
          <div className="grid">
            {f.list.map((x, i) => (
              <FigureTile
                key={`${x.url}-${i}`}
                url={x.url}
                name={x.name}
                index={i}
              />
            ))}
          </div>
        </Part>
      ))}
      {again ? <div className="row">{again}</div> : null}
    </div>
  );
}
