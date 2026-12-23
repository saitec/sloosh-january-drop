import { afterEach, describe, expect, it, jest } from "bun:test";
import { QueryObserver } from "@tanstack/react-query";
import { ApiError } from "./api";
import type { OnboardingRead, SiteImport, SiteImports } from "./contract";
import {
  forgetUser,
  importsPollMs,
  itemsOf,
  KIT_POLL_MS,
  kitPollMs,
  kitPolling,
  kitRefetchMs,
  kitRefocus,
  makeQueryClient,
  PICTURES_POLL_MS,
  picturesDue,
  POLL_MS,
  PREVIEW_FRESH,
  qk,
  readLive,
  readPollMs,
  readUnderWay,
  serverReading,
  shouldRetry,
  STALLED_POLL_MS,
  userChanged,
} from "./hooks";
import { readAnswer, readRow as row } from "./read-fixtures";
import {
  getUi,
  markReadActive,
  READ_ACTIVE_MS,
  READ_START_GRACE_MS,
  type ReadMark,
  resetUi,
} from "./store";

afterEach(() => resetUi());

describe("query keys", () => {
  it("start with the brand", () => {
    expect(qk.folders("org_harbor", null)).toEqual([
      "wh",
      "org_harbor",
      "folders",
      null,
    ]);
    expect(qk.refs("org_harbor", "f_1").slice(0, 2)).toEqual([
      ...qk.all("org_harbor"),
    ]);
    expect(qk.me).toEqual(["me"]);
  });

  it("keep each person's session apart, under the one prefix", () => {
    expect(qk.session("u_mira")).toEqual(["me", "u_mira"]);
    expect(qk.session(null)).toEqual(["me", null]);
    expect(qk.session("u_mira").slice(0, 1)).toEqual([...qk.me]);
  });
});

describe("a new person in the tab", () => {
  it("counts a sign-out or another person, once Clerk has loaded", () => {
    expect(userChanged(undefined, "u_mira")).toBe(false);
    expect(userChanged("u_mira", "u_mira")).toBe(false);
    expect(userChanged("u_mira", undefined)).toBe(false);
    expect(userChanged("u_mira", null)).toBe(true);
    expect(userChanged("u_mira", "u_dev")).toBe(true);
    expect(userChanged(null, "u_dev")).toBe(true);
  });

  it("forgets what the last person saw, and tells the screens on show", async () => {
    const client = makeQueryClient();
    client.setQueryData(qk.workspace("org_harbor"), { role: "owner" });
    client
      .getMutationCache()
      .build(client, { mutationFn: () => Promise.resolve() });
    const shown = new QueryObserver(client, {
      queryKey: qk.session("u_mira"),
      queryFn: () => Promise.resolve({ userId: "u_dev" }),
      enabled: false,
    });
    const seen: unknown[] = [];
    const stop = shown.subscribe((r) => seen.push(r.data));
    client.setQueryData(qk.session("u_mira"), { userId: "u_mira" });

    forgetUser(client);

    expect(client.getQueryData(qk.workspace("org_harbor"))).toBeUndefined();
    expect(client.getQueryData(qk.session("u_mira"))).toBeUndefined();
    expect(client.getMutationCache().getAll()).toEqual([]);
    // React Query tells observers on the next tick.
    await new Promise((r) => setTimeout(r, 0));
    expect(seen.at(-1)).toBeUndefined();
    expect(shown.getCurrentResult().data).toBeUndefined();
    stop();
    client.clear();
  });
});

describe("serverReading", () => {
  it("is true when the read's flag says so or a source reads now", () => {
    expect(serverReading(undefined)).toBe(false);
    expect(serverReading(readAnswer([["website", "done"]]))).toBe(false);
    expect(serverReading(readAnswer([["website", "done"]], false))).toBe(false);
    expect(serverReading(readAnswer([["website", "done"]], true))).toBe(true);
    expect(serverReading(readAnswer([["instagram", "running"]]))).toBe(true);
  });
});

