// Who may do what in Settings > People (PLAN U3 /api/people). Pure: no Clerk, no fetch.
//
// Clerk roles: org:owner (top tier), org:admin, org:member. On the site both org:owner and
// org:admin show as "Owner" and org:member as "Can edit". The site only ever sets org:admin or
// org:member; org:owner is set by ShopOS staff elsewhere.

export const CLERK_OWNER = "org:owner";
export const CLERK_ADMIN = "org:admin";
export const CLERK_MEMBER = "org:member";

/** The roles the site may set on a person or an invite. */
export const SETTABLE_ROLES: ReadonlySet<string> = new Set([
  CLERK_ADMIN,
  CLERK_MEMBER,
]);

export type SiteRole = "owner" | "member";

/** Owner on the site: org:admin or org:owner. */
export const isAdminTier = (clerkRole: string): boolean =>
  clerkRole === CLERK_ADMIN || clerkRole === CLERK_OWNER;

export const siteRoleOf = (clerkRole: string): SiteRole =>
  isAdminTier(clerkRole) ? "owner" : "member";

/** "Owner" -> org:admin, "Can edit" -> org:member. */
export const clerkRoleFor = (role: SiteRole): string =>
  role === "owner" ? CLERK_ADMIN : CLERK_MEMBER;

export interface Refusal {
  status: number;
  code: string;
  message: string;
}

export const OWNER_ONLY: Refusal = {
  status: 403,
  code: "owner_only",
  message: "Only an owner can do this.",
};
export const LAST_OWNER: Refusal = {
  status: 422,
  code: "invalid_input",
  message:
    "A brand needs at least one owner. Make someone else an owner first.",
};
export const BAD_ROLE: Refusal = {
  status: 422,
  code: "invalid_input",
  message: "Pick Owner or Can edit.",
};

/** The caller may manage people only as an owner on the site (org:admin or org:owner). */
export const refuseManage = (callerRole: string | null): Refusal | null =>
  callerRole !== null && isAdminTier(callerRole) ? null : OWNER_ONLY;

/** Only an org:owner may change, remove or cancel an org:owner (member or invite). */
export const refuseTarget = (
  callerRole: string,
  targetRole: string,
): Refusal | null =>
  targetRole === CLERK_OWNER && callerRole !== CLERK_OWNER ? OWNER_ONLY : null;

export const refuseRole = (role: string): Refusal | null =>
  SETTABLE_ROLES.has(role) ? null : BAD_ROLE;

interface Roled {
  userId: string;
  role: string;
}

/**
 * Refuses a change that would leave the brand with no owner on the site. `nextRole` null means
 * the person is removed.
 */
export function refuseLastOwner(
  members: readonly Roled[],
  userId: string,
  nextRole: string | null,
): Refusal | null {
  const left = members.filter((m) =>
    m.userId === userId
      ? nextRole !== null && isAdminTier(nextRole)
      : isAdminTier(m.role),
  ).length;
  return left > 0 ? null : LAST_OWNER;
}

/** The checks for a role change on a member, in order. */
export function refuseRoleChange(
  members: readonly Roled[],
  callerRole: string | null,
  target: Roled,
  nextRole: string,
): Refusal | null {
  return (
    refuseManage(callerRole) ??
    refuseRole(nextRole) ??
    refuseTarget(callerRole ?? "", target.role) ??
    refuseLastOwner(members, target.userId, nextRole)
  );
}

/** The checks for removing a member, in order. */
export function refuseRemoval(
  members: readonly Roled[],
  callerRole: string | null,
  target: Roled,
): Refusal | null {
  return (
    refuseManage(callerRole) ??
    refuseTarget(callerRole ?? "", target.role) ??
    refuseLastOwner(members, target.userId, null)
  );
}

/** May the caller change this row at all? (The UI hides the menu when not.) */
export const canEditRow = (
  callerRole: string | null,
  targetRole: string,
  isSelf: boolean,
): boolean =>
  !isSelf &&
  refuseManage(callerRole) === null &&
  refuseTarget(callerRole ?? "", targetRole) === null;

/** Email as the site stores it: trimmed and lower case. */
export const normalEmail = (email: string): string =>
  email.trim().toLowerCase();
