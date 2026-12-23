"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import { ownsBrand } from "@/components/auth/logic";
import { openFor, type Here } from "@/components/dialogs/subject";
import { mdName } from "@/components/drawer/logic";
import { copyText } from "@/components/ui/CopyRow";
import {
  Menu,
  MenuCheckItem,
  MenuDivider,
  MenuItem,
} from "@/components/ui/Menu";
import * as api from "@/lib/api";
import { saveText } from "@/lib/dom";
import { markOf } from "@/lib/helpers";
import { useMe, useWs } from "@/lib/hooks";
import { say } from "@/lib/live";
import { closeMenu, showToast } from "@/lib/store";
import { fileUrl, lockedFor, type FileItem, type Wall } from "./files";
import { MarkItems } from "./MarkItems";
import { errorToast, useFileOps } from "./ops";
import { canChange, hrefOf } from "./view-logic";

// Everything you can do with one file (app.js:1102-1112). The same list sits under a tile's
// "more" button and a Rules row's. A wall folder cannot be renamed, moved or deleted. A member
// cannot move or delete a protected doc, such as DESIGN.md. The brand's owner and admins also get
// the marks: Mark as a good example, a bad example or a winner, and Clear the mark on a ref, and No
// AI use on a ref or doc. Members see the badge on the tile only.

export interface FileMenuProps {
  item: FileItem;
  /** The folder page's URL segment: a wall slug or a folder id. */
  segment: string;
  here: Here;
  siblings: readonly FileItem[];
  wall: Wall | null;
  /** The open file in the drawer; deleting it closes the drawer. */
  openId: string | null;
  className?: string;
}

/** Opens a URL in a new tab; opened at once, so a popup blocker lets it through. */
function openTab(): Window | null {
  const w = window.open("", "_blank");
  if (w) w.opener = null;
  return w;
}

export function FileMenu({
  item,
  segment,
  here,
  siblings,
  wall,
  openId,
  className,
}: FileMenuProps): ReactElement {
  const router = useRouter();
  const ws = useWs();
  const me = useMe();
  const ops = useFileOps();
  const isLink = item.kind === "link";
  const owner = me.data !== undefined && ownsBrand(me.data);
  const changes = canChange(item, wall);
  // Move and Delete: memory-service answers a member 403 owner_only on a protected doc.
  const movable = changes && !lockedFor(item, owner);
  const marks = item.type !== "folder" && owner;

  const download = async (): Promise<void> => {
    if (isLink) {
      const w = openTab();
      if (w) w.location.href = `https://${item.url ?? ""}`;
      return;
    }
    if (item.type === "doc") {
      saveText(mdName(item.name), item.text ?? "");
      return;
    }
    if (item.type !== "ref" || !ws) return;
    const w = openTab();
    try {
      const r = await api.getRef(ws, item.id);
      if (!r.previewUrl) throw new Error("no url");
      if (w) w.location.href = r.previewUrl;
    } catch (e) {
      w?.close();
      errorToast(e);
    }
  };

  const copyLink = async (): Promise<void> => {
    const url =
      item.type === "folder"
        ? `${window.location.origin}${hrefOf(segment, item)}`
        : fileUrl(window.location.origin, segment, item.id);
    const ok = await copyText(url);
    const text = ok ? "Link copied" : "Couldn’t copy the link";
    say(text);
    showToast({ text, tone: ok ? "ok" : "error" });
  };

  const run = (fn: () => void) => () => {
    closeMenu();
    fn();
  };

  return (
    <Menu
      className={["filemenu", className].filter(Boolean).join(" ")}
      label={`Actions for ${item.name}`}
    >
      <MenuItem
        icon="eye"
        label="Open"
        onClick={run(() => router.push(hrefOf(segment, item)))}
      />
      {item.type === "folder" ? null : (
        <MenuItem
          icon={isLink ? "globe" : "download"}
          label={isLink ? "Open the site" : "Download"}
          onClick={run(() => void download())}
        />
      )}
      <MenuItem
        icon="link"
        label="Copy link"
        onClick={run(() => void copyLink())}
      />
      {changes ? (
        <MenuItem
          icon="edit"
          label="Rename"
          onClick={run(() => openFor("rename", { item, siblings, here }))}
        />
      ) : null}
      {movable ? (
        <MenuItem
          icon="move"
          label="Move"
          onClick={run(() =>
            openFor("move", {
              item,
              siblings,
              here,
              afterMove: openId === item.id ? `/f/${segment}` : null,
            }),
          )}
        />
      ) : null}
      {marks ? (
        <>
          <MenuDivider />
          {item.type === "ref" ? (
            <MarkItems
              mark={markOf(item)}
              onPick={(to) => void ops.setMark(item, to)}
            />
          ) : null}
          <MenuCheckItem
            icon="lock"
            label="No AI use"
            checked={item.noAi}
            onClick={run(() => void ops.setNoAi(item, !item.noAi))}
          />
        </>
      ) : null}
      {movable ? (
        <>
          <MenuDivider />
          <MenuItem
            icon="trash"
            label="Delete"
            danger
            onClick={run(() => {
              void ops.remove(item).then((done) => {
                if (done && openId === item.id)
                  router.push(`/f/${encodeURIComponent(segment)}`);
              });
            })}
          />
        </>
      ) : null}
    </Menu>
  );
}
