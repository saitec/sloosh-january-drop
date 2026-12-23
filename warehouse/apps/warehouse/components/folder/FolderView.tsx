"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { openFor, type Here } from "@/components/dialogs/subject";
import { Btn, IconBtn } from "@/components/ui/Btn";
import { copyText } from "@/components/ui/CopyRow";
import { Empty } from "@/components/ui/Empty";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/lib/dom";
import { HasPop, RadioMenu, useMenu } from "@/components/ui/Menu";
import { Segs } from "@/components/ui/Segs";
import { pickFiles } from "@/components/upload/picker";
import { askFor } from "@/components/shell/shell-logic";
import { CodePanel } from "@/components/ui/CodePanel";
import { Screen } from "@/components/ui/Screen";
import { NotSetUp } from "@/components/wall/Wall";
import { useUploads } from "@/components/upload/store";
import { isApiError } from "@/lib/api";
import {
  DESIGN_MD_TAG,
  type CompetitorRun,
  type Folder,
  type KitView,
} from "@/lib/contract";
import { CODE_KINDS, codeOf, hasCode } from "@/lib/design-md";
import {
  folderEmoji,
  slugForFolder,
  wallFolderBySlug,
  type WallSlug,
} from "@/lib/folders";
import { userError } from "@/lib/errors";
import {
  folderUseOf,
  listOf,
  type FolderUse,
  type SortKey,
} from "@/lib/helpers";
import { useCompetitors, useImports, useKit } from "@/lib/hooks";
import { importName } from "@/lib/imports";
import { say } from "@/lib/live";
import { showToast } from "@/lib/store";
import {
  placeOf,
  useBoardPics,
  useCachedFolder,
  useFolderItems,
  useKnownFolders,
  usePreviews,
  type Place,
} from "./data";
import { BusyTile, FileTile, SkelTiles } from "./FileTile";
import { emptyText, groupsOf, type FileItem, type Wall } from "./files";
import { KitPanel } from "./KitPanel";
import { useFileOps } from "./ops";
import { RulesTable } from "./RulesTable";
import {
  addButtonOf,
  canHoldFolders,
  firstGroup,
  folderIdsOf,
  groupCounts,
  guideOf,
  hrefOf,
  importsIn,
  openIdOf,
  pendingIn,
  runsWaiting,
  showsKit,
  showsUseChip,
  type AddAct,
} from "./view-logic";

// One folder's page: its name, what the AI does with it, and its files as tiles (Rules as a list).
// The Brand kit is the brand, its design files and its own files on one page. The open file's drawer is the child route.

const SKELETONS = 9;
const SORT_MIN = 10;

const SORTS = [
  { id: "recent", name: "Newest first" },
  { id: "name", name: "Name, A to Z" },
] as const satisfies readonly { id: SortKey; name: string }[];

const USES = [
  {
    id: "ai",
    name: "AI reads this",
    sub: "Claude and ChatGPT use it when they make something.",
  },
  {
    id: "search",
    name: "Search only",
    sub: "They find it when someone asks for it.",
  },
] as const;

function runAct(act: AddAct, here: Here): void {
  if (act === "pick") pickFiles();
  else openFor(act, { here });
}

function SortMenu({
  value,
  onPick,
}: {
  value: SortKey;
  onPick: (s: SortKey) => void;
}): ReactElement {
  const m = useMenu("sort");
  return (
    <HasPop>
      <IconBtn
        icon="sort"
        label="Sort"
        aria-haspopup="menu"
        aria-expanded={m.open}
        onClick={m.toggle}
      />
      {m.open ? (
        <RadioMenu
          className="pop--right"
          label="Sort by"
          items={SORTS}
          value={value}
          onPick={onPick}
        />
      ) : null}
    </HasPop>
  );
}

