"use client";

import { useMemo, type ReactElement } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { openFor } from "@/components/dialogs/subject";
import { useBoardPics, useKnownFolders } from "@/components/folder/data";
import { brandNameOf } from "@/components/shell/shell-logic";
import { Btn } from "@/components/ui/Btn";
import { Empty } from "@/components/ui/Empty";
import { Prints, type Sheets } from "@/components/ui/FolderArt";
import { Opening } from "@/components/ui/Opening";
import { Icon } from "@/components/ui/Icon";
import { ReadPill } from "@/components/ui/ReadPill";
import { Screen } from "@/components/ui/Screen";
import { pickFiles } from "@/components/upload/picker";
import { pendingCounts, useUploads } from "@/components/upload/store";
import { userError } from "@/lib/errors";
import { qk, useKit, useMe, useWorkspace, useWs } from "@/lib/hooks";
import {
  cardLabel,
  filingIn,
  isNotSetUp,
  wallCards,
  type WallCard,
} from "./wall-logic";
import { Ghosts } from "./Ghosts";
import { BrandHero } from "./BrandHero";

// Home: the brand, what goes in as three columns of folders, and two quiet cards.

/** A view-only brand whose wall staff have not made yet (GET /workspace 403 read_only). */
export function NotSetUp(): ReactElement {
  return (
    <main className="page">
      <Empty
        critter="cat-yawn"
        role="status"
        title="Not set up yet"
        text="Your folders show here when they are ready."
      />
    </main>
  );
}

export function WallError({
  text,
  onRetry,
}: {
  text: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <main className="page">
      <Empty
        critter="lizard"
        role="alert"
        title="We can’t open this Warehouse"
        text={text}
      >
        <Btn label="Try again" icon="sync" kind="primary" onClick={onRetry} />
      </Empty>
    </main>
  );
}

export interface FolderCardProps {
  card: WallCard;
  pics: readonly string[];
  /** Its pictures are on their way. */
  waiting?: boolean;
  /** Files on their way in. */
  filing: number;
}

/** What the prints are when a folder holds only words. */
export const sheetsOf = (slug: string): Sheets =>
  slug === "playbook" ? "rules" : slug === "reviews" ? "reviews" : "files";

/** One folder: what is in it peeks out of a pocket that says its name and count. */
export function FolderCard({
  card,
  pics,
  waiting,
  filing,
}: FolderCardProps): ReactElement {
  return (
    <Link className="card" href={card.href} aria-label={cardLabel(card)}>
      <span className="fold" data-filing={filing > 0 || undefined}>
        <Prints
          pics={pics}
          waiting={waiting}
          sheets={sheetsOf(card.slug)}
          empty={card.empty}
        />
        <span className="fold__lip">
          <b>
            <span aria-hidden="true">{card.emoji}</span> {card.name}
          </b>
          <span className="num">
            {filing > 0 ? `Adding ${filing}…` : card.inside}
          </span>
        </span>
      </span>
    </Link>
  );
}

/** At most three pictures, taken in turn from the card's folders. */
export function picsFor(
  card: Pick<WallCard, "pics">,
  boards: ReadonlyMap<string, readonly string[]>,
): string[] {
  const lists = card.pics.map((id) => boards.get(id) ?? []);
  const out: string[] = [];
  for (let i = 0; i < 3; i += 1)
    for (const l of lists) {
      const src = l[i];
      if (src && out.length < 3) out.push(src);
    }
  return out;
}

/** The page at "/". */
export function WallPage(): ReactElement {
  const qc = useQueryClient();
  const ws = useWs();
  const brand = brandNameOf(useMe().data);
  const wsq = useWorkspace();
  const known = useKnownFolders();
  const kit = useKit();
  const pending = useUploads((s) => s.pending);
  const filing = useMemo(() => pendingCounts(pending), [pending]);
  const { wall, top, byId } = known;
  const cards = useMemo(
    () => (wall ? wallCards(wall, top, byId) : []),
    [wall, top, byId],
  );
  const picIds = useMemo(() => cards.flatMap((c) => c.pics), [cards]);
  const boards = useBoardPics(picIds);

  if (wsq.isError && isNotSetUp(wsq.error)) return <NotSetUp />;
  if (known.error)
    return (
      <WallError
        text={userError(known.error).text}
        onRetry={() => {
          if (ws) void qc.invalidateQueries({ queryKey: qk.all(ws) });
          else void wsq.refetch();
        }}
      />
    );
  if (!wall || known.loading)
    return <Opening text={brand ? `Opening ${brand}` : "Opening Warehouse"} />;

  const own = kit.data?.scenes[0]?.url;
  const mine = boards.get(wall.mediaImages);
  // The Media card shows the first three; the fourth is new here.
  const pic =
    own ?? (kit.isPending || !mine ? undefined : (mine[3] ?? mine[0] ?? null));
  return (
    <Screen>
      <main className="page">
        <BrandHero
          name={brand || kit.data?.name || "Your brand"}
          kit={kit.data ?? null}
          waiting={kit.isPending}
          pic={pic}
        />
        <ReadPill />
        <section className="zone" aria-labelledby="goes-in">
          <div className="zone__top">
            <h2 id="goes-in">What goes in</h2>
            <Btn
              icon="link"
              label="Paste a link"
              onClick={() => openFor("link", { here: null })}
            />
            <Btn
              icon="upload"
              label="Add files"
              kind="primary"
              onClick={pickFiles}
            />
          </div>
          <div className="three">
            {cards
              .filter((c) => c.id !== wall.brandKit)
              .map((c) => (
                <FolderCard
                  key={c.id}
                  card={c}
                  pics={picsFor(c, boards)}
                  waiting={c.pics.some((id) => !boards.has(id))}
                  filing={filingIn(c.id, wall, filing)}
                />
              ))}
            <button
              type="button"
              className="card card--new"
              data-sound="tap"
              onClick={() => openFor("folder", { here: null })}
            >
              <Icon name="plus" />
              New folder
            </button>
          </div>
        </section>
        <Ghosts />
      </main>
    </Screen>
  );
}
