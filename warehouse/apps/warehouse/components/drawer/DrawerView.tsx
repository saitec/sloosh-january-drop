"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import type { FileItem } from "@/components/folder/files";
import { MarkItems } from "@/components/folder/MarkItems";
import {
  markName,
  NO_AI_LICENCE,
  noAiFromLicence,
} from "@/components/folder/marks";
import { describedText } from "./ai-text";
import { Badge } from "@/components/ui/Badge";
import { Btn, IconBtn } from "@/components/ui/Btn";
import type { CritterId } from "@/components/ui/Critter";
import { Empty } from "@/components/ui/Empty";
import { Field } from "@/components/ui/Field";
import { HasPop, Menu, useMenu } from "@/components/ui/Menu";
import { Thumb } from "@/components/ui/Thumb";
import { cx } from "@/lib/dom";
import { badgeOf, markOf, md, type Mark } from "@/lib/helpers";
import { closeMenu, getUi } from "@/lib/store";
import {
  DESCRIPTION_MAX,
  descriptionError,
  descriptionPatch,
  mainAction,
  NO_AI_NOTE,
  tagLabels,
  type MetaRow,
} from "./logic";

// The drawer's markup, with no data fetching so a
// test can render it. FileDrawer gives it the file and what each button does.

export interface DrawerFrameProps {
  /** "3 of 12", or empty. */
  pos?: string;
  canPrev?: boolean;
  canNext?: boolean;
  /** Null hides ← and → (a missing file has no neighbours). */
  onStep?: ((dir: 1 | -1) => void) | null;
  onClose: () => void;
  /** A new key per file, so each one starts at its top. */
  bodyKey?: string;
  busy?: boolean;
  closeRef?: Ref<HTMLButtonElement>;
  children: ReactNode;
  foot?: ReactNode;
}

/** aside.drawer with its bar, body and foot. */
export function DrawerFrame({
  pos = "",
  canPrev = false,
  canNext = false,
  onStep = null,
  onClose,
  bodyKey,
  busy = false,
  closeRef,
  children,
  foot,
}: DrawerFrameProps): ReactElement {
  return (
    <>
      {/* A click outside the file closes it; Escape and the X do too. */}
      <div className="drawer__veil" aria-hidden="true" onClick={onClose} />
      <aside
        className="drawer"
        aria-label="File details"
        aria-busy={busy || undefined}
      >
        <div className="drawer__bar">
          {onStep ? (
            <>
              <IconBtn
                icon="left"
                label="Previous file"
                disabled={!canPrev}
                onClick={() => onStep(-1)}
              />
              <IconBtn
                icon="right"
                label="Next file"
                disabled={!canNext}
                onClick={() => onStep(1)}
              />
            </>
          ) : null}
          <span className="num grow">{pos}</span>
          <IconBtn ref={closeRef} icon="x" label="Close" onClick={onClose} />
        </div>
        <div key={bodyKey} className="drawer__body">
          {children}
        </div>
        {foot ? (
          <div
            className="drawer__foot"
            role="group"
            aria-label="Actions for this file"
          >
            {foot}
          </div>
        ) : null}
      </aside>
    </>
  );
}

/** The picture at the top: a clip plays, the rest show their thumb (a doc's text has none). */
function Preview({ x }: { x: FileItem }): ReactElement | null {
  if (x.text) return null;
  if (x.kind === "video" && x.previewUrl)
    return (
      <div className="drawer__pic drawer__pic--play">
        <video src={x.previewUrl} controls playsInline preload="metadata" />
      </div>
    );
  return (
    <div className={`drawer__pic drawer__pic--${x.kind}`}>
      <Thumb
        kind={x.kind}
        name={x.name}
        img={x.previewUrl}
        url={x.url}
        text={x.text}
      />
    </div>
  );
}

