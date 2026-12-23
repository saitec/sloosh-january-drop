// Demo mode only: answers every /api call in the browser, from memory. Reloading starts over.

import type { Doc, RestoreInput, SiteImport, TrashItem } from "@/lib/contract";
import {
  asRule,
  doc,
  docs,
  kit,
  ownFolders,
  ref,
  refs,
  WALL,
  wallFolders,
  type DemoFolder,
  type DemoRef,
} from "./data";
import { getSession } from "./session";
import {
  WORST_NAME,
  worstDocs,
  worstFolders,
  worstKit,
  worstRefs,
} from "./worst";

interface Org {
  id: string;
  name: string;
  setupDone: boolean;
  role: "owner" | "member";
}
interface Trashed {
  item: TrashItem;
  back: () => void;
}
interface Brand {
  folders: DemoFolder[];
  refs: DemoRef[];
  docs: Doc[];
  trash: Trashed[];
  imports: SiteImport[];
  readAt: number | null;
  asked: Record<string, unknown>;
  connections: {
    id: string;
    clientId: string;
    clientName: string;
    createdAt: string;
    revokedAt: string | null;
  }[];
  policy: {
    configured: boolean;
    dailyLimitUnits: number;
    confirmationThresholdUnits: number;
  };
}

const orgs: Org[] = [
  {
    id: "org_northwind",
    name: "Northwind Apparel",
    // The set-up scene is a brand staff have not finished.
    setupDone: getSession().scene !== "setup",
    role: "owner",
  },
  { id: "org_harbor", name: "Harbor Home", setupDone: true, role: "owner" },
  { id: "org_juniper", name: "Juniper Kids", setupDone: true, role: "member" },
];
export const orgName = (id: string): string =>
  id === "org_northwind" && getSession().scene === "worst"
    ? WORST_NAME
    : (orgs.find((o) => o.id === id)?.name ?? "");
export const renameOrg = (id: string, name: string): void => {
  const o = orgs.find((x) => x.id === id);
  if (o) o.name = name;
};

const now = (): string => new Date().toISOString();
const connection = (id: string, clientName: string, days: number) => ({
  id,
  clientId:
    clientName === "Claude"
      ? "https://claude.ai/oauth/mcp-oauth-client-metadata"
      : "",
  clientName,
  createdAt: new Date(Date.now() - days * 86_400_000).toISOString(),
  revokedAt: null,
});

function makeBrand(full: boolean): Brand {
  return {
    folders: full ? [...wallFolders(), ...ownFolders()] : wallFolders(),
    refs: full ? refs() : [],
    docs: full ? docs() : [],
    trash: [],
    imports: [],
    readAt: null,
    asked: {},
    connections: full ? [connection("c1", "Claude", 12)] : [],
    policy: {
      configured: full,
      dailyLimitUnits: 50_000,
      confirmationThresholdUnits: 5000,
    },
  };
}
const brands = new Map<string, Brand>();
function brandOf(id: string): Brand {
  let b = brands.get(id);
  if (!b) {
    const scene = getSession().scene;
    b = makeBrand(
      id === "org_northwind" && scene !== "empty" && scene !== "setup",
    );
    if (scene === "worst") {
      b.folders = worstFolders(b.folders);
      b.refs.unshift(...worstRefs());
      b.docs.unshift(...worstDocs());
    }
    if (scene === "reading") b.readAt = Date.now();
    if (id === "org_northwind" && scene === "full") {
      const old = b.refs.find((r) => r.title === "Launch pack");
      if (old) trash(b, "ref", old.id);
    }
    brands.set(id, b);
  }
  return b;
}

let people = [
  {
    id: "user_mira",
    kind: "member",
    name: "Mira Shah",
    email: "mira@northwind.com",
    role: "owner",
    you: true,
    canEdit: false,
  },
  {
    id: "user_dev",
    kind: "member",
    name: "Dev Rao",
    email: "dev@northwind.com",
    role: "member",
    you: false,
    canEdit: true,
  },
  {
    id: "user_lena",
    kind: "member",
    name: "Lena Park",
    email: "lena@northwind.com",
    role: "member",
    you: false,
    canEdit: true,
  },
  {
    id: "inv_omar",
    kind: "invite",
    name: null as string | null,
    email: "omar@northwind.com",
    role: "member",
    you: false,
    canEdit: true,
  },
];

