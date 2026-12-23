"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useState, type ReactElement, type ReactNode } from "react";
import type { ItemType, TrashItem } from "@/lib/contract";
import { itemsOf, useRestore, useTrash } from "@/lib/hooks";
import { showToast } from "@/lib/store";
import { Btn } from "@/components/ui/Btn";
import { Empty } from "@/components/ui/Empty";
import { Screen } from "@/components/ui/Screen";
import { Icon } from "@/components/ui/Icon";
import { Segs } from "@/components/ui/Segs";
import { SkelLines } from "@/components/ui/SkelLines";
import {
  restoredText,
  restoreFailure,
  tabOf,
  titleOf,
  TRASH_EMPTY,
  TRASH_FAILED,
  TRASH_TABS,
  trashMeta,
} from "./trash-logic";

/**
 * The Trash (u5 §8): deleted files, documents and folders, one tab each, with Restore. Every
 * member may restore. A file whose folder is still in the Trash answers 409 folder_in_trash; the
 * toast then says to restore the folder first and offers the Folders tab.
 */
export function TrashView(): ReactElement {
  const { userId } = useAuth({ treatPendingAsSignedOut: false });
  const queries = {
    ref: useTrash("ref"),
    doc: useTrash("doc"),
    folder: useTrash("folder"),
  };
  const [picked, setPicked] = useState<ItemType | null>(null);
  const [busy, setBusy] = useState<ReadonlySet<string>>(() => new Set());
  const restore = useRestore();

  const lists = {
    ref: itemsOf(queries.ref.data),
    doc: itemsOf(queries.doc.data),
    folder: itemsOf(queries.folder.data),
  };
  const loaded = TRASH_TABS.every((t) => queries[t.id].isSuccess);
  const settled = TRASH_TABS.every((t) => !queries[t.id].isPending);
  const anyItems = TRASH_TABS.some((t) => lists[t.id].length > 0);
  const failedTab = TRASH_TABS.find(
    (t) => queries[t.id].isError && !queries[t.id].data,
  );
  const empty = loaded && !anyItems;
  // Until a tab is picked, open the first one that has something in it, else one that failed, so
  // its error and Try again are not hidden behind an empty tab.
  const tab: ItemType =
    picked ??
    (settled
      ? (TRASH_TABS.find((t) => lists[t.id].length > 0) ?? failedTab)?.id
      : null) ??
    "ref";
  const q = queries[tab];
  const list = lists[tab];

  const onRestore = async (t: TrashItem): Promise<void> => {
    const key = `${t.type}:${t.id}`;
    // A keyboard press can still reach a busy button (is-busy stops only the pointer).
    if (busy.has(key)) return;
    setBusy((s) => new Set(s).add(key));
    try {
      await restore.mutateAsync({ type: t.type, id: t.id });
      showToast(restoredText(t));
    } catch (e) {
      const f = restoreFailure(e);
      showToast({
        text: f.text,
        tone: "error",
        action:
          f.kind === "folder_first" && t.type !== "folder"
            ? { label: "Show folders", run: () => setPicked("folder") }
            : null,
      });
    } finally {
      setBusy((s) => {
        const n = new Set(s);
        n.delete(key);
        return n;
      });
    }
  };

  let body: ReactNode;
  if (empty) {
    body = <Empty critter="cat-groom" title={TRASH_EMPTY} />;
  } else if (q.isError && !q.data) {
    body = (
      <Empty critter="lizard" role="alert" title={TRASH_FAILED}>
        <Btn
          label="Try again"
          icon="sync"
          kind="primary"
          onClick={() => {
            // A refetch of a failed list starts as pending; keep its tab, not the first one.
            setPicked(tab);
            void q.refetch();
          }}
        />
      </Empty>
    );
  } else if (q.isPending) {
    body = <SkelLines label="Loading the Trash" />;
  } else if (!list.length) {
    body = <p className="none">{tabOf(tab)?.none ?? TRASH_EMPTY}</p>;
  } else {
    body = (
      <>
        <ul className="lines">
          {list.map((t) => {
            const key = `${t.type}:${t.id}`;
            const name = titleOf(t);
            return (
              <li key={key} className="line line--2">
                <Icon
                  name={
                    t.type === "folder"
                      ? "folder"
                      : t.type === "doc"
                        ? "doc"
                        : "image"
                  }
                />
                <span className="line__t">
                  <b>{name}</b>
                  <small>{trashMeta(t, userId)}</small>
                </span>
                <Btn
                  label="Restore"
                  size="sm"
                  icon="restore"
                  loading={busy.has(key)}
                  aria-label={`Restore ${name}`}
                  onClick={() => void onRestore(t)}
                />
              </li>
            );
          })}
        </ul>
        {q.hasNextPage ? (
          <Btn
            label="Show more"
            icon="down"
            size="sm"
            loading={q.isFetchingNextPage}
            onClick={() => {
              if (!q.isFetchingNextPage) void q.fetchNextPage();
            }}
          />
        ) : null}
      </>
    );
  }

  return (
    <Screen>
      <main className="page">
        <nav className="crumbs" aria-label="You are in">
          <Link href="/">
            <Icon name="left" />
            Warehouse
          </Link>
        </nav>
        <header className="head">
          <h1>Trash</h1>
        </header>
        <Segs
          label="Kind"
          value={tab}
          onChange={setPicked}
          items={TRASH_TABS.map((t) => ({
            id: t.id,
            name: t.name,
            // A count only when the whole list is here.
            count:
              queries[t.id].isSuccess && !queries[t.id].hasNextPage
                ? lists[t.id].length
                : null,
          }))}
        />
        <div className="narrow">{body}</div>
      </main>
    </Screen>
  );
}
