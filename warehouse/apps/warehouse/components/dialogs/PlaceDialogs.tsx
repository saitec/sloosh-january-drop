"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useKnownFolders } from "@/components/folder/data";
import { errorToast, useFileOps } from "@/components/folder/ops";
import { onBoardFiles } from "@/components/upload/store";
import { emptyNote, uploadOne } from "@/components/upload/upload";
import { Btn, IconBtn } from "@/components/ui/Btn";
import { Field, Fix } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ModalFrame } from "@/components/ui/ModalFrame";
import * as api from "@/lib/api";
import type { PasteLink } from "@/lib/contract";
import { plural } from "@/lib/helpers";
import { qk, useWs } from "@/lib/hooks";
import { say } from "@/lib/live";
import { closeModal, showToast } from "@/lib/store";
import {
  boardErrors,
  boardNote,
  boardToast,
  isWallItem,
  linkError,
  linkInput,
  movePicks,
  moveTarget,
  savedBefore,
  TEXT,
  type BoardItem,
} from "./logic";
import type { Subject } from "./subject";

const Cancel = (): ReactElement => (
  <Btn label="Cancel" icon="x" kind="tertiary" onClick={closeModal} />
);

// ---- move (app.js:1419) ----

export function MoveDialog({
  subject,
}: {
  subject: Subject;
}): ReactElement | null {
  const x = subject.item;
  const { wall, top, byId } = useKnownFolders();
  const ops = useFileOps();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  if (!x) return null;
  const item = x;

  async function pick(id: string, name: string): Promise<void> {
    if (!wall || busy) return;
    setBusy(id);
    const ok = await ops.move(item, moveTarget(item, id, wall), name);
    setBusy(null);
    if (!ok) return;
    closeModal();
    if (subject.afterMove) router.push(subject.afterMove);
  }

  const picks = wall ? movePicks(item, top, byId, wall) : [];
  return (
    <ModalFrame
      title={`Move ${item.name}`}
      footer={<Cancel />}
    >
      {isWallItem(item, wall) ? (
        <p>{TEXT.wallFolder}</p>
      ) : (
        <div className="picks">
          {picks.map((p) => (
            <button
              key={p.id}
              type="button"
              className="pick"
              data-sound="tap"
              data-id={p.id}
              disabled={p.disabled || busy !== null}
              aria-busy={busy === p.id ? true : undefined}
              onClick={() => void pick(p.id, p.name)}
            >
              <Icon name={p.icon} />
              <b>{p.name}</b>
              <span className="num">
                {p.here ? "It’s here now" : plural(p.files, "file")}
              </span>
            </button>
          ))}
        </div>
      )}
    </ModalFrame>
  );
}

// ---- board (app.js:1421-1437, u5 5.12) ----

let seq = 0;
const key = (): string => `b${++seq}`;

const isPicture = (f: File): boolean =>
  f.type.startsWith("image/") ||
  /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(f.name);

/** The pictures a board can take, and a note for the empty ones (the upload start refuses them). */
function boardPictures(files: readonly File[]): {
  pics: File[];
  empty: string | null;
} {
  const all = files.filter(isPicture);
  return {
    pics: all.filter((f) => f.size > 0),
    empty: emptyNote(all.filter((f) => f.size === 0).map((f) => f.name)),
  };
}

const fileItem = (file: File): BoardItem => ({
  k: key(),
  type: "file",
  file,
  src:
    typeof URL.createObjectURL === "function"
      ? URL.createObjectURL(file)
      : null,
});

const itemName = (x: BoardItem): string =>
  x.type === "file" ? x.file.name : x.url;

