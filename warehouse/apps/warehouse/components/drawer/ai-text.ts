import type { FolderUsage, NowItem } from "@/lib/contract";
import type { BadgeTone } from "@/lib/helpers";

// What a chat reads of one file when it starts, in words. memory-service builds the view the way memory_preflight fills a chat (GET /now).

export interface StateText {
  label: string;
  /** "error" marks the states the brand should fix. */
  tone: BadgeTone;
}

const STATES: Record<NowItem["state"], StateText> = {
  always_read: { label: "Always read in full", tone: "success" },
  read_full: { label: "Read in full", tone: "success" },
  read_when_needed: { label: "Read when needed", tone: "gray" },
  must_open: {
    label: "Too long to send whole",
    tone: "error",
  },
  left_out: {
    label: "Left out: no room",
    tone: "gray",
  },
  not_sent_search_only: {
    label: "Not sent: Search only",
    tone: "gray",
  },
  not_sent_no_ai: { label: "Not sent: No AI use", tone: "gray" },
  protected_search_only: {
    label: "Protected but not sent",
    tone: "error",
  },
};

/** What a state says and its badge tone. */
export const stateText = (state: NowItem["state"]): StateText => STATES[state];

/** A description, marked when it was written for an older version of the doc. */
export const describedText = (text: string, stale: boolean): string =>
  stale ? `${text} (written for an older version)` : text;

/** The drawer's "Claude and ChatGPT" row for one file. */
export function drawerAiText(args: {
  item: Pick<NowItem, "state"> | null | undefined;
  loading: boolean;
  failed: boolean;
  noAi: boolean;
  usage: FolderUsage | null;
}): string {
  if (args.item) return stateText(args.item.state).label;
  if (args.loading) return "Checking…";
  // The list leaves out what is not sent once it is long; the file's own marks still say why.
  if (args.noAi) return stateText("not_sent_no_ai").label;
  if (args.usage === "search") return stateText("not_sent_search_only").label;
  if (args.failed) return "Could not check right now";
  return "Found by searching";
}
