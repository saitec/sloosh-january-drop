import { describe, expect, it } from "bun:test";
import type { ReadRow, Workspace } from "@/lib/contract";
import {
  checkInviteEmail,
  checkName,
  creditsOf,
  creditText,
  importFolder,
  initials,
  inviteRoleLabel,
  isSection,
  LIMIT_CHOICES,
  limitToast,
  mimeOf,
  policyFor,
  readValue,
  removeToast,
  roleToast,
  sectionHref,
  shortDate,
  splitName,
  unitsOf,
  whoOf,
} from "./logic";

const wall: Workspace["wall"] = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_images",
  mediaVideos: "f_videos",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

const row = (state: ReadRow["state"]): ReadRow => ({
  source: "website",
  state,
  counts: {},
  notSeen: [],
});

describe("tabs", () => {
  it("knows the four sections and nothing else", () => {
    for (const s of ["people", "warehouse", "apps", "account"])
      expect(isSection(s)).toBe(true);
    for (const s of ["", "billing", null, undefined, 3])
      expect(isSection(s)).toBe(false);
    expect(sectionHref("apps")).toBe("/settings/apps");
  });
});

describe("people", () => {
  const people = [{ email: "mira@northwind.example" }];

  it("checks an invite email with the prototype's words", () => {
    expect(checkInviteEmail("", people)).toBe("Enter an email.");
    expect(checkInviteEmail("   ", people)).toBe("Enter an email.");
    expect(checkInviteEmail("dev.rao", people)).toBe("Enter their full email.");
    expect(checkInviteEmail("dev@rao", people)).toBe("Enter their full email.");
    expect(checkInviteEmail(" MIRA@Northwind.example ", people)).toBe(
      "They’re already here.",
    );
    expect(checkInviteEmail("dev@northwind.example", people)).toBeNull();
  });

  it("makes up to two initials", () => {
    expect(initials("Mira Shah")).toBe("MS");
    expect(initials("lena  park  jones")).toBe("LP");
    expect(initials("Omar")).toBe("O");
    expect(initials("")).toBe("");
  });

  it("names a person by name, else email", () => {
    expect(whoOf({ name: "Dev Rao", email: "dev@harbor.example" })).toBe(
      "Dev Rao",
    );
    expect(whoOf({ name: null, email: "dev@harbor.example" })).toBe(
      "dev@harbor.example",
    );
  });

  it("words the role and remove toasts", () => {
    const mira = { name: "Mira Shah", email: "mira@harbor.example" };
    expect(roleToast(mira, "member")).toBe("Mira Shah can now edit");
    expect(roleToast(mira, "owner")).toBe("Mira Shah is now an owner");
    expect(removeToast({ ...mira, kind: "member" })).toBe("Mira Shah removed");
    expect(removeToast({ ...mira, name: null, kind: "invite" })).toBe(
      "Invite to mira@harbor.example cancelled",
    );
    expect(inviteRoleLabel("member")).toBe("They can edit");
    expect(inviteRoleLabel("owner")).toBe("They are an owner");
  });
});

describe("names", () => {
  it("refuses an empty name", () => {
    expect(checkName("  ", "Enter a name.")).toBe("Enter a name.");
    expect(checkName("Harbor Home", "Enter a name.")).toBeNull();
  });

  it("splits a full name for Clerk", () => {
    expect(splitName(" Lena  Park ")).toEqual({
      firstName: "Lena",
      lastName: "Park",
    });
    expect(splitName("Omar Ali Khan")).toEqual({
      firstName: "Omar",
      lastName: "Ali Khan",
    });
    expect(splitName("Omar")).toEqual({ firstName: "Omar", lastName: "" });
  });
});

describe("what we read", () => {
  it("says how each source went", () => {
    expect(readValue(undefined, true)).toBeNull();
    expect(readValue(row("skipped"), true)).toBeNull();
    expect(readValue(row("done"), true)).toBe("Read");
    expect(readValue(row("queued"), true)).toBe("Reading…");
    expect(readValue(row("running"), true)).toBe("Reading…");
    expect(readValue(row("failed"), true)).toBe("Could not read");
  });

  it("says a queued source is not read yet when no read is under way", () => {
    expect(readValue(row("queued"), false)).toBe("Not read yet");
    expect(readValue(row("running"), false)).toBe("Reading…");
    expect(readValue(row("done"), false)).toBe("Read");
  });
});

describe("import", () => {
  it("finds a MIME type, by extension when the browser gives none", () => {
    expect(mimeOf({ type: "image/png", name: "a.png" })).toBe("image/png");
    expect(mimeOf({ type: "", name: "Brand.WOFF2" })).toBe("font/woff2");
    expect(mimeOf({ name: "guide.pdf" })).toBe("application/pdf");
    expect(mimeOf({ type: "", name: "notes" })).toBe(
      "application/octet-stream",
    );
  });

  it("files pictures in Media and the rest in Brand kit", () => {
    expect(importFolder({ type: "image/jpeg", name: "a.jpg" }, wall)).toBe(
      "f_images",
    );
    expect(importFolder({ type: "video/mp4", name: "a.mp4" }, wall)).toBe(
      "f_videos",
    );
    expect(
      importFolder({ type: "audio/mpeg", name: "voiceover.mp3" }, wall),
    ).toBe(wall.media);
    expect(importFolder({ type: "", name: "logo.svg" }, wall)).toBe("f_kit");
    expect(importFolder({ type: "", name: "Sans.ttf" }, wall)).toBe("f_kit");
    expect(
      importFolder({ type: "application/pdf", name: "guide.pdf" }, wall),
    ).toBe("f_kit");
  });
});

describe("daily limit", () => {
  it("offers 50, 100, 500 and 1,000 credits and no 'No limit'", () => {
    expect([...LIMIT_CHOICES]).toEqual([50, 100, 500, 1000]);
  });

  it("converts credits and units (1 credit = 1000 units)", () => {
    expect(unitsOf(50)).toBe(50_000);
    expect(unitsOf(1000)).toBe(1_000_000);
    expect(creditsOf(500_000)).toBe(500);
    expect(creditsOf(999)).toBe(0);
    expect(creditText(1000)).toBe("1,000");
    expect(limitToast(1000)).toBe("Daily limit set to 1,000 credits");
  });

  it("keeps the ask-first threshold at or under the new limit", () => {
    expect(policyFor(100, undefined)).toEqual({
      dailyLimitUnits: 100_000,
      confirmationThresholdUnits: 0,
    });
    expect(policyFor(100, { confirmationThresholdUnits: 20_000 })).toEqual({
      dailyLimitUnits: 100_000,
      confirmationThresholdUnits: 20_000,
    });
    expect(policyFor(50, { confirmationThresholdUnits: 200_000 })).toEqual({
      dailyLimitUnits: 50_000,
      confirmationThresholdUnits: 50_000,
    });
  });
});

describe("shortDate", () => {
  it("writes day, short month and year", () => {
    expect(shortDate("2026-12-03T10:00:00.000Z")).toBe("3 Dec 2026");
  });
});
