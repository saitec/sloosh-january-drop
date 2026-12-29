import { redirect } from "next/navigation";
import type { ReactElement } from "react";
import { AccountSection } from "@/components/settings/AccountSection";
import { AppsSection } from "@/components/settings/AppsSection";
import { isSection, sectionHref } from "@/components/settings/logic";
import { PeopleSection } from "@/components/settings/PeopleSection";
import { WarehouseSection } from "@/components/settings/WarehouseSection";

/** One settings section. An unknown one opens People (u5 §9 guard 3). */
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<ReactElement> {
  const { section } = await params;
  if (!isSection(section)) redirect(sectionHref("people"));
  switch (section) {
    case "people":
      return <PeopleSection />;
    case "warehouse":
      return <WarehouseSection />;
    case "apps":
      return <AppsSection />;
    case "account":
      return <AccountSection />;
  }
}
