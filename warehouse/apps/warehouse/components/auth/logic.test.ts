import { describe, expect, test } from "bun:test";
import type { Me } from "@/lib/contract";
import {
  brandNameError,
  canRunSetup,
  cleanCode,
  clerkCode,
  clerkText,
  CODE_WRONG,
  emailError,
  gateView,
  isStaffUser,
  nextCell,
  ownsBrand,
  pickOrg,
  safeRedirect,
  searchString,
  setupDoneOf,
  siteRole,
  TICKET_FAILED,
  ticketAction,
  ticketErrorText,
  ticketQuery,
  type UserEmails,
} from "./logic";

const ORIGIN = "https://memory.local.app.dev.sloosh.ai";

const user = (
  email: string,
  verified = true,
  primary: string | null = "em_1",
): UserEmails => ({
  primaryEmailAddressId: primary,
  emailAddresses: [
    { id: "em_1", emailAddress: email, verified },
    { id: "em_2", emailAddress: "mira@northwind.example", verified: true },
  ],
});

const org = (
  id: string,
  name: string,
  setupDone = true,
): Me["orgs"][number] => ({
  id,
  name,
  role: "member",
  setupDone,
});

const me = (over: Partial<Me>): Me => ({
  userId: "user_1",
  email: "mira@northwind.example",
  isStaff: false,
  activeOrgId: null,
  orgs: [],
  ...over,
});

describe("isStaffUser", () => {
  test("a verified primary @shopos.ai email is staff", () => {
    expect(isStaffUser(user("lena@shopos.ai"))).toBe(true);
    expect(isStaffUser(user("  Lena@ShopOS.ai "))).toBe(true);
  });

  test("an unverified primary email is not staff", () => {
    expect(isStaffUser(user("lena@shopos.ai", false))).toBe(false);
  });

  test("a look-alike domain is not staff", () => {
    expect(isStaffUser(user("lena@notshopos.ai.example"))).toBe(false);
    expect(isStaffUser(user("lena@shopos.ai.example"))).toBe(false);
    expect(isStaffUser(user("lena@shopos.aix"))).toBe(false);
  });

  test("only the primary email counts", () => {
    const u: UserEmails = {
      primaryEmailAddressId: "em_2",
      emailAddresses: [
        { id: "em_1", emailAddress: "lena@shopos.ai", verified: true },
        { id: "em_2", emailAddress: "lena@harbor.example", verified: true },
      ],
    };
    expect(isStaffUser(u)).toBe(false);
    expect(isStaffUser(user("lena@shopos.ai", true, null))).toBe(false);
    expect(isStaffUser(user("lena@shopos.ai", true, "em_9"))).toBe(false);
  });
});

describe("setupDoneOf", () => {
  test("only a literal setupDone: false means set-up is still to finish", () => {
    expect(setupDoneOf({ warehouse: { setupDone: false } })).toBe(false);
    expect(setupDoneOf({ warehouse: { setupDone: true } })).toBe(true);
  });

  test("a workspace nobody set up through the site is ready", () => {
    for (const v of [
      null,
      undefined,
      "x",
      [],
      {},
      { warehouse: [] },
      { warehouse: { enabled: false } },
    ]) {
      expect(setupDoneOf(v)).toBe(true);
    }
  });
});

test("siteRole maps admin and owner to owner", () => {
  expect(siteRole("org:admin")).toBe("owner");
  expect(siteRole("org:owner")).toBe("owner");
  expect(siteRole("org:member")).toBe("member");
  expect(siteRole("org:custom")).toBe("member");
});

describe("pickOrg and gateView", () => {
  const north = org("org_north", "Northwind Apparel");
  const harbor = org("org_harbor", "Harbor Home");
  const fresh = org("org_juniper", "Juniper Kids", false);

  test("the active org always opens", () => {
    const m = me({ activeOrgId: "org_harbor", orgs: [north, harbor] });
    expect(pickOrg(m)?.id).toBe("org_harbor");
    expect(gateView(m)).toEqual({ kind: "ready", org: harbor });
  });

  test("a member stays on the active brand while staff finish its set-up", () => {
    const m = me({ activeOrgId: "org_juniper", orgs: [fresh, harbor] });
    expect(gateView(m)).toEqual({ kind: "ready", org: fresh });
  });

  test("set-up not done sends staff to set-up", () => {
    const m = me({
      isStaff: true,
      activeOrgId: "org_juniper",
      orgs: [fresh, harbor],
    });
    expect(gateView(m)).toEqual({ kind: "setup", org: fresh });
  });

  test("no active org (a pending session) switches to the first finished one", () => {
    const m = me({ orgs: [fresh, north, harbor] });
    expect(gateView(m)).toEqual({ kind: "switch", org: north });
    expect(gateView({ ...m, orgs: [fresh] })).toEqual({
      kind: "switch",
      org: fresh,
    });
  });

  test("an active org that is not in the list switches too", () => {
    const m = me({ activeOrgId: "org_gone", orgs: [north] });
    expect(gateView(m)).toEqual({ kind: "switch", org: north });
  });

  test("no org at all: staff set up a brand, others see none", () => {
    expect(pickOrg(me({}))).toBeNull();
    expect(gateView(me({}))).toEqual({ kind: "none" });
    expect(gateView(me({ isStaff: true }))).toEqual({ kind: "new-brand" });
  });

  test("ownsBrand: only the open brand's owner or admin", () => {
    const owned = { ...north, role: "owner" as const };
    const m = me({ activeOrgId: "org_north", orgs: [owned, harbor] });
    expect(ownsBrand(m)).toBe(true);
    expect(ownsBrand({ ...m, activeOrgId: "org_harbor" })).toBe(false);
    expect(ownsBrand({ ...m, activeOrgId: null })).toBe(false);
    expect(ownsBrand({ ...m, isStaff: true, activeOrgId: "org_harbor" })).toBe(
      false,
    );
  });

  test("canRunSetup: staff on the active org only", () => {
    const m = me({ activeOrgId: "org_north", orgs: [north, harbor] });
    expect(canRunSetup(m)).toBeNull();
    expect(canRunSetup({ ...m, isStaff: true })?.id).toBe("org_north");
    expect(canRunSetup({ ...m, isStaff: true, activeOrgId: null })).toBeNull();
  });
});

