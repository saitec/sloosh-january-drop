"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import type { ReactElement, ReactNode } from "react";
import { closeMenu } from "@/lib/store";
import { Screen } from "@/components/ui/Screen";
import { Icon } from "@/components/ui/Icon";
import { Segs } from "@/components/ui/Segs";
import { isSection, SETTINGS_TABS, sectionHref, type Section } from "./logic";

export interface SettingsTabsProps {
  current: Section | null;
  onPick: (id: Section) => void;
}

export function SettingsTabs({
  current,
  onPick,
}: SettingsTabsProps): ReactElement {
  return (
    <Segs
      label="Settings"
      items={SETTINGS_TABS}
      value={current ?? SETTINGS_TABS[0].id}
      onChange={onPick}
    />
  );
}

/** The Settings page around one section. A tab switch closes any open menu first. */
export function SettingsFrame({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();
  const current = isSection(segment) ? segment : null;
  const pick = (id: Section): void => {
    closeMenu();
    if (id === current) return;
    router.push(sectionHref(id));
  };

  return (
    <Screen>
      <main className="page">
        <nav className="crumbs" aria-label="You are in">
          <Link href="/">
            <Icon name="left" />
            Warehouse
          </Link>
        </nav>
        <header className="head">
          <h1>Settings</h1>
        </header>
        <SettingsTabs current={current} onPick={pick} />
        <div className="narrow">{children}</div>
      </main>
    </Screen>
  );
}
