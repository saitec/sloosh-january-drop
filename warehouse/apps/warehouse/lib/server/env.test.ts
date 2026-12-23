import { describe, expect, it } from "bun:test";
import { serverOrigin } from "./env";

describe("serverOrigin", () => {
  it("returns an http(s) origin without the trailing slash", () => {
    expect(
      serverOrigin("MEMORY_API_ORIGIN", {
        MEMORY_API_ORIGIN: " https://memory.example.test/ ",
      }),
    ).toBe("https://memory.example.test");
    expect(
      serverOrigin("PRO_BACKEND_URL", {
        PRO_BACKEND_URL: "http://localhost:4000",
      }),
    ).toBe("http://localhost:4000");
  });
  it("is null when unset, blank or not http(s)", () => {
    expect(serverOrigin("MEMORY_API_ORIGIN", {})).toBeNull();
    expect(
      serverOrigin("MEMORY_API_ORIGIN", { MEMORY_API_ORIGIN: "  " }),
    ).toBeNull();
    expect(
      serverOrigin("MEMORY_API_ORIGIN", { MEMORY_API_ORIGIN: "ftp://x.test" }),
    ).toBeNull();
    expect(
      serverOrigin("MEMORY_API_ORIGIN", { MEMORY_API_ORIGIN: "not a url" }),
    ).toBeNull();
  });
});
