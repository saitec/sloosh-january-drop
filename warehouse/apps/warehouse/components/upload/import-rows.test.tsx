import { afterEach, describe, expect, it } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { Here } from "@/components/dialogs/subject";
import { ImpList } from "@/components/ui/ImpList";
import type { Folder, SiteImport } from "@/lib/contract";
import { STALLED_TEXT } from "@/lib/imports";
import { importHere, importItem } from "./import-rows";

afterEach(() => cleanup());

const wall = {
  brandKit: "f_kit",
  media: "f_media",
  mediaImages: "f_img",
  mediaVideos: "f_vid",
  ads: "f_ads",
  competitors: "f_comp",
  moodboards: "f_boards",
  rules: "f_rules",
};

const folder = (id: string, name: string): Folder => ({
  id,
  name,
  parentId: null,
  usage: null,
  effectiveUsage: "chats",
  counts: { refs: 0, docs: 0, folders: 0 },
  wallSlot: null,
});

const imp = (over: Partial<SiteImport> = {}): SiteImport => ({
  id: "imp_1",
  status: "running",
  stalled: false,
  mediaType: "pdf",
  title: "Juniper Kids lookbook.pdf",
  folderId: "f_boards",
  refId: null,
  reasonCode: null,
  createdAt: "2026-12-16T10:00:00.000Z",
  updatedAt: "2026-12-16T10:00:05.000Z",
  ...over,
});

const boards: Here = {
  id: "f_boards",
  slug: "inspiration",
  name: "Moodboards",
};

describe("importHere", () => {
  const byId = new Map([
    ["f_boards", folder("f_boards", "Moodboards")],
    ["f_summer", folder("f_summer", "Summer")],
  ]);

  it("names the import's folder, with the wall's slug", () => {
    expect(importHere("f_boards", byId, wall)).toEqual(boards);
    expect(importHere("f_summer", byId, wall)).toEqual({
      id: "f_summer",
      slug: "f_summer",
      name: "Summer",
    });
  });

  it("is null for no folder, or one this person cannot see", () => {
    expect(importHere(null, byId, wall)).toBeNull();
    expect(importHere("f_staff", byId, wall)).toBeNull();
  });
});

describe("importItem", () => {
  const seen: { retry: (Here | null)[]; skip: string[] } = {
    retry: [],
    skip: [],
  };
  const act = {
    onRetry: (h: Here | null) => seen.retry.push(h),
    onSkip: (id: string) => seen.skip.push(id),
  };

  it("imports an open row, and says when it stalls", () => {
    const run = importItem(imp(), boards, act);
    expect(run).toMatchObject({
      state: "run",
      name: "Juniper Kids lookbook.pdf",
      sub: "PDF in Moodboards",
      mark: "doc",
    });
    expect(run.onSkip).toBeUndefined();
    expect(
      importItem(imp({ status: "queued", stalled: true }), null, act).sub,
    ).toBe(STALLED_TEXT);
  });

  it("shows a finished row as saved", () => {
    expect(
      importItem(
        imp({ status: "done", mediaType: "image", refId: "r_1" }),
        null,
        act,
      ),
    ).toMatchObject({ state: "done", sub: "Image" });
  });

  it("says why a row failed and offers Skip and Try again", () => {
    seen.retry = [];
    seen.skip = [];
    const failed = importItem(
      imp({ status: "failed", reasonCode: "not_expected_type" }),
      boards,
      act,
    );
    expect(failed).toMatchObject({
      state: "fail",
      sub: "The link gave a different kind of file.",
      verb: "Try again",
    });
    failed.onGo();
    failed.onSkip?.();
    expect(seen.retry).toEqual([boards]);
    expect(seen.skip).toEqual(["imp_1@2026-12-16T10:00:05.000Z"]);
  });
});

describe("a failed row in the import list", () => {
  it("shows the reason, with Skip and Try again", () => {
    const clicks: string[] = [];
    const { container, getByRole } = render(
      <ImpList
        items={[
          {
            id: "import:imp_1",
            name: "Harbor Home sofa.png",
            sub: "We couldn’t open the link. Check that it’s public.",
            mark: "image",
            verb: "Try again",
            state: "fail",
            onGo: () => clicks.push("retry"),
            onSkip: () => clicks.push("skip"),
          },
        ]}
      />,
    );
    const li = container.querySelector("li");
    expect(li?.getAttribute("data-state")).toBe("fail");
    expect(li?.querySelector("small")?.textContent).toBe(
      "We couldn’t open the link. Check that it’s public.",
    );
    fireEvent.click(getByRole("button", { name: "Skip Harbor Home sofa.png" }));
    fireEvent.click(
      getByRole("button", { name: "Try again Harbor Home sofa.png" }),
    );
    expect(clicks).toEqual(["skip", "retry"]);
  });
});
