"use client";

import { useState, type MouseEvent, type ReactElement } from "react";
import { Icon } from "@/components/ui/Icon";
import { setThemeChoice, useUi } from "@/lib/store";
import { DARK_QUERY, resolveTheme, saveTheme, type Theme } from "@/lib/theme";

// Light and dark, as two buttons that are always in view. The new look opens as a circle from the
// button (warehouse.css, "Changing screens"); without View Transitions it just changes.

const SIDES: readonly { id: Theme; icon: string; label: string }[] = [
  { id: "light", icon: "sun", label: "Light" },
  { id: "dark", icon: "moon", label: "Dark" },
];

const prefersDark = (): boolean =>
  typeof matchMedia === "function" && matchMedia(DARK_QUERY).matches;

export function ThemeSwitch(): ReactElement {
  const now = resolveTheme(
    useUi((s) => s.theme),
    prefersDark(),
  );
  const [busy, setBusy] = useState(false);
  const pick = (to: Theme, e: MouseEvent<HTMLButtonElement>): void => {
    if (to === now || busy) return;
    const set = (): void => {
      setThemeChoice(to);
      saveTheme(to);
    };
    if (typeof document.startViewTransition !== "function") {
      set();
      return;
    }
    const root = document.documentElement;
    const r = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--from-x", `${r.left + r.width / 2}px`);
    root.style.setProperty("--from-y", `${r.top + r.height / 2}px`);
    root.classList.add("is-theming");
    setBusy(true);
    const done = (): void => {
      root.classList.remove("is-theming");
      setBusy(false);
    };
    document.startViewTransition(set).finished.then(done, done);
  };
  return (
    <div className="themes" role="group" aria-label="Look" data-now={now}>
      {SIDES.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-label={s.label}
          title={s.label}
          aria-pressed={now === s.id}
          data-sound="tap"
          onClick={(e) => pick(s.id, e)}
          suppressHydrationWarning
        >
          <Icon name={s.icon} />
        </button>
      ))}
    </div>
  );
}
