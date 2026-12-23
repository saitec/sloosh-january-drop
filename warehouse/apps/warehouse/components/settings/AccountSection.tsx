"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import {
  useEffect,
  useState,
  type KeyboardEvent,
  type ReactElement,
} from "react";
import { cx } from "@/lib/dom";
import { closeMenu, setThemeChoice, showToast, useUi } from "@/lib/store";
import { currentThemeChoice, saveTheme, type ThemeChoice } from "@/lib/theme";
import { Btn } from "@/components/ui/Btn";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { failToast } from "./client";
import { checkName, splitName } from "./logic";
import { Sec } from "./Sec";

/** The longest name Clerk keeps for a first plus last name. */
const NAME_MAX = 256;

export const THEME_ITEMS: readonly {
  id: ThemeChoice;
  icon: string;
  name: string;
}[] = [
  { id: "light", icon: "sun", name: "Light" },
  { id: "dark", icon: "moon", name: "Dark" },
  { id: "system", icon: "monitor", name: "System" },
];

export interface AppearanceProps {
  value: ThemeChoice;
  onPick: (id: ThemeChoice) => void;
}

const STEP: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
};

/** The theme. Arrow keys, Home and End pick and focus a neighbour. */
export function Appearance({ value, onPick }: AppearanceProps): ReactElement {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const at = THEME_ITEMS.findIndex((t) => t.id === value);
    const n = THEME_ITEMS.length;
    const step = STEP[e.key];
    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : step === undefined
            ? null
            : (at + step + n) % n;
    const next = to === null ? undefined : THEME_ITEMS[to];
    if (!next) return;
    e.preventDefault();
    onPick(next.id);
    e.currentTarget
      .querySelector<HTMLElement>(`[data-id="${next.id}"]`)
      ?.focus();
  };
  return (
    <div
      className="sl-seg"
      role="radiogroup"
      aria-label="Appearance"
      onKeyDown={onKeyDown}
    >
      {THEME_ITEMS.map((t) => {
        const on = value === t.id;
        return (
          <button
            key={t.id}
            type="button"
            className={cx(on && "is-on")}
            role="radio"
            aria-checked={on}
            data-id={t.id}
            onClick={() => onPick(t.id)}
          >
            <Icon name={t.icon} />
            <span>{t.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Settings > Account: your name, your email, the theme, and sign out. */
export function AccountSection(): ReactElement {
  const { user } = useUser();
  const { signOut } = useClerk();
  const theme = useUi((s) => s.theme);
  const saved = user?.fullName ?? "";
  // null = untouched, so the field follows the saved name until the person types.
  const [draft, setDraft] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const value = draft ?? saved;

  // The store starts on a default; show the choice this page really uses.
  useEffect(() => {
    setThemeChoice(currentThemeChoice());
  }, []);

  const rename = async (to: string): Promise<boolean> => {
    if (!user) return false;
    try {
      await user.update(splitName(to));
      return true;
    } catch (e) {
      failToast(e);
      return false;
    }
  };

  const save = async (): Promise<void> => {
    if (!user || saving) return;
    const bad = checkName(value, "Enter your name.");
    if (bad) {
      setErr(bad);
      return;
    }
    const to = value.trim();
    if (to === saved) return;
    const before = saved;
    setSaving(true);
    const ok = await rename(to);
    setSaving(false);
    if (!ok) return;
    setDraft(null);
    setErr(null);
    showToast({
      text: "Name saved",
      action: before ? { label: "Undo", run: () => void rename(before) } : null,
    });
  };

  const pickTheme = (id: ThemeChoice): void => {
    closeMenu();
    setThemeChoice(id);
    saveTheme(id);
  };

  return (
    <>
      <Sec title="Your name">
        <form
          className="inline"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <Field
            id="uname"
            label="Name"
            value={value}
            onChange={(v) => {
              setDraft(v);
              if (err) setErr(null);
            }}
            autoComplete="name"
            error={err}
            maxLength={NAME_MAX}
            disabled={!user}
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
      </Sec>
      <Sec title="Email">
        <p>
          {user?.primaryEmailAddress?.emailAddress ?? ""}
        </p>
      </Sec>
      <Sec title="Appearance">
        <Appearance value={theme} onPick={pickTheme} />
      </Sec>
      <div className="row">
        <Btn
          label="Sign out"
          icon="logout"
          kind="destructive"
          onClick={() => void signOut({ redirectUrl: "/signin" })}
        />
      </div>
    </>
  );
}