export interface DrawerViewProps {
  item: FileItem;
  rows: readonly MetaRow[];
  pos: string;
  canPrev: boolean;
  canNext: boolean;
  /** A write is running: the buttons wait. */
  busy: boolean;
  closeRef?: Ref<HTMLButtonElement>;
  onStep: (dir: 1 | -1) => void;
  onClose: () => void;
  onRename: () => void;
  /** Moves the file; undefined hides Move (a member on a protected doc). */
  onMove?: () => void;
  onCopyLink: () => void;
  /** Deletes the file; undefined hides Delete (a member on a protected doc). */
  onDelete?: () => void;
  onMain: () => void;
  /** An owner may mark the file No AI use; everyone else sees only the note. */
  canSetNoAi?: boolean;
  onSetNoAi?: (on: boolean) => void;
  /** An owner may set a ref's mark; everyone else sees its badge. */
  canMark?: boolean;
  /** The mark picked, or null to clear it. */
  onMark?: (mark: Mark | null) => void;
  /** A doc's description; undefined for a ref, which has none. */
  description?: string | null;
  /** The description was written for an older version of the doc. */
  descriptionStale?: boolean;
  /** Saves a description (null clears it); resolves true once it is saved. */
  onSaveDescription?: (text: string | null) => Promise<boolean>;
  /** Opens Edit, the first and primary button (app.js:1326 shop-edit); undefined hides it. */
  onEdit?: () => void;
  /** Continue with Claude. */
  next?: ReactNode;
}

/** The owner's No AI use switch. */
function NoAiToggle({
  on,
  disabled,
  licence,
  onChange,
}: {
  on: boolean;
  disabled: boolean;
  /** The licence forbids AI use: the switch stays on. */
  licence: boolean;
  onChange: (on: boolean) => void;
}): ReactElement {
  return (
    <div className="setrow">
      <span id="noai-l">
        <b>No AI use</b>
        <small>
          {licence ? NO_AI_LICENCE : "AI sees its name, never opens it."}
        </small>
      </span>
      <button
        type="button"
        className="sl-switch"
        role="switch"
        aria-checked={on}
        aria-labelledby="noai-l"
        disabled={disabled || licence}
        onClick={() => onChange(!on)}
      />
    </div>
  );
}

const MARK_MENU = "drawer:mark";

/**
 * A ref's mark: the owner's menu, or the badge alone for a member. A ref with no mark shows a
 * member nothing. The menu closes when ← or → steps to another file, so a pick never lands on a file not shown.
 */
function MarkBar({
  x,
  canMark,
  busy,
  onMark,
}: {
  x: FileItem;
  canMark: boolean;
  busy: boolean;
  onMark?: (mark: Mark | null) => void;
}): ReactElement | null {
  const m = useMenu(MARK_MENU);
  const mark = markOf(x);
  const id = x.id;
  useEffect(
    () => () => {
      if (getUi().menu === MARK_MENU) closeMenu();
    },
    [id],
  );
  if (!canMark || !onMark) {
    const badge = badgeOf({ tags: x.tags, role: x.role });
    if (!badge) return null;
    return (
      <div className="setrow">
        <b>Mark</b>
        <Badge tone={badge[0]}>{badge[1]}</Badge>
      </div>
    );
  }
  const name = markName(mark);
  return (
    <div className="setrow">
      <b>Mark</b>
      <HasPop>
        <Btn
          icon={mark === "bad" ? "x" : mark ? "tick" : "plus"}
          size="sm"
          after="chev"
          label={name}
          aria-label={`Mark: ${name}`}
          aria-haspopup="menu"
          aria-expanded={m.open}
          disabled={busy}
          onClick={m.toggle}
        />
        {m.open ? (
          <Menu label="Mark" className="pop--right">
            <MarkItems mark={mark} onPick={onMark} />
          </Menu>
        ) : null}
      </HasPop>
    </div>
  );
}

/** A doc's one-line description: what the AI reads about it before it opens it. */
function Description({
  text,
  stale,
  busy,
  onSave,
}: {
  text: string | null;
  stale: boolean;
  busy: boolean;
  onSave: (text: string | null) => Promise<boolean>;
}): ReactElement {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const editing = draft !== null;
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  const error = editing && tried ? descriptionError(draft) : null;
  const save = async (): Promise<void> => {
    if (draft === null || saving) return;
    setTried(true);
    if (descriptionError(draft)) return;
    setSaving(true);
    const ok = await onSave(descriptionPatch(draft));
    setSaving(false);
    if (ok) {
      setDraft(null);
      setTried(false);
    }
  };
  return (
    <section className={cx("desc", editing && "is-editing")}>
      {editing ? (
        <>
          <Field
            id="desc"
            label="What the AI reads about this file"
            value={draft}
            onChange={setDraft}
            maxLength={DESCRIPTION_MAX}
            error={error}
            onEnter={() => void save()}
            disabled={saving}
            inputRef={input}
          />
          <div className="row">
            <Btn
              label="Save"
              icon="tick"
              kind="primary"
              size="sm"
              loading={saving}
              onClick={() => void save()}
            />
            <Btn
              label="Cancel"
              icon="x"
              kind="tertiary"
              size="sm"
              disabled={saving}
              onClick={() => {
                setDraft(null);
                setTried(false);
              }}
            />
          </div>
        </>
      ) : (
        <>
          <p className={cx(!text && "muted")}>
            {text ? describedText(text, stale) : "No description yet."}
          </p>
          <IconBtn
            icon="edit"
            label="Edit description"
            disabled={busy}
            onClick={() => setDraft(text ?? "")}
          />
        </>
      )}
    </section>
  );
}

