"use client";

import { useSyncExternalStore } from "react";
import type { ThumbKind } from "@/components/ui/Thumb";

// Uploads in flight and the drop overlay (app.js:794, 1471-1497, 2161-2168): what the folder page
// shows as tiles still filing, the wall's "Filing 3…", and the files just added (their tick).

export interface PendingFile {
  key: string;
  folderId: string;
  name: string;
  kind: ThumbKind;
  /** A blob: URL of a picture, while it uploads. */
  img: string | null;
}

export interface UploadState {
  /** Files are being dragged over the page. */
  drag: boolean;
  pending: readonly PendingFile[];
  /** Ref ids just added: their tiles show the tick for a moment. */
  fresh: readonly string[];
}

const INITIAL: UploadState = { drag: false, pending: [], fresh: [] };
let state: UploadState = INITIAL;
const subs = new Set<() => void>();

export const getUploads = (): UploadState => state;

export function subscribeUploads(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function setUploads(
  patch: Partial<UploadState> | ((s: UploadState) => Partial<UploadState>),
): void {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  for (const fn of subs) fn();
}

/** Select a primitive or a stored reference, as with lib/store useUi. */
export function useUploads<T>(select: (s: UploadState) => T): T {
  return useSyncExternalStore(
    subscribeUploads,
    () => select(state),
    () => select(INITIAL),
  );
}

export const setDrag = (drag: boolean): void => {
  if (state.drag !== drag) setUploads({ drag });
};

export function addPending(files: readonly PendingFile[]): void {
  setUploads((s) => ({ pending: [...files, ...s.pending] }));
}

export function dropPending(keys: readonly string[]): void {
  const gone = new Set(keys);
  setUploads((s) => ({ pending: s.pending.filter((p) => !gone.has(p.key)) }));
}

/** How long a new tile keeps its tick (app.js:1496). */
export const FRESH_MS = 1600;

export function markFresh(ids: readonly string[]): void {
  if (ids.length === 0) return;
  setUploads((s) => ({ fresh: [...ids, ...s.fresh] }));
  setTimeout(() => {
    const gone = new Set(ids);
    setUploads((s) => ({ fresh: s.fresh.filter((id) => !gone.has(id)) }));
  }, FRESH_MS);
}

/** How many files are filing into each folder. */
export function pendingCounts(
  pending: readonly PendingFile[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of pending) out[p.folderId] = (out[p.folderId] ?? 0) + 1;
  return out;
}

// Files dropped on the page while the moodboard dialog is open go into the moodboard.
const boardSubs = new Set<(files: readonly File[]) => void>();

export function onBoardFiles(fn: (files: readonly File[]) => void): () => void {
  boardSubs.add(fn);
  return () => {
    boardSubs.delete(fn);
  };
}

export function sendBoardFiles(files: readonly File[]): void {
  for (const fn of boardSubs) fn(files);
}

export function resetUploads(): void {
  state = INITIAL;
  boardSubs.clear();
  for (const fn of subs) fn();
}
