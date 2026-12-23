import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { errorKind, logFailure } from "./log";

describe("errorKind", () => {
  it("names the class, never the message", () => {
    expect(
      errorKind(new TypeError("fetch failed for mira@northwind.example")),
    ).toBe("TypeError");
    expect(errorKind(new DOMException("timed out", "TimeoutError"))).toBe(
      "TimeoutError",
    );
  });

  it("adds an SDK error's status and first code", () => {
    const clerk = Object.assign(new Error("Lena Park is not a member"), {
      name: "ClerkAPIResponseError",
      status: 404,
      errors: [{ code: "resource_not_found", message: "Omar Ali" }],
    });
    expect(errorKind(clerk)).toBe(
      "ClerkAPIResponseError 404 resource_not_found",
    );
  });

  it("drops a name or code that is not a plain word", () => {
    const odd = {
      name: "Error for dev.rao@shopos.ai",
      errors: [{ code: "a b" }],
    };
    expect(errorKind(odd)).toBe("UnknownError");
    expect(errorKind("secret tok_dev")).toBe("string");
    expect(errorKind(null)).toBe("object");
  });
});

describe("logFailure", () => {
  const lines: unknown[][] = [];
  let spy: ReturnType<typeof spyOn> | null = null;
  beforeEach(() => {
    lines.length = 0;
    spy = spyOn(console, "error").mockImplementation((...a: unknown[]) => {
      lines.push(a);
    });
  });
  afterEach(() => spy?.mockRestore());

  it("writes one line with the route, the status and the kind", () => {
    logFailure("POST /api/people", 502, new Error("invite for Mira Shah"));
    expect(lines).toEqual([
      ["[warehouse] POST /api/people answered 502: Error"],
    ]);
  });
});
