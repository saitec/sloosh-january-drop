import type { ReactElement, ReactNode } from "react";

export interface SecProps {
  title: ReactNode;
  /** A count after the title (span.tab__n). */
  n?: number | null;
  children: ReactNode;
}

/** One part of a settings page. */
export function Sec({ title, n, children }: SecProps): ReactElement {
  return (
    <section className="part">
      <h2>
        {title}
        {n != null ? <span className="tab__n">{n}</span> : null}
      </h2>
      {children}
    </section>
  );
}
