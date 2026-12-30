import Link from "next/link";
import type { ReactElement } from "react";
import type { KitView } from "@/lib/contract";
import { coloursOf, hasCode } from "@/lib/design-md";
import { inkOn } from "@/lib/brand-theme";

/** The brand, first thing on home, in its own colour. It opens the brand and its design files. */
export function BrandHero({
  name,
  kit,
  pic,
}: {
  name: string;
  kit: KitView | null;
  /** Undefined while it loads, null when the brand has no picture. */
  pic: string | null | undefined;
}): ReactElement {
  // The brand's own first colour. With none yet, a plain card: Sloosh yellow never fills a panel.
  const ground = kit ? coloursOf(kit)[0]?.hex : undefined;
  return (
    <Link
      className="hero"
      href="/f/brand-kit"
      style={ground ? { background: ground, color: inkOn(ground) } : undefined}
    >
      <span className="hero__words">
        <h1 data-long={name.length > 24 || undefined}>{name}</h1>
        <span>
          {kit && hasCode(kit)
            ? "DESIGN.md, CSS, Tailwind and tokens"
            : "Open the brand"}
        </span>
      </span>
      {pic === null ? null : (
        <span className="hero__pic">
          {pic ? (
            // eslint-disable-next-line @next/next/no-img-element -- a signed preview URL
            <img src={pic} alt="" fetchPriority="high" />
          ) : null}
        </span>
      )}
    </Link>
  );
}
