import { describe, expect, it } from "bun:test";
import { ApiError } from "@/lib/api";
import type { TrashItem } from "@/lib/contract";
import {
  FOLDER_FIRST,
  goesTo,
  restoredText,
  restoreFailure,
  tabOf,
  titleOf,
  TRASH_EMPTY,
  TRASH_TABS,
  trashMeta,
} from "./trash-logic";

const NOW = Date.parse("2026-12-16T12:00:00Z");

const item = (p: Partial<TrashItem> = {}): TrashItem => ({
  type: "ref",
  id: "r_1",
  title: "Northwind Apparel logo",
  deletedAt: "2026-12-16T10:00:00Z",
  deletedBy: "user_mira",
  folderId: "f_kit",
  folderName: "Brand kit",
  folderLive: true,
  ...p,
});

describe("trash copy", () => {
  it("promises no day count", () => {
    expect(TRASH_EMPTY).not.toMatch(/\d|day/i);
  });

  it("has a tab for each kind, files first", () => {
    expect(TRASH_TABS.map((t) => [t.id, t.name])).toEqual([
      ["ref", "Files"],
      ["doc", "Documents"],
      ["folder", "Folders"],
    ]);
    expect(tabOf("doc")?.none).toBe("No documents in the Trash.");
  });
});

describe("trashMeta", () => {
  it("reads as the prototype's row, with you as who deleted it", () => {
    expect(trashMeta(item(), "user_mira", NOW)).toBe(
      "File · deleted 2 hours ago by you · goes back to Brand kit",
    );
  });

  it("never shows another person's user id", () => {
    const line = trashMeta(item({ deletedBy: "user_dev" }), "user_mira", NOW);
    expect(line).toBe("File · deleted 2 hours ago · goes back to Brand kit");
    expect(line).not.toContain("user_");
    expect(trashMeta(item(), null, NOW)).not.toContain("user_mira");
  });

  it("leaves out who when nobody is known", () => {
    expect(
      trashMeta(item({ type: "doc", deletedBy: null }), "user_mira", NOW),
    ).toBe("Document · deleted 2 hours ago · goes back to Brand kit");
  });

  it("says when the folder is in the Trash too", () => {
    expect(trashMeta(item({ folderLive: false }), "user_mira", NOW)).toBe(
      "File · deleted 2 hours ago by you · goes back to Brand kit, which is in the Trash",
    );
  });

  it("sends a top-level folder back to the Warehouse", () => {
    const f = item({
      type: "folder",
      title: "Harbor Home launch",
      folderId: null,
      folderName: null,
      folderLive: false,
    });
    expect(trashMeta(f, "user_mira", NOW)).toBe(
      "Folder · deleted 2 hours ago by you · goes back to the Warehouse",
    );
    expect(restoredText(f)).toBe("Restored to the Warehouse");
  });
});

describe("names", () => {
  it("fall back when blank", () => {
    expect(titleOf(item({ title: "  " }))).toBe("Untitled");
    expect(goesTo(item({ folderName: "" }))).toBe("the Warehouse");
    expect(restoredText(item())).toBe("Restored to Brand kit");
  });
});

describe("restoreFailure", () => {
  it("asks for the folder first on folder_in_trash", () => {
    expect(
      restoreFailure(new ApiError(409, "folder_in_trash", "parent in trash")),
    ).toEqual({ kind: "folder_first", text: FOLDER_FIRST });
  });

  it("never shows a raw code", () => {
    const f = restoreFailure(new ApiError(500, "internal_error", "boom"));
    expect(f.kind).toBe("other");
    expect(f.text).not.toContain("internal_error");
    expect(restoreFailure(new TypeError("offline")).text).toContain(
      "connection",
    );
  });
});