describe("readLive", () => {
  const at = 1_800_000_000_000;
  /** This tab's mark, `ago` ms before `at`. */
  const mark = (ago: number, webOnly = false): ReadMark => ({
    at: at - ago,
    webOnly,
  });
  const queued = (running?: boolean): OnboardingRead =>
    readAnswer(
      [
        ["website", "done"],
        ["instagram", "queued"],
      ],
      running,
    );
  const webStart = (running?: boolean): OnboardingRead =>
    readAnswer(
      [
        ["website", "queued"],
        ["instagram", "queued"],
        ["youtube", "queued"],
      ],
      running,
    );

  it("counts a running source", () => {
    expect(readLive(readAnswer([["website", "running"]]), null, at)).toBe(true);
  });

  it("waits for nothing before the first answer", () => {
    expect(readLive(undefined, mark(0), at)).toBe(false);
  });

  it("counts a queued source only soon after this tab saw the read start", () => {
    expect(readLive(queued(), null, at)).toBe(false);
    expect(readLive(queued(), mark(60_000), at)).toBe(true);
    expect(readLive(queued(), mark(READ_ACTIVE_MS), at)).toBe(false);
  });

  it("waits only for the website in a read started without research", () => {
    expect(readLive(queued(), mark(60_000, true), at)).toBe(false);
    expect(readLive(webStart(), mark(0, true), at)).toBe(true);
    expect(
      readLive(
        readAnswer([
          ["website", "done"],
          ["instagram", "running"],
        ]),
        mark(0, true),
        at,
      ),
    ).toBe(true);
  });

  it("is over when every source settled", () => {
    expect(readLive(readAnswer([["website", "done"]]), mark(0), at)).toBe(
      false,
    );
    expect(readLive(readAnswer([["website", "failed"]]), mark(0), at)).toBe(
      false,
    );
    expect(readLive(readAnswer([]), mark(0), at)).toBe(false);
  });

  // Hidden research steps can keep a source queued for longer than READ_ACTIVE_MS.
  it("keeps watching a queued source while the server says the read runs, however old the mark", () => {
    const old = READ_ACTIVE_MS + 60_000;
    expect(readLive(queued(true), mark(old), at)).toBe(true);
    expect(readLive(queued(true), mark(old, true), at)).toBe(true);
  });

  it("keeps watching after a reload, with no mark, while the server says the read runs", () => {
    expect(readLive(queued(true), null, at)).toBe(true);
  });

  it("follows only the running sources once the server says the read is over", () => {
    expect(readLive(queued(false), mark(READ_START_GRACE_MS), at)).toBe(false);
    expect(readLive(queued(false), null, at)).toBe(false);
    expect(
      readLive(
        readAnswer(
          [
            ["website", "done"],
            ["instagram", "running"],
          ],
          false,
        ),
        null,
        at,
      ),
    ).toBe(true);
  });

  // Right after a web-only start the kit row may not be visible yet, so the server says no read runs.
  it("keeps watching a queued source just after a start, though the server says no read runs", () => {
    expect(readLive(webStart(false), mark(5_000, true), at)).toBe(true);
    expect(readLive(queued(false), mark(5_000), at)).toBe(true);
    expect(readLive(queued(false), mark(5_000, true), at)).toBe(false);
    expect(readLive(webStart(false), mark(READ_START_GRACE_MS, true), at)).toBe(
      false,
    );
  });

  it("keeps the mark rule when the server does not say", () => {
    expect(readLive(queued(), null, at)).toBe(false);
    expect(readLive(queued(), mark(60_000), at)).toBe(true);
    expect(readLive(queued(), mark(READ_ACTIVE_MS), at)).toBe(false);
  });
});

