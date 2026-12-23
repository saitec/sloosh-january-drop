import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { Me } from "@/lib/contract";

// ---- Clerk and Next stand-ins ----

type Result = Promise<{ error: { code: string } | null }>;
type Navigate = (a: { decorateUrl: (u: string) => string }) => unknown;

const ok = (): Result => Promise.resolve({ error: null });
const fail = (code: string): Result => Promise.resolve({ error: { code } });

interface Auth {
  isLoaded: boolean;
  isSignedIn: boolean;
  sessionId: string | null;
  orgId: string | null;
}

let auth: Auth;
let log: string[];
let replaced: string[];
let pushed: string[];
let signedOutTo: string | null;
let tokenOpts: unknown[];
/** How many setActive calls fail before one works. */
let setActiveFails: number;

/** Clerk's SignInFuture as the screens use it; each method logs its call. */
function makeSignIn() {
  const s = {
    status: "needs_identifier",
    create: (p: { identifier: string }): Result => {
      log.push(`signIn.create ${p.identifier}`);
      return p.identifier.startsWith("omar")
        ? fail("form_identifier_not_found")
        : ok();
    },
    emailCode: {
      sendCode: (): Result => {
        log.push("signIn.sendCode");
        return ok();
      },
      verifyCode: (p: { code: string }): Result => {
        log.push(`signIn.verify ${p.code}`);
        if (p.code !== "123456") return fail("form_code_incorrect");
        s.status = "complete";
        return ok();
      },
    },
    sso: (p: {
      strategy: string;
      redirectUrl: string;
      redirectCallbackUrl: string;
    }): Result => {
      log.push(
        `signIn.sso ${p.strategy} ${p.redirectUrl} ${p.redirectCallbackUrl}`,
      );
      return ok();
    },
    ticket: (p: { ticket: string }): Result => {
      log.push(`signIn.ticket ${p.ticket}`);
      if (p.ticket === "tk_spent") return fail("ticket_invalid");
      s.status = "complete";
      return ok();
    },
    finalize: async (p: { navigate: Navigate }): Result => {
      log.push("signIn.finalize");
      await p.navigate({ decorateUrl: (u) => u });
      return { error: null };
    },
  };
  return s;
}

function makeSignUp() {
  const s = {
    status: null as string | null,
    create: (p: { emailAddress: string }): Result => {
      log.push(`signUp.create ${p.emailAddress}`);
      s.status = "missing_requirements";
      return ok();
    },
    verifications: {
      sendEmailCode: (): Result => {
        log.push("signUp.sendEmailCode");
        return ok();
      },
      verifyEmailCode: (p: { code: string }): Result => {
        log.push(`signUp.verify ${p.code}`);
        s.status = "complete";
        return ok();
      },
    },
    ticket: (p: { ticket: string }): Result => {
      log.push(`signUp.ticket ${p.ticket}`);
      s.status = "complete";
      return ok();
    },
    finalize: async (p: { navigate: Navigate }): Result => {
      log.push("signUp.finalize");
      await p.navigate({ decorateUrl: (u) => u });
      return { error: null };
    },
  };
  return s;
}

let signIn = makeSignIn();
let signUp = makeSignUp();

// Clerk's getToken and setActive, and Next's router, keep their identity across renders; so do
// these, so an effect that depends on them runs only when its other inputs change.
const getToken = (opts: unknown) => {
  tokenOpts.push(opts);
  return Promise.resolve("tok");
};
const setActive = (p: { organization: string }) => {
  log.push(`setActive ${p.organization}`);
  if (setActiveFails > 0) {
    setActiveFails--;
    return Promise.reject(new Error("clerk offline"));
  }
  return Promise.resolve();
};

