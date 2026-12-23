import { describe, expect, it } from "bun:test";
import {
  DocSchema,
  ErrorEnvelopeSchema,
  isSiteErrorCode,
  KitViewSchema,
  listSchema,
  MeSchema,
  OnboardingReadSchema,
  PasteLinkSchema,
  REF_IMPORT_REASON_CODES,
  RefItemSchema,
  SiteImportsSchema,
  SITE_ERROR_CODES,
  SITE_ERROR_STATUS,
  WorkspaceSchema,
} from "./contract";

describe("contract", () => {
  it("has a status for every error code", () => {
    for (const code of SITE_ERROR_CODES)
      expect(SITE_ERROR_STATUS[code]).toBeGreaterThanOrEqual(400);
    expect(isSiteErrorCode("workspace_changed")).toBe(true);
    expect(isSiteErrorCode("bad_response")).toBe(false);
  });
  it("matches memory-service's role and read codes", () => {
    expect(SITE_ERROR_STATUS.unknown_role).toBe(403);
    expect(SITE_ERROR_STATUS.read_running).toBe(409);
    // memory-service answers read_running now; kit_building is gone from its list.
    expect(isSiteErrorCode("kit_building")).toBe(false);
  });
  it("parses the envelope", () => {
    expect(
      ErrorEnvelopeSchema.safeParse({
        error: { code: "not_found", message: "Gone." },
      }).success,
    ).toBe(true);
    expect(ErrorEnvelopeSchema.safeParse({ code: "not_found" }).success).toBe(
      false,
    );
  });
  it("parses a workspace, a ref, a doc and me", () => {
    const wall = {
      brandKit: "f1",
      media: "f2",
      mediaImages: "f3",
      mediaVideos: "f4",
      ads: "f5",
      competitors: "f6",
      moodboards: "f7",
      rules: "f8",
    };
    expect(
      WorkspaceSchema.safeParse({
        workspaceId: "org_1",
        role: "member",
        setupDone: false,
        wall,
      }).success,
    ).toBe(true);
    expect(
      WorkspaceSchema.safeParse({
        workspaceId: "org_1",
        role: "admin",
        setupDone: false,
        wall,
      }).success,
    ).toBe(false);
    // bts#3263 adds the Customer reviews folder; an older service leaves it out.
    const withReviews = WorkspaceSchema.safeParse({
      workspaceId: "org_1",
      role: "owner",
      setupDone: true,
      wall: { ...wall, reviews: "f9" },
    });
    expect(withReviews.success && withReviews.data.wall.reviews).toBe("f9");
    const older = WorkspaceSchema.safeParse({
      workspaceId: "org_1",
      role: "owner",
      setupDone: true,
      wall,
    });
    expect(older.success && older.data.wall.reviews).toBeUndefined();
    expect(
      WorkspaceSchema.safeParse({
        workspaceId: "org_1",
        role: "owner",
        setupDone: true,
        wall: { ...wall, reviews: "" },
      }).success,
    ).toBe(false);
    const ref = {
      id: "r1",
      folderId: "f2",
      title: "Juniper Kids hero",
      mediaType: "image",
      mime: "image/png",
      size: 1024,
      approval: "approved",
      role: "good",
      tags: [],
      aiUse: "unknown",
      noAi: false,
      previewUrl: null,
      createdAt: "2026-12-15T10:00:00Z",
      createdBy: "user_lena",
      revision: 1,
    };
    expect(RefItemSchema.safeParse(ref).success).toBe(true);
    expect(RefItemSchema.safeParse({ ...ref, mediaType: "gif" }).success).toBe(
      false,
    );
    const doc = {
      id: "d1",
      kind: "rule",
      title: "Voice",
      description: "How Harbor Home sounds in ads.",
      descriptionVersion: 1,
      descriptionStale: false,
      body: "# Voice",
      version: 1,
      folderId: "f8",
      tags: ["read-first"],
      readFirst: true,
      noAi: false,
      updatedAt: "2026-12-15T10:00:00Z",
    };
    expect(DocSchema.safeParse(doc).success).toBe(true);
    expect(DocSchema.safeParse({ ...doc, version: 0 }).success).toBe(false);
    expect(
      DocSchema.safeParse({
        ...doc,
        description: null,
        descriptionVersion: null,
      }).success,
    ).toBe(true);
    expect(DocSchema.safeParse({ ...doc, descriptionVersion: 0 }).success).toBe(
      false,
    );
    const { descriptionStale: _stale, ...noStale } = doc;
    expect(DocSchema.safeParse(noStale).success).toBe(false);
    // shopos-backend-ts#3279: protected and servedVersion, optional until it is live on prod.
    const guarded = DocSchema.parse({
      ...doc,
      protected: true,
      servedVersion: null,
    });
    expect(guarded.protected).toBe(true);
    expect(guarded.servedVersion).toBeNull();
    expect(
      DocSchema.safeParse({ ...doc, protected: true, servedVersion: 0 })
        .success,
    ).toBe(false);
    expect(DocSchema.safeParse({ ...doc, protected: "yes" }).success).toBe(
      false,
    );
    expect(
      MeSchema.safeParse({
        userId: "user_omar",
        email: "omar@example.com",
        isStaff: false,
        activeOrgId: null,
        orgs: [
          {
            id: "org_1",
            name: "Harbor Home",
            role: "owner",
            setupDone: true,
          },
        ],
      }).success,
    ).toBe(true);
  });
  it("lists carry a cursor", () => {
    const L = listSchema(DocSchema);
    expect(L.safeParse({ items: [], nextCursor: null }).success).toBe(true);
    expect(L.safeParse({ items: [] }).success).toBe(false);
  });
  // memory-service may deploy after the site, so an answer without "running" must still parse.
  it("parses the read with and without the running flag", () => {
    const rows = [
      { source: "website", state: "done", counts: { images: 3 }, notSeen: [] },
      { source: "instagram", state: "queued", counts: {}, notSeen: [] },
    ];
    const old = OnboardingReadSchema.safeParse({ rows });
    expect(old.success).toBe(true);
    expect(old.data?.rows).toHaveLength(2);
    expect(old.data?.running).toBeUndefined();
    expect(OnboardingReadSchema.parse({ rows, running: true }).running).toBe(
      true,
    );
    expect(OnboardingReadSchema.parse({ rows, running: false }).running).toBe(
      false,
    );
    expect(
      OnboardingReadSchema.safeParse({ rows, running: "yes" }).success,
    ).toBe(false);
  });
  // GET /kit, as memory-service sends it (dto.ts KitViewSchema, bts#3267). sitePages is absent
  // when the pictures could not be read, so a kit without it must still parse.
  it("parses the kit with and without its page pictures", () => {
    const kit = {
      status: "ready",
      name: "Juniper Kids",
      overview: null,
      tagline: null,
      voice: [],
      tone: [],
      writingStyles: [],
      vocabulary: null,
      palette: [],
      fonts: [],
      logos: [],
      characters: [],
      poses: [],
      scenes: [],
      siteImages: [],
    };
    const old = KitViewSchema.safeParse(kit);
    expect(old.success).toBe(true);
    expect(old.data?.sitePages).toBeUndefined();
    const page = {
      refId: "mref_1",
      page: 1,
      label: "Home on a phone",
      url: "https://juniper-kids.example/",
      device: "phone" as const,
      previewUrl: null,
    };
    expect(KitViewSchema.parse({ ...kit, sitePages: [] }).sitePages).toEqual(
      [],
    );
    expect(
      KitViewSchema.parse({ ...kit, sitePages: [page] }).sitePages,
    ).toEqual([page]);
    expect(
      KitViewSchema.parse({
        ...kit,
        sitePages: [
          { ...page, device: "desktop", previewUrl: "https://cdn.test/1.png" },
        ],
      }).sitePages?.[0]?.previewUrl,
    ).toBe("https://cdn.test/1.png");
    for (const bad of [
      { refId: "mref_1" },
      { ...page, refId: "" },
      { ...page, page: 0 },
      { ...page, page: 1.5 },
      { ...page, device: "tablet" },
      { ...page, previewUrl: undefined },
    ])
      expect(
        KitViewSchema.safeParse({ ...kit, sitePages: [bad] }).success,
      ).toBe(false);
    expect(KitViewSchema.safeParse({ ...kit, sitePages: null }).success).toBe(
      false,
    );
  });
  // GET /imports and POST /links, as memory-service sends them (dto.ts, bts#3257).
  it("parses the brand's imports", () => {
    const at = "2026-12-16T10:00:00.000Z";
    const answer = {
      items: [
        {
          id: "0f9b3c1e-8a2d-4c55-9a51-6c0d6e3d2a10",
          status: "failed",
          stalled: false,
          mediaType: "pdf",
          title: "Northwind lookbook.pdf",
          folderId: "6b1f7a5e-2c3d-4e8f-9a0b-1c2d3e4f5a6b",
          refId: null,
          reasonCode: "too_large",
          createdAt: at,
          updatedAt: at,
        },
        {
          id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
          status: "running",
          stalled: true,
          mediaType: "image",
          title: null,
          folderId: null,
          refId: null,
          reasonCode: null,
          createdAt: at,
          updatedAt: at,
        },
        {
          id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
          status: "done",
          stalled: false,
          mediaType: "file",
          title: "Harbor Home sofa.png",
          folderId: "6b1f7a5e-2c3d-4e8f-9a0b-1c2d3e4f5a6b",
          refId: "7c6b5a49-3827-4615-a4b3-c2d1e0f9a8b7",
          reasonCode: null,
          createdAt: at,
          updatedAt: at,
        },
      ],
    };
    const r = SiteImportsSchema.parse(answer);
    expect(r.items.map((i) => i.status)).toEqual(["failed", "running", "done"]);
    expect(r.items[0]?.reasonCode).toBe("too_large");
    for (const reasonCode of REF_IMPORT_REASON_CODES)
      expect(
        SiteImportsSchema.safeParse({
          items: [{ ...answer.items[0], reasonCode }],
        }).success,
      ).toBe(true);
    const bad = (over: Record<string, unknown>) =>
      SiteImportsSchema.safeParse({ items: [{ ...answer.items[0], ...over }] })
        .success;
    expect(bad({ reasonCode: "blocked" })).toBe(false);
    expect(bad({ status: "dismissed" })).toBe(false);
    expect(bad({ mediaType: "zip" })).toBe(false);
    expect(bad({ stalled: undefined })).toBe(false);
    expect(
      SiteImportsSchema.safeParse({ items: [], nextCursor: null }).success,
    ).toBe(true);
  });
  it("parses each answer of Paste a link", () => {
    expect(
      PasteLinkSchema.parse({
        result: "importing",
        importId: "imp_1",
        mediaType: "pdf",
      }),
    ).toEqual({ result: "importing", importId: "imp_1", mediaType: "pdf" });
    expect(
      PasteLinkSchema.parse({
        result: "already_saved",
        refId: "r_1",
        mediaType: "image",
        inTrash: true,
      }).result,
    ).toBe("already_saved");
    const kept = PasteLinkSchema.parse({
      result: "link",
      doc: {
        id: "d_1",
        kind: "note",
        title: "harborhome.com",
        description: null,
        descriptionVersion: null,
        descriptionStale: false,
        body: "https://harborhome.com/summer",
        version: 1,
        folderId: "f_boards",
        tags: ["link"],
        readFirst: false,
        noAi: false,
        updatedAt: "2026-12-16T10:00:00.000Z",
      },
    });
    expect(kept.result === "link" && kept.doc.tags).toEqual(["link"]);
    // Only PDFs and images are fetched; anything else is a kept link.
    expect(
      PasteLinkSchema.safeParse({
        result: "importing",
        importId: "imp_1",
        mediaType: "video",
      }).success,
    ).toBe(false);
    expect(
      PasteLinkSchema.safeParse({ result: "kept", importId: "imp_1" }).success,
    ).toBe(false);
  });
});
