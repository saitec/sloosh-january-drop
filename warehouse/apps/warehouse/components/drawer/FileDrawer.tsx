"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { createPortal } from "react-dom";
import { ownsBrand } from "@/components/auth/logic";
import { openFor, type Here } from "@/components/dialogs/subject";
import {
  placeOf,
  useCachedFolder,
  useFolderItems,
  useKnownFolders,
  usePreviews,
} from "@/components/folder/data";
import {
  itemOfDoc,
  itemOfRef,
  lockedFor,
  wallNameOf,
  type FileItem,
} from "@/components/folder/files";
import { errorToast, useFileOps } from "@/components/folder/ops";
import { drawerAiText } from "./ai-text";
import { askFor } from "@/components/shell/shell-logic";
import { Continue } from "@/components/ui/Continue";
import { copyText } from "@/components/ui/CopyRow";
import { focusLost, isTouch, saveText, usePortalHost } from "@/lib/dom";
import { Eyes } from "@/components/ui/Eyes";
import { userError } from "@/lib/errors";
import { listOf, type Mark } from "@/lib/helpers";
import { useDoc, useMe, useNow, useRefItem, useUpdateDoc } from "@/lib/hooks";
import { useDrawerKeys, type DrawerKeys } from "@/lib/keyboard";
import { say } from "@/lib/live";
import { setDrawer, showToast } from "@/lib/store";
import { DrawerFrame, DrawerState, DrawerView } from "./DrawerView";
import {
  canEditDoc,
  drawerHref,
  isMiss,
  linkText,
  mdName,
  metaRows,
  parseType,
  positionOf,
  resolveFile,
  stepTarget,
  wants,
} from "./logic";

// The file drawer (u5 §6.1): /f/{folder}/{file}[?type=ref|doc], portalled into #panel beside the
// folder page. It slides in by putting `panel-open` on the body (app.css:253, 484), and slides
// out before the route goes back to the folder (app.js:1665-1673).

/** The drawer stays open while the route steps to the next file (the page may remount). */
let leaveTimer: ReturnType<typeof setTimeout> | null = null;
/** What had focus before the drawer opened; it gets it back when the drawer goes. */
let opener: HTMLElement | null = null;

const NO_IDS: readonly string[] = [];