function UseChip({
  folder,
  name,
  canChange,
}: {
  folder: Folder;
  name: string;
  /** Only an owner may change a folder's usage; the service answers 403 to anyone else. */
  canChange: boolean;
}): ReactElement {
  const m = useMenu("use");
  const ops = useFileOps();
  const use = folderUseOf(folder.effectiveUsage ?? folder.usage);
  const icon = use === "ai" ? "eye" : "search";
  const label = use === "ai" ? "AI reads this" : "Search only";
  const pick = (to: FolderUse): void => {
    if (to === use) return;
    void ops.setUse(
      folder.id,
      name,
      folder.usage ?? null,
      to === "ai" ? "chats" : "search",
    );
  };
  if (!canChange)
    return (
      <span className="sl-pill sl-pill--status">
        <Icon name={icon} />
        {label}
      </span>
    );
  return (
    <HasPop>
      <Btn
        kind="tertiary"
        size="sm"
        icon={icon}
        after="chev"
        label={label}
        aria-haspopup="menu"
        aria-expanded={m.open}
        onClick={m.toggle}
      />
      {m.open ? (
        <RadioMenu
          className="usemenu"
          label="What the AI does with it"
          items={USES}
          value={use}
          onPick={pick}
        />
      ) : null}
    </HasPop>
  );
}

function Failed({
  name,
  error,
  retry,
}: {
  name: string;
  error: unknown;
  retry: () => void;
}): ReactElement {
  return (
    <Empty
      critter="lizard"
      role="alert"
      title={`We couldn’t open ${name}`}
      text={userError(error).text}
    >
      <Btn label="Try again" icon="sync" kind="primary" onClick={retry} />
    </Empty>
  );
}

/** Where this folder sits: the Warehouse, then the folder it is in, if any. */
function Crumbs({
  parent,
}: {
  parent: { href: string; name: string } | null;
}): ReactElement {
  return (
    <nav className="crumbs" aria-label="You are in">
      <Link href="/">
        <Icon name="left" />
        Warehouse
      </Link>
      {parent ? <Link href={parent.href}>{parent.name}</Link> : null}
    </nav>
  );
}

function Loading({ name }: { name: string }): ReactElement {
  return (
    <div className="grid" role="status" aria-label={`Loading ${name}`}>
      <SkelTiles n={SKELETONS} />
    </div>
  );
}

interface PageProps {
  segment: string;
  place: Place;
  wall: Wall;
  folder: Folder | null;
  isOwner: boolean;
  /** May read the brand again: the owner only, as the service allows (as on the wall). */
  canRead: boolean;
  /** Every folder the page knows, for the name of the one this is in. */
  byId: ReadonlyMap<string, Folder>;
  kit: KitView | null;
  runs: readonly CompetitorRun[];
}

