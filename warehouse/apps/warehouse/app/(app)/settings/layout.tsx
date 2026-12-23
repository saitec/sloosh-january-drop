import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SettingsFrame } from "@/components/settings/SettingsFrame";

export const metadata: Metadata = { title: "Settings · Warehouse" };

/** The Settings page: back link, heading and tabs around one section (u5 §5.14). */
export default function Layout({ children }: { children: ReactNode }) {
  return <SettingsFrame>{children}</SettingsFrame>;
}
