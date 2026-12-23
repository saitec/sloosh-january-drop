import { afterEach, describe, expect, it, mock } from "bun:test";
import { createElement, useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";

// undefined while Clerk loads, null once signed out.
let userId: string | null | undefined = "u_mira";

mock.module("@clerk/nextjs", () => ({
  useAuth: () => ({
    userId,
    orgId: null,
    isLoaded: userId !== undefined,
    isSignedIn: userId === undefined ? undefined : userId !== null,
  }),
}));
mock.module("next/navigation", () => ({ usePathname: () => "/" }));

const { cleanup, render } = await import("@testing-library/react");
const { useQueryClient } = await import("@tanstack/react-query");
const { qk } = await import("@/lib/hooks");
const { paletteAllowed, Providers } = await import("./providers");

afterEach(() => {
  cleanup();
  userId = "u_mira";
});

describe("paletteAllowed", () => {
  it("is off on sign-in, sign-up and set-up", () => {
    for (const p of [
      "/signin",
      "/signin/factor-one",
      "/sign-up",
      "/setup",
      "/setup/connect",
    ]) {
      expect(paletteAllowed(p)).toBe(false);
    }
    for (const p of ["/", "/f/ads", "/trash", "/settings/people", "/setupx"]) {
      expect(paletteAllowed(p)).toBe(true);
    }
  });
});

describe("Providers", () => {
  let client: QueryClient | null = null;
  const keep = (c: QueryClient): void => {
    client = c;
  };
  // Hands the client out from an effect: a render must not write outside the component.
  function Grab({ onClient }: { onClient: (c: QueryClient) => void }): null {
    const c = useQueryClient();
    useEffect(() => onClient(c), [c, onClient]);
    return null;
  }
  const page = () =>
    createElement(Providers, null, createElement(Grab, { onClient: keep }));
  const kept = () => client?.getQueryData(qk.workspace("org_harbor"));

  it("drops the last person's data when they sign out or another person signs in", () => {
    const view = render(page());
    client?.setQueryData(qk.workspace("org_harbor"), { role: "owner" });

    // Clerk loading again, or the same person, keeps it.
    userId = undefined;
    view.rerender(page());
    userId = "u_mira";
    view.rerender(page());
    expect(kept()).toEqual({ role: "owner" });

    userId = null;
    view.rerender(page());
    expect(kept()).toBeUndefined();

    client?.setQueryData(qk.workspace("org_harbor"), { role: "member" });
    userId = "u_dev";
    view.rerender(page());
    expect(kept()).toBeUndefined();
  });
});
