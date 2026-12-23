"use client";

import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx, focusLost } from "@/lib/dom";
import { closeMenu, toggleMenu, useUi } from "@/lib/store";
import { Icon } from "./Icon";

// Menus (app.js:783-789, 919, 1103-1144). One menu is open at a time; its key is in the UI store.
// The trigger and the menu sit in a div.has-pop; the menu renders only while open. A click outside
// any .has-pop, Escape or Tab closes it (lib/keyboard.ts); arrow keys, Home and End move in it.

export interface MenuState {
  open: boolean;
  toggle: () => void;
  close: () => void;
}

/** Whether the menu `key` is open, with a toggle for its trigger. */
export function useMenu(key: string): MenuState {
  const open = useUi((s) => s.menu === key);
  return { open, toggle: () => toggleMenu(key), close: closeMenu };
}

export interface HasPopProps {
  className?: string;
  children: ReactNode;
}

/** The trigger and its menu. Clicks inside it do not close the menu. */
export function HasPop({ className, children }: HasPopProps): ReactElement {
  return <div className={cx("has-pop", className)}>{children}</div>;
}

export interface MenuProps {
  /** Extra classes: "pop--right", "pop--up", "mymenu", "filemenu--l". */
  className?: string;
  label?: string;
  children: ReactNode;
}

/**
 * div.ds-menu.pop[role=menu]. Opening focuses its first item; closing gives focus back to its
 * trigger (the [aria-haspopup] button in the same .has-pop) unless focus moved somewhere else.
 */
export function Menu({ className, label, children }: MenuProps): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const trigger =
      el
        .closest(".has-pop")
        ?.querySelector<HTMLElement>('[aria-haspopup="menu"]') ?? null;
    el.querySelector<HTMLElement>(
      '[role^="menuitem"]:not([disabled])',
    )?.focus();
    return () => {
      if (focusLost() && trigger?.isConnected) trigger.focus();
    };
  }, []);
  return (
    <div
      ref={box}
      className={cx("menu pop", className)}
      role="menu"
      aria-label={label}
    >
      {children}
    </div>
  );
}

export interface MenuItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children" | "role"
> {
  /** An icon key before the label. */
  icon?: string;
  /** Shown in the icon's place, for example a brand's initials. */
  lead?: ReactNode;
  label: ReactNode;
  /** Shown after the label, for example a count or the "out" icon. */
  end?: ReactNode;
  /** Red, for Delete and Sign out. */
  danger?: boolean;
}

/** button.menu__i[role=menuitem]: icon, label, then anything after. */
export function MenuItem({
  icon,
  lead,
  label,
  end,
  danger = false,
  className,
  ...rest
}: MenuItemProps): ReactElement {
  return (
    <button
      type="button"
      className={cx("menu__i", danger && "is-danger", className)}
      role="menuitem"
      data-sound="tap"
      {...rest}
    >
      {lead ?? (icon ? <Icon name={icon} /> : null)}
      <span>{label}</span>
      {end}
    </button>
  );
}

export interface MenuCheckItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children" | "role"
> {
  icon?: string;
  label: ReactNode;
  /** On: the item is selected and ticked, like a RadioMenu pick. */
  checked: boolean;
}

/** button.menu__i[role=menuitemcheckbox]: an item that is on or off, ticked when on. */
export function MenuCheckItem({
  icon,
  label,
  checked,
  className,
  ...rest
}: MenuCheckItemProps): ReactElement {
  return (
    <button
      type="button"
      className={cx("menu__i", checked && "is-selected", className)}
      role="menuitemcheckbox"
      data-sound="tap"
      aria-checked={checked}
      {...rest}
    >
      {icon ? <Icon name={icon} /> : null}
      <span>{label}</span>
      {checked ? <Icon name="tick" /> : null}
    </button>
  );
}

/** div.menu__h: a menu's title, or who is signed in. */
export function MenuHeader({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  return <div className="menu__h">{children}</div>;
}

/** hr.menu__hr */
export function MenuDivider(): ReactElement {
  return <hr className="menu__hr" />;
}

export interface RadioItem<T extends string> {
  id: T;
  name: ReactNode;
  /** A second, smaller line. */
  sub?: ReactNode;
}

export interface RadioMenuProps<T extends string> {
  items: readonly RadioItem<T>[];
  value: T;
  onPick: (id: T) => void;
  /** Extra classes on the menu, for example "pop--right" or "scopemenu". */
  className?: string;
  label?: string;
}

/** The prototype's radioMenu() (app.js:919): one item is ticked. Picking closes the menu. */
export function RadioMenu<T extends string>({
  items,
  value,
  onPick,
  className,
  label,
}: RadioMenuProps<T>): ReactElement {
  return (
    <Menu className={className} label={label}>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            className={cx("menu__i", on && "is-selected")}
            role="menuitemradio"
            data-sound="tap"
            aria-checked={on}
            onClick={() => {
              closeMenu();
              onPick(it.id);
            }}
          >
            {it.sub ? (
              <span className="who">
                <span>{it.name}</span>
                <small>{it.sub}</small>
              </span>
            ) : (
              <span>{it.name}</span>
            )}
            {on ? <Icon name="tick" /> : null}
          </button>
        );
      })}
    </Menu>
  );
}