class Fail extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message = code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const page = <T>(items: T[]) => ({ items, nextCursor: null });
const strip = ({ pic, ...r }: DemoRef) => ({ ...r, previewUrl: pic });
const listed = ({ pic: _, ...r }: DemoRef) => r;

const countsOf = (b: Brand, id: string) => ({
  refs: b.refs.filter((r) => r.folderId === id).length,
  docs: b.docs.filter((x) => x.folderId === id).length,
  folders: b.folders.filter((f) => f.parentId === id).length,
});
const withCounts = (b: Brand, f: DemoFolder) => ({
  ...f,
  counts: countsOf(b, f.id),
});

// ---- the read: a timeline from when it started ----

const PLAN = [
  { source: "website", from: 1.5, to: 11, key: "files", n: 9 },
  { source: "instagram", from: 8, to: 19, key: "posts", n: 24 },
  { source: "youtube", from: 16, to: 24, key: "videos", n: 6 },
  { source: "meta_ads", from: 21, to: 30, key: "ads", n: 14 },
] as const;
const ASKED = {
  website: "website",
  instagram: "instagram",
  youtube: "youtube",
  meta_ads: "metaAdLibraryUrl",
} as const;

function readRows(b: Brand) {
  const start = b.readAt;
  const slow = getSession().scene === "reading" ? 6 : 1;
  const t = start === null ? 0 : (Date.now() - start) / 1000 / slow;
  let running = false;
  const rows = PLAN.map((p) => {
    const asked =
      getSession().scene === "reading" || Boolean(b.asked[ASKED[p.source]]);
    const done = start === null ? getSession().scene === "full" : t >= p.to;
    const on = start !== null && t >= p.from && !done;
    if (!asked && start !== null)
      return { source: p.source, state: "skipped", counts: {}, notSeen: [] };
    if (start !== null && !done) running = true;
    const part = done ? 1 : on ? (t - p.from) / (p.to - p.from) : 0;
    return {
      source: p.source,
      state: done ? "done" : on ? "running" : "queued",
      counts: { [p.key]: Math.floor(p.n * part) },
      notSeen: [],
    };
  });
  return { rows, running };
}

/** Files land in the folders as the read goes on. */
function landRead(b: Brand): void {
  if (b.readAt === null) return;
  const t = (Date.now() - b.readAt) / 1000;
  const all = refs();
  const add = (folderId: string, upTo: number): void => {
    for (const r of all.filter((x) => x.folderId === folderId).slice(0, upTo))
      if (!b.refs.some((x) => x.title === r.title))
        b.refs.push(
          ref(folderId, r.title ?? "", r.pic, {
            ...r,
            id: `${r.id}_${folderId}`,
          }),
        );
  };
  if (t > 5) add("f_kit", 3);
  if (t > 11) add("f_img", 4);
  if (t > 16) add("f_img", 10);
  if (t > 22) add("f_vid", 3);
  if (t > 28) {
    add("f_ads", 6);
    if (b.docs.length === 0)
      b.docs.push(...docs().filter((x) => x.folderId === "f_kit"));
  }
}

function trash(b: Brand, type: TrashItem["type"], id: string): void {
  const put = (
    title: string | null,
    folderId: string | null,
    back: () => void,
  ) =>
    b.trash.unshift({
      item: {
        type,
        id,
        title,
        deletedAt: now(),
        deletedBy: "Mira Shah",
        folderId,
        folderName: b.folders.find((f) => f.id === folderId)?.name ?? null,
        folderLive: true,
      },
      back,
    });
  if (type === "ref") {
    const r = b.refs.find((x) => x.id === id);
    if (!r) throw new Fail(404, "not_found");
    b.refs = b.refs.filter((x) => x !== r);
    put(r.title, r.folderId, () => b.refs.unshift(r));
  } else if (type === "doc") {
    const x = b.docs.find((y) => y.id === id);
    if (!x) throw new Fail(404, "not_found");
    b.docs = b.docs.filter((y) => y !== x);
    put(x.title, x.folderId, () => b.docs.unshift(x));
  } else {
    const f = b.folders.find((y) => y.id === id);
    if (!f) throw new Fail(404, "not_found");
    b.folders = b.folders.filter((y) => y !== f);
    put(f.name, f.parentId, () => b.folders.push(f));
  }
}

