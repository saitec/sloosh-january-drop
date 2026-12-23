import type { ReactElement } from "react";
import { FolderArt } from "./FolderArt";
import { Icon } from "./Icon";

/** What a file looks like small: on a tile, in a row, in search and in the drawer. */
export type ThumbKind =
  | "image"
  | "video"
  | "audio"
  | "link"
  | "doc"
  | "pdf"
  | "board";

/** One square of a moodboard's thumb: a picture, or a saved link. */
export type BoardPic = { src: string } | { link: true };

export interface ThumbProps {
  kind: ThumbKind;
  /** The file's name: a doc's title when its text has none. */
  name: string;
  /** A picture to show (a preview URL). With one, image, video and link show it. */
  img?: string | null;
  /** A link's address. */
  url?: string | null;
  /** A video's or a recording's length, "0:42". */
  duration?: string | null;
  /** A doc's text: its first line is the title, the next four are shown. */
  text?: string | null;
  /** A moodboard's first four pictures and links. */
  board?: readonly BoardPic[];
  /** A doc's "guide" cover: a word on the brand's colours (the brand's DESIGN.md). */
  guide?: { word: string; ground: string; ink: string } | null;
}

// A recording's bars, the same for every file (app.js:478).
const WAVE = [
  38, 62, 80, 54, 90, 46, 70, 100, 58, 84, 40, 66, 92, 50, 74, 44, 60, 34,
];

/** A file, small: its picture when there is one, else a drawing of what it is. */
export function Thumb({
  kind,
  name,
  img,
  url,
  duration,
  text,
  board,
  guide,
}: ThumbProps): ReactElement {
  // Only a length the file came with; never a made-up one.
  const dur = duration ? <span className="th__dur">{duration}</span> : null;
  if (kind === "board") {
    const pics = (board ?? []).flatMap((p) => ("src" in p ? [p.src] : []));
    return <FolderArt pics={pics} empty={(board ?? []).length === 0} />;
  }
  if (img && (kind === "image" || kind === "video" || kind === "link")) {
    return (
      <span className="th th--pic">
        {/* eslint-disable-next-line @next/next/no-img-element -- a signed preview URL */}
        <img src={img} alt="" loading="lazy" decoding="async" />
        {kind === "video" ? (
          <>
            <span className="th__play">
              <Icon name="play" />
            </span>
            {dur}
          </>
        ) : kind === "link" ? (
          <span className="th__url">
            <Icon name="globe" />
            <span>{url ?? ""}</span>
          </span>
        ) : null}
      </span>
    );
  }
  switch (kind) {
    case "image":
    case "video":
      return (
        <span className="th th--blank">
          <Icon name={kind === "video" ? "videos" : "image"} />
          {kind === "video" ? dur : null}
        </span>
      );
    case "audio":
      return (
        <span className="th th--audio">
          <span className="th__wave">
            {WAVE.map((h, i) => (
              <i key={i} style={{ "--h": `${h}%` }} />
            ))}
          </span>
          {dur}
        </span>
      );
    case "link":
      return (
        <span className="th th--link">
          <Icon name="globe" />
          <b>{url ?? ""}</b>
        </span>
      );
    case "doc":
    case "pdf": {
      if (guide)
        return (
          <span className="th th--doc">
            <span
              className="th__paper th__paper--brand"
              style={{ background: guide.ground, color: guide.ink }}
            >
              <b className="th__word">{guide.word}</b>
              <span>Brand guidelines</span>
            </span>
          </span>
        );
      const lines = (text ?? "").split("\n").filter((l) => l.trim());
      const title = (lines[0] ?? name).replace(/^#+\s*/, "");
      return (
        <span className="th th--doc">
          <span className="th__paper">
            <b>{title}</b>
            {kind === "pdf" ? (
              <>
                <i />
                <i />
                <i />
                <i />
                <em>PDF</em>
              </>
            ) : (
              lines
                .slice(1, 5)
                .map((l, i) => (
                  <span key={i}>{l.replace(/^[#\-\d.\s]+/, "")}</span>
                ))
            )}
          </span>
        </span>
      );
    }
  }
}
