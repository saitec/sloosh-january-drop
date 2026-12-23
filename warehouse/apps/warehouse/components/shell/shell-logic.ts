import type { Me } from "@/lib/contract";
import { isWallSlug, type WallSlug } from "@/lib/folders";

// The top bar's pure rules: who is signed in, what "Continue with Claude" asks
// for from here, and the brands to switch to.

/** "Mira Shah" -> "MS"; an email when there is no name; "?" when there is neither. */
export function initials(
  name: string | null | undefined,
  email?: string | null,
): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length > 0)
    return words
      .slice(0, 2)
      .map((w) => (w[0] ?? "").toUpperCase())
      .join("");
  const e = (email ?? "").trim();
  return e ? (e[0] ?? "?").toUpperCase() : "?";
}

/** The folder segment of a folder or file URL, or null on any other page. */
export function folderSlugOf(path: string): string | null {
  const m = /^\/f\/([^/?#]+)/.exec(path);
  if (!m?.[1]) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

const ASKS: Readonly<Record<WallSlug, string>> = {
  "brand-kit":
    "Read our brand kit and DESIGN.md in Sloosh, then make a landing page in our style.",
  images:
    "Look at our Media folder in Sloosh and make a new product photo that matches.",
  ads: "Look at our winning ads in Sloosh and make three new ones.",
  inspiration:
    "Follow our moodboards in Sloosh and make a picture in that look.",
  competitors:
    "Look at our Competitors folder in Sloosh and tell me what we should do next.",
  reviews:
    "Read our customer reviews in Sloosh and write three ads in their words.",
  playbook: "Check my next caption against our rules in Sloosh.",
};

/** What a chat starts with, by the page it was opened from. */
export function askFor(path: string): string {
  const slug = folderSlugOf(path);
  if (slug && isWallSlug(slug)) return ASKS[slug];
  return "Use our brand in Sloosh to make three new ads.";
}

/**
 * The brands to switch to, the active one first. Staff: every org they are in. Anyone else: all
 * but the brands whose set-up staff have not finished, and always the one open now.
 */
export function switchableBrands(me: Me): Me["orgs"] {
  const active = me.orgs.filter((o) => o.id === me.activeOrgId);
  const others = me.orgs.filter(
    (o) => o.id !== me.activeOrgId && (me.isStaff || o.setupDone),
  );
  return [...active, ...others];
}

/** The active brand's name, for "Opening {brand}'s Warehouse…". */
export function brandNameOf(me: Me | undefined): string {
  return me?.orgs.find((o) => o.id === me.activeOrgId)?.name ?? "";
}
