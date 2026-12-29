import { describe, expect, it } from "bun:test";
import type { Doc } from "@/lib/contract";
import {
  emptyText,
  itemOfDoc,
  lockedFor,
  uploadTarget,
  type Wall,
} from "./files";

const wall: Wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};
const stacked: Wall = { ...wall, reviews: "f_rev" };

const csv = { kind: "doc", name: "Harbor Home reviews.csv" } as const;
const json = { kind: "doc", name: "juniper-kids.json" } as const;

describe("uploadTarget", () => {
  it("files a CSV or JSON from the wall into Customer reviews", () => {
    expect(uploadTarget(csv, null, stacked)).toBe("f_rev");
    expect(uploadTarget(json, null, stacked)).toBe("f_rev");
  });
  it("files a CSV or JSON into the open folder", () => {
    expect(uploadTarget(csv, "f_ads", stacked)).toBe("f_ads");
    expect(uploadTarget(json, "f_rev", stacked)).toBe("f_rev");
  });
  it("never files a CSV or JSON into Rules", () => {
    expect(uploadTarget(csv, "f_rules", stacked)).toBe("f_rev");
    expect(uploadTarget(csv, null, wall)).toBeNull();
    expect(uploadTarget(json, "f_rules", wall)).toBeNull();
  });
  it("still files other documents as before", () => {
    expect(uploadTarget({ kind: "doc", name: "voice.md" }, null, stacked)).toBe(
      "f_rules",
    );
    expect(
      uploadTarget({ kind: "image", name: "hero.png" }, null, stacked),
    ).toBe("f_img");
    expect(
      uploadTarget({ kind: "doc", name: "voice.md" }, "f_rules", wall),
    ).toBe("f_rules");
  });
});

describe("emptyText", () => {
  it("asks for reviews without names and emails", () => {
    expect(emptyText("reviews")).toBe(
      "Drop a CSV or JSON. Remove names and emails first.",
    );
  });
});

describe("protected docs", () => {
  const doc: Doc = {
    id: "doc_1",
    kind: "rule",
    title: "Voice",
    description: null,
    descriptionVersion: null,
    descriptionStale: false,
    body: "# Voice\n- Warm and plain",
    version: 2,
    folderId: "f_rules",
    tags: [],
    readFirst: false,
    noAi: false,
    updatedAt: "2026-12-15T10:00:00.000Z",
  };
  const design: Doc = { ...doc, title: "DESIGN.md", tags: ["design-md"] };

  it("takes the server's word, and treats DESIGN.md as protected when it is missing", () => {
    expect(itemOfDoc({ ...doc, protected: true }, "rules").protected).toBe(
      true,
    );
    expect(itemOfDoc(doc, "rules").protected).toBe(false);
    expect(itemOfDoc(design, "brand-kit").protected).toBe(true);
    expect(
      itemOfDoc({ ...design, protected: false }, "brand-kit").protected,
    ).toBe(false);
  });

  it("locks a protected doc for a member only", () => {
    const locked = itemOfDoc({ ...doc, protected: true }, "rules");
    expect(lockedFor(locked, false)).toBe(true);
    expect(lockedFor(locked, true)).toBe(false);
    expect(lockedFor(itemOfDoc(doc, "rules"), false)).toBe(false);
  });
});