// What useRead polls on and useReadUnderWay shows: the answer, with this tab's mark.
describe("readUnderWay", () => {
  const at = 1_800_000_000_000;
  const answer = (running?: boolean): OnboardingRead =>
    readAnswer(
      [
        ["website", "done"],
        ["instagram", "queued"],
      ],
      running,
    );

  it("keeps watching while the server says the read runs, past the mark or with none", () => {
    expect(readUnderWay("org_harbor", answer(true), at)).toBe(true);
    markReadActive("org_harbor", at - READ_ACTIVE_MS - 60_000);
    expect(readUnderWay("org_harbor", answer(true), at)).toBe(true);
    expect(readUnderWay("org_harbor", answer(), at)).toBe(false);
  });

  it("stops once the server says the read is over and the start's grace has passed", () => {
    markReadActive("org_harbor", at - READ_START_GRACE_MS);
    expect(readUnderWay("org_harbor", answer(), at)).toBe(true);
    expect(readUnderWay("org_harbor", answer(false), at)).toBe(false);
  });

  it("keeps polling a web-only start whose kit row the server cannot see yet", () => {
    markReadActive("org_harbor", at - 5_000, true);
    const started = readAnswer(
      [
        ["website", "queued"],
        ["instagram", "queued"],
        ["youtube", "queued"],
      ],
      false,
    );
    expect(readUnderWay("org_harbor", started, at)).toBe(true);
    expect(
      readUnderWay("org_harbor", started, at - 5_000 + READ_START_GRACE_MS),
    ).toBe(false);
  });

  it("waits for nothing before the first answer", () => {
    markReadActive("org_harbor", at - 60_000);
    expect(readUnderWay("org_harbor", undefined, at)).toBe(false);
  });
});

// useRead's refetchInterval on a real observer, with the clock under the test's control.
describe("the read's polling", () => {
  const start = 1_800_000_000_000;

  afterEach(() => jest.useRealTimers());

  /** Lets the fetch a timer started settle; it only waits on promises. */
  const settle = async (): Promise<void> => {
    for (let i = 0; i < 20; i += 1) await Promise.resolve();
  };
  /** Moves the clock one poll at a time, settling each fetch. */
  const wait = async (ms: number): Promise<void> => {
    for (let gone = 0; gone < ms; gone += POLL_MS) {
      jest.advanceTimersByTime(POLL_MS);
      await settle();
    }
  };

  function watch(answer: () => OnboardingRead) {
    const client = makeQueryClient();
    const seen = { fetches: 0 };
    const read = new QueryObserver(client, {
      queryKey: qk.read("org_harbor"),
      queryFn: () => {
        seen.fetches += 1;
        return Promise.resolve(answer());
      },
      refetchInterval: readPollMs("org_harbor"),
    });
    const stop = read.subscribe(() => undefined);
    return {
      seen,
      done: () => {
        stop();
        client.clear();
      },
    };
  }

  it("stops once the server says no read runs and the start's grace has passed", async () => {
    jest.useFakeTimers({ now: start });
    // A web-only start: the server cannot see the kit row yet, so it says no read runs.
    markReadActive("org_harbor", start, true);
    const { seen, done } = watch(() =>
      readAnswer(
        [
          ["website", "queued"],
          ["instagram", "queued"],
        ],
        false,
      ),
    );
    await settle();
    expect(seen.fetches).toBe(1);
    await wait(2 * POLL_MS);
    expect(seen.fetches).toBe(3);
    // One fetch a poll, up to the one at the end of the grace: that answer stops the polling.
    await wait(READ_START_GRACE_MS);
    const last = seen.fetches;
    expect(last).toBe(1 + READ_START_GRACE_MS / POLL_MS);
    await wait(10 * POLL_MS);
    expect(seen.fetches).toBe(last);
    done();
  });

  it("keeps polling while the server says the read runs, and stops when it says it is over", async () => {
    jest.useFakeTimers({ now: start });
    // A reload: this tab has no mark, only the server's flag.
    let running = true;
    const { seen, done } = watch(() =>
      readAnswer(
        [
          ["website", "done"],
          ["instagram", running ? "queued" : "done"],
        ],
        running,
      ),
    );
    await settle();
    await wait(READ_START_GRACE_MS + 2 * POLL_MS);
    const polled = seen.fetches;
    expect(polled).toBeGreaterThan(READ_START_GRACE_MS / POLL_MS);
    running = false;
    await wait(POLL_MS);
    expect(seen.fetches).toBe(polled + 1);
    await wait(10 * POLL_MS);
    expect(seen.fetches).toBe(polled + 1);
    done();
  });
});