function reducedMotion(): boolean {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** How long the drawer takes to slide out, from its CSS (--panel-out). */
function slideMs(): number {
  const d = document.querySelector<HTMLElement>(".drawer");
  if (!d || reducedMotion()) return 0;
  const s = Number.parseFloat(getComputedStyle(d).transitionDuration);
  return Number.isFinite(s) ? s * 1000 : 0;
}

/** Opens a URL in a new tab, without giving it this page. */
function openUrl(url: string, name?: string): void {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  if (name) a.download = name;
  a.click();
}

export interface FileDrawerProps {
  /** The folder's URL segment: a wall slug or a folder id. */
  folder: string;
  /** The file's id. */
  file: string;
  /** `?type=`: "ref" or "doc"; anything else means find out. */
  type?: string | null;
}

export function FileDrawer({
  folder,
  file,
  type: typeParam = null,
}: FileDrawerProps): ReactElement | null {
  const router = useRouter();
  const host = usePortalHost("panel");
  const ops = useFileOps();
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const [busy, setBusy] = useState(false);
  const me = useMe();
  const owner = me.data !== undefined && ownsBrand(me.data);
  const updateDoc = useUpdateDoc();

  // ---- the folder: its files for ← → and "3 of 12", its name, whether the AI reads it ----
  const known = useKnownFolders();
  const wall = known.wall;
  const place = useMemo(
    () => (wall ? placeOf(folder, wall) : null),
    [folder, wall],
  );
  const listed = useFolderItems(place, wall);
  const files = useMemo(
    () =>
      listOf(
        listed.items.filter((x) => x.type !== "folder"),
        { group: "all", sort: "recent" },
      ),
    [listed.items],
  );
  const listedItem = files.find((x) => x.id === file) ?? null;

  // ---- the file: ?type, else the folder's list, else a ref and then a doc ----
  const type =
    parseType(typeParam) ??
    (listedItem && listedItem.type !== "folder" ? listedItem.type : null);
  const refProbe = useRefItem(wants(type, false).ref ? file : null);
  const want = wants(type, isMiss(refProbe.error));
  const docProbe = useDoc(want.doc ? file : null);
  const res = resolveFile(
    type,
    { data: refProbe.data, error: refProbe.error },
    { data: docProbe.data, error: docProbe.error },
  );
  const fetched: FileItem | null =
    res.state === "ref"
      ? itemOfRef(res.ref, folder)
      : res.state === "doc"
        ? itemOfDoc(res.doc, folder)
        : null;
  const base = fetched ?? (res.state === "loading" ? listedItem : null);
  const previewId =
    base && base.type === "ref" && !base.previewUrl ? base.id : null;
  // A list row may come without its preview; ask for this one (the folder page asked already).
  const previews = usePreviews(previewId ? [previewId] : NO_IDS);
  const preview = base && !base.previewUrl ? previews.get(base.id) : undefined;
  const item: FileItem | null =
    base && preview ? { ...base, previewUrl: preview } : base;

  const fileFolder = useCachedFolder(item?.folderId ?? null);
  const placeFolder = useCachedFolder(place?.folderId ?? null);
  const folderOf = (id: string | null) =>
    id ? (known.byId.get(id) ?? null) : null;
  const itemFolder = folderOf(item?.folderId ?? null) ?? fileFolder;
  const folderName =
    (item?.folderId && wall ? wallNameOf(item.folderId, wall) : null) ??
    itemFolder?.name ??
    "";
  // What a chat does with this file when it starts: the brand's Now view, not a guess.
  const now = useNow(null, item !== null);
  const nowItem = item
    ? (now.data?.items.find((x) => x.id === item.id && x.type === item.type) ??
      null)
    : null;
  const ai = item
    ? drawerAiText({
        item: nowItem,
        loading: now.isPending,
        failed: now.isError,
        noAi: item.noAi,
        usage: itemFolder?.effectiveUsage ?? null,
      })
    : "";

  const here: Here | null = place
    ? {
        id: place.folderId,
        slug: folder,
        name:
          (wall ? wallNameOf(place.folderId, wall) : null) ??
          (folderOf(place.folderId) ?? placeFolder)?.name ??
          "",
      }
    : null;

  // ---- open, close and step ----
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const ms = slideMs();
    document.body.classList.remove("panel-open");
    const back = () =>
      router.push(`/f/${encodeURIComponent(folder)}`, { scroll: false });
    if (ms > 0) setTimeout(back, ms + 20);
    else back();
  }, [router, folder]);

  const step = useCallback(
    (dir: 1 | -1) => {
      const to = stepTarget(files, file, dir);
      if (!to) return;
      router.push(drawerHref(folder, to), { scroll: false });
    },
    [files, file, folder, router],
  );

  const keys = useMemo<DrawerKeys>(() => ({ close, step }), [close, step]);
  useDrawerKeys(host ? keys : null);

  useEffect(() => {
    setDrawer(file);
    return () => setDrawer(null);
  }, [file]);

  // Slide in: the body gets `panel-open` a frame after the drawer exists, so it eases in. Leaving
  // waits a tick, so a step to the next file (a new page) keeps the drawer where it is.
  useEffect(() => {
    if (!host) return;
    if (leaveTimer) {
      clearTimeout(leaveTimer);
      leaveTimer = null;
    }
    const body = document.body;
    const prev =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const fresh = !body.classList.contains("panel-open");
    if (fresh) {
      opener = prev && !prev.closest(".drawer") ? prev : null;
      void body.offsetWidth;
      body.classList.add("panel-open");
    }
    if (fresh && !isTouch()) closeRef.current?.focus({ preventScroll: true });
    return () => {
      leaveTimer = setTimeout(() => {
        leaveTimer = null;
        if (document.querySelector(".drawer")) return;
        document.body.classList.remove("panel-open");
        const back = opener;
        opener = null;
        if (back?.isConnected && focusLost())
          back.focus({ preventScroll: true });
      }, 0);
    };
  }, [host]);

  // ---- what each button does ----
  const rename = () => {
    if (item)
      openFor("rename", { item, siblings: files, here, afterMove: null });
  };
  // Edit a rule or note: shown once the doc itself has come (its version and whether it is
  // protected), so a save starts from what the server holds.
  const editable =
    item !== null && res.state === "doc" && canEditDoc(item, owner);
  // Move and Delete: not on a protected doc for a member (memory-service answers 403 owner_only).
  const locked = item !== null && lockedFor(item, owner);
  const edit = () => {
    if (!item) return;
    // The line under the title names the folder the file is in.
    const inFolder = here && folderName ? { ...here, name: folderName } : here;
    openFor("rule-edit", { item, siblings: files, here: inFolder });
  };
  const move = () => {
    if (item)
      openFor("move", {
        item,
        siblings: files,
        here,
        afterMove: `/f/${encodeURIComponent(folder)}`,
      });
  };
  const copyLink = async () => {
    if (!item) return;
    const ok = await copyText(linkText(item, window.location.origin, folder));
    const text = ok ? "Link copied" : "The link could not be copied.";
    say(text);
    showToast(ok ? text : { text, tone: "error" });
  };
  const remove = async () => {
    if (!item || busy) return;
    setBusy(true);
    const ok = await ops.remove(item);
    setBusy(false);
    if (ok) close();
  };
  const main = () => {
    if (!item) return;
    if (item.kind === "link" && item.url) {
      showToast(`Opening ${item.url}`);
      openUrl(`https://${item.url}`);
    } else if (item.text != null) {
      showToast(`Downloading ${item.name}`);
      saveText(mdName(item.name), item.text);
    } else if (item.previewUrl) {
      showToast(`Downloading ${item.name}`);
      openUrl(item.previewUrl, item.name);
    } else
      showToast({
        text: "This file is not ready to download yet. Try again in a minute.",
        tone: "error",
      });
  };
  const setNoAi = async (on: boolean) => {
    if (!item || busy) return;
    setBusy(true);
    await ops.setNoAi(item, on);
    setBusy(false);
  };
  const setMark = async (mark: Mark | null) => {
    if (!item || busy) return;
    setBusy(true);
    try {
      await ops.setMark(item, mark);
    } finally {
      setBusy(false);
    }
  };
  const saveDescription = async (text: string | null): Promise<boolean> => {
    if (!item || item.type !== "doc") return false;
    try {
      await updateDoc.mutateAsync({
        id: item.id,
        input: { description: text },
      });
      const done = text ? "Description saved" : "Description cleared";
      say(done);
      showToast(done);
      return true;
    } catch (e) {
      errorToast(e);
      return false;
    }
  };
  const retry = () => {
    if (want.ref) void refProbe.refetch();
    if (want.doc) void docProbe.refetch();
  };

  if (!host) return null;

  let view: ReactElement;
  if (item) {
    const pos = positionOf(files, item.id);
    view = (
      <DrawerView
        item={item}
        rows={metaRows(item, folderName, ai)}
        pos={pos.text}
        canPrev={pos.i > 0}
        canNext={pos.i >= 0 && pos.i < pos.n - 1}
        busy={busy}
        closeRef={closeRef}
        onStep={step}
        onClose={close}
        onEdit={editable ? edit : undefined}
        next={<Continue ask={askFor(`/f/${folder}`)} up />}
        onRename={rename}
        onMove={locked ? undefined : move}
        onCopyLink={() => void copyLink()}
        onDelete={locked ? undefined : () => void remove()}
        onMain={main}
        canSetNoAi={owner}
        onSetNoAi={(on) => void setNoAi(on)}
        canMark={owner}
        onMark={(mark) => void setMark(mark)}
        description={res.state === "doc" ? res.doc.description : undefined}
        descriptionStale={res.state === "doc" && res.doc.descriptionStale}
        onSaveDescription={saveDescription}
      />
    );
  } else if (res.state === "gone") {
    view = (
      <DrawerState
        title="This file is gone"
        text="Deleted files wait in the Trash."
        action="Back to the folder"
        icon="left"
        critter="cat-yawn"
        onAction={close}
        onClose={close}
        closeRef={closeRef}
      />
    );
  } else if (res.state === "error") {
    view = (
      <DrawerState
        title="This file did not open"
        text={userError(res.error).text}
        action="Try again"
        icon="sync"
        critter="lizard"
        onAction={retry}
        onClose={close}
        closeRef={closeRef}
      />
    );
  } else {
    view = (
      <DrawerFrame onClose={close} closeRef={closeRef} busy>
        <div className="wait" role="status">
          <Eyes />
          <p>Opening the file</p>
        </div>
      </DrawerFrame>
    );
  }
  return createPortal(view, host);
}
