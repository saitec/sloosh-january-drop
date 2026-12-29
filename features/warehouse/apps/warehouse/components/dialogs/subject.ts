"use client";

import { useSyncExternalStore } from "react";
import { openModal } from "@/lib/store";
import type { FileItem } from "@/components/folder/files";
import type { ConnectApp } from "@/components/ui/connect-steps";

// What an open dialog is about: the file (rename, move, rule-edit), the folder it was opened from (link,
// board, rule, comp) and the files beside it (rename's duplicate check). The UI store holds only
// the dialog's name, so this small store holds the rest.

export type DialogName =
  | "readme"
  | "news"
  | "connect"
  | "rename"
  | "move"
  | "board"
  | "rule"
  | "rule-edit"
  | "comp"
  | "link"
  | "kit-refresh"
  | "folder";

export const DIALOGS: readonly DialogName[] = [
  "readme",
  "news",
  "connect",
  "rename",
  "move",
  "board",
  "rule",
  "rule-edit",
  "comp",
  "link",
  "kit-refresh",
  "folder",
];

export const isDialogName = (v: string | null): v is DialogName =>
  v !== null && (DIALOGS as readonly string[]).includes(v);

export interface Here {
  /** The folder's id. */
  id: string;
  /** Its URL segment: a wall slug, or the id. */
  slug: string;
  name: string;
}

export interface Subject {
  item: FileItem | null;
  /** The files listed with it, for rename's check. */
  siblings: readonly FileItem[];
  /** The folder page it was opened from, or null on the wall. */
  here: Here | null;
  /** After a move, where to go (the drawer closes onto its folder). */
  afterMove: string | null;
  /** Pictures dropped on Moodboards: the new moodboard starts with them. */
  files: readonly File[];
}

const EMPTY: Subject = {
  item: null,
  siblings: [],
  here: null,
  afterMove: null,
  files: [],
};
let subject: Subject = EMPTY;
const subs = new Set<() => void>();

export const getSubject = (): Subject => subject;

function subscribe(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}

export function setSubject(next: Partial<Subject>): void {
  subject = { ...EMPTY, ...next };
  for (const fn of subs) fn();
}

export function useSubject(): Subject {
  return useSyncExternalStore(
    subscribe,
    () => subject,
    () => EMPTY,
  );
}

/** Opens a dialog about this subject. */
export function openFor(name: DialogName, next: Partial<Subject> = {}): void {
  setSubject(next);
  openModal(name);
}

/**
 * Opens the connect dialog on one app's tab: the store's modalArg names the app, and the dialog
 * reads it once when it mounts. Settings > Apps opens it from an app's row.
 */
export function openConnect(app: ConnectApp = "claude"): void {
  setSubject({});
  openModal("connect", app);
}

export function resetSubject(): void {
  subject = EMPTY;
  for (const fn of subs) fn();
}