mock.module("@clerk/nextjs", () => ({
  useAuth: (o?: { treatPendingAsSignedOut?: boolean }) => {
    if (o?.treatPendingAsSignedOut !== false)
      throw new Error("useAuth needs treatPendingAsSignedOut: false");
    return { ...auth, getToken };
  },
  useClerk: () => ({
    setActive,
    signOut: (o: { redirectUrl: string }) => {
      signedOutTo = o.redirectUrl;
      return Promise.resolve();
    },
  }),
  // SetupPage's other steps read these; /setup/new never does.
  useUser: () => ({ isLoaded: true, user: null }),
  useOrganization: () => ({ isLoaded: true, organization: null }),
  useSignIn: () => ({ signIn, errors: null, fetchStatus: "idle" }),
  useSignUp: () => ({ signUp, errors: null, fetchStatus: "idle" }),
  AuthenticateWithRedirectCallback: () => null,
}));
const router = {
  push: (href: string) => {
    pushed.push(href);
  },
  replace: (href: string) => {
    replaced.push(href);
  },
  back: () => {
    log.push("router.back");
  },
  prefetch: () => undefined,
};
mock.module("next/navigation", () => ({ useRouter: () => router }));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi, setNewBrandFromMenu, setSwitching } =
  await import("@/lib/store");
const { NoWarehouse } = await import("./NoWarehouse");
const { OrgGate } = await import("./OrgGate");
const { SetupBrandScreen } = await import("./SetupBrandScreen");
const { SetupPage } = await import("@/components/setup/SetupPage");
const { SignInScreen } = await import("./SignInScreen");
const { SignUpScreen } = await import("./SignUpScreen");

// ---- fetch stub ----

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

let calls: string[];
let routes: Record<string, () => Response>;
const realFetch = globalThis.fetch;

beforeEach(() => {
  auth = { isLoaded: true, isSignedIn: false, sessionId: null, orgId: null };
  log = [];
  replaced = [];
  pushed = [];
  signedOutTo = null;
  tokenOpts = [];
  setActiveFails = 0;
  signIn = makeSignIn();
  signUp = makeSignUp();
  calls = [];
  routes = {};
  const stub = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    const key = `${init?.method ?? "GET"} ${url.pathname}`;
    calls.push(key);
    const r = routes[key];
    return r ? Promise.resolve(r().clone()) : new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch) as typeof fetch;
});

afterEach(() => {
  cleanup();
  act(() => resetUi());
  globalThis.fetch = realFetch;
});

function mount(node: ReactNode) {
  const client = makeQueryClient();
  const wrap = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return render(node, { wrapper: wrap });
}

const button = (root: ParentNode, text: string): HTMLButtonElement => {
  const b = [...root.querySelectorAll("button")].find(
    (x) => x.textContent?.trim() === text,
  );
  if (!b) throw new Error(`no button "${text}"`);
  return b;
};

const input = (root: ParentNode, sel: string): HTMLInputElement => {
  const el = root.querySelector(sel);
  if (!(el instanceof HTMLInputElement)) throw new Error(`no input ${sel}`);
  return el;
};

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

// ---- NoWarehouse ----

describe("NoWarehouse", () => {
  it("names the account and signs out to /signin", async () => {
    const { container } = mount(<NoWarehouse email="dev@juniper.example" />);
    expect(container.querySelector("h1")?.textContent).toBe(
      "No Warehouse here yet",
    );
    expect(container.querySelector("h1 + p b")?.textContent).toBe(
      "dev@juniper.example",
    );
    expect(container.textContent).toContain("isn’t in a brand");
    expect(container.textContent).not.toMatch(/enterprise|\bENT\b/i);
    fireEvent.click(button(container, "Use a different email"));
    await waitFor(() => expect(signedOutTo).toBe("/signin"));
  });
});

// ---- OrgGate ----

