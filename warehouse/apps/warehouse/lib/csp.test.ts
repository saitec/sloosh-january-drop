import { describe, expect, it } from "bun:test";
import { contentSecurityPolicy } from "./csp";

const directive = (csp: string, name: string): string[] =>
  csp
    .split("; ")
    .find((d) => d.startsWith(`${name} `))
    ?.split(" ")
    .slice(1) ?? [];

describe("contentSecurityPolicy", () => {
  it("blocks framing, objects and foreign forms", () => {
    const csp = contentSecurityPolicy(false);
    expect(directive(csp, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(csp, "object-src")).toEqual(["'none'"]);
    expect(directive(csp, "form-action")).toEqual(["'self'"]);
  });
  it("allows eval only in dev", () => {
    expect(directive(contentSecurityPolicy(false), "script-src")).not.toContain(
      "'unsafe-eval'",
    );
    expect(directive(contentSecurityPolicy(true), "script-src")).toContain(
      "'unsafe-eval'",
    );
  });
  it("lets uploads go to S3 and Clerk load", () => {
    const csp = contentSecurityPolicy(false);
    expect(directive(csp, "connect-src")).toContain("https://*.amazonaws.com");
    for (const host of [
      "https://clerk.dev.sloosh.ai",
      "https://clerk.stg.sloosh.ai",
      "https://clerk.sloosh.ai",
    ]) {
      expect(directive(csp, "script-src")).toContain(host);
      expect(directive(csp, "connect-src")).toContain(host);
    }
  });
  it("lets Clerk Protect load, probe its ports and draw a challenge", () => {
    for (const dev of [false, true]) {
      const csp = contentSecurityPolicy(dev);
      expect(directive(csp, "script-src")).toContain(
        "https://*.protect.clerk.com",
      );
      expect(directive(csp, "connect-src")).toContain(
        "https://*.protect.clerk.com:*",
      );
      expect(directive(csp, "frame-src")).toContain(
        "https://*.protect.clerk.com",
      );
    }
  });
});
