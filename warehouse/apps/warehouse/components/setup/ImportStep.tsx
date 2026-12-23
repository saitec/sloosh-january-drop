"use client";

import { useRef, useState, type ReactElement } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { LinkDialog } from "@/components/dialogs/FormDialogs";
import { useSubject } from "@/components/dialogs/subject";
import { Btn } from "@/components/ui/Btn";
import {
  IMP_FILES_ACCEPT,
  IMPORT_SOURCES,
  ImpList,
  type ImpItem,
  type ImpState,
} from "@/components/ui/ImpList";
import { userError } from "@/lib/errors";
import { plural } from "@/lib/helpers";
import { qk, useWorkspace } from "@/lib/hooks";
import { openModal, showToast, useUi } from "@/lib/store";
import type { SetupOrg } from "./BrandStep";
import { IMPORT_AI_MODAL, ImportAiDialog } from "./ImportAiDialog";
import { stepPath } from "./setup-logic";
import { SetupShell } from "./SetupShell";
import { uploadFiles } from "./uploader";
import { pasteAgain, useImportItems } from "@/components/upload/import-rows";
import { emptyNote } from "@/components/upload/upload";

/** What the AI row says once its answer is filed. */
export const AI_GOT = "Filed into Rules";

interface RowState {
  state: ImpState;
  got?: string;
}

/** Set-up step 3: bring in what the brand keeps elsewhere. */
export function ImportStep({ org }: { org: SetupOrg }): ReactElement {
  const router = useRouter();
  const qc = useQueryClient();
  const workspace = useWorkspace();
  const picker = useRef<HTMLInputElement>(null);
  const [ai, setAi] = useState<RowState>({ state: "idle" });
  const [files, setFiles] = useState<RowState>({ state: "idle" });
  const [count, setCount] = useState(0);

  const onFiles = async (list: FileList | null): Promise<void> => {
    const wall = workspace.data?.wall;
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0 || files.state === "run") return;
    if (!wall) {
      showToast({
        text: "Warehouse is still loading. Try again in a moment.",
        tone: "error",
      });
      return;
    }
    setFiles({ state: "run" });
    // The brand on screen, not the live org: a brand switch mid-upload gets 409.
    const res = await uploadFiles(org.id, picked, wall);
    await qc.invalidateQueries({ queryKey: qk.all(org.id) });
    const total = count + res.ok;
    setCount(total);
    const first = res.failed[0];
    const empty = emptyNote(res.empty);
    if (first !== undefined)
      showToast({
        text: [
          res.ok > 0
            ? `${plural(res.failed.length, "file")} didn’t upload. ${userError(first).text}`
            : userError(first).text,
          empty,
        ]
          .filter(Boolean)
          .join(" "),
        tone: "error",
      });
    else if (empty) showToast({ text: empty, tone: "error" });
    setFiles(
      total > 0
        ? { state: "done", got: plural(total, "file") }
        : { state: "idle" },
    );
  };

  // The brand's imports (Paste a link, the AI apps, research) follow the two ways in.
  const imports = useImportItems(pasteAgain, org.id);
  const sources: ImpItem[] = IMPORT_SOURCES.map((s) =>
    s.id === "ai"
      ? {
          ...s,
          state: ai.state,
          got: ai.got,
          onGo: () => openModal(IMPORT_AI_MODAL),
        }
      : {
          ...s,
          state: files.state,
          got: files.got,
          onGo: () => picker.current?.click(),
        },
  );
  const items = [...sources, ...imports];
  const nothingDone = ai.state !== "done" && files.state !== "done";

  return (
    <SetupShell
      step="import"
      title={["Add what you", "already have"]}
      text="Skip this if you like. You can add more later."
      foot={
        <>
          <Btn
            label="Back"
            kind="tertiary"
            size="lg"
            icon="left"
            onClick={() => router.push(stepPath("read"))}
          />
          <Btn
            label={nothingDone ? "Skip for now" : "Continue"}
            icon="right"
            kind="primary"
            size="lg"
            disabled={files.state === "run"}
            onClick={() => router.push(stepPath("connect"))}
          />
        </>
      }
    >
      <ImpList items={items} />
      <input
        ref={picker}
        id="imp-files"
        type="file"
        multiple
        hidden
        accept={IMP_FILES_ACCEPT}
        onChange={(e) => {
          const input = e.currentTarget;
          void onFiles(input.files).finally(() => {
            input.value = "";
          });
        }}
      />
      <ImportAiDialog
        brand={org.name}
        orgId={org.id}
        onDone={() => setAi({ state: "done", got: AI_GOT })}
      />
      <SetupLinkDialog orgId={org.id} />
    </SetupShell>
  );
}

/** Try again on a failed import: set-up has no DialogHost, so it mounts Paste a link itself. */
function SetupLinkDialog({ orgId }: { orgId: string }): ReactElement | null {
  const open = useUi((s) => s.modal === "link");
  const subject = useSubject();
  return open ? <LinkDialog subject={subject} pinned={orgId} /> : null;
}