function FolderPage({
  segment,
  place,
  wall,
  folder,
  isOwner,
  canRead,
  byId,
  kit,
  runs,
}: PageProps): ReactElement {
  const router = useRouter();
  const openId = openIdOf(usePathname());
  const wallSlug: WallSlug | null = place.wallSlug;
  const wf = wallSlug ? wallFolderBySlug(wallSlug) : null;
  const name = wf?.name ?? folder?.name ?? "Folder";
  const up = folder?.parentId ? byId.get(folder.parentId) : undefined;
  const parent = up
    ? {
        href: `/f/${encodeURIComponent(slugForFolder(up.id, wall))}`,
        name: up.name,
      }
    : null;
  const here: Here = { id: place.folderId, slug: segment, name };

  const { items, loading, error, refetch } = useFolderItems(place, wall);
  const imports = useImports();
  // u5 5.0 guard 4: a folder that is not there (any more) goes back to the wall.
  const missing =
    !wallSlug &&
    isApiError(error) &&
    error.status === 404 &&
    items.length === 0;
  useEffect(() => {
    if (missing) router.replace("/");
  }, [missing, router]);
  const [sort, setSort] = useState<SortKey>("recent");
  const [picked, setGroup] = useState<string | null>(null);

  const groups = groupsOf(wallSlug ?? "");
  const group = groups ? (picked ?? firstGroup(groups, items)) : "all";
  const list = listOf(items, { group, sort });
  const counts = groupCounts(items);

  const refIds = list
    .filter((x) => x.type === "ref" && x.kind !== "link")
    .map((x) => x.id);
  const boardIds = list.filter((x) => x.type === "folder").map((x) => x.id);
  const previews = usePreviews(refIds);
  // Moodboard and competitor tiles show their folder's first four pictures.
  const boards = useBoardPics(
    wallSlug === "inspiration" || wallSlug === "competitors" ? boardIds : [],
  );

  const allPending = useUploads((s) => s.pending);
  const freshIds = useUploads((s) => s.fresh);
  const fresh = new Set(freshIds);
  const hereIds = folderIdsOf(place.folderId, wall);
  const pending = pendingIn(allPending, hereIds);
  // Imports into this folder show as busy tiles; the list refreshes when one finishes.
  const importing = importsIn(imports.data?.items ?? [], hereIds);
  const waiting = wallSlug === "competitors" ? runsWaiting(runs, items) : [];

  const add = addButtonOf(wallSlug, isOwner);
  const copyLink = async (): Promise<void> => {
    const ok = await copyText(
      `${window.location.origin}/f/${encodeURIComponent(segment)}`,
    );
    const text = ok ? "Link copied" : "Couldn’t copy the link";
    say(text);
    showToast({ text, tone: ok ? "ok" : "error" });
  };

  const busy = pending.length + importing.length;
  const has = items.length > 0 || busy > 0 || waiting.length > 0;
  const isKit = wallSlug === "brand-kit";
  const hasKit = isKit && showsKit(kit);
  // The brand page has its own yellow button: Continue with Claude.
  const acts: ReactNode = add ? (
    <Btn
      kind={hasKit ? "secondary" : "primary"}
      icon={add.icon}
      label={add.label}
      onClick={() => runAct(add.act, here)}
    />
  ) : null;
  const open = (x: FileItem): void => router.push(hrefOf(segment, x));
  // A rule tile names the folder as the Rules table does: by its stored name, never a guess.
  const ruleFolder = folder ? { id: place.folderId, name: folder.name } : null;
  const tileProps = {
    segment,
    here,
    ruleFolder,
    siblings: items,
    wall,
    openId,
    onOpen: open,
  };

  let body: ReactNode;
  if (error && items.length === 0) {
    body = <Failed name={name} error={error} retry={refetch} />;
  } else if (loading && items.length === 0) {
    body = <Loading name={name} />;
  } else if (!has) {
    body = (
      <Empty
        critter="cat-yawn"
        title={`Nothing in ${name} yet`}
        text={emptyText(wallSlug ?? "")}
      >
        {acts}
      </Empty>
    );
  } else if (wallSlug === "playbook") {
    body =
      list.length === 0 ? (
        <p className="none">Nothing here yet.</p>
      ) : (
        <RulesTable
          list={list}
          rulesFolderId={wall.rules}
          segment={segment}
          here={here}
          wall={wall}
          openId={openId}
          fresh={fresh}
          onOpen={open}
        />
      );
  } else if (list.length === 0 && busy === 0 && waiting.length === 0) {
    body = <p className="none">Nothing here yet.</p>;
  } else {
    body = (
      <div className={cx("grid", wallSlug === "brand-kit" && "grid--whole")}>
        {pending.map((p, i) => (
          <BusyTile key={p.key} name={p.name} index={i} />
        ))}
        {importing.map((x, i) => (
          <BusyTile
            key={`import-${x.id}`}
            name={importName(x)}
            index={pending.length + i}
          />
        ))}
        {waiting.map((r, i) => (
          <BusyTile key={`run-${r.name}`} name={r.name} index={busy + i} />
        ))}
        {list.map((x, i) => (
          <FileTile
            key={x.id}
            item={x}
            index={busy + waiting.length + i}
            on={x.id === openId}
            fresh={fresh.has(x.id)}
            img={previews.get(x.id) ?? x.previewUrl}
            board={(boards.get(x.id) ?? []).map((src) => ({ src }))}
            guide={guideOf(x, kit)}
            {...tileProps}
          />
        ))}
      </div>
    );
  }

  return (
    <Screen>
      <main className="page">
        <Crumbs parent={parent} />
        <header className="head">
          {hasKit ? null : (
            <span className="head__emoji" aria-hidden="true">
              {folderEmoji(wallSlug ?? "")}
            </span>
          )}
          <h1>{(isKit && kit?.name?.trim()) || name}</h1>
          {folder && showsUseChip(wallSlug) ? (
            <UseChip folder={folder} name={name} canChange={isOwner} />
          ) : null}
          <div className="head__acts">
            {items.length > SORT_MIN ? (
              <SortMenu value={sort} onPick={setSort} />
            ) : null}
            {wallSlug === "playbook" || wallSlug === "competitors" ? null : (
              <IconBtn
                icon="clip"
                label="Paste a link"
                onClick={() => openFor("link", { here })}
              />
            )}
            {canHoldFolders(wallSlug) ? (
              <IconBtn
                icon="folder-plus"
                label="New folder"
                onClick={() => openFor("folder", { here })}
              />
            ) : null}
            <IconBtn
              icon="link"
              label="Copy link"
              onClick={() => void copyLink()}
            />
            {has || loading || hasKit ? acts : null}
          </div>
        </header>
        {groups && items.length > 0 && !loading ? (
          <Segs
            label={name}
            items={groups.map(([id, n]) => ({
              id,
              name: n,
              count: counts[id] ?? 0,
            }))}
            value={group}
            onChange={(g) => setGroup(g)}
          />
        ) : groups && loading ? (
          <div className="skel skel--segs" aria-hidden="true" />
        ) : null}
        {hasKit && kit ? (
          <>
            <Brand
              kit={kit}
              saved={
                items.find((x) => x.tags.includes(DESIGN_MD_TAG))?.text ?? null
              }
              waiting={loading}
              here={here}
              canRead={canRead}
            />
            {has || error ? (
              <section className="part">
                <h2>Files</h2>
                {body}
              </section>
            ) : null}
          </>
        ) : (
          body
        )}
      </main>
    </Screen>
  );
}

