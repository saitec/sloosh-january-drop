import type { ReactElement } from "react";
import { Icon } from "./Icon";

/** The one sound switch. public/sloosh/sloosh-sounds.js finds it by data-sl-mute and sets its state. */
export function Mute(): ReactElement {
  return (
    <button
      type="button"
      className="sl-mute"
      data-sl-mute=""
      aria-label="Turn sound off"
      suppressHydrationWarning
    >
      <Icon name="sound" className="on" />
      <Icon name="mute" className="off" />
    </button>
  );
}
