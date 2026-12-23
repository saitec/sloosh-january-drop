"use client";

import type { ReactElement } from "react";
import { openFor } from "@/components/dialogs/subject";
import { AppMark } from "@/components/ui/AppMark";

/** The two quiet cards under the folders: how the Warehouse works, and what is new in it. */
export function Ghosts(): ReactElement {
  return (
    <section className="ghosts" aria-label="More">
      <button
        type="button"
        className="ghost"
        aria-haspopup="dialog"
        data-sound="tap"
        onClick={() => openFor("readme")}
      >
        <span className="ghost__t">
          <b>How does it work?</b>
          <span>Make ads and captions in any agent.</span>
        </span>
        <span className="ghost__how" aria-hidden="true">
          <i>🖼️</i>
          <i>
            <AppMark app="claude" />
          </i>
          <i>📣</i>
        </span>
      </button>
      <button
        type="button"
        className="ghost"
        aria-haspopup="dialog"
        data-sound="tap"
        onClick={() => openFor("news")}
      >
        <span className="ghost__t">
          <b>What’s new?</b>
          <span>/synthesized finds skills in your brand.</span>
        </span>
        <span className="ghost__new" aria-hidden="true">
          <i>⚡</i>
          <i>🔁</i>
          <i>🎨</i>
        </span>
      </button>
    </section>
  );
}
