"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { errorToast, useFileOps } from "@/components/folder/ops";
import { renameError, type FileItem } from "@/components/folder/files";
import { useKnownFolders } from "@/components/folder/data";
import { Btn } from "@/components/ui/Btn";
import { Field, TextArea } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { ModalFrame } from "@/components/ui/ModalFrame";
import { ruleSlug } from "@/lib/helpers";
import { userError } from "@/lib/errors";
import {
  useAddCompetitor,
  useCreateFolder,
  useCreateDoc,
  useDoc,
  usePasteLink,
  useSaveDocVersion,
} from "@/lib/hooks";
import { pasteLinkText } from "@/lib/imports";
import { say } from "@/lib/live";
import { closeModal, showToast } from "@/lib/store";
import {
  checkComp,
  isWallItem,
  linkError,
  linkInput,
  parseRuleBody,
  ruleDoc,
  ruleEditError,
  ruleEditInput,
  ruleErrors,
  ruleTargets,
  stemEnd,
  TEXT,
  type CompErrors,
  type RuleEditBase,
  type RuleErrors,
} from "./logic";
import type { Subject } from "./subject";

// The small form dialogs of the folder pages: rename, link, rule and competitor (app.js:1418,
// 1438-1444), and the drawer's Edit of a rule or note. Each checks its fields, sends one write,
// closes and says what it did.

const done = (text: string): void => {
  say(text);
  showToast(text);
  closeModal();
};

const Cancel = (): ReactElement => (
  <Btn label="Cancel" icon="x" kind="tertiary" onClick={closeModal} />
);

// ---- rename ----

export function RenameDialog({
  subject,
}: {
  subject: Subject;
}): ReactElement | null {
  const x = subject.item;
  const ops = useFileOps();
  const { wall } = useKnownFolders();
  const [name, setName] = useState(x?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // The selection covers the name up to its extension (app.js:311).
  useEffect(() => {
    const el = input.current;
    if (!el || !x) return;
    const t = window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(0, stemEnd(el.value));
    }, 0);
    return () => window.clearTimeout(t);
  }, [x]);

  if (!x) return null;

  async function save(): Promise<void> {
    if (!x || busy) return;
    if (isWallItem(x, wall)) {
      setError(TEXT.wallFolder);
      return;
    }
    const err = renameError(name, subject.siblings, x.id);
    setError(err);
    if (err) return;
    setBusy(true);
    const ok = await ops.rename(x, name.trim());
    setBusy(false);
    if (ok) closeModal();
  }

  return (
    <ModalFrame
      title="Rename this file"
      footer={
        <>
          <Cancel />
          <Btn
            label="Save the name"
            icon="tick"
            kind="primary"
            loading={busy}
            onClick={() => void save()}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <Field
          id="rename"
          label="Name"
          value={name}
          onChange={(v) => {
            setName(v);
            if (error) setError(null);
          }}
          error={error}
          autoFocus
          inputRef={input}
          onEnter={() => void save()}
        />
      </form>
    </ModalFrame>
  );
}

// ---- new folder ----

const FOLDER_NAME_MAX = 120;

/** A folder on the wall, or inside the folder it was opened from. */
export function NewFolderDialog({
  subject,
}: {
  subject: Subject;
}): ReactElement {
  const create = useCreateFolder();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { here } = subject;

  function save(): void {
    if (create.isPending) return;
    const title = name.trim();
    if (!title) {
      setError("Give it a name.");
      return;
    }
    create.mutate(
      { name: title, parentId: here?.id ?? null },
      { onSuccess: () => done(`${title} added`), onError: errorToast },
    );
  }

  return (
    <ModalFrame
      title={here ? `New folder in ${here.name}` : "New folder"}
      footer={
        <>
          <Cancel />
          <Btn
            label="Add the folder"
            icon="folder-plus"
            kind="primary"
            loading={create.isPending}
            onClick={save}
          />
        </>
      }
    >
      <form
        noValidate
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Field
          id="fname"
          label="Name"
          value={name}
          onChange={(v) => {
            setName(v);
            if (error) setError(null);
          }}
          placeholder="Summer campaign"
          maxLength={FOLDER_NAME_MAX}
          error={error}
          autoFocus
          onEnter={save}
        />
      </form>
    </ModalFrame>
  );
}

// ---- link ----

