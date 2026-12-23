"use client";

import { useEffect, useMemo, useState, type ReactElement } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useBoardPics } from "@/components/folder/data";
import { Btn } from "@/components/ui/Btn";
import { Icon } from "@/components/ui/Icon";
import { ModalFrame } from "@/components/ui/ModalFrame";
import { userError } from "@/lib/errors";
import {
  qk,
  serverReading,
  useKit,
  useRead,
  useReadUnderWay,
  useStartRead,
  useWorkspace,
  useWs,
} from "@/lib/hooks";
import { closeModal, openModal, showToast, useUi } from "@/lib/store";
import type { ReadSource } from "@/lib/contract";
import type { SetupOrg } from "./BrandStep";
import {
  checkBrand,
  doneLead,
  kitFiles,
  loadBrandForm,
  loadResearchOff,
  READ_INFO,
  readDone,
  rowFiles,
  shelfCounts,
  srcMeta,
  srcState,
  stepPath,
  type ReadSourceInfo,
  type SrcState,
} from "./setup-logic";
import { SetupShell } from "./SetupShell";

interface SrcView {
  info: ReadSourceInfo;
  source: ReadSource;
  state: SrcState;
  files: number;
  value: string;
}

/** The read-again confirm. ReadStep mounts it itself: set-up has no DialogHost. */
export const READ_AGAIN_MODAL = "read-again";

/** One source's "Try again" reads the whole brand again, so it asks first. */
function ReadAgainDialog({
  busy,
  onConfirm,
}: {
  busy: boolean;
  onConfirm: () => void;
}): ReactElement | null {
  const open = useUi((s) => s.modal === READ_AGAIN_MODAL);
  if (!open) return null;
  return (
    <ModalFrame
      title="Read the brand again?"
      sub="We read every source again. That uses credits."
      footer={
        <>
          <Btn label="Cancel" icon="x" onClick={closeModal} />
          <Btn
            label="Read it again"
            icon="sync"
            kind="primary"
            loading={busy}
            onClick={onConfirm}
          />
        </>
      }
    />
  );
}

const STATE_ICON: Readonly<Record<SrcState, string>> = {
  wait: "clock",
  run: "loader",
  done: "tick",
  fail: "warn",
  skip: "x",
  none: "x",
};

function SrcRow({
  row,
  busy,
  blocked,
  onSkip,
  onRetry,
}: {
  row: SrcView;
  busy: boolean;
  /** A read is running, so another cannot start. */
  blocked: boolean;
  onSkip: () => void;
  onRetry: () => void;
}): ReactElement {
  return (
    <li className="line" data-src={row.source} data-state={row.state}>
      <Icon name={row.info.icon} />
      <b>{row.info.name}</b>
      <span className="line__m">
        {srcMeta(row.state, row.value, row.files)}
      </span>
      {row.state === "fail" ? (
        <>
          <Btn
            label="Skip"
            icon="x"
            size="sm"
            kind="tertiary"
            aria-label={`Skip ${row.info.name}`}
            onClick={onSkip}
          />
          <Btn
            label="Try again"
            icon="sync"
            size="sm"
            aria-label={`Read ${row.info.name} again`}
            loading={busy}
            disabled={busy || blocked}
            onClick={onRetry}
          />
        </>
      ) : (
        <span className="line__s">
          <Icon name={STATE_ICON[row.state]} />
        </span>
      )}
    </li>
  );
}

/** At most this many pictures over the critter. */
const FOUND_MAX = 6;

/** What the read has found so far: the brand's colours, then its pictures. */
function Found({ total }: { total: number }): ReactElement | null {
  const ws = useWs();
  const qc = useQueryClient();
  const wall = useWorkspace().data?.wall;
  const kit = useKit().data;
  const ids = useMemo(() => (wall ? [wall.mediaImages, wall.ads] : []), [wall]);
  const pics = useBoardPics(ids);
  // More files came in: look again.
  useEffect(() => {
    if (ws && total > 0)
      void qc.invalidateQueries({ queryKey: [...qk.all(ws), "board-pics"] });
  }, [ws, total, qc]);
  const shown = ids.flatMap((id) => pics.get(id) ?? []).slice(0, FOUND_MAX);
  const inks = kit?.status === "ready" ? kit.palette.slice(0, 5) : [];
  if (!shown.length && !inks.length) return null;
  return (
    <div className="found" aria-hidden="true">
      {inks.length ? (
        <span className="found__inks">
          {inks.map((c, i) => (
            <i key={`${c.hex}-${i}`} style={{ background: c.hex }} />
          ))}
        </span>
      ) : null}
      {shown.length ? (
        <span className="found__pics">
          {shown.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- a signed preview URL
            <img key={src} src={src} alt="" />
          ))}
        </span>
      ) : null}
    </div>
  );
}

