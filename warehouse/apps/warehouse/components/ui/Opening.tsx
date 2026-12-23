import type { ReactElement } from "react";
import { Critter } from "./Critter";

/** The whole page is on its way. It waits a beat before it shows, so a quick load never flashes. */
export function Opening({ text }: { text: string }): ReactElement {
  return (
    <main className="opening" role="status">
      <Critter id="cat-glance" />
      <p>{text}</p>
    </main>
  );
}
