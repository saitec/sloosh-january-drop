// Test data for a brand's read, shared by the hook and set-up tests. Nothing at runtime imports it.
import type { OnboardingRead, ReadRow } from "./contract";

/** One source's row in GET /onboarding/read. */
export const readRow = (
  source: ReadRow["source"],
  state: ReadRow["state"],
): ReadRow => ({ source, state, counts: {}, notSeen: [] });

/** The read's answer: one row per [source, state], with the server's flag only when it says one. */
export function readAnswer(
  rows: readonly (readonly [ReadRow["source"], ReadRow["state"]])[],
  running?: boolean,
): OnboardingRead {
  return {
    rows: rows.map(([source, state]) => readRow(source, state)),
    ...(running === undefined ? {} : { running }),
  };
}
