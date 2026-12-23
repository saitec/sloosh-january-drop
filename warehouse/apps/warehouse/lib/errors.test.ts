import { describe, expect, it } from "bun:test";
import { ApiError } from "./api";
import { CREDITS_TEXT, HAS_EMAILS, SEATS_TEXT, userError } from "./errors";
import {
  SITE_ERROR_CODES,
  SITE_ERROR_STATUS,
  SITE_PASSTHROUGH_STATUS,
} from "./contract";

const err = (
  status: number,
  code: string,
  message = "",
  details?: Record<string, unknown>,
) => new ApiError(status, code, message, details);

describe("userError", () => {
  it("sends every credit refusal to the credits text", () => {
    expect(userError(err(402, "anything"))).toEqual({
      kind: "credits",
      text: CREDITS_TEXT,
    });
    expect(userError(err(403, "ENTITLEMENT_EXCEEDED"))).toEqual({
      kind: "credits",
      text: CREDITS_TEXT,
    });
    expect(userError(err(403, "SUBSCRIPTION_NOT_ACTIVE")).kind).toBe("credits");
  });
  it("maps a full seat count", () => {
    expect(userError(err(403, "SEAT_LIMIT_REACHED"))).toEqual({
      kind: "seats",
      text: SEATS_TEXT,
    });
  });
  it("says the seats are full in plain words", () => {
    expect(SEATS_TEXT).toBe("All seats are taken. Ask ShopOS for more.");
  });
  it("tells a person with an unknown role to ask the owner", () => {
    expect(userError(err(403, "unknown_role"))).toEqual({
      kind: "blocked",
      text: "Your role in this brand is not set up. Ask the brand owner.",
    });
  });
  it("still reads an older service's kit_building as a read under way", () => {
    expect(userError(err(409, "kit_building")).kind).toBe("busy");
    expect(userError(err(409, "read_running")).kind).toBe("busy");
  });
  it("asks for a reviews file without emails", () => {
    expect(userError(err(400, HAS_EMAILS))).toEqual({
      kind: "invalid",
      text: "Remove reviewer emails first.",
    });
  });
  it("maps the brand-changed refusal", () => {
    expect(userError(err(409, "workspace_changed")).kind).toBe("workspace");
  });
  it("gives a wait time when the service says one", () => {
    expect(
      userError(err(429, "rate_limited", "", { retryAfterSeconds: 7.2 })),
    ).toEqual({
      kind: "busy",
      text: "Too many tries. Try again in 8 s.",
      retryAfterSeconds: 8,
    });
    expect(
      userError(err(429, "rate_limited")).retryAfterSeconds,
    ).toBeUndefined();
  });
  it("shows the service's own message for bad input", () => {
    expect(userError(err(400, "invalid_input", "Name is too long."))).toEqual({
      kind: "invalid",
      text: "Name is too long.",
    });
    expect(userError(err(400, "invalid_input")).text).toBe(
      "Check what you entered.",
    );
  });
  it("falls back on the status for unknown codes", () => {
    expect(userError(err(401, "x")).kind).toBe("signin");
    expect(userError(err(404, "x")).kind).toBe("gone");
    expect(userError(err(413, "x")).kind).toBe("tooLarge");
    expect(userError(err(429, "x")).kind).toBe("busy");
    expect(userError(err(500, "x")).kind).toBe("failed");
  });
  it("treats a network failure as offline and anything else as failed", () => {
    expect(userError(new TypeError("Failed to fetch")).kind).toBe("offline");
    expect(userError(new Error("boom")).kind).toBe("failed");
    expect(userError("nope").kind).toBe("failed");
  });
  it("has a mapping for every site code, and never shows the code", () => {
    for (const code of SITE_ERROR_CODES) {
      const u = userError(err(SITE_ERROR_STATUS[code], code, "Message."));
      expect(u.text.length).toBeGreaterThan(0);
      expect(u.text).not.toContain(code);
    }
  });
  it("gives every site and passed-through code its own text", () => {
    // Only a server fault may fall back to the generic text.
    const mayBeGeneric = new Set<string>(["internal"]);
    const generic = userError(new Error("boom")).text;
    const all: [string, number][] = [
      ...SITE_ERROR_CODES.map((c): [string, number] => [
        c,
        SITE_ERROR_STATUS[c],
      ]),
      ...Object.entries(SITE_PASSTHROUGH_STATUS),
    ];
    for (const [code, status] of all) {
      const u = userError(err(status, code));
      expect(u.text).not.toContain(code);
      if (!mayBeGeneric.has(code))
        expect([code, u.text]).not.toEqual([code, generic]);
    }
  });
  it("shows a cap's own plain message, in the site's words", () => {
    expect(
      userError(err(422, "cap_reached", "A workspace holds at most 500 notes")),
    ).toEqual({ kind: "blocked", text: "A brand holds at most 500 notes." });
    expect(
      userError(err(422, "cap_reached", "Folders nest at most 8 deep")).text,
    ).toBe("Folders nest at most 8 deep.");
  });
  it("hides a cap message that is not plain text", () => {
    for (const message of [
      "",
      "cap_reached: folders",
      "Workspace org_2abc holds at most 50 folders",
      "See https://example.test/limits",
      "x".repeat(200),
    ]) {
      expect(userError(err(422, "cap_reached", message)).text).toBe(
        "This brand has reached a limit.",
      );
    }
  });
  it("gives a wait time when memory-service is busy", () => {
    expect(
      userError(
        err(503, "memory_unavailable", "Still saving the upload", {
          retryAfterSeconds: 10,
        }),
      ),
    ).toEqual({
      kind: "busy",
      text: "Warehouse is busy. Try again in 10 s.",
      retryAfterSeconds: 10,
    });
    expect(userError(err(503, "memory_unavailable")).kind).toBe("busy");
  });
});