/** What the read found, beside the brand's design files. They are made from the kit on every visit. */
function Brand({
  kit,
  saved,
  waiting,
  here,
  canRead,
}: {
  kit: KitView;
  /** The brand's own DESIGN.md. */
  saved: string | null;
  /** The brand's own files are on their way. */
  waiting: boolean;
  here: Here;
  canRead: boolean;
}): ReactElement {
  const files = useMemo(
    () =>
      CODE_KINDS.map((k) => ({
        id: k.id,
        name: k.name,
        file: k.file,
        text: codeOf(kit, k.id, saved),
        ask: askFor("/f/brand-kit"),
      })),
    [kit, saved],
  );
  const panel = <KitPanel kit={kit} here={here} canRead={canRead} />;
  if (!hasCode(kit)) return panel;
  return (
    <div className="beside">
      {panel}
      {waiting ? (
        <div className="code" role="status" aria-label="Loading design files" />
      ) : (
        <CodePanel label="Design files" files={files} />
      )}
    </div>
  );
}

function KitPage(props: Omit<PageProps, "kit" | "runs">): ReactElement {
  const kit = useKit();
  return <FolderPage {...props} kit={kit.data ?? null} runs={[]} />;
}

function CompetitorsPage(props: Omit<PageProps, "kit" | "runs">): ReactElement {
  const comps = useCompetitors();
  return <FolderPage {...props} kit={null} runs={comps.data?.items ?? []} />;
}

/** A wall slug the brand has no folder for (Customer reviews on an older wall): back to the wall. */
function NoSuchFolder({ name }: { name: string }): ReactElement {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return (
    <main className="page">
      <Loading name={name} />
    </main>
  );
}

/** The folder page for a URL segment: a wall slug or a folder id. */
export function FolderView({ segment }: { segment: string }): ReactElement {
  const known = useKnownFolders();
  const wall = known.wall;
  const place = wall ? placeOf(segment, wall) : null;
  const cached = useCachedFolder(
    place && !known.byId.has(place.folderId) ? place.folderId : null,
  );
  if (isApiError(known.error) && known.error.code === "read_only")
    return <NotSetUp />;
  if (!wall || !place) {
    const name = wallFolderBySlug(segment)?.name ?? "this folder";
    return (
      <main className="page">
        <Crumbs parent={null} />
        {known.error ? (
          <Failed
            name={name}
            error={known.error}
            retry={() => window.location.reload()}
          />
        ) : (
          <Loading name={name} />
        )}
      </main>
    );
  }
  const wf = place.wallSlug ? wallFolderBySlug(place.wallSlug) : null;
  if (wf && !wall[wf.slot]) return <NoSuchFolder name={wf.name} />;
  const isOwner = known.workspace?.role === "owner";
  const props = {
    segment,
    place,
    wall,
    folder: known.byId.get(place.folderId) ?? cached,
    isOwner,
    canRead: isOwner,
    byId: known.byId,
  };
  // A key per folder resets the sort and tab on navigation.
  if (place.wallSlug === "brand-kit")
    return <KitPage key={segment} {...props} />;
  if (place.wallSlug === "competitors")
    return <CompetitorsPage key={segment} {...props} />;
  return <FolderPage key={segment} {...props} kit={null} runs={[]} />;
}
