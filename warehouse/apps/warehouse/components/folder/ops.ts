"use client";

import { useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";
import type { FolderUsage, ItemType, RefRole } from "@/lib/contract";
import { userError } from "@/lib/errors";
import type { Mark } from "@/lib/helpers";
import { qk, useWs } from "@/lib/hooks";
import { say } from "@/lib/live";
import { showToast } from "@/lib/store";
import type { FileItem } from "./files";
import {
  markChange,
  markToast,
  NO_AI_LICENCE,
  noAiFromLicence,
  noAiTags,
  noAiToast,
} from "./marks";

// What can be done to one file, folder tile or the open folder, with Undo where the API has the
// inverse (app.js:949-955, 1868-1882, 2020). Every write refreshes the brand's queries.

/** An error toast; a brand switched in another tab gets Reload. */
export function errorToast(e: unknown): void {
  const u = userError(e);
  showToast({
    text: u.text,
    tone: "error",
    action:
      u.kind === "workspace"
        ? { label: "Reload", run: () => window.location.reload() }
        : null,
  });
}

export interface FileOps {
  /** Renames; false when it failed (the toast says why). */
  rename: (x: FileItem, name: string) => Promise<boolean>;
  move: (x: FileItem, toId: string, toName: string) => Promise<boolean>;
  remove: (x: FileItem) => Promise<boolean>;
  /** Search only, or read by Claude and ChatGPT. */
  setUse: (
    folderId: string,
    name: string,
    from: FolderUsage | null,
    to: FolderUsage,
  ) => Promise<boolean>;
  /** A ref's Good example, Bad example or Winner mark; null clears it. Owner and admins only. */
  setMark: (x: FileItem, mark: Mark | null) => Promise<boolean>;
  /** No AI use on a ref or doc. Owner and admins only. */
  setNoAi: (x: FileItem, on: boolean) => Promise<boolean>;
}

const trashType = (x: FileItem): ItemType => x.type;

/** A write that worked; a ref's new revision for the next one. */
interface Done {
  rev: number | null;
}

export function useFileOps(): FileOps {
  const ws = useWs();
  const qc = useQueryClient();

  const refresh = async (): Promise<void> => {
    if (ws) await qc.invalidateQueries({ queryKey: qk.all(ws) });
  };

  /** Runs a write; on failure shows its error and returns null. */
  const run = async <T>(
    work: (ws: string) => Promise<T>,
  ): Promise<T | null> => {
    if (!ws) return null;
    try {
      const out = await work(ws);
      await refresh();
      return out;
    } catch (e) {
      errorToast(e);
      await refresh();
      return null;
    }
  };

  const undoable = (
    text: string,
    undo: (ws: string) => Promise<unknown>,
  ): void => {
    say(text);
    showToast({
      text,
      action: {
        label: "Undo",
        run: () => {
          void run(undo);
        },
      },
    });
  };

  const setName = async (
    ws: string,
    x: FileItem,
    name: string,
    revision: number | null,
  ): Promise<Done> => {
    if (x.type === "ref") {
      const r = await api.updateRef(ws, x.id, {
        expectedRevision: revision ?? 0,
        patch: { title: name },
      });
      return { rev: r.revision };
    }
    if (x.type === "doc") await api.updateDoc(ws, x.id, { title: name });
    else await api.updateFolder(ws, x.id, { name });
    return { rev: null };
  };

  const setFolder = async (
    ws: string,
    x: FileItem,
    to: string,
    revision: number | null,
  ): Promise<Done> => {
    if (x.type === "ref") {
      const r = await api.updateRef(ws, x.id, {
        expectedRevision: revision ?? 0,
        patch: { folderId: to },
      });
      return { rev: r.revision };
    }
    if (x.type === "doc") await api.updateDoc(ws, x.id, { folderId: to });
    else await api.updateFolder(ws, x.id, { parentId: to });
    return { rev: null };
  };

  const setRoleTags = async (
    ws: string,
    x: FileItem,
    patch: { role?: RefRole; tags: string[] },
    revision: number | null,
  ): Promise<Done> => {
    if (x.type === "ref") {
      const r = await api.updateRef(ws, x.id, {
        expectedRevision: revision ?? 0,
        patch,
      });
      return { rev: r.revision };
    }
    await api.updateDoc(ws, x.id, { tags: patch.tags });
    return { rev: null };
  };

  return {
    rename: async (x, name) => {
      const was = x.name;
      if (name === was) return true;
      const out = await run((w) => setName(w, x, name, x.revision));
      if (!out) return false;
      undoable("Renamed", (w) => setName(w, x, was, out.rev));
      return true;
    },
    move: async (x, toId, toName) => {
      const from = x.folderId;
      if (toId === from) return true;
      const out = await run((w) => setFolder(w, x, toId, x.revision));
      if (!out) return false;
      if (from)
        undoable(`Moved to ${toName}`, (w) => setFolder(w, x, from, out.rev));
      else {
        say(`Moved to ${toName}`);
        showToast(`Moved to ${toName}`);
      }
      return true;
    },
    remove: async (x) => {
      const done = await run(async (w) => {
        if (x.type === "ref") await api.deleteRef(w, x.id);
        else if (x.type === "doc") await api.deleteDoc(w, x.id);
        else await api.deleteFolder(w, x.id);
        return true;
      });
      if (!done) return false;
      undoable(`Deleted ${x.name}`, (w) =>
        api.restore(w, { type: trashType(x), id: x.id }),
      );
      return true;
    },
    setUse: async (folderId, name, from, to) => {
      const done = await run(async (w) => {
        await api.updateFolder(w, folderId, { usage: to });
        return true;
      });
      if (!done) return false;
      undoable(
        to === "search"
          ? `${name} is search only. The AI stops loading it.`
          : `Claude and ChatGPT read ${name} again.`,
        (w) => api.updateFolder(w, folderId, { usage: from }),
      );
      return true;
    },
    setMark: async (x, mark) => {
      if (x.type !== "ref") return false;
      const patch = markChange(x, mark);
      if (!patch) return true;
      const was = { role: x.role ?? "reference", tags: [...x.tags] };
      const out = await run((w) => setRoleTags(w, x, patch, x.revision));
      if (!out) return false;
      undoable(markToast(mark), (w) => setRoleTags(w, x, was, out.rev));
      return true;
    },
    setNoAi: async (x, on) => {
      if (x.type === "folder") return false;
      if (on === x.noAi) return true;
      if (!on && noAiFromLicence(x)) {
        showToast({ text: NO_AI_LICENCE, tone: "error" });
        return false;
      }
      const was = [...x.tags];
      const out = await run((w) =>
        setRoleTags(w, x, { tags: noAiTags(x.tags, on) }, x.revision),
      );
      if (!out) return false;
      undoable(noAiToast(on), (w) => setRoleTags(w, x, { tags: was }, out.rev));
      return true;
    },
  };
}
