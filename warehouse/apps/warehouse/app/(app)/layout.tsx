import type { ReactNode } from "react";
import { OrgGate } from "@/components/auth/OrgGate";
import { Shell } from "@/components/shell/Shell";

/**
 * Every signed-in page: the brand check (OrgGate), then the wall's frame (Shell) around the page.
 * Shell mounts the search palette and the dialogs. Dialogs portal into #modal, the drawer into #panel;
 * the QueryClient and the page's keys come from the root layout (app/providers.tsx).
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <OrgGate>
      <Shell>{children}</Shell>
    </OrgGate>
  );
}