describe("invitation params", () => {
  test("ticketAction maps Clerk's statuses", () => {
    expect(ticketAction("sign_up")).toBe("sign-up");
    expect(ticketAction("sign_in")).toBe("sign-in");
    expect(ticketAction("complete")).toBe("done");
    expect(ticketAction("other")).toBeNull();
    expect(ticketAction(null)).toBeNull();
  });

  test("ticketQuery keeps only the invitation params", () => {
    expect(ticketQuery("?__clerk_ticket=tk_1&__clerk_status=sign_up&x=1")).toBe(
      "?__clerk_ticket=tk_1&__clerk_status=sign_up",
    );
    expect(ticketQuery("__clerk_ticket=tk_1")).toBe("?__clerk_ticket=tk_1");
    expect(ticketQuery("?redirect_url=%2Ff%2Fads")).toBe("");
    expect(ticketQuery("")).toBe("");
  });

  test("ticketErrorText: refused, rate-limited and network", () => {
    expect(ticketErrorText("ticket_invalid")).toBe(TICKET_FAILED);
    expect(ticketErrorText("too_many_requests")).toBe(
      clerkText("too_many_requests"),
    );
    expect(ticketErrorText(null)).toBe(clerkText(null));
  });
});

describe("safeRedirect", () => {
  test("keeps a path on this site", () => {
    expect(safeRedirect("/f/ads?x=1#top")).toBe("/f/ads?x=1#top");
    expect(safeRedirect(`${ORIGIN}/settings/people`, ORIGIN)).toBe(
      "/settings/people",
    );
  });

  test("refuses other hosts and odd paths", () => {
    for (const bad of [
      "",
      null,
      undefined,
      "//evil.example/x",
      "/\\evil.example",
      "https://evil.example/f",
      "javascript:alert(1)",
      "/f/a\\b",
      "/f/\u0007",
      "f/ads",
    ]) {
      expect(safeRedirect(bad, ORIGIN)).toBe("/");
    }
    expect(safeRedirect(`${ORIGIN}/f/ads`)).toBe("/");
  });

  test("never goes back to sign-in", () => {
    expect(safeRedirect("/signin")).toBe("/");
    expect(safeRedirect("/signin/sso-callback")).toBe("/");
    expect(safeRedirect("/sign-up?__clerk_ticket=tk_1")).toBe("/");
    expect(safeRedirect("/signing-tips")).toBe("/signing-tips");
  });
});

describe("form checks", () => {
  test("emailError", () => {
    expect(emailError("")).toBe("Enter your work email.");
    expect(emailError("   ")).toBe("Enter your work email.");
    expect(emailError("mira")).toBe("Enter your full work email.");
    expect(emailError("mira@northwind")).toBe("Enter your full work email.");
    expect(emailError(" mira@northwind.example ")).toBeNull();
  });

  test("brandNameError", () => {
    expect(brandNameError(" ")).toBe("Give the brand a name.");
    expect(brandNameError("x".repeat(101))).toBe("Use a shorter name.");
    expect(brandNameError("Juniper Kids")).toBeNull();
  });

  test("cleanCode and nextCell", () => {
    expect(cleanCode("12 3a4-5678")).toBe("123456");
    expect(cleanCode("")).toBe("");
    expect(nextCell("")).toBe(0);
    expect(nextCell("123")).toBe(3);
    expect(nextCell("123456")).toBe(5);
  });
});

describe("Clerk errors", () => {
  test("clerkCode reads an API error, a ClerkError, or nothing", () => {
    expect(
      clerkCode({ errors: [{ code: "form_code_incorrect", message: "x" }] }),
    ).toBe("form_code_incorrect");
    expect(clerkCode({ code: "verification_expired" })).toBe(
      "verification_expired",
    );
    expect(clerkCode({ errors: [] })).toBeNull();
    expect(clerkCode(new Error("boom"))).toBeNull();
    expect(clerkCode("form_code_incorrect")).toBeNull();
    expect(clerkCode(null)).toBeNull();
  });

  test("clerkText never shows the raw code", () => {
    expect(clerkText("form_code_incorrect")).toBe(CODE_WRONG);
    expect(clerkText("verification_expired")).toContain("expired");
    expect(clerkText("rate_limit_exceeded")).toContain("Too many tries");
    const unknown = clerkText("strange_internal_code");
    expect(unknown).toBe("Something went wrong. Try again.");
    expect(unknown).not.toContain("strange");
  });
});

test("searchString keeps the first of repeated keys and drops empties", () => {
  expect(searchString({})).toBe("");
  expect(
    searchString({ redirect_url: "/f/ads", __clerk_status: ["sign_in", "x"] }),
  ).toBe("?redirect_url=%2Ff%2Fads&__clerk_status=sign_in");
  expect(searchString({ a: undefined, b: [] })).toBe("");
});