describe("kitPolling", () => {
  const at = 1_800_000_000_000;

  it("polls a building kit for up to 15 minutes", () => {
    expect(kitPolling("building", undefined, at)).toBe(true);
    expect(kitPolling("building", at - 60_000, at)).toBe(true);
    expect(kitPolling("building", at - KIT_POLL_MS, at)).toBe(false);
  });

  it("stops once the kit is ready, failed or not started", () => {
    expect(kitPolling("ready", undefined, at)).toBe(false);
    expect(kitPolling("failed", at, at)).toBe(false);
    expect(kitPolling("none", at, at)).toBe(false);
    expect(kitPolling(undefined, undefined, at)).toBe(false);
  });
});

// GET /kit signs each website picture's preview URL for 15 minutes (bts signRefPreviews).
describe("kit refresh", () => {
  const at = 1_800_000_000_000;
  const stale = PREVIEW_FRESH.refetchInterval;
  const sitePages = [
    {
      refId: "mref_d1",
      page: 1,
      label: "Home",
      url: "https://northwind.example/",
      device: "desktop" as const,
      previewUrl: "https://cdn.test/mref_d1.png",
    },
  ];

  it("polls a building kit, then refreshes website pictures like ref previews", () => {
    expect(kitRefetchMs({ status: "building" }, undefined, at)).toBe(POLL_MS);
    expect(kitRefetchMs({ status: "building", sitePages }, undefined, at)).toBe(
      POLL_MS,
    );
    expect(kitRefetchMs({ status: "ready", sitePages }, undefined, at)).toBe(
      stale,
    );
    // A stuck build stops its 4 s poll but still refreshes its pictures.
    expect(
      kitRefetchMs({ status: "building", sitePages }, at - KIT_POLL_MS, at),
    ).toBe(stale);
  });

  it("does not refresh a kit without website pictures", () => {
    expect(kitRefetchMs(undefined, undefined, at)).toBe(false);
    expect(kitRefetchMs({ status: "ready" }, undefined, at)).toBe(false);
    expect(
      kitRefetchMs({ status: "ready", sitePages: [] }, undefined, at),
    ).toBe(false);
  });

  // bts files a read's pictures minutes after the kit turns ready (queueSiteShots).
  it("checks a ready kit for pictures while this tab saw the read lately", () => {
    const mark: ReadMark = { at: at - 60_000, webOnly: true };
    expect(picturesDue({ status: "ready", sitePages: [] }, mark, at)).toBe(
      true,
    );
    expect(picturesDue({ status: "ready" }, mark, at)).toBe(true);
    expect(
      kitRefetchMs({ status: "ready", sitePages: [] }, undefined, at, mark),
    ).toBe(PICTURES_POLL_MS);
    // Once they come, the 10-minute refresh takes over.
    expect(
      kitRefetchMs({ status: "ready", sitePages }, undefined, at, mark),
    ).toBe(stale);
  });

  it("stops checking for pictures once the read mark is old, or the kit is not ready", () => {
    const old: ReadMark = { at: at - READ_ACTIVE_MS, webOnly: false };
    expect(picturesDue({ status: "ready", sitePages: [] }, old, at)).toBe(
      false,
    );
    expect(picturesDue({ status: "ready", sitePages: [] }, null, at)).toBe(
      false,
    );
    const mark: ReadMark = { at, webOnly: false };
    expect(picturesDue({ status: "failed", sitePages: [] }, mark, at)).toBe(
      false,
    );
    expect(picturesDue({ status: "none" }, mark, at)).toBe(false);
    expect(picturesDue(undefined, mark, at)).toBe(false);
    expect(
      kitRefetchMs({ status: "ready", sitePages: [] }, undefined, at, old),
    ).toBe(false);
  });

  it("refetches on return to the tab once the picture URLs are old", () => {
    expect(kitRefocus({ sitePages }, at, at + stale)).toBe(true);
    expect(kitRefocus({ sitePages }, at, at + stale - 1)).toBe(false);
    expect(kitRefocus({ sitePages: [] }, at, at + stale)).toBe(false);
    expect(kitRefocus({}, at, at + stale)).toBe(false);
    expect(kitRefocus(undefined, at, at + stale)).toBe(false);
  });
});