/** One file: preview, name, tags, notes, text, details and actions. */
export function DrawerView({
  item: x,
  rows,
  pos,
  canPrev,
  canNext,
  busy,
  closeRef,
  onStep,
  onClose,
  onRename,
  onMove,
  onCopyLink,
  onDelete,
  onMain,
  canSetNoAi = false,
  onSetNoAi,
  canMark = false,
  onMark,
  description,
  descriptionStale = false,
  onSaveDescription,
  onEdit,
  next,
}: DrawerViewProps): ReactElement {
  const tags = tagLabels(x.tags);
  const main = mainAction(x);
  return (
    <DrawerFrame
      pos={pos}
      canPrev={canPrev}
      canNext={canNext}
      onStep={onStep}
      onClose={onClose}
      bodyKey={x.id}
      closeRef={closeRef}
      foot={
        <>
          {onEdit ? (
            <Btn
              label="Edit"
              kind="primary"
              icon="edit"
              onClick={onEdit}
              disabled={busy}
            />
          ) : (
            <Btn
              label={main.label}
              kind="primary"
              icon={main.icon}
              onClick={onMain}
            />
          )}
          {next}
          <span className="grow" />
          <IconBtn icon="link" label="Copy link" onClick={onCopyLink} />
          {onEdit ? (
            <IconBtn icon={main.icon} label={main.label} onClick={onMain} />
          ) : null}
          {onMove ? (
            <IconBtn
              icon="move"
              label="Move"
              onClick={onMove}
              disabled={busy}
            />
          ) : null}
          {onDelete ? (
            <IconBtn
              icon="trash"
              label="Delete"
              className="is-danger"
              onClick={onDelete}
              disabled={busy}
            />
          ) : null}
        </>
      }
    >
      <Preview x={x} />
      <div className="drawer__name">
        <h2>{x.name}</h2>
        <IconBtn
          icon="edit"
          label="Rename"
          onClick={onRename}
          disabled={busy}
        />
      </div>
      {tags.length ? (
        <div className="tags">
          {tags.map((t) => (
            <span key={t} className="sl-chip">
              {t}
            </span>
          ))}
        </div>
      ) : null}
      {x.noAi ? (
        <div className="note">
          <p>{NO_AI_NOTE}</p>
        </div>
      ) : null}
      {x.type === "ref" ? (
        <MarkBar x={x} canMark={canMark} busy={busy} onMark={onMark} />
      ) : null}
      {canSetNoAi && onSetNoAi ? (
        <NoAiToggle
          on={x.noAi}
          disabled={busy}
          licence={noAiFromLicence(x)}
          onChange={onSetNoAi}
        />
      ) : null}
      {description !== undefined && onSaveDescription ? (
        <Description
          key={x.id}
          text={description}
          stale={descriptionStale}
          busy={busy}
          onSave={onSaveDescription}
        />
      ) : null}
      {x.text ? (
        // md() escapes every piece of text before it adds its few tags (lib/helpers.ts).
        <div className="doc" dangerouslySetInnerHTML={{ __html: md(x.text) }} />
      ) : null}
      <dl className="meta">
        {rows.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd>{r.value}</dd>
          </div>
        ))}
      </dl>
    </DrawerFrame>
  );
}

export interface DrawerStateProps {
  title: string;
  text: string;
  action: string;
  /** The button's icon key. */
  icon: string;
  critter: CritterId;
  onAction: () => void;
  onClose: () => void;
  closeRef?: Ref<HTMLButtonElement>;
}

/** A file that is gone, or that did not load: a calm line and one way on. */
export function DrawerState({
  title,
  text,
  action,
  icon,
  critter,
  onAction,
  onClose,
  closeRef,
}: DrawerStateProps): ReactElement {
  return (
    <DrawerFrame onClose={onClose} closeRef={closeRef}>
      <Empty critter={critter} title={title} text={text}>
        <Btn label={action} icon={icon} kind="primary" onClick={onAction} />
      </Empty>
    </DrawerFrame>
  );
}
