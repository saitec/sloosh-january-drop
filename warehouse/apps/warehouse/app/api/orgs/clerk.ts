import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { serverOrigin } from "@/lib/server/env";
import type { OrgMembership, OrgsDeps, OrgsDirectory } from "./handlers";

// The real OrgsDirectory: Clerk's Backend API with the secret key, scoped to the session's user.

const PAGE = 100;
/** Nobody belongs to this many brands; stop paging well past it. */
const MAX_PAGES = 10;

export const orgsDirectory: OrgsDirectory = {
  async user(userId) {
    const client = await clerkClient();
    const u = await client.users.getUser(userId);
    return {
      primaryEmailAddressId: u.primaryEmailAddressId,
      emailAddresses: u.emailAddresses.map((e) => ({
        id: e.id,
        emailAddress: e.emailAddress,
        verified: e.verification?.status === "verified",
      })),
    };
  },

  async memberships(userId) {
    const client = await clerkClient();
    const out: OrgMembership[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await client.users.getOrganizationMembershipList({
        userId,
        limit: PAGE,
        offset: page * PAGE,
      });
      for (const m of res.data)
        out.push({
          orgId: m.organization.id,
          name: m.organization.name,
          role: m.role,
          publicMetadata: m.organization.publicMetadata,
          createdAt: m.organization.createdAt,
          createdBy: m.organization.createdBy ?? null,
        });
      if (res.data.length < PAGE || (page + 1) * PAGE >= res.totalCount) break;
    }
    return out;
  },

  async mergeOrgMetadata(orgId, publicMetadata) {
    const client = await clerkClient();
    await client.organizations.updateOrganizationMetadata(orgId, {
      publicMetadata,
    });
  },
};

/** The deps for one request. Origins are read per request, so a missing one fails only that call. */
export function orgsDeps(): OrgsDeps {
  return {
    session: async () => {
      const a = await auth({ treatPendingAsSignedOut: false });
      return { userId: a.userId, orgId: a.orgId, getToken: () => a.getToken() };
    },
    directory: orgsDirectory,
    appOrigin: serverOrigin("NEXT_PUBLIC_APP_URL"),
    proBackendOrigin: serverOrigin("PRO_BACKEND_URL"),
    fetch: (url, init) => fetch(url, init),
  };
}
