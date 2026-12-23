import type { RefRole } from "@/lib/contract";
import {
  BAD_TAG,
  GOOD_TAG,
  MARK_NAMES,
  WINNER_TAG,
  type Mark,
} from "@/lib/helpers";
import { NO_AI_TAG } from "./files";

// Good example, Bad example, Winner and No AI use. The brand's owner and admins set them; members
// see the badge only. Each mark item sets its mark outright; Clear the mark takes it off.
// memory-service checks the same role and answers 403 owner_only to anyone else.

const MARK_TAGS: ReadonlySet<string> = new Set([WINNER_TAG, GOOD_TAG, BAD_TAG]);

// memory-service reads a mark tag in any case and with spaces, so a change drops every spelling.
const bare = (tag: string): string => tag.trim().toLowerCase();

export interface MarkPatch {
  role: RefRole;
  tags: string[];
}

/**
 * The ref patch that sets `mark`, or clears it (null). Winner is a good example plus the winner
 * tag. The ref's other tags, No AI use included, stay as they are.
 */
export function markPatch(
  tags: readonly string[],
  mark: Mark | null,
): MarkPatch {
  const kept = tags.filter((t) => !MARK_TAGS.has(bare(t)));
  return {
    role: mark === "bad" ? "bad" : mark === null ? "reference" : "good",
    tags: mark === "winner" ? [...kept, WINNER_TAG] : kept,
  };
}

/**
 * The patch that sets `mark`, or null when the ref already holds that role and those tags. A ticked
 * item still writes when a mark tag has another spelling ("Winner"), because the AI reads it.
 */
export function markChange(
  x: { role: RefRole | null; tags: readonly string[] },
  mark: Mark | null,
): MarkPatch | null {
  const patch = markPatch(x.tags, mark);
  const same =
    patch.role === (x.role ?? "reference") &&
    patch.tags.length === x.tags.length &&
    patch.tags.every((t) => x.tags.includes(t));
  return same ? null : patch;
}

/**
 * No AI use that comes from the file's licence (`rights.aiUse` forbidden) and not from the mark.
 * Clearing the mark cannot lift it: memory-service changes rights only when the tag changes.
 */
export const noAiFromLicence = (x: {
  noAi: boolean;
  tags: readonly string[];
}): boolean => x.noAi && !x.tags.some((t) => bare(t) === NO_AI_TAG);

/** Why No AI use stays on a file whose licence forbids AI use. */
export const NO_AI_LICENCE = "Its licence keeps it from AI use.";

/** The tags with No AI use on or off; the other tags stay. */
export function noAiTags(tags: readonly string[], on: boolean): string[] {
  const kept = tags.filter((t) => bare(t) !== NO_AI_TAG);
  return on ? [...kept, NO_AI_TAG] : kept;
}

/** The mark items, in order, in a file's menu and the drawer's Mark menu. */
export const MARK_ITEMS: readonly {
  mark: Mark;
  label: string;
  icon: string;
}[] = [
  { mark: "good", label: "Mark as a good example", icon: "ok" },
  { mark: "bad", label: "Mark as a bad example", icon: "warn" },
  { mark: "winner", label: "Mark as a winner", icon: "spark" },
];

/** The item that takes the mark off: the ref goes back to a plain reference. */
export const CLEAR_MARK = "Clear the mark";

/** A mark's name, as the badge shows it; "No mark" when there is none. */
export const markName = (mark: Mark | null): string =>
  mark ? MARK_NAMES[mark] : "No mark";

/** What the toast says after a mark change. */
export function markToast(to: Mark | null): string {
  switch (to) {
    case "winner":
      return "Marked as a winner";
    case "good":
      return "Marked as a good example";
    case "bad":
      return "Marked as a bad example";
    default:
      return "Mark cleared";
  }
}

/**
 * What the toast says after No AI use changes. A marked item is name only: Claude and ChatGPT see
 * its title, and memory-service refuses to open, view or generate from it (no_ai_use).
 */
export const noAiToast = (on: boolean): string =>
  on ? "Marked No AI use" : "No AI use cleared";
