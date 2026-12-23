import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { serverOrigin } from "@/lib/server/env";
import type { Directory, Invite, Member, PeopleDeps } from "./handlers";

// The real Directory: Clerk's Backend API with the secret key, always scoped to the session's org.

const PAGE = 100;
/** A brand is a small team; stop paging well past any real seat count. */
const MAX_PAGES = 10;

export const clerkDirectory: Directory = {
  async members(orgId) {
    const client = await clerkClient();
    const out: Member[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await client.organizations.getOrganizationMembershipList({
        organizationId: orgId,
        limit: PAGE,
        offset: page * PAGE,
      });
      for (const m of res.data) {
        const u = m.publicUserData;
        if (!u) continue;
        out.push({
          userId: u.userId,
          role: m.role,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.identifier,
        });
      }
      if (res.data.length < PAGE || (page + 1) * PAGE >= res.totalCount) break;
    }
    return out;
  },

  async invites(orgId) {
    const client = await clerkClient();
    const out: Invite[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await client.organizations.getOrganizationInvitationList({
        organizationId: orgId,
        status: ["pending"],
        limit: PAGE,
        offset: page * PAGE,
      });
      for (const i of res.data)
        out.push({ id: i.id, email: i.emailAddress, role: i.role });
      if (res.data.length < PAGE || (page + 1) * PAGE >= res.totalCount) break;
    }
    return out;
  },

  async setRole(orgId, userId, role) {
    const client = await clerkClient();
    await client.organizations.updateOrganizationMembership({
      organizationId: orgId,
      userId,
      role,
    });
  },

  async removeMember(orgId, userId) {
    const client = await clerkClient();
    await client.organizations.deleteOrganizationMembership({
      organizationId: orgId,
      userId,
    });
  },

  async revokeInvite(orgId, inviteId, byUserId) {
    const client = await clerkClient();
    await client.organizations.revokeOrganizationInvitation({
      organizationId: orgId,
      invitationId: inviteId,
      requestingUserId: byUserId,
    });
  },

  async renameOrg(orgId, name) {
    const client = await clerkClient();
    const org = await client.organizations.updateOrganization(orgId, { name });
    return org.name;
  },
};

/** The deps for one request. Origins are read per request, so a missing one fails only that call. */
export function peopleDeps(): PeopleDeps {
  return {
    session: async () => {
      const a = await auth({ treatPendingAsSignedOut: false });
      return { userId: a.userId, orgId: a.orgId, getToken: () => a.getToken() };
    },
    directory: clerkDirectory,
    appOrigin: serverOrigin("NEXT_PUBLIC_APP_URL"),
    proBackendOrigin: serverOrigin("PRO_BACKEND_URL"),
    fetch: (url, init) => fetch(url, init),
  };
}
