"use client";

import { useState, type MouseEvent, type ReactElement } from "react";
import type { Here } from "@/components/dialogs/subject";
import { HasPop, useMenu } from "@/components/ui/Menu";
import { Badge } from "@/components/ui/Badge";
import { IconBtn } from "@/components/ui/Btn";
import { Icon } from "@/components/ui/Icon";
import { Thumb, type BoardPic, type ThumbKind } from "@/components/ui/Thumb";
import { cx } from "@/lib/dom";
import { badgeOf } from "@/lib/helpers";
import { FileMenu } from "./FileMenu";
import {
  menuFlip,
  tileMeta,
  type FileItem,
  type MenuFlip,
  type Wall,
} from "./files";
import type { GuideCover } from "./view-logic";

// A file's tile (app.js:1170-1180), the loading tiles (app.js:1101), a tile still uploading, and the
// Brand kit's picture tiles (app.js:1215).

/** Loading tiles. */
export function SkelTiles({ n }: { n: number }): ReactElement {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="tile" aria-hidden="true">
          <span className="tile__pic skel" />
          <span className="skel skel--line skel--name" />
          <span className="skel skel--line" />
        </div>
      ))}
    </>
  );
}

/** A file still uploading (or a competitor still being read): a busy tile with no menu. */
export function BusyTile({
  name,
  index,
}: {
  name: string;
  index: number;
}): ReactElement {
  return (
    <div className="tile is-up" style={{ "--i": Math.min(index, 18) }}>
      <button type="button" className="tile__open" aria-busy="true">
        <span className="tile__pic skel" />
        <span className="tile__name">{name}</span>
        <span className="skel skel--line" />
      </button>
    </div>
  );
}

export interface FileTileProps {
  item: FileItem;
  index: number;
  /** Open in the drawer. */
  on: boolean;
  /** Just added: shows the tick. */
  fresh: boolean;
  /** A signed preview picture. */
  img: string | null;
  /** A moodboard's first pictures. */
  board?: readonly BoardPic[];
  /** The brand's DESIGN.md: the prototype's guide cover. */
  guide?: GuideCover | null;
  /** The line under the name; tileMeta by default. */
  meta?: string;
  segment: string;
  here: Here;
  /** The page's folder as stored, which a rule tile names; null while it is unknown. */
  ruleFolder: { id: string; name: string } | null;
  siblings: readonly FileItem[];
  wall: Wall | null;
  openId: string | null;
  onOpen: (x: FileItem) => void;
}

const thumbKindOf = (x: FileItem): ThumbKind => x.kind;

export function FileTile({
  item,
  index,
  on,
  fresh,
  img,
  board,
  guide,
  meta,
  segment,
  here,
  ruleFolder,
  siblings,
  wall,
  openId,
  onOpen,
}: FileTileProps): ReactElement {
  const m = useMenu(`tile:${item.id}`);
  const [pos, setPos] = useState<{ flip: MenuFlip; up: boolean }>({
    flip: null,
    up: false,
  });
  const b = badgeOf({
    tags: item.tags,
    role: item.role ?? undefined,
    noAi: item.noAi,
  });
  const thumb = (
    <Thumb
      kind={thumbKindOf(item)}
      name={item.name}
      img={img}
      url={item.url}
      text={item.text}
      board={board}
      guide={guide}
    />
  );
  const toggle = (e: MouseEvent<HTMLButtonElement>): void => {
    if (!m.open) {
      const r = e.currentTarget.getBoundingClientRect();
      setPos(
        menuFlip(r, {
          width: window.innerWidth,
          height: window.innerHeight,
          jump: 0,
        }),
      );
    }
    m.toggle();
  };
  return (
    <div
      className={cx(
        "tile",
        on && "is-on",
        fresh && "is-new",
        m.open && "is-menu",
      )}
      style={{ "--i": Math.min(index, 18) }}
    >
      <button
        type="button"
        className="tile__open"
        data-id={item.id}
        data-sound="tap"
        onClick={() => onOpen(item)}
      >
        <span className="tile__pic">
          {thumb}
          {b ? <Badge tone={b[0]}>{b[1]}</Badge> : null}
          {fresh ? (
            <span className="tile__ok">
              <Icon name="tick" />
            </span>
          ) : null}
        </span>
        <span className="tile__name">{item.name}</span>
        <span className="tile__meta">
          {meta ?? tileMeta(item, wall, ruleFolder)}
        </span>
      </button>
      <HasPop className="tile__more">
        <IconBtn
          icon="more"
          label={`Actions for ${item.name}`}
          aria-expanded={m.open}
          aria-haspopup="menu"
          onClick={toggle}
        />
        {m.open ? (
          <FileMenu
            item={item}
            segment={segment}
            here={here}
            siblings={siblings}
            wall={wall}
            openId={openId}
            className={cx(
              pos.flip && `filemenu--${pos.flip}`,
              pos.up && "pop--up",
            )}
          />
        ) : null}
      </HasPop>
    </div>
  );
}

/** A Brand kit picture: a character, a pose or a background. */
export function FigureTile({
  url,
  name,
  index,
}: {
  url: string;
  name: string;
  index: number;
}): ReactElement {
  return (
    <figure className="tile" style={{ "--i": index }}>
      <span className="tile__pic">
        <Thumb kind="image" name={name} img={url} />
      </span>
      <figcaption className="tile__name">{name}</figcaption>
    </figure>
  );
}