/** Set-up step 2: each source as it is read. The read runs on the server, so Continue never waits. */
export function ReadStep({ org }: { org: SetupOrg }): ReactElement {
  const router = useRouter();
  const read = useRead();
  const kit = useKit();
  const startRead = useStartRead(org.id);
  const [form] = useState(() => loadBrandForm(org.id));
  const [researchOff] = useState(() => loadResearchOff(org.id));
  const [skipped, setSkipped] = useState<ReadonlySet<ReadSource>>(new Set());
  const live = useReadUnderWay(read);
  // A second read beside a running one would pay for its research twice. The server refuses
  // it only while the kit builds, and research steps run on after the kit is ready.
  const readAgainBlocked =
    serverReading(read.data) || kit.data?.status === "building";

  const rows: SrcView[] = READ_INFO.map((info) => {
    const row = read.data?.rows.find((r) => r.source === info.source);
    const value = form ? form[info.field].trim() : "";
    // Without the form (another tab) a source counts as asked when the read has a row for it.
    // The server calls a source that never started "queued", so that counts only mid-read.
    const given =
      info.source === "website" ||
      (form
        ? value !== ""
        : row !== undefined && (row.state !== "queued" || live));
    const off = researchOff && info.source !== "website";
    const state = srcState(row, given && !off, skipped.has(info.source));
    const files =
      info.source === "website"
        ? Math.max(rowFiles(row), kitFiles(kit.data))
        : rowFiles(row);
    return { info, source: info.source, state, files, value };
  });

  const states = rows.map((r) => r.state);
  const loaded = read.isSuccess;
  const done = loaded && readDone(states);
  const counts = shelfCounts(rows);
  const total = Object.values(counts).reduce((a, n) => a + n, 0);

  const readInput = () => (form ? checkBrand(form).input : null);

  function retry(): void {
    if (!readInput()) {
      router.push(stepPath("brand"));
      return;
    }
    openModal(READ_AGAIN_MODAL);
  }

  function readAgain(): void {
    const input = readInput();
    if (!input || startRead.isPending) return;
    startRead.mutate(
      { ...input, refresh: true },
      {
        onSuccess: () => setSkipped(new Set()),
        onError: (e) => showToast({ text: userError(e).text, tone: "error" }),
        onSettled: () => closeModal(),
      },
    );
  }

  return (
    <SetupShell
      step="read"
      critter={done ? "dog-wag" : undefined}
      art={<Found total={total} />}
      title={done ? [org.name, "is in"] : ["Reading", org.name]}
      text={
        <span aria-live="polite">
          {done
            ? doneLead(counts)
            : "This takes a few minutes. You can carry on."}
        </span>
      }
      foot={
        <>
          <Btn
            label="Back"
            kind="tertiary"
            size="lg"
            icon="left"
            onClick={() => router.push(stepPath("brand"))}
          />
          <Btn
            label="Continue"
            icon="right"
            kind="primary"
            size="lg"
            disabled={!loaded}
            onClick={() => router.push(stepPath("import"))}
          />
        </>
      }
    >
      <ul className="lines">
        {rows
          .filter((r) => r.state !== "none")
          .map((r) => (
            <SrcRow
              key={r.source}
              row={r}
              busy={startRead.isPending}
              blocked={readAgainBlocked}
              onSkip={() => setSkipped((s) => new Set(s).add(r.source))}
              onRetry={retry}
            />
          ))}
      </ul>
      <ReadAgainDialog busy={startRead.isPending} onConfirm={readAgain} />
    </SetupShell>
  );
}
