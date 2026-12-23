import { afterEach, beforeEach, describe, expect, it, mock } from "bun:test";
import type { ReactNode } from "react";
import type { Me } from "@/lib/contract";
import type { SetupStep } from "./setup-logic";

// ---- Clerk and Next stand-ins ----

const pushed: string[] = [];
const log: string[] = [];

mock.module("@clerk/nextjs", () => ({
  useAuth: (o?: { treatPendingAsSignedOut?: boolean }) => {
    if (o?.treatPendingAsSignedOut !== false)
      throw new Error("useAuth needs treatPendingAsSignedOut: false");
    return {
      orgId: "org_harbor",
      userId: "user_lena",
      isLoaded: true,
      isSignedIn: true,
      getToken: (opts: unknown) => {
        log.push(`getToken ${JSON.stringify(opts)}`);
        return Promise.resolve("t");
      },
    };
  },
  useUser: () => ({
    isLoaded: true,
    user: {
      firstName: "Lena",
      fullName: "Lena Park",
      primaryEmailAddress: { emailAddress: "lena@harbor.example" },
    },
  }),
  useClerk: () => ({
    signOut: (o: { redirectUrl: string }) => {
      log.push(`signOut ${o.redirectUrl}`);
      return Promise.resolve();
    },
    setActive: (p: { organization: string }) => {
      log.push(`setActive ${p.organization}`);
      return Promise.resolve();
    },
  }),
}));
mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: (href: string) => {
      pushed.push(href);
    },
    replace: () => undefined,
    prefetch: () => undefined,
  }),
  usePathname: () => "/setup/brand",
}));

const { act, cleanup, fireEvent, render, waitFor } =
  await import("@testing-library/react");
const { QueryClientProvider } = await import("@tanstack/react-query");
const { makeQueryClient } = await import("@/lib/hooks");
const { getUi, resetUi } = await import("@/lib/store");
const { SetupShell } = await import("./SetupShell");

const brand = (id: string, name: string, setupDone: boolean) => ({
  id,
  name,
  role: "owner" as const,
  setupDone,
});

let me: Me;
const realFetch = globalThis.fetch;
const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

beforeEach(() => {
  pushed.length = 0;
  log.length = 0;
  // Staff, with an unfinished brand active: the gate keeps every page in set-up.
  me = {
    userId: "user_lena",
    email: "lena@harbor.example",
    isStaff: true,
    activeOrgId: "org_harbor",
    orgs: [
      brand("org_north", "Northwind Apparel", true),
      brand("org_harbor", "Harbor Home", false),
    ],
  };
  const stub = (input: RequestInfo | URL) => {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, "https://memory.local.app.dev.sloosh.ai");
    if (url.pathname === "/api/me") return Promise.resolve(json(me));
    return new Promise<Response>(() => {});
  };
  globalThis.fetch = Object.assign(stub, realFetch);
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

const items = (root: ParentNode): string[] =>
  [...root.querySelectorAll("[role=menuitem]")].map(
    (x) => x.textContent?.trim() ?? "",
  );

const item = (root: ParentNode, text: string): HTMLButtonElement => {
  const b = [
    ...root.querySelectorAll<HTMLButtonElement>("[role=menuitem]"),
  ].find((x) => x.textContent?.includes(text));
  if (!b) throw new Error(`no menu item "${text}"`);
  return b;
};

const shell = (step: SetupStep): ReactNode => (
  <SetupShell step={step} title={["Tell us about", "the brand"]} foot={null}>
    <p>step</p>
  </SetupShell>
);

const opener = (root: ParentNode, name: string): HTMLButtonElement => {
  const b = root.querySelector(`header button[aria-label="${name}"]`);
  if (!(b instanceof HTMLButtonElement)) throw new Error(`no "${name}" button`);
  return b;
};

/** Opens the account menu once /api/me has listed the brands. */
const openBrands = async (root: ParentNode): Promise<void> => {
  fireEvent.click(opener(root, "Account"));
  await waitFor(() => item(root, "Harbor Home"));
};

describe("SetupShell", () => {
  it("lets staff leave an unfinished brand for another one", async () => {
    const { container } = mount(shell("brand"));
    await openBrands(container);
    // Each brand leads with its initials.
    expect(items(container)).toEqual([
      "HHHarbor Home",
      "NANorthwind Apparel",
      "Set up a brand",
      "Sign out",
    ]);
    expect(item(container, "Harbor Home").disabled).toBe(true);
    fireEvent.click(item(container, "Northwind Apparel"));
    await waitFor(() => expect(pushed).toEqual(["/"]));
    expect(log).toEqual(["setActive org_north", 'getToken {"skipCache":true}']);
  });

  it("offers only a new brand when the unfinished one is staff's only brand", async () => {
    me = { ...me, orgs: [brand("org_harbor", "Harbor Home", false)] };
    const { container } = mount(shell("brand"));
    await openBrands(container);
    expect(items(container)).toEqual([
      "HHHarbor Home",
      "Set up a brand",
      "Sign out",
    ]);
    expect(item(container, "Harbor Home").disabled).toBe(true);
    fireEvent.click(item(container, "Set up a brand"));
    expect(pushed).toEqual(["/setup/new"]);
    expect(getUi().menu).toBeNull();
    expect(getUi().newBrandFromMenu).toBe(true);
  });

  it("signs out from set-up", async () => {
    const { container } = mount(shell("read"));
    fireEvent.click(opener(container, "Account"));
    expect(
      container.querySelector('[role=menu][aria-label="Account"]')?.textContent,
    ).toContain("lena@harbor.example");
    // Settings and Trash would only send staff back here.
    expect(items(container)).toEqual(["Sign out"]);
    fireEvent.click(item(container, "Sign out"));
    expect(log).toEqual(["signOut /signin"]);
  });
});
