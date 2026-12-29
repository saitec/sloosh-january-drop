"use client";

import { useOrganization } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type ReactElement } from "react";
import type { ReadRow } from "@/lib/contract";
import { userError } from "@/lib/errors";
import { plural } from "@/lib/helpers";
import { qk, useRead, useReadUnderWay, useWorkspace, useWs } from "@/lib/hooks";
import { closeMenu, openModal, showToast } from "@/lib/store";
import { openFor } from "@/components/dialogs/subject";
import { uploadFiles } from "@/components/setup/uploader";
import { pasteAgain, useImportItems } from "@/components/upload/import-rows";
import { emptyNote } from "@/components/upload/upload";
import { Btn } from "@/components/ui/Btn";
import { Icon } from "@/components/ui/Icon";
import { Field } from "@/components/ui/Field";
import {
  IMP_FILES_ACCEPT,
  IMPORT_SOURCES,
  ImpList,
  type ImpItem,
  type ImpState,
} from "@/components/ui/ImpList";
import { failToast, renameBrand } from "./client";
import { BRAND_NAME_MAX } from "./contract";
import { checkName, READ_LABELS, readValue } from "./logic";
import { Sec } from "./Sec";

export interface ReadListProps {
  rows: readonly ReadRow[];
  /** A read is under way (lib/hooks readLive). */
  live: boolean;
}

/** Each source with how its read went, or "Not added". */
export function ReadList({ rows, live }: ReadListProps): ReactElement {
  return (
    <ul className="lines">
      {READ_LABELS.map((l) => (
        <li key={l.source} className="line">
          <Icon name={l.icon} />
          <b>{l.name}</b>
          <span className="line__m">
            {readValue(
              rows.find((r) => r.source === l.source),
              live,
            ) ?? "Not added"}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Settings > Warehouse: the brand's name (owners change it), import from an AI assistant or from
 * files, and what set-up read. Delete this Warehouse and the Warehouse ID are cut (PLAN §0).
 */
export function WarehouseSection(): ReactElement {
  const ws = useWs();
  const qc = useQueryClient();
  const { organization } = useOrganization();
  const wsq = useWorkspace();
  const read = useRead();
  const live = useReadUnderWay(read);
  const isOwner = wsq.data?.role === "owner";
  const saved = organization?.name ?? "";
  // null = untouched, so the field follows the saved name until the person types.
  const [draft, setDraft] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState<{ state: ImpState; got?: string }>({
    state: "idle",
  });
  const picker = useRef<HTMLInputElement>(null);
  const value = draft ?? saved;

  const rename = async (brand: string, to: string): Promise<boolean> => {
    try {
      await renameBrand(brand, to);
      await organization?.reload();
      await qc.invalidateQueries({ queryKey: qk.me });
      return true;
    } catch (e) {
      failToast(e);
      return false;
    }
  };

  const save = async (): Promise<void> => {
    if (!ws || saving) return;
    const bad = checkName(value, "Enter a name.");
    if (bad) {
      setErr(bad);
      return;
    }
    const to = value.trim();
    if (to === saved) return;
    const brand = ws;
    const before = saved;
    setSaving(true);
    const ok = await rename(brand, to);
    setSaving(false);
    if (!ok) return;
    setDraft(null);
    setErr(null);
    showToast({
      text: "Name saved",
      action: before
        ? { label: "Undo", run: () => void rename(brand, before) }
        : null,
    });
  };

  const onFiles = async (list: FileList | null): Promise<void> => {
    const wall = wsq.data?.wall;
    const picked = list ? Array.from(list) : [];
    if (!ws || !wall || picked.length === 0 || files.state === "run") return;
    const brand = ws;
    setFiles({ state: "run" });
    // One file that fails does not stop the others (as set-up's import step).
    const { ok, failed, empty } = await uploadFiles(brand, picked, wall);
    await qc.invalidateQueries({ queryKey: qk.all(brand) });
    const first = failed[0];
    const skipped = emptyNote(empty);
    if (first !== undefined && ok === 0) failToast(first, skipped);
    else if (first !== undefined)
      showToast({
        text: [
          `${plural(failed.length, "file")} didn’t upload. ${userError(first).text}`,
          skipped,
        ]
          .filter(Boolean)
          .join(" "),
        tone: "error",
      });
    else if (skipped) showToast({ text: skipped, tone: "error" });
    setFiles(
      ok > 0 ? { state: "done", got: plural(ok, "file") } : { state: "idle" },
    );
  };

  // The brand's imports (Paste a link, the AI apps, research) follow the two ways in.
  const imports = useImportItems(pasteAgain);
  const sources: ImpItem[] = IMPORT_SOURCES.map((s) =>
    s.id === "ai"
      ? {
          ...s,
          onGo: () => {
            closeMenu();
            openModal("import-ai");
          },
        }
      : {
          ...s,
          state: files.state,
          got: files.got,
          onGo: () => picker.current?.click(),
        },
  );
  const items = [...sources, ...imports];

  return (
    <>
      <Sec title="This brand">
        {isOwner ? (
          <form
            className="inline"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <Field
              id="wname"
              label="Brand name"
              value={value}
              onChange={(v) => {
                setDraft(v);
                if (err) setErr(null);
              }}
              autoComplete="organization"
              error={err}
              maxLength={BRAND_NAME_MAX}
              onEnter={() => void save()}
            />
            <Btn
              label="Save"
              icon="tick"
              kind="primary"
              loading={saving}
              onClick={() => void save()}
            />
          </form>
        ) : (
          <p>{saved}</p>
        )}
      </Sec>
      <Sec title="Import">
        <ImpList items={items} />
        <input
          ref={picker}
          id="imp-files"
          type="file"
          multiple
          accept={IMP_FILES_ACCEPT}
          hidden
          onChange={(e) => {
            const input = e.currentTarget;
            void onFiles(input.files).finally(() => {
              input.value = "";
            });
          }}
        />
      </Sec>
      <Sec title="What we read">
        <ReadList rows={read.data?.rows ?? []} live={live} />
        {isOwner ? (
          <div className="row">
            {/* The same dialog as the brand kit's: set-up is for staff, and its form starts a
                first read, not a fresh one. */}
            <Btn
              label="Read the brand again"
              icon="sync"
              disabled={live}
              onClick={() => {
                closeMenu();
                openFor("kit-refresh", { here: null });
              }}
            />
          </div>
        ) : null}
      </Sec>
    </>
  );
}
