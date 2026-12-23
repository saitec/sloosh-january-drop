"use client";

import type {
  HTMLAttributes,
  HTMLInputTypeAttribute,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import { cx } from "@/lib/dom";
import { Icon } from "./Icon";

export interface FieldProps {
  /** The field's key: the input is #in-{id}, its error #note-{id}. */
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  type?: HTMLInputTypeAttribute;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  /** The error under the control; the field turns red and the input is aria-invalid. */
  error?: string | null;
  /** An icon key inside the box. */
  icon?: string;
  /** Adds "Optional" after the label. */
  optional?: boolean;
  /** The dialog focuses this field when it opens (data-autofocus). */
  autoFocus?: boolean;
  autoComplete?: string;
  /** Enter in the field runs this (the prototype's data-enter). */
  onEnter?: () => void;
  onBlur?: () => void;
  disabled?: boolean;
  name?: string;
  maxLength?: number;
  inputRef?: Ref<HTMLInputElement>;
}

/** One Sloosh field: a label, a box, and what to fix under it. */
export function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  inputMode,
  placeholder = "",
  error,
  icon,
  optional = false,
  autoFocus = false,
  autoComplete = "off",
  onEnter,
  onBlur,
  disabled,
  name,
  maxLength,
  inputRef,
}: FieldProps): ReactElement {
  const note = error ? `note-${id}` : undefined;
  return (
    <div className={cx("sl-field", error && "is-error")}>
      <label htmlFor={`in-${id}`}>
        {label}
        {optional ? <span className="opt">Optional</span> : null}
      </label>
      <div className="sl-input">
        {icon ? <Icon name={icon} /> : null}
        <input
          ref={inputRef}
          id={`in-${id}`}
          name={name}
          type={type}
          inputMode={inputMode}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          data-autofocus={autoFocus ? "" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={note}
          autoComplete={autoComplete}
          autoCapitalize="off"
          spellCheck={false}
          onChange={(e) => onChange(e.currentTarget.value)}
          onBlur={onBlur}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !onEnter || e.nativeEvent.isComposing)
              return;
            e.preventDefault();
            onEnter();
          }}
        />
      </div>
      <Fix id={id} text={error} />
    </div>
  );
}

/** What to fix, under a field: #note-{id}. */
export function Fix({
  id,
  text,
}: {
  id: string;
  text: string | null | undefined;
}): ReactElement | null {
  if (!text) return null;
  return (
    <p className="fix" id={`note-${id}`} role="alert">
      <Icon name="warn" />
      {text}
    </p>
  );
}

/** The many-line field, with the same label, box and note. */
export function TextArea({
  id,
  label,
  value,
  onChange,
  rows = 6,
  placeholder,
  error,
  autoFocus = false,
  inputRef,
}: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
  error?: string | null;
  autoFocus?: boolean;
  inputRef?: Ref<HTMLTextAreaElement>;
}): ReactElement {
  return (
    <div className={cx("sl-field", error && "is-error")}>
      <label htmlFor={`in-${id}`}>{label}</label>
      <div className="sl-input sl-input--area">
        <textarea
          ref={inputRef}
          id={`in-${id}`}
          rows={rows}
          value={value}
          placeholder={placeholder}
          data-autofocus={autoFocus ? "" : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `note-${id}` : undefined}
          onChange={(e) => onChange(e.currentTarget.value)}
        />
      </div>
      <Fix id={id} text={error} />
    </div>
  );
}