describe("OrgGate", () => {
  const north = org("org_north", "Northwind Apparel");

  beforeEach(() => {
    auth = {
      isLoaded: true,
      isSignedIn: true,
      sessionId: "sess_1",
      orgId: "org_north",
    };
    routes["POST /api/sync"] = () => json({ ok: true });
  });

  it("shows the page for the active org, and syncs once", async () => {
    routes["GET /api/me"] = () =>
      json(me({ activeOrgId: "org_north", orgs: [north] }));
    const { findByText, rerender } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(await findByText("the wall")).not.toBeNull();
    rerender(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(calls.filter((c) => c === "POST /api/sync")).toHaveLength(1);
  });

  it("shows nothing while the account menu switches brand", async () => {
    routes["GET /api/me"] = () =>
      json(me({ activeOrgId: "org_north", orgs: [north] }));
    const { findByText, queryByText } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(await findByText("the wall")).not.toBeNull();
    act(() => setSwitching(true));
    expect(queryByText("the wall")).toBeNull();
    act(() => setSwitching(false));
    expect(queryByText("the wall")).not.toBeNull();
  });

  it("makes the first org active when none is", async () => {
    routes["GET /api/me"] = () => json(me({ orgs: [north] }));
    const { queryByText } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    await waitFor(() => expect(log).toContain("setActive org_north"));
    await waitFor(() => expect(tokenOpts).toContainEqual({ skipCache: true }));
    expect(queryByText("the wall")).toBeNull();
  });

  it("shows No Warehouse yet to someone with no org", async () => {
    routes["GET /api/me"] = () => json(me({}));
    const { findByRole } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(
      await findByRole("heading", { name: "No Warehouse here yet" }),
    ).not.toBeNull();
    expect(replaced).toEqual([]);
  });

  it("sends staff with no brand to Set up a brand", async () => {
    routes["GET /api/me"] = () =>
      json(me({ isStaff: true, email: "lena@shopos.ai" }));
    mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    await waitFor(() => expect(replaced).toContain("/setup/new"));
  });

  it("sends staff to set-up while it is not done", async () => {
    routes["GET /api/me"] = () =>
      json(
        me({
          isStaff: true,
          activeOrgId: "org_north",
          orgs: [org("org_north", "Northwind Apparel", false)],
        }),
      );
    mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    await waitFor(() => expect(replaced).toContain("/setup/brand"));
  });

  it("goes to /signin when signed out", async () => {
    auth = { isLoaded: true, isSignedIn: false, sessionId: null, orgId: null };
    mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    await waitFor(() => expect(replaced).toContain("/signin"));
    expect(calls).toEqual([]);
  });

  it("switches again on Try again after a failed switch", async () => {
    setActiveFails = 1;
    routes["GET /api/me"] = () => json(me({ orgs: [north] }));
    const { container, findByRole } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(
      await findByRole("heading", { name: "We can’t open your Warehouse" }),
    ).not.toBeNull();
    expect(log).toEqual(["setActive org_north"]);
    fireEvent.click(button(container, "Try again"));
    await waitFor(() =>
      expect(log).toEqual(["setActive org_north", "setActive org_north"]),
    );
    await waitFor(() => expect(tokenOpts).toContainEqual({ skipCache: true }));
  });

  it("shows Try again when /api/me fails", async () => {
    routes["GET /api/me"] = () =>
      json({ error: { code: "forbidden", message: "No." } }, 403);
    const { findByRole } = mount(
      <OrgGate>
        <p>the wall</p>
      </OrgGate>,
    );
    expect(
      await findByRole("heading", { name: "We can’t open your Warehouse" }),
    ).not.toBeNull();
  });
});

// ---- SetupBrandScreen ----

describe("SetupBrandScreen", () => {
  beforeEach(() => {
    auth = {
      isLoaded: true,
      isSignedIn: true,
      sessionId: "sess_1",
      orgId: null,
    };
    routes["POST /api/sync"] = () => json({ ok: true });
    routes["POST /api/orgs"] = () =>
      json({ id: "org_harbor", name: "Harbor Home" }, 201);
  });

  const submitName = (root: HTMLElement, name: string): void => {
    fireEvent.change(input(root, "#in-brand"), { target: { value: name } });
    fireEvent.click(button(root, "Set up the brand"));
  };

  it("makes the brand, makes it active and opens set-up", async () => {
    const { container } = mount(<SetupBrandScreen />);
    submitName(container, "Harbor Home");
    await waitFor(() => expect(pushed).toEqual(["/setup/brand"]));
    expect(calls.filter((c) => c === "POST /api/orgs")).toHaveLength(1);
    expect(log).toEqual(["setActive org_harbor"]);
  });

  it("does not make a second brand when Try again follows a failed switch", async () => {
    setActiveFails = 1;
    const { container } = mount(<SetupBrandScreen />);
    submitName(container, "Harbor Home");
    await waitFor(() => expect(log).toEqual(["setActive org_harbor"]));
    await waitFor(() => button(container, "Set up the brand"));
    expect(pushed).toEqual([]);
    fireEvent.click(button(container, "Set up the brand"));
    await waitFor(() => expect(pushed).toEqual(["/setup/brand"]));
    expect(calls.filter((c) => c === "POST /api/orgs")).toHaveLength(1);
    expect(log).toEqual(["setActive org_harbor", "setActive org_harbor"]);
  });

  it("holds Try again after a timed-out create, so it cannot make a second brand", async () => {
    routes["POST /api/orgs"] = () =>
      json(
        {
          error: {
            code: "create_failed",
            message:
              "Setting up the brand is taking a while. Wait a minute, then try again.",
          },
        },
        504,
      );
    const { container } = mount(<SetupBrandScreen />);
    submitName(container, "Harbor Home");
    await waitFor(() =>
      expect(container.textContent).toContain("Wait a minute"),
    );
    const btn = button(container, "Set up the brand");
    expect(btn.disabled).toBe(true);
    fireEvent.click(btn);
    expect(calls.filter((c) => c === "POST /api/orgs")).toHaveLength(1);
  });

  it("shows Cancel only when it is given somewhere to go", () => {
    const alone = mount(<SetupBrandScreen />);
    expect(alone.container.textContent).not.toContain("Cancel");
    alone.unmount();
    let left = 0;
    const { container } = mount(
      <SetupBrandScreen onCancel={() => (left += 1)} />,
    );
    fireEvent.click(button(container, "Cancel"));
    expect(left).toBe(1);
    expect(calls).not.toContain("POST /api/orgs");
  });

  it("makes a new brand when the name changes after a failure", async () => {
    setActiveFails = 1;
    const { container } = mount(<SetupBrandScreen />);
    submitName(container, "Harbor Home");
    await waitFor(() => button(container, "Set up the brand"));
    await waitFor(() => expect(log).toHaveLength(1));
    submitName(container, "Juniper Kids");
    await waitFor(() => expect(pushed).toEqual(["/setup/brand"]));
    expect(calls.filter((c) => c === "POST /api/orgs")).toHaveLength(2);
  });
});

// ---- SetupPage on /setup/new ----

describe("SetupPage on /setup/new", () => {
  beforeEach(() => {
    auth = {
      isLoaded: true,
      isSignedIn: true,
      sessionId: "sess_1",
      orgId: "org_north",
    };
    routes["POST /api/sync"] = () => json({ ok: true });
  });

  const serve = (active: string | null, orgs: Me["orgs"]): void => {
    routes["GET /api/me"] = () =>
      json(me({ isStaff: true, activeOrgId: active, orgs }));
  };

  it("lets staff cancel back to a brand that is set up: back from the menu, else home", async () => {
    serve("org_north", [org("org_north", "Northwind Apparel")]);
    const { findByRole, container } = mount(<SetupPage step="new" />);
    expect(
      await findByRole("heading", { name: "Set up a new brand" }),
    ).not.toBeNull();
    fireEvent.click(button(container, "Cancel"));
    expect(pushed).toEqual(["/"]);

    // History alone (a sign-in, a link from another site) still goes home.
    history.pushState(null, "", "/signin?redirect_url=%2Fsetup%2Fnew");
    history.pushState(null, "", "/setup/new");
    fireEvent.click(button(container, "Cancel"));
    expect(pushed).toEqual(["/", "/"]);
    expect(log).not.toContain("router.back");

    act(() => setNewBrandFromMenu(true));
    fireEvent.click(button(container, "Cancel"));
    expect(log).toEqual(["router.back"]);
    expect(pushed).toEqual(["/", "/"]);
    expect(getUi().newBrandFromMenu).toBe(false);
  });

  it("offers no Cancel while the active brand still needs set-up", async () => {
    serve("org_harbor", [org("org_harbor", "Harbor Home", false)]);
    const { findByRole, container } = mount(<SetupPage step="new" />);
    expect(
      await findByRole("heading", { name: "Set up a new brand" }),
    ).not.toBeNull();
    expect(container.textContent).not.toContain("Cancel");
  });

  it("offers no Cancel to staff with no brand to go back to", async () => {
    auth = { ...auth, orgId: null };
    serve(null, []);
    const { findByRole, container } = mount(<SetupPage step="new" />);
    expect(
      await findByRole("heading", { name: "Set up a new brand" }),
    ).not.toBeNull();
    expect(container.textContent).not.toContain("Cancel");
  });
});

// ---- SignInScreen ----

describe("SignInScreen", () => {
  it("checks the email before asking Clerk", async () => {
    const { container, findByText } = mount(<SignInScreen query="" />);
    fireEvent.click(button(container, "Email me a code"));
    expect(await findByText("Enter your work email.")).not.toBeNull();
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "mira" },
    });
    fireEvent.click(button(container, "Email me a code"));
    expect(await findByText("Enter your full work email.")).not.toBeNull();
    expect(log).toEqual([]);
  });

  it("emails a code, then signs in with it and goes where it was going", async () => {
    const { container, findByRole } = mount(
      <SignInScreen query="?redirect_url=%2Ff%2Fads" />,
    );
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "mira@northwind.example" },
    });
    fireEvent.click(button(container, "Email me a code"));
    expect(
      await findByRole("heading", { name: "Check your inbox" }),
    ).not.toBeNull();
    expect(container.querySelector("h1 + p b")?.textContent).toBe(
      "mira@northwind.example",
    );
    expect(container.querySelectorAll(".otp__c")).toHaveLength(6);
    expect(log).toEqual([
      "signIn.create mira@northwind.example",
      "signIn.sendCode",
    ]);

    fireEvent.change(input(container, "#in-code"), {
      target: { value: "12a3456" },
    });
    await waitFor(() => expect(pushed).toEqual(["/f/ads"]));
    expect(log).toContain("signIn.verify 123456");
    expect(log).toContain("signIn.finalize");
  });

  it("shows a wrong code and clears it when typing again", async () => {
    const { container, findByText, findByRole } = mount(
      <SignInScreen query="" />,
    );
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "mira@northwind.example" },
    });
    fireEvent.click(button(container, "Email me a code"));
    await findByRole("heading", { name: "Check your inbox" });
    fireEvent.change(input(container, "#in-code"), {
      target: { value: "000000" },
    });
    expect(await findByText("That code didn’t work.")).not.toBeNull();
    expect(container.querySelector(".otp.is-error")).not.toBeNull();
    expect(input(container, "#in-code").getAttribute("aria-invalid")).toBe(
      "true",
    );
    fireEvent.change(input(container, "#in-code"), {
      target: { value: "1" },
    });
    await waitFor(() =>
      expect(container.querySelector(".otp.is-error")).toBeNull(),
    );
    expect(pushed).toEqual([]);
  });

  it("makes an account for an email Clerk does not know", async () => {
    const { container, findByRole } = mount(<SignInScreen query="" />);
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "omar@harbor.example" },
    });
    fireEvent.click(button(container, "Email me a code"));
    await findByRole("heading", { name: "Check your inbox" });
    expect(log).toEqual([
      "signIn.create omar@harbor.example",
      "signUp.create omar@harbor.example",
      "signUp.sendEmailCode",
    ]);
    fireEvent.change(input(container, "#in-code"), {
      target: { value: "654321" },
    });
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toContain("signUp.finalize");
  });

  it("goes back to the email form", async () => {
    const { container, findByRole } = mount(<SignInScreen query="" />);
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "mira@northwind.example" },
    });
    fireEvent.click(button(container, "Email me a code"));
    await findByRole("heading", { name: "Check your inbox" });
    fireEvent.click(button(container, "Use a different email"));
    expect(
      await findByRole("heading", { name: "Continue to Warehouse" }),
    ).not.toBeNull();
    expect(input(container, "#in-email").value).toBe("mira@northwind.example");
  });

  it("sends a new code and says so", async () => {
    const { container, findByText, findByRole } = mount(
      <SignInScreen query="" />,
    );
    fireEvent.change(input(container, "#in-email"), {
      target: { value: "mira@northwind.example" },
    });
    fireEvent.click(button(container, "Email me a code"));
    await findByRole("heading", { name: "Check your inbox" });
    fireEvent.click(button(container, "Send a new code"));
    // A second tap while the first is under way, or just after, sends nothing.
    fireEvent.click(button(container, "Send a new code"));
    expect(await findByText("New code sent")).not.toBeNull();
    fireEvent.click(button(container, "Send a new code"));
    expect(log.filter((l) => l === "signIn.sendCode")).toHaveLength(2);
  });

  it("starts Google with the callback route", async () => {
    const { container } = mount(
      <SignInScreen query="?redirect_url=%2Fsettings%2Fpeople" />,
    );
    fireEvent.click(button(container, "Continue with Google"));
    await waitFor(() =>
      expect(log).toEqual([
        "signIn.sso oauth_google /settings/people /signin/sso-callback",
      ]),
    );
  });

  it("frees the Google button when Back restores the page from the cache", async () => {
    const { container } = mount(<SignInScreen query="" />);
    const google = button(container, "Continue with Google");
    fireEvent.click(google);
    await waitFor(() => expect(google.getAttribute("aria-busy")).toBe("true"));
    expect(button(container, "Email me a code").disabled).toBe(true);

    // A fresh load (not from the cache) changes nothing.
    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("pageshow"), { persisted: false }),
      );
    });
    expect(google.getAttribute("aria-busy")).toBe("true");

    act(() => {
      window.dispatchEvent(
        Object.assign(new Event("pageshow"), { persisted: true }),
      );
    });
    await waitFor(() => expect(google.getAttribute("aria-busy")).toBeNull());
    expect(button(container, "Email me a code").disabled).toBe(false);
  });

  it("passes an invitation on to /sign-up", async () => {
    mount(
      <SignInScreen query="?__clerk_ticket=tk_1&__clerk_status=sign_up&redirect_url=%2F" />,
    );
    await waitFor(() =>
      expect(replaced).toEqual([
        "/sign-up?__clerk_ticket=tk_1&__clerk_status=sign_up",
      ]),
    );
  });

  it("sends a signed-in visitor on, never to another host", async () => {
    auth = { isLoaded: true, isSignedIn: true, sessionId: "s", orgId: null };
    mount(
      <SignInScreen query="?redirect_url=https%3A%2F%2Fevil.example%2Fx" />,
    );
    await waitFor(() => expect(replaced).toEqual(["/"]));
  });
});