export function LinkDialog({
  subject,
  pinned,
}: {
  subject: Subject;
  /** Set-up's brand: a brand switch mid-save meets 409, not the other brand. */
  pinned?: string;
}): ReactElement | null {
  const { wall } = useKnownFolders();
  const paste = usePasteLink(pinned);
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  // The folder it was opened from, else Moodboards (app.js:1443).
  const to = subject.here
    ? { id: subject.here.id, name: subject.here.name }
    : wall
      ? { id: wall.moodboards, name: "Moodboards" }
      : null;
  if (!to) return null;
  const where = to;

  function save(): void {
    if (paste.isPending) return;
    const err = linkError(link);
    setError(err);
    if (err) return;
    // The server fetches a PDF or an image as a file and keeps any other link as a link. An
    // already saved file may sit in a folder this person cannot open, so it is never opened.
    paste.mutate(linkInput(link, where.id), {
      onSuccess: (r) => done(pasteLinkText(r, where.name)),
      onError: errorToast,
    });
  }

  return (
    <ModalFrame
      title={`Add a link to ${where.name}`}
      sub="A page, a post, a PDF or an image."
      footer={
        <>
          <Cancel />
          <Btn
            label="Add the link"
            icon="link"
            kind="primary"
            loading={paste.isPending}
            onClick={save}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <Field
          id="link"
          label="Link"
          value={link}
          onChange={(v) => {
            setLink(v);
            if (error) setError(null);
          }}
          type="url"
          inputMode="url"
          placeholder="yourbrand.com/page"
          icon="link"
          error={error}
          autoFocus
          onEnter={save}
        />
      </form>
    </ModalFrame>
  );
}

// ---- rule ----

/**
 * Add a rule, or with `edit` the drawer's Edit of the rule or note in `subject.item`: Edit changes
 * the text only (Rename keeps the name).
 */
export function RuleDialog({
  subject,
  edit = false,
}: {
  subject: Subject;
  edit?: boolean;
}): ReactElement | null {
  if (!edit) return <RuleAdd subject={subject} />;
  const x = subject.item;
  if (!x || x.text === null || x.version === null) return null;
  return (
    <RuleEdit
      item={x}
      folder={subject.here?.name ?? null}
      base={{ version: x.version, body: x.text }}
    />
  );
}

function RuleAdd({ subject }: { subject: Subject }): ReactElement | null {
  const { wall, top } = useKnownFolders();
  const create = useCreateDoc();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  // Opened from a folder (not Rules): the rule applies to it.
  const [applies, setApplies] = useState(() =>
    subject.here && subject.here.slug !== "playbook" ? subject.here.id : "all",
  );
  const [errors, setErrors] = useState<RuleErrors>({});
  if (!wall) return null;
  const w = wall;
  const options = ruleTargets(top, w);
  const known = options.some(([v]) => v === applies);
  const all: (readonly [string, string])[] =
    known || !subject.here
      ? options
      : [...options, [applies, subject.here.name]];

  function save(): void {
    if (create.isPending) return;
    const form = { name, text, applies };
    const e = ruleErrors(form);
    setErrors(e);
    if (e.name || e.text) return;
    const file = ruleSlug(name.trim());
    create.mutate(ruleDoc(form, w), {
      onSuccess: () =>
        done(`${file} added. Claude and ChatGPT follow it from now on.`),
      onError: errorToast,
    });
  }

  return (
    <ModalFrame
      title="Add a rule"
      sub="Say it like you’d tell a new designer."
      footer={
        <>
          <Cancel />
          <Btn
            label="Add the rule"
            icon="plus"
            kind="primary"
            loading={create.isPending}
            onClick={save}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <Field
          id="rname"
          label="Name"
          value={name}
          onChange={(v) => {
            setName(v);
            if (errors.name) setErrors({ ...errors, name: undefined });
          }}
          placeholder="Show the product first"
          error={errors.name}
          autoFocus
          onEnter={save}
        />
        <TextArea
          id="rtext"
          label="The rule"
          rows={4}
          value={text}
          placeholder="The product fills the frame. No props in front of it."
          error={errors.text}
          onChange={(v) => {
            setText(v);
            if (errors.text) setErrors({ ...errors, text: undefined });
          }}
        />
        <div className="sl-field">
          <label htmlFor="in-rapp">Applies to</label>
          <div className="sl-input sl-input--select">
            <select
              id="in-rapp"
              value={applies}
              onChange={(e) => setApplies(e.currentTarget.value)}
            >
              {all.map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
            <Icon name="chev" />
          </div>
        </div>
      </form>
    </ModalFrame>
  );
}

const SAVED = "Saved. Claude and ChatGPT follow the new version.";

/**
 * Edit a rule or note: its text under the "# name" line, saved as a new version on top of the one
 * it opened. Someone else's save first answers conflict: the dialog stays open, and Reload brings
 * in their version.
 */
function RuleEdit({
  item,
  folder,
  base: opened,
}: {
  item: FileItem;
  /** The folder it is in, for the line under the title (app.js:1360). */
  folder: string | null;
  base: RuleEditBase;
}): ReactElement {
  const kind = item.docKind === "note" ? "note" : "rule";
  const saveVersion = useSaveDocVersion();
  const doc = useDoc(item.id);
  const [base, setBase] = useState(opened);
  const [text, setText] = useState(() => parseRuleBody(opened.body).text);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<string | null>(null);
  const [reloading, setReloading] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  // The dialog's focus selects the whole text; the caret goes to its start instead.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const el = area.current;
      if (!el || document.activeElement !== el) return;
      el.setSelectionRange(0, 0);
      el.scrollTop = 0;
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  function save(): void {
    if (saveVersion.isPending || conflict) return;
    const e = ruleEditError(text, kind);
    setError(e);
    if (e) return;
    const input = ruleEditInput(base, text);
    if (!input) {
      closeModal();
      return;
    }
    saveVersion.mutate(
      { id: item.id, input },
      {
        onSuccess: () => done(item.noAi ? "Saved." : SAVED),
        onError: (err) => {
          const u = userError(err);
          if (u.kind === "conflict") setConflict(u.text);
          else errorToast(err);
        },
      },
    );
  }

  async function reload(): Promise<void> {
    if (reloading) return;
    setReloading(true);
    const r = await doc.refetch();
    setReloading(false);
    if (r.isError || !r.data) {
      errorToast(r.error);
      return;
    }
    setBase({ version: r.data.version, body: r.data.body });
    setText(parseRuleBody(r.data.body).text);
    setError(null);
    setConflict(null);
  }

  return (
    <ModalFrame
      title={kind === "note" ? "Edit the note" : "Edit the rule"}
      sub={
        folder
          ? `Changes are saved to ${folder} for everyone.`
          : "Changes are saved for everyone."
      }
      footer={
        <>
          <Cancel />
          <Btn
            label="Save"
            icon="tick"
            kind="primary"
            loading={saveVersion.isPending}
            disabled={conflict !== null}
            onClick={save}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <TextArea
          id="rtext"
          label={kind === "note" ? "The note" : "The rule"}
          rows={8}
          value={text}
          error={error}
          autoFocus
          inputRef={area}
          onChange={(v) => {
            setText(v);
            if (error) setError(null);
          }}
        />
        {conflict ? (
          <div className="note note--warn" role="alert">
            <p>{conflict}</p>
            <Btn
              label="Reload"
              icon="sync"
              size="sm"
              loading={reloading}
              onClick={() => void reload()}
            />
          </div>
        ) : null}
      </form>
    </ModalFrame>
  );
}

// ---- competitor ----

export function CompDialog(): ReactElement {
  const add = useAddCompetitor();
  const [form, setForm] = useState({ name: "", website: "", instagram: "" });
  const [errors, setErrors] = useState<CompErrors>({});

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function save(): void {
    if (add.isPending) return;
    const { errors: e, input } = checkComp(form);
    setErrors(e);
    if (!input) return;
    add.mutate(input, {
      onSuccess: () => done(`${input.name} added to Competitors`),
      onError: errorToast,
    });
  }

  return (
    <ModalFrame
      title="Add a competitor"
      sub="We read their site and what they post."
      footer={
        <>
          <Cancel />
          <Btn
            label="Add the competitor"
            icon="plus"
            kind="primary"
            loading={add.isPending}
            onClick={save}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <Field
          id="cname"
          label="Name"
          value={form.name}
          onChange={set("name")}
          placeholder="Rival brand"
          error={errors.name}
          autoFocus
          onEnter={save}
        />
        <Field
          id="curl"
          label="Website"
          value={form.website}
          onChange={set("website")}
          type="url"
          inputMode="url"
          placeholder="rivalbrand.com"
          icon="globe"
          error={errors.website}
          onEnter={save}
        />
        <Field
          id="cig"
          label="Instagram"
          value={form.instagram}
          onChange={set("instagram")}
          placeholder="@rivalbrand"
          icon="at"
          optional
          error={errors.instagram}
          onEnter={save}
        />
      </form>
    </ModalFrame>
  );
}
