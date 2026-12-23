"use client";

import { useMemo } from "react";
import { useKnownFolders } from "@/components/folder/data";
import { openFor, type Here } from "@/components/dialogs/subject";
import type { ImpItem } from "@/components/ui/ImpList";
import type { Folder, SiteImport, Workspace } from "@/lib/contract";
import { slugForFolder } from "@/lib/folders";
import { useImports, useWs } from "@/lib/hooks";
import {
  importIcon,
  importLabel,
  importName,
  importOpen,
  importReasonText,
  shownImports,
  skipImport,
  skipKeyOf,
  STALLED_TEXT,
  useImportSkips,
} from "@/lib/imports";

/** The folder an import saves into, for its row and for Try again; null when not known. */
export function importHere(
  folderId: string | null,
  byId: ReadonlyMap<string, Folder>,
  wall: Workspace["wall"] | null,
): Here | null {
  const f = folderId ? byId.get(folderId) : undefined;
  if (!f) return null;
  return {
    id: f.id,
    slug: wall ? slugForFolder(f.id, wall) : f.id,
    name: f.name,
  };
}

/** Try again's default: the Paste a link dialog, for the import's folder (else Moodboards). */
export const pasteAgain = (here: Here | null): void =>
  openFor("link", { here });

export interface ImportRowActions {
  /** Try again: Paste a link again, into the import's folder when known. */
  onRetry: (here: Here | null) => void;
  /** Skip: hides this failure (skipKeyOf) in this browser. */
  onSkip: (key: string) => void;
}

/**
 * One import as a row of the import list (ImpList): open rows import, finished rows show
 * "Saved" and a tick, failed rows say why and offer Skip and Try again.
 */
export function importItem(
  i: SiteImport,
  here: Here | null,
  act: ImportRowActions,
): ImpItem {
  const what = importLabel(i.mediaType);
  const base = {
    id: `import:${i.id}`,
    name: importName(i),
    mark: importIcon(i.mediaType),
    sub: here ? `${what} in ${here.name}` : what,
    verb: "Try again",
    onGo: () => act.onRetry(here),
  };
  if (importOpen(i))
    return {
      ...base,
      state: "run",
      sub: i.stalled ? STALLED_TEXT : base.sub,
    };
  if (i.status === "done") return { ...base, state: "done" };
  return {
    ...base,
    state: "fail",
    sub: importReasonText(i.reasonCode),
    onSkip: () => act.onSkip(skipKeyOf(i)),
  };
}

/**
 * The brand's imports as import-list rows, newest change first, without the failed rows this
 * browser skipped. Polls while one is open. Set-up passes its brand as `pinned`.
 */
export function useImportItems(
  onRetry: (here: Here | null) => void,
  pinned?: string,
): ImpItem[] {
  const live = useWs();
  const ws = pinned ?? live;
  const q = useImports(pinned);
  const skipped = useImportSkips(ws);
  const { byId, wall } = useKnownFolders();
  return useMemo(() => {
    if (!ws || !q.data) return [];
    const act: ImportRowActions = {
      onRetry,
      onSkip: (key) => skipImport(ws, key),
    };
    return shownImports(q.data.items, skipped).map((i) =>
      importItem(i, importHere(i.folderId, byId, wall), act),
    );
  }, [ws, q.data, skipped, byId, wall, onRetry]);
}