const uploads = new Map<
  string,
  { folderId: string; name: string; mime: string; size: number }
>();
const mediaOf = (mime: string): DemoRef["mediaType"] =>
  mime.startsWith("image/")
    ? "image"
    : mime.startsWith("video/")
      ? "video"
      : mime.startsWith("audio/")
        ? "audio"
        : mime === "application/pdf"
          ? "pdf"
          : "text";
const lastFiles = new Map<string, string>();

function nowView(b: Brand) {
  const items = [
    {
      type: "doc",
      id: "kit",
      title: "Brand kit",
      state: "always_read",
      bytes: 5200,
      about: "Colours, type and what Northwind makes.",
      starts: null,
      aboutStale: false,
      protected: true,
      noAi: false,
    },
    ...b.docs
      .filter((x) => x.folderId === "f_rules" && x.kind === "rule")
      .map((x, i) => ({
        type: "doc",
        id: x.id,
        title: x.title,
        state:
          i === 0 ? "always_read" : i < 3 ? "read_full" : "read_when_needed",
        bytes: 900 + x.body.length * 6,
        about: x.description,
        starts: x.body.split("\n")[2] ?? null,
        aboutStale: false,
        protected: false,
        noAi: x.noAi,
      })),
    ...b.refs
      .filter((r) => r.noAi)
      .map((r) => ({
        type: "ref",
        id: r.id,
        title: r.title,
        state: "not_sent_no_ai",
        bytes: null,
        about: null,
        starts: null,
        aboutStale: false,
        protected: false,
        noAi: true,
      })),
    ...b.docs
      .filter((x) => x.folderId === "f_rev")
      .map((x) => ({
        type: "doc",
        id: x.id,
        title: x.title,
        state: "not_sent_search_only",
        bytes: x.body.length,
        about: null,
        starts: null,
        aboutStale: false,
        protected: false,
        noAi: false,
      })),
  ];
  return {
    items,
    budget: {
      total: 32000,
      fixed: 5200,
      full: 6900,
      cards: 1800,
      used: 13900,
      free: 18100,
    },
    kitCut: false,
    flags: { protectedInSearchOnly: false, notSentCut: false },
  };
}

type Body = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === "string" ? v : "");

