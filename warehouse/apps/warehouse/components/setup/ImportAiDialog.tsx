"use client";

import { useState, type ReactElement } from "react";
import { Btn } from "@/components/ui/Btn";
import { CopyRow } from "@/components/ui/CopyRow";
import { TextArea } from "@/components/ui/Field";
import { ModalFrame } from "@/components/ui/ModalFrame";
import { Segs } from "@/components/ui/Segs";
import { userError } from "@/lib/errors";
import { impPrompt } from "@/lib/helpers";
import { useCreateDoc, useWorkspace } from "@/lib/hooks";
import { iconNode } from "@/lib/icons";
import { closeModal, showToast, useUi } from "@/lib/store";
import {
  IMP_APPS,
  impAppName,
  impTitle,
  pasteTooLong,
  type ImpApp,
} from "./setup-logic";

/** The modal name: openModal(IMPORT_AI_MODAL) shows the dialog wherever ImportAiDialog is mounted. */
export const IMPORT_AI_MODAL = "import-ai";

export const PASTE_TOO_LONG =
  "That’s too long to file. Paste the most important part.";

export interface ImportAiDialogProps {
  brand: string;
  /** Set-up passes its brand's id: the rule is saved for that brand even if the live org changes. */
  orgId?: string;
  /** After the answer is filed as a rule. */
  onDone?: () => void;
}

/**
 * "Import from your AI assistants" (app.js:1402-1411): the prompt to copy, and the answer pasted
 * back, filed as a rule in the brand's Rules folder.
 */
export function ImportAiDialog({
  brand,
  orgId,
  onDone,
}: ImportAiDialogProps): ReactElement | null {
  const open = useUi((s) => s.modal === IMPORT_AI_MODAL);
  if (!open) return null;
  return <ImportAiBody brand={brand} orgId={orgId} onDone={onDone} />;
}

function ImportAiBody({
  brand,
  orgId,
  onDone,
}: ImportAiDialogProps): ReactElement {
  const [app, setApp] = useState<ImpApp>("chatgpt");
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const workspace = useWorkspace();
  const createDoc = useCreateDoc(orgId);
  const other = app === "other";
  const nm = impAppName(app);
  const who = other ? "your assistant" : nm;

  const save = (): void => {
    const body = text.trim();
    if (!body) {
      setErr(`Paste what ${who} wrote back.`);
      return;
    }
    if (pasteTooLong(body)) {
      setErr(PASTE_TOO_LONG);
      return;
    }
    const rules = workspace.data?.wall.rules;
    createDoc.mutate(
      {
        kind: "rule",
        title: impTitle(app, brand),
        body,
        ...(rules ? { folderId: rules } : {}),
      },
      {
        onSuccess: () => {
          showToast({ text: "Filed into Rules", tone: "ok" });
          closeModal();
          onDone?.();
        },
        onError: (e) => showToast({ text: userError(e).text, tone: "error" }),
      },
    );
  };

  return (
    <ModalFrame
      size="lg"
      title="Import from your AI assistants"
      sub={`Bring over what they already know about ${brand}.`}
      footer={
        <>
          <Btn label="Cancel" icon="x" kind="tertiary" onClick={closeModal} />
          <Btn
            label="Import"
            icon="download"
            kind="primary"
            loading={createDoc.isPending}
            disabled={createDoc.isPending}
            onClick={save}
          />
        </>
      }
    >
      <Segs
        label="Import from"
        items={IMP_APPS.map((a) => ({
          id: a.id,
          name: a.name,
          icon: iconNode(`m-${a.id}`) ? `m-${a.id}` : "spark",
        }))}
        value={app}
        onChange={(id) => {
          setApp(id);
          setErr(null);
        }}
      />
      <ol className="steps">
        <li>
          <b>Copy this prompt</b>
          <CopyRow text={impPrompt(brand)} />
        </li>
        <li>
          <b>
            {other
              ? "Paste it into a new chat with your assistant"
              : `Paste it into a new ${nm} chat`}
          </b>
        </li>
        <li>
          <TextArea
            id="imp"
            label="Paste its answer here"
            rows={4}
            placeholder="## Voice and tone"
            value={text}
            error={err}
            onChange={(v) => {
              setText(v);
              if (err) setErr(null);
            }}
          />
        </li>
      </ol>
    </ModalFrame>
  );
}
