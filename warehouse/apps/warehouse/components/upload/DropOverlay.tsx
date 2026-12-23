"use client";

import { useEffect, useRef, type ReactElement } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useWorkspace, useWs } from "@/lib/hooks";
import { getUi, useUi } from "@/lib/store";
import { wallFolderBySlug } from "@/lib/folders";
import { Critter } from "@/components/ui/Critter";
import { openFor, type Here } from "@/components/dialogs/subject";
import { useCachedFolder, placeOf } from "@/components/folder/data";
import { dropText } from "@/components/folder/files";
import { folderSlugOf } from "@/components/shell/shell-logic";
import { dropAction, hasFiles, showsOverlay } from "./drop-logic";
import { FILE_INPUT_ID } from "./picker";
import { sendBoardFiles, setDrag, useUploads } from "./store";
import { uploadFiles } from "./upload";

// Dropping files anywhere in the app (app.js:794, 2161-2166; u5 6.6), and the page's file picker
// (input#file). Files go to the open folder, or by kind from the wall and other pages.

/** The open folder from the URL, with its name for the overlay and the toast. */
function useHere(): Here | null {
  const path = usePathname();
  const slug = folderSlugOf(path);
  const ws = useWorkspace();
  const wall = ws.data?.wall ?? null;
  const place = slug && wall ? placeOf(slug, wall) : null;
  const cached = useCachedFolder(
    place && !place.wallSlug ? place.folderId : null,
  );
  if (!slug || !place) return null;
  const wf = place.wallSlug ? wallFolderBySlug(place.wallSlug) : null;
  return {
    id: place.folderId,
    slug,
    name: wf?.name ?? cached?.name ?? "this folder",
  };
}

export function DropOverlay(): ReactElement | null {
  const ws = useWs();
  const wsq = useWorkspace();
  const qc = useQueryClient();
  const here = useHere();
  const drag = useUploads((s) => s.drag);
  const modal = useUi((s) => s.modal);
  const wall = wsq.data?.wall ?? null;
  const isOwner = wsq.data?.role === "owner";

  // The window listeners read the latest page through this ref.
  const live = useRef({ ws, wall, here, qc, isOwner });
  useEffect(() => {
    live.current = { ws, wall, here, qc, isOwner };
  });

  useEffect(() => {
    const ctx = () => ({
      modal: getUi().modal,
      folderSlug: live.current.here?.slug ?? null,
      ready: live.current.ws !== null && live.current.wall !== null,
      isOwner: live.current.isOwner,
    });

    const file = (files: readonly File[]): void => {
      const { ws: w, wall: wl, here: h, qc: q } = live.current;
      if (!w || !wl || files.length === 0) return;
      void uploadFiles(w, files, {
        here: h ? { id: h.id, name: h.name } : null,
        wall: wl,
        qc: q,
      });
    };

    const onEnter = (e: DragEvent): void => {
      if (hasFiles(e.dataTransfer?.types) && showsOverlay(ctx())) setDrag(true);
    };
    const onOver = (e: DragEvent): void => {
      if (hasFiles(e.dataTransfer?.types)) e.preventDefault();
    };
    const onLeave = (e: DragEvent): void => {
      if (!e.relatedTarget) setDrag(false);
    };
    const onDrop = (e: DragEvent): void => {
      if (!hasFiles(e.dataTransfer?.types)) return;
      e.preventDefault();
      setDrag(false);
      const files = [...(e.dataTransfer?.files ?? [])];
      const h = live.current.here;
      switch (dropAction(ctx())) {
        case "board":
          // The new moodboard dialog starts with the dropped pictures (subject.files).
          openFor("board", { here: h, files });
          return;
        case "comp":
          openFor("comp", { here: h });
          return;
        case "rule":
          openFor("rule", { here: h });
          return;
        case "boardFiles":
          sendBoardFiles(files);
          return;
        case "upload":
          file(files);
          return;
        case "ignore":
          return;
      }
    };
    const onPick = (e: Event): void => {
      const el = e.target;
      if (!(el instanceof HTMLInputElement) || el.id !== FILE_INPUT_ID) return;
      const files = [...(el.files ?? [])];
      el.value = "";
      file(files);
    };

    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    document.addEventListener("change", onPick);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
      document.removeEventListener("change", onPick);
      setDrag(false);
    };
  }, []);

  if (!drag || modal !== null || !wall) return null;
  const t = dropText(here ? { slug: here.slug, name: here.name } : null);
  const branded = document.documentElement.dataset["brand"] !== undefined;
  return (
    <div className="drop" aria-hidden="true">
      <Critter id="dog-wag" ground={branded ? "brand" : "yellow"} />
      <h2>{t.title}</h2>
      {t.sub ? <p>{t.sub}</p> : null}
    </div>
  );
}
