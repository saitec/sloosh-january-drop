import type { ButtonHTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import { cx } from "@/lib/dom";
import { Icon } from "./Icon";

/** primary: one in view. secondary: the plain keycap. tertiary: no keycap. destructive: red. */
export type BtnKind = "primary" | "secondary" | "tertiary" | "destructive";
/** sm is 28 tall, lg is 48; the default is 36. */
export type BtnSize = "sm" | "lg";

const KIND: Readonly<Record<BtnKind, string | null>> = {
  primary: "sl-btn--primary",
  secondary: null,
  tertiary: "sl-btn--ghost",
  destructive: "sl-btn--danger",
};
const SIZE: Readonly<Record<BtnSize, string>> = {
  sm: "sl-btn--28",
  lg: "sl-btn--48",
};

export interface BtnProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children"
> {
  /** The words: a verb first. */
  label: ReactNode;
  kind?: BtnKind;
  size?: BtnSize;
  /** Full width. */
  block?: boolean;
  /** Spins a loader in place of the icon and sets aria-busy. */
  loading?: boolean;
  /** An icon key. Every Sloosh button leads with one. */
  icon: string;
  /** An icon key after the label (for example "chev" on a menu button). */
  after?: string;
  type?: "button" | "submit" | "reset";
  ref?: Ref<HTMLButtonElement>;
}

/** Sloosh's keycap: icon first, then the words. */
export function Btn({
  label,
  kind = "secondary",
  size,
  block = false,
  loading = false,
  icon,
  after,
  type = "button",
  className,
  ref,
  ...rest
}: BtnProps): ReactElement {
  const cls = cx(
    "sl-btn",
    KIND[kind],
    size && SIZE[size],
    block && "sl-btn--wide",
    className,
  );
  return (
    <button
      ref={ref}
      type={type}
      className={cls}
      aria-busy={loading ? true : undefined}
      {...rest}
    >
      <Icon name={loading ? "loader" : icon} />
      <span>{label}</span>
      {after ? <Icon name={after} /> : null}
    </button>
  );
}

export interface IconBtnProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children"
> {
  /** An icon key. */
  icon: string;
  /** Read out and shown as the tooltip. */
  label: string;
  ref?: Ref<HTMLButtonElement>;
}

/** An icon-only button; its label is read out and shown as the tooltip. */
export function IconBtn({
  icon,
  label,
  className,
  ref,
  ...rest
}: IconBtnProps): ReactElement {
  return (
    <button
      ref={ref}
      type="button"
      className={cx("sl-iconbtn", className)}
      aria-label={label}
      title={label}
      data-sound="tap"
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