// ---- SignUpScreen ----

describe("SignUpScreen", () => {
  it("makes the account from a sign_up invitation", async () => {
    mount(<SignUpScreen query="?__clerk_ticket=tk_1&__clerk_status=sign_up" />);
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toEqual(["signUp.ticket tk_1", "signUp.finalize"]);
  });

  it("signs the invited account in from a sign_in invitation", async () => {
    mount(<SignUpScreen query="?__clerk_ticket=tk_2&__clerk_status=sign_in" />);
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toEqual(["signIn.ticket tk_2", "signIn.finalize"]);
  });

  it("says when the invitation no longer works", async () => {
    const { container, findByText } = mount(
      <SignUpScreen query="?__clerk_ticket=tk_spent&__clerk_status=sign_in" />,
    );
    expect(
      await findByText(
        "This invitation link no longer works. Ask for a new invitation.",
      ),
    ).not.toBeNull();
    fireEvent.click(button(container, "Try again"));
    await waitFor(() => expect(replaced).toEqual(["/signin"]));
    expect(log).toEqual(["signIn.ticket tk_spent"]);
  });

  it("goes to sign-in without an invitation, or once it is accepted", async () => {
    mount(<SignUpScreen query="" />);
    await waitFor(() => expect(replaced).toEqual(["/signin"]));
    cleanup();
    replaced = [];
    auth = { isLoaded: true, isSignedIn: true, sessionId: "s", orgId: null };
    mount(
      <SignUpScreen query="?__clerk_ticket=tk_1&__clerk_status=complete" />,
    );
    await waitFor(() => expect(replaced).toEqual(["/"]));
    expect(log).toEqual([]);
  });

  it("asks a signed-in visitor to sign out, keeping the invitation", async () => {
    auth = { isLoaded: true, isSignedIn: true, sessionId: "s", orgId: null };
    const { container, findByRole } = mount(
      <SignUpScreen query="?__clerk_ticket=tk_1&__clerk_status=sign_up&x=1" />,
    );
    expect(
      await findByRole("heading", { name: "You’re already signed in" }),
    ).not.toBeNull();
    expect(log).toEqual([]);
    fireEvent.click(button(container, "Sign out and accept"));
    await waitFor(() =>
      expect(signedOutTo).toBe(
        "/sign-up?__clerk_ticket=tk_1&__clerk_status=sign_up",
      ),
    );
  });
});