// useKit's refetchInterval on a real observer: a read's pictures land after the kit turns ready.
describe("the kit's polling for pictures", () => {
  const start = 1_800_000_000_000;
  const sitePages = [
    {
      refId: "mref_d1",
      page: 1,
      label: "Home",
      url: "https://harbor.example/",
      device: "desktop" as const,
      previewUrl: "https://cdn.test/mref_d1.png",
    },
  ];

  afterEach(() => jest.useRealTimers());

  const settle = async (): Promise<void> => {
    for (let i = 0; i < 20; i += 1) await Promise.resolve();
  };
  const wait = async (ms: number, step = PICTURES_POLL_MS): Promise<void> => {
    for (let gone = 0; gone < ms; gone += step) {
      jest.advanceTimersByTime(step);
      await settle();
    }
  };

  function watch(pages: () => typeof sitePages) {
    const client = makeQueryClient();
    const seen = { fetches: 0 };
    const kit = new QueryObserver(client, {
      queryKey: qk.kit("org_harbor"),
      queryFn: () => {
        seen.fetches += 1;
        return Promise.resolve({
          status: "ready" as const,
          sitePages: pages(),
        });
      },
      refetchInterval: kitPollMs("org_harbor"),
    });
    const stop = kit.subscribe(() => undefined);
    return {
      seen,
      done: () => {
        stop();
        client.clear();
      },
    };
  }

  it("fetches a ready kit again until the read's pictures come", async () => {
    jest.useFakeTimers({ now: start });
    markReadActive("org_harbor", start, true);
    let pages: typeof sitePages = [];
    const { seen, done } = watch(() => pages);
    await settle();
    expect(seen.fetches).toBe(1);
    await wait(PICTURES_POLL_MS);
    expect(seen.fetches).toBe(2);
    pages = sitePages;
    await wait(PICTURES_POLL_MS);
    expect(seen.fetches).toBe(3);
    // The pictures came: the next fetch is the 10-minute refresh.
    await wait(PREVIEW_FRESH.refetchInterval - PICTURES_POLL_MS);
    expect(seen.fetches).toBe(3);
    await wait(PICTURES_POLL_MS);
    expect(seen.fetches).toBe(4);
    done();
  });

  it("stops once the read mark is READ_ACTIVE_MS old", async () => {
    jest.useFakeTimers({ now: start });
    markReadActive("org_harbor", start, true);
    const { seen, done } = watch(() => []);
    await settle();
    await wait(READ_ACTIVE_MS);
    const last = seen.fetches;
    expect(last).toBe(1 + READ_ACTIVE_MS / PICTURES_POLL_MS);
    await wait(10 * PICTURES_POLL_MS);
    expect(seen.fetches).toBe(last);
    done();
  });

  it("never fetches a ready kit again without a read mark", async () => {
    jest.useFakeTimers({ now: start });
    const { seen, done } = watch(() => []);
    await settle();
    await wait(10 * PICTURES_POLL_MS);
    expect(seen.fetches).toBe(1);
    done();
  });
});

describe("shouldRetry", () => {
  it("never retries a refusal, and a failure twice", () => {
    expect(shouldRetry(0, new ApiError(404, "not_found", ""))).toBe(false);
    expect(shouldRetry(0, new ApiError(503, "site_disabled", ""))).toBe(true);
    expect(shouldRetry(1, new TypeError("offline"))).toBe(true);
    expect(shouldRetry(2, new TypeError("offline"))).toBe(false);
  });
});

describe("itemsOf", () => {
  it("joins every page", () => {
    expect(itemsOf(undefined)).toEqual([]);
    expect(
      itemsOf({
        pages: [
          { items: [1, 2], nextCursor: "c" },
          { items: [3], nextCursor: null },
        ],
        pageParams: [null, "c"],
      }),
    ).toEqual([1, 2, 3]);
  });
});

describe("makeQueryClient", () => {
  it("offers a reload when the brand changed under the tab", async () => {
    const client = makeQueryClient();
    await client
      .fetchQuery({
        queryKey: ["t"],
        retry: false,
        queryFn: () =>
          Promise.reject(new ApiError(409, "workspace_changed", "")),
      })
      .catch(() => undefined);
    expect(getUi().toast).toMatchObject({
      tone: "error",
      action: { label: "Reload" },
    });
    client.clear();
  });
});

