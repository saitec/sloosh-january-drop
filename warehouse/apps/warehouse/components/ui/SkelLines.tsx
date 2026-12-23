import type { ReactElement } from "react";

/** Four rows on their way. */
export function SkelLines({ label }: { label: string }): ReactElement {
  return (
    <ul className="lines" aria-busy="true" aria-label={label}>
      {[0, 1, 2, 3].map((i) => (
        <li key={i} className="line" aria-hidden="true">
          <span className="skel skel--dot" />
          <span className="skel skel--line" />
        </li>
      ))}
    </ul>
  );
}