function wh(
  b: Brand,
  org: Org,
  m: string,
  p: string[],
  q: URLSearchParams,
  body: Body,
): unknown {
  const [a, id, c, e] = p;
  landRead(b);
  switch (a) {
    case "workspace":
      return {
        workspaceId: org.id,
        role: getSession().scene === "member" ? "member" : org.role,
        setupDone: org.setupDone,
        wall: WALL,
      };
    case "folders": {
      if (!id) {
        if (m === "POST") {
          const f: DemoFolder = {
            id: `f_${Date.now()}`,
            name: str(body.name),
            parentId: str(body.parentId) || null,
            usage: "chats",
            effectiveUsage: "chats",
            wallSlot: null,
          };
          b.folders.push(f);
          return withCounts(b, f);
        }
        const parent = q.get("parentId");
        return page(
          b.folders
            .filter((f) => f.parentId === parent)
            .map((f) => withCounts(b, f)),
        );
      }
      const f = b.folders.find((x) => x.id === id);
      if (!f) throw new Fail(404, "not_found");
      if (c === "refs")
        return page(b.refs.filter((r) => r.folderId === id).map(listed));
      if (c === "docs") return page(b.docs.filter((x) => x.folderId === id));
      if (m === "DELETE") return trash(b, "folder", id);
      if (body.name) f.name = str(body.name);
      if ("parentId" in body) f.parentId = str(body.parentId) || null;
      if (body.usage)
        f.usage = f.effectiveUsage =
          body.usage === "search" ? "search" : "chats";
      return withCounts(b, f);
    }
    case "refs": {
      if (id === "previews") {
        const ids = Array.isArray(body.refIds) ? body.refIds : [];
        return {
          items: ids.map((x) => ({
            id: x,
            previewUrl: b.refs.find((r) => r.id === x)?.pic ?? null,
          })),
        };
      }
      if (id === "uploads" && !c) {
        const uploadId = `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        uploads.set(uploadId, {
          folderId: str(body.folderId),
          name: str(body.title) || str(body.fileName),
          mime: str(body.mimeType),
          size: Number(body.bytes) || 0,
        });
        return {
          uploadId,
          url: `/api/demo-put/${uploadId}`,
          headers: {},
          expiresAt: now(),
        };
      }
      if (id === "uploads" && e === "complete" && c) {
        const u = uploads.get(c);
        if (!u) throw new Fail(404, "not_found");
        const r = ref(
          u.folderId,
          u.name,
          u.mime.startsWith("image/") ? (lastFiles.get(c) ?? null) : null,
          {
            mediaType: mediaOf(u.mime),
            mime: u.mime,
            size: u.size,
            createdAt: now(),
          },
        );
        b.refs.unshift(r);
        return strip(r);
      }
      if (id?.startsWith("site_")) {
        const s = kit().sitePages?.find((x) => x.refId === id);
        if (s)
          return strip(
            Object.assign(ref("f_kit", s.label, s.previewUrl), { id }),
          );
      }
      const r = b.refs.find((x) => x.id === id);
      if (!r || !id) throw new Fail(404, "not_found");
      if (m === "DELETE") return trash(b, "ref", id);
      if (m === "PATCH") {
        const patch = body.patch as Partial<DemoRef>;
        Object.assign(r, patch, { revision: r.revision + 1 });
        r.noAi = r.tags.includes("no-ai");
      }
      return strip(r);
    }
    case "docs": {
      if (!id) {
        const x = doc(str(body.folderId), str(body.title), str(body.body), {
          kind: body.kind === "note" ? "note" : "rule",
          tags: (body.tags as string[]) ?? [],
          version: 1,
          updatedAt: now(),
        });
        b.docs.unshift(x);
        return x;
      }
      const x = b.docs.find((y) => y.id === id);
      if (!x) throw new Fail(404, "not_found");
      if (m === "DELETE") return trash(b, "doc", id);
      if (c === "versions")
        Object.assign(x, {
          body: str(body.body),
          version: x.version + 1,
          updatedAt: now(),
        });
      else if (m === "PATCH") {
        Object.assign(x, body);
        x.noAi = x.tags.includes("no-ai");
      }
      return x;
    }
    case "rules":
      return page(
        b.docs
          .filter((x) => x.folderId === "f_rules" || x.kind === "rule")
          .map(asRule),
      );
    case "search": {
      const t = (q.get("q") ?? "").toLowerCase();
      const hit = (s: string | null) => (s ?? "").toLowerCase().includes(t);
      return page([
        ...b.folders
          .filter((f) => hit(f.name))
          .map((f) => ({
            kind: "folder",
            id: f.id,
            folderId: f.parentId,
            title: f.name,
            snippet: "",
            page: null,
            previewUrl: null,
          })),
        ...b.refs
          .filter((r) => hit(r.title))
          .map((r) => ({
            kind: "ref",
            id: r.id,
            folderId: r.folderId,
            title: r.title,
            snippet: "",
            page: null,
            previewUrl: r.pic,
          })),
        ...b.docs
          .filter((x) => hit(x.title) || hit(x.body))
          .map((x) => ({
            kind: "doc",
            id: x.id,
            folderId: x.folderId,
            title: x.title,
            snippet:
              x.body.split("\n").find((l) => l.toLowerCase().includes(t)) ?? "",
            page: null,
            previewUrl: null,
          })),
      ]);
    }
    case "trash": {
      if (id === "restore") {
        const r = body as unknown as RestoreInput;
        const i = b.trash.findIndex((x) => x.item.id === r.id);
        b.trash[i]?.back();
        b.trash.splice(i, 1);
        return undefined;
      }
      return page(
        b.trash.filter((x) => x.item.type === q.get("type")).map((x) => x.item),
      );
    }
    case "kit": {
      const busy = b.readAt !== null && Date.now() - b.readAt < 11_000;
      if (busy) return { ...kit("building") };
      const has = b.refs.some((r) => r.folderId === "f_kit");
      if (getSession().scene === "worst") return worstKit(kit());
      return has
        ? kit()
        : {
            ...kit("none"),
            overview: null,
            tagline: null,
            palette: [],
            fonts: [],
            logos: [],
            scenes: [],
            sitePages: [],
          };
    }
    case "now":
      if (id === "input") {
        const text = b.docs
          .filter((x) => x.folderId === "f_rules")
          .map((x) => x.body)
          .join("\n\n---\n\n");
        return {
          app: q.get("app"),
          text,
          chars: text.length,
          bytes: text.length,
          snapshotId: null,
        };
      }
      return nowView(b);
    case "onboarding":
      if (m === "POST") {
        b.readAt = Date.now();
        b.asked = body;
        return {
          kit: { status: "building" },
          research: { key: "k", quoteCredits: 12 },
        };
      }
      return readRows(b);
    case "competitors": {
      if (m === "POST") {
        const f: DemoFolder = {
          id: `f_${Date.now()}`,
          name: str(body.name),
          parentId: "f_comp",
          usage: "search",
          effectiveUsage: "search",
          wallSlot: null,
        };
        b.folders.push(f);
        return { name: f.name, folderId: f.id, state: "running", rows: [] };
      }
      return page(
        b.folders
          .filter((f) => f.parentId === "f_comp")
          .map((f) => ({
            name: f.name,
            folderId: f.id,
            state: "done",
            rows: [],
          })),
      );
    }
    case "links": {
      const u = str(body.url);
      const folderId = str(body.folderId) || "f_mood";
      if (/\.(pdf|png|jpe?g|webp)(\?|$)/i.test(u)) {
        const im: SiteImport = {
          id: `i_${Date.now()}`,
          status: "running",
          stalled: false,
          mediaType: "image",
          title: u.split("/").pop() ?? null,
          folderId,
          refId: null,
          reasonCode: null,
          createdAt: now(),
          updatedAt: now(),
        };
        b.imports.push(im);
        setTimeout(() => {
          im.status = "failed";
          im.reasonCode = "link_unreachable";
        }, 7000);
        return { result: "importing", importId: im.id, mediaType: "image" };
      }
      const x = doc(folderId, u.replace(/^https?:\/\//, ""), u, {
        kind: "note",
        tags: ["link"],
        updatedAt: now(),
        version: 1,
      });
      b.docs.unshift(x);
      return { result: "link", doc: x };
    }
    case "imports":
      return { items: b.imports };
    default:
      throw new Fail(404, "not_found");
  }
}

function route(
  m: string,
  path: string[],
  q: URLSearchParams,
  body: Body,
): unknown {
  const s = getSession();
  const [top, ...p] = path;
  if (top === "sync") return undefined;
  const org = orgs.find((o) => o.id === s.orgId) ?? orgs[0];
  if (!org) throw new Fail(404, "not_found");
  if (top === "me")
    return {
      userId: "user_mira",
      email: "mira@northwind.com",
      isStaff: s.scene === "setup",
      activeOrgId: s.scene === "none" ? null : s.orgId,
      orgs:
        s.scene === "none"
          ? []
          : orgs.map((o) => ({
              ...o,
              name: orgName(o.id),
              role: s.scene === "member" ? "member" : o.role,
            })),
    };
  if (s.scene === "error") throw new Fail(503, "site_disabled");
  if (top === "orgs") {
    if (m === "PATCH") {
      org.setupDone = true;
      return { ok: true };
    }
    const o: Org = {
      id: `org_${Date.now()}`,
      name: str(body.name),
      setupDone: false,
      role: "owner",
    };
    orgs.push(o);
    return { id: o.id, name: o.name };
  }
  if (top === "wh" && s.scene === "notready") throw new Fail(403, "read_only");
  const b = brandOf(org.id);
  if (top === "wh") return wh(b, org, m, p, q, body);
  if (top === "people") {
    if (p[0] === "brand") {
      org.name = str(body.name);
      return { name: org.name };
    }
    if (p[0] === "members" || p[0] === "invites") {
      const who = people.find((x) => x.id === p[1]);
      if (!who) throw new Fail(404, "not_found");
      if (m === "DELETE") people = people.filter((x) => x !== who);
      if (body.role) who.role = str(body.role);
      return { id: who.id, email: who.email, role: who.role };
    }
    if (m === "POST") {
      const x = {
        id: `inv_${Date.now()}`,
        kind: "invite",
        name: null,
        email: str(body.email),
        role: str(body.role),
        you: false,
        canEdit: true,
      };
      people = [...people, x];
      return x;
    }
    const owner = s.scene !== "member";
    return {
      viewer: {
        userId: "user_mira",
        role: owner ? "owner" : "member",
        canManage: owner,
      },
      people: people.map((x) => ({ ...x, canEdit: owner && x.canEdit })),
    };
  }
  if (top === "mcp") {
    if (p[0] === "policy") {
      if (m === "PUT") b.policy = { ...b.policy, ...body, configured: true };
      return b.policy;
    }
    if (p[1]) {
      const c = b.connections.find((x) => x.id === p[1]);
      if (c && m === "DELETE") c.revokedAt = now();
      return undefined;
    }
    return { connections: b.connections };
  }
  throw new Fail(404, "not_found");
}

/** Tests the connect check: the second check finds Claude. */
let checks = 0;

export function installBackend(): void {
  const w = window as Window & { __whDemo?: boolean };
  if (w.__whDemo) return;
  w.__whDemo = true;
  const real = window.fetch.bind(window);
  const demo = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const u = new URL(
      input instanceof Request ? input.url : String(input),
      location.origin,
    );
    if (
      u.origin !== location.origin ||
      !u.pathname.startsWith("/api/") ||
      u.pathname === "/api/health"
    )
      return real(input, init);
    const method = init?.method ?? "GET";
    const path = u.pathname.slice(5).split("/").map(decodeURIComponent);
    const scene = getSession().scene;
    if (path[0] === "demo-put") {
      const blob = init?.body;
      await new Promise((r) => setTimeout(r, 1600));
      if (blob instanceof Blob)
        lastFiles.set(path[1] ?? "", URL.createObjectURL(blob));
      return new Response(null, { status: 200 });
    }
    if (scene === "loading" && path[0] !== "me") return new Promise(() => {});
    await new Promise((r) => setTimeout(r, method === "GET" ? 220 : 480));
    if (init?.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    try {
      if (path[0] === "mcp" && path[1] === "connections" && !path[2]) {
        checks += 1;
        const b = brandOf(getSession().orgId ?? "");
        if (checks > 3 && b.connections.length === 0)
          b.connections.push(connection("c_new", "Claude", 0));
      }
      const body =
        typeof init?.body === "string" ? (JSON.parse(init.body) as Body) : {};
      const out = route(method, path, u.searchParams, body);
      return out === undefined
        ? new Response(null, { status: 204 })
        : Response.json(JSON.parse(JSON.stringify(out)));
    } catch (e) {
      const f = e instanceof Fail ? e : new Fail(500, "internal", String(e));
      if (!(e instanceof Fail)) console.error("demo backend", e);
      return Response.json(
        { error: { code: f.code, message: f.message } },
        { status: f.status },
      );
    }
  };
  window.fetch = Object.assign(demo, real);
}
