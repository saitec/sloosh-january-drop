import { describe, expect, it } from "bun:test";
import {
  config,
  isPublicPath,
  signInRedirect,
  unauthorizedJson,
} from "./proxy";

const ORIGIN = "https://memory.local.app.dev.sloosh.ai";

describe("isPublicPath", () => {
  it("opens sign-in, sign-up and health only", () => {
    for (const p of [
      "/signin",
      "/signin/factor-one",
      "/sign-up",
      "/sign-up/verify",
      "/api/health",
    ]) {
      expect(isPublicPath(p)).toBe(true);
    }
    for (const p of [
      "/",
      "/f/brand-kit",
      "/settings/people",
      "/api/wh/folders",
      "/api/me",
      "/api/healthz",
      "/api/health/x",
    ]) {
      expect(isPublicPath(p)).toBe(false);
    }
  });
});

describe("signInRedirect", () => {
  it("keeps the asked-for page and the invite params", () => {
    const to = signInRedirect(
      new URL(`${ORIGIN}/f/ads?q=1&__clerk_ticket=t1&__clerk_status=sign_up`),
    );
    expect(to.origin).toBe(ORIGIN);
    expect(to.pathname).toBe("/signin");
    expect(to.searchParams.get("__clerk_ticket")).toBe("t1");
    expect(to.searchParams.get("__clerk_status")).toBe("sign_up");
    expect(to.searchParams.get("redirect_url")).toBe("/f/ads?q=1");
  });
  it("drops redirect_url for the home page", () => {
    expect(signInRedirect(new URL(`${ORIGIN}/`)).search).toBe("");
  });
});

describe("unauthorizedJson", () => {
  it("is the 401 envelope", async () => {
    const r = unauthorizedJson();
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({
      error: { code: "unauthorized", message: "Sign in to continue." },
    });
  });
});

describe("matcher", () => {
  it("skips Next internals and static files", () => {
    const first = config.matcher[0] ?? "";
    const re = new RegExp(`^${first}$`);
    expect(re.test("/f/brand-kit")).toBe(true);
    expect(re.test("/_next/static/chunk.js")).toBe(false);
    expect(re.test("/brand/logo-ink.svg")).toBe(false);
  });
});
