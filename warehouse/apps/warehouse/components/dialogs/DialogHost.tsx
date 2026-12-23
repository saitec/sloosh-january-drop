"use client";

import { useEffect, type ReactElement } from "react";
import {
  IMPORT_AI_MODAL,
  ImportAiDialog,
} from "@/components/setup/ImportAiDialog";
import { isConnectApp } from "@/components/ui/connect-steps";
import { useUi } from "@/lib/store";
import { ConnectDialog, KitRefreshDialog } from "./AppDialogs";
import {
  CompDialog,
  LinkDialog,
  NewFolderDialog,
  RenameDialog,
  RuleDialog,
} from "./FormDialogs";
import { BoardDialog, MoveDialog } from "./PlaceDialogs";
import { NewsDialog, ReadmeDialog, useBrandName } from "./ReadmeDialog";
import {
  isDialogName,
  resetSubject,
  useSubject,
  type DialogName,
} from "./subject";

/**
 * Every dialog of the wall and folder pages, in #modal. The store holds the open dialog's name;
 * `subject.ts` holds what it is about. Each dialog mounts fresh when it opens, so its fields start
 * empty. "search" is the palette's and is not handled here.
 */
export function DialogHost(): ReactElement | null {
  const modal = useUi((s) => s.modal);
  const brand = useBrandName();

  // The subject goes once its dialog has gone.
  useEffect(() => {
    if (modal === null) resetSubject();
  }, [modal]);

  if (modal === IMPORT_AI_MODAL) return <ImportAiDialog brand={brand} />;
  if (!isDialogName(modal)) return null;
  // While it eases out (is-out) the store keeps its name, so it keeps its contents.
  return <Dialog key={modal} name={modal} />;
}

function Dialog({ name }: { name: DialogName }): ReactElement | null {
  const subject = useSubject();
  const arg = useUi((s) => s.modalArg);
  switch (name) {
    case "readme":
      return <ReadmeDialog />;
    case "news":
      return <NewsDialog />;
    case "connect": {
      // Keyed on the app, so a reopen on another app while this one eases out starts on it.
      const app = isConnectApp(arg) ? arg : "claude";
      return <ConnectDialog key={app} app={app} />;
    }
    case "rename":
      return <RenameDialog subject={subject} />;
    case "move":
      return <MoveDialog subject={subject} />;
    case "board":
      return <BoardDialog subject={subject} />;
    case "rule":
      return <RuleDialog subject={subject} />;
    case "rule-edit":
      return <RuleDialog subject={subject} edit />;
    case "comp":
      return <CompDialog />;
    case "link":
      return <LinkDialog subject={subject} />;
    case "kit-refresh":
      return <KitRefreshDialog />;
    case "folder":
      return <NewFolderDialog subject={subject} />;
  }
}