export function BoardDialog({
  subject,
}: {
  subject: Subject;
}): ReactElement | null {
  const ws = useWs();
  const qc = useQueryClient();
  const { wall } = useKnownFolders();
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [linkErr, setLinkErr] = useState<string | null>(null);
  const [opening] = useState(() => boardPictures(subject.files));
  const [items, setItems] = useState<BoardItem[]>(() =>
    opening.pics.map(fileItem),
  );
  const [errors, setErrors] = useState<{ name?: string; items?: string }>({});
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const live = useRef(items);
  useEffect(() => {
    live.current = items;
  }, [items]);

  const addFiles = (files: readonly File[]): void => {
    const { pics, empty } = boardPictures(files);
    if (empty) showToast({ text: empty, tone: "error" });
    if (pics.length === 0) return;
    setItems((xs) => [...xs, ...pics.map(fileItem)]);
    setErrors((e) => ({ ...e, items: undefined }));
  };

  // The files the dialog opened with: say once which were empty.
  useEffect(() => {
    if (opening.empty) showToast({ text: opening.empty, tone: "error" });
  }, [opening]);
  // Pictures dropped on the page while this is open land in the strip.
  useEffect(() => onBoardFiles((files) => addFiles(files)), []);
  // The previews' object URLs go when the dialog does.
  useEffect(
    () => () => {
      for (const x of live.current)
        if (x.type === "file" && x.src) URL.revokeObjectURL(x.src);
    },
    [],
  );

  if (!wall) return null;
  const boards = wall.moodboards;

  function addLink(): void {
    const err = linkError(link);
    setLinkErr(err);
    if (err) return;
    setItems((xs) => [...xs, { k: key(), type: "link", url: link.trim() }]);
    setLink("");
    setErrors((e) => ({ ...e, items: undefined }));
  }

  function takeOut(k: string): void {
    setItems((xs) =>
      xs.filter((x) => {
        if (x.k !== k) return true;
        if (x.type === "file" && x.src) URL.revokeObjectURL(x.src);
        return false;
      }),
    );
  }

  async function save(): Promise<void> {
    if (!ws || busy) return;
    const e = boardErrors(name, items);
    setErrors(e);
    if (e.name || e.items) return;
    setBusy(true);
    const title = name.trim();
    try {
      const folder = await api.createFolder(ws, {
        name: title,
        parentId: boards,
      });
      let failed: unknown = null;
      const pasted: PasteLink[] = [];
      for (const x of items) {
        try {
          if (x.type === "file") await uploadOne(ws, x.file, folder.id);
          else
            pasted.push(await api.pasteLink(ws, linkInput(x.url, folder.id)));
        } catch (err) {
          failed ??= err;
        }
      }
      const left = savedBefore(pasted);
      try {
        await api.createDoc(ws, {
          kind: "note",
          title: "README.md",
          body: boardNote(title, items.length - left),
          folderId: folder.id,
        });
      } catch (err) {
        failed ??= err;
      }
      await qc.invalidateQueries({ queryKey: qk.all(ws) });
      setBusy(false);
      closeModal();
      if (failed) errorToast(failed);
      else {
        const text = boardToast(title, left);
        say(text);
        showToast(text);
      }
    } catch (err) {
      setBusy(false);
      errorToast(err);
    }
  }

  return (
    <ModalFrame
      title="New moodboard"
      sub="A look for Claude to follow."
      footer={
        <>
          <Cancel />
          <Btn
            label="Make the moodboard"
            icon="plus"
            kind="primary"
            loading={busy}
            onClick={() => void save()}
          />
        </>
      }
    >
      <form className="form" noValidate onSubmit={(ev) => ev.preventDefault()}>
        <Field
          id="bname"
          label="Name"
          value={name}
          onChange={(v) => {
            setName(v);
            if (errors.name) setErrors((er) => ({ ...er, name: undefined }));
          }}
          placeholder="Summer campaign"
          error={errors.name}
          autoFocus
          onEnter={() => void save()}
        />
        <button
          type="button"
          className="sl-drop"
          data-sound="tap"
          onClick={() => fileInput.current?.click()}
          onDragOver={(ev) => ev.preventDefault()}
          onDrop={(ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            addFiles([...ev.dataTransfer.files]);
          }}
        >
          <Icon name="upload" />
          <b>Drop pictures here</b>
        </button>
        <input
          ref={fileInput}
          type="file"
          id="bfile"
          accept="image/*"
          multiple
          hidden
          onChange={(ev) => {
            addFiles([...(ev.currentTarget.files ?? [])]);
            ev.currentTarget.value = "";
          }}
        />
        <div className="inline">
          <Field
            id="blink"
            label="Or paste a link"
            value={link}
            onChange={(v) => {
              setLink(v);
              if (linkErr) setLinkErr(null);
            }}
            type="url"
            inputMode="url"
            placeholder="pinterest.com/pin/…"
            icon="link"
            error={linkErr}
            onEnter={addLink}
          />
          <Btn label="Add" icon="plus" onClick={addLink} />
        </div>
        {items.length ? (
          <ul className="strip" aria-label="In this moodboard">
            {items.map((x) => (
              <li key={x.k} title={itemName(x)}>
                {x.type === "file" ? (
                  x.src ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a local blob: preview
                    <img src={x.src} alt="" />
                  ) : null
                ) : (
                  <span>
                    <Icon name="globe" />
                    {x.url.replace(/^https?:\/\//i, "").split("/")[0]}
                  </span>
                )}
                <IconBtn
                  icon="x"
                  label={`Take out ${itemName(x)}`}
                  onClick={() => takeOut(x.k)}
                />
              </li>
            ))}
          </ul>
        ) : null}
        {errors.items ? (
          <div className="sl-field is-error">
            <Fix id="items" text={errors.items} />
          </div>
        ) : null}
      </form>
    </ModalFrame>
  );
}
