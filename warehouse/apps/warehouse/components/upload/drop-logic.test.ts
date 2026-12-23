import { describe, expect, it } from "bun:test";
import {
  dropAction,
  hasFiles,
  showsOverlay,
  type DropContext,
} from "./drop-logic";

const at = (over: Partial<DropContext> = {}): DropContext => ({
  modal: null,
  folderSlug: null,
  ready: true,
  isOwner: true,
  ...over,
});

describe("hasFiles", () => {
  it("is true only when the drag carries files", () => {
    expect(hasFiles(["text/plain", "Files"])).toBe(true);
    expect(hasFiles(["text/uri-list"])).toBe(false);
    expect(hasFiles(null)).toBe(false);
    expect(hasFiles(undefined)).toBe(false);
  });
});

describe("dropAction", () => {
  it("files into the open folder, or by kind from the wall", () => {
    expect(dropAction(at())).toBe("upload");
    expect(dropAction(at({ folderSlug: "brand-kit" }))).toBe("upload");
    expect(dropAction(at({ folderSlug: "f_launch" }))).toBe("upload");
  });

  it("starts a moodboard, a competitor or a rule in those folders", () => {
    expect(dropAction(at({ folderSlug: "inspiration" }))).toBe("board");
    expect(dropAction(at({ folderSlug: "competitors" }))).toBe("comp");
    expect(dropAction(at({ folderSlug: "playbook" }))).toBe("rule");
  });

  it("does nothing for a member on Competitors, who cannot add one", () => {
    const member = at({ folderSlug: "competitors", isOwner: false });
    expect(dropAction(member)).toBe("ignore");
    expect(showsOverlay(member)).toBe(false);
    expect(dropAction(at({ folderSlug: "inspiration", isOwner: false }))).toBe(
      "board",
    );
    expect(dropAction(at({ isOwner: false }))).toBe("upload");
  });

  it("hands the files to an open moodboard and ignores them under any other dialog", () => {
    expect(dropAction(at({ modal: "board", folderSlug: "inspiration" }))).toBe(
      "boardFiles",
    );
    expect(dropAction(at({ modal: "board" }))).toBe("boardFiles");
    expect(dropAction(at({ modal: "rename" }))).toBe("ignore");
  });

  it("does nothing before the brand has loaded", () => {
    expect(dropAction(at({ ready: false }))).toBe("ignore");
    expect(dropAction(at({ ready: false, modal: "board" }))).toBe("ignore");
  });
});

describe("showsOverlay", () => {
  it("shows only on the page itself, once the brand has loaded", () => {
    expect(showsOverlay(at())).toBe(true);
    expect(showsOverlay(at({ modal: "board" }))).toBe(false);
    expect(showsOverlay(at({ ready: false }))).toBe(false);
  });
});