// useImports' refetchInterval on a real observer: it polls while an import is open, then stops.
describe("the import list's polling", () => {
  afterEach(() => jest.useRealTimers());

  const row = (id: string, status: SiteImport["status"]): SiteImport => ({
    id,
    status,
    stalled: false,
    mediaType: "pdf",
    title: null,
    folderId: null,
    refId: null,
    reasonCode: status === "failed" ? "link_status" : null,
    createdAt: "2026-12-16T10:00:00.000Z",
    updatedAt: "2026-12-16T10:00:00.000Z",
  });
  const at = (items: SiteImport[]) => ({ state: { data: { items } } });

  it("polls only while a row is queued or running", () => {
    expect(importsPollMs({ state: { data: undefined } })).toBe(false);
    expect(importsPollMs(at([]))).toBe(false);
    expect(importsPollMs(at([row("a", "queued")]))).toBe(POLL_MS);
    expect(importsPollMs(at([row("a", "done"), row("b", "running")]))).toBe(
      POLL_MS,
    );
    expect(importsPollMs(at([row("a", "done"), row("b", "failed")]))).toBe(
      false,
    );
  });

  it("slows to once a minute while every open row has stalled", () => {
    const stalled = { ...row("a", "running"), stalled: true };
    expect(importsPollMs(at([stalled]))).toBe(STALLED_POLL_MS);
    expect(importsPollMs(at([stalled, row("b", "failed")]))).toBe(
      STALLED_POLL_MS,
    );
    expect(importsPollMs(at([stalled, row("b", "queued")]))).toBe(POLL_MS);
  });

  it("stops once nothing is open", async () => {
    jest.useFakeTimers({ now: 1_800_000_000_000 });
    const settle = async (): Promise<void> => {
      for (let i = 0; i < 20; i += 1) await Promise.resolve();
    };
    const answers: SiteImports[] = [
      { items: [row("a", "queued")] },
      { items: [row("a", "running")] },
      { items: [row("a", "done"), row("b", "failed")] },
    ];
    let fetches = 0;
    const client = makeQueryClient();
    const list = new QueryObserver(client, {
      queryKey: qk.imports("org_harbor"),
      queryFn: () => {
        const a = answers[Math.min(fetches, answers.length - 1)];
        fetches += 1;
        return Promise.resolve(a);
      },
      refetchInterval: importsPollMs,
    });
    const stop = list.subscribe(() => undefined);
    await settle();
    expect(fetches).toBe(1);
    for (let i = 0; i < 10; i += 1) {
      jest.advanceTimersByTime(POLL_MS);
      await settle();
    }
    expect(fetches).toBe(3);
    stop();
    client.clear();
  });

  it("reads a stalled list once a minute, then fast again when it moves", async () => {
    jest.useFakeTimers({ now: 1_800_000_000_000 });
    const settle = async (): Promise<void> => {
      for (let i = 0; i < 20; i += 1) await Promise.resolve();
    };
    const stalled = { ...row("a", "running"), stalled: true };
    const answers: SiteImports[] = [
      { items: [stalled] },
      { items: [row("a", "running")] },
      { items: [row("a", "done")] },
    ];
    let fetches = 0;
    const client = makeQueryClient();
    const list = new QueryObserver(client, {
      queryKey: qk.imports("org_harbor"),
      queryFn: () => {
        const a = answers[Math.min(fetches, answers.length - 1)];
        fetches += 1;
        return Promise.resolve(a);
      },
      refetchInterval: importsPollMs,
    });
    const stop = list.subscribe(() => undefined);
    await settle();
    expect(fetches).toBe(1);
    jest.advanceTimersByTime(STALLED_POLL_MS - POLL_MS);
    await settle();
    expect(fetches).toBe(1);
    jest.advanceTimersByTime(POLL_MS);
    await settle();
    expect(fetches).toBe(2);
    jest.advanceTimersByTime(POLL_MS);
    await settle();
    expect(fetches).toBe(3);
    stop();
    client.clear();
  });
});
