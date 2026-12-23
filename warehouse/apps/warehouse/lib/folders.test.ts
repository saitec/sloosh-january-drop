import { describe, expect, it } from "bun:test";
import {
  folderIdForSlug,
  isWallSlug,
  slugForFolder,
  wallFolderBySlug,
  wallFolderIds,
  wallFolders,
} from "./folders";

const WALL = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_mood",
  rules: "f_rules",
};

/** A wall from bts#3263 on: the Customer reviews folder too. */
const WALL_R = { ...WALL, reviews: "f_rev" };

describe("wall folders", () => {
  it("maps slugs to folder ids and back", () => {
    expect(isWallSlug("ads")).toBe(true);
    expect(isWallSlug("f_ads")).toBe(false);
    expect(wallFolderBySlug("playbook")?.slot).toBe("rules");
    expect(folderIdForSlug("images", WALL)).toBe("f_media");
    expect(folderIdForSlug("f_custom", WALL)).toBe("f_custom");
    expect(slugForFolder("f_mood", WALL)).toBe("inspiration");
    expect(slugForFolder("f_custom", WALL)).toBe("f_custom");
  });
  it("has Customer reviews only when the wall does", () => {
    expect(wallFolders(WALL_R).map((f) => f.id)).toContain("reviews");
    expect(wallFolders(WALL).map((f) => f.id)).not.toContain("reviews");
    expect(wallFolders(null)).toHaveLength(6);
    expect(folderIdForSlug("reviews", WALL_R)).toBe("f_rev");
    expect(slugForFolder("f_rev", WALL_R)).toBe("reviews");
    // An older wall: the slug stays a slug, so the page answers "not there".
    expect(folderIdForSlug("reviews", WALL)).toBe("reviews");
  });
  it("lists the wall's folder ids without the missing ones", () => {
    expect(wallFolderIds(WALL)).toHaveLength(8);
    expect(wallFolderIds({ ...WALL, reviews: undefined })).toHaveLength(8);
    expect(wallFolderIds(WALL_R)).toContain("f_rev");
  });
});
