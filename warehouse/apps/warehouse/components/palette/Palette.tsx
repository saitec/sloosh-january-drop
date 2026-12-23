"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { InfiniteData } from "@tanstack/react-query";
import type { ListPage, SearchHit } from "@/lib/contract";
import { cx, usePortalHost } from "@/lib/dom";
import { hl, type HlSegment } from "@/lib/helpers";
import { itemsOf, useFolders, useSearch, useWorkspace } from "@/lib/hooks";
import { say } from "@/lib/live";
import { closeModal, setUi, useUi } from "@/lib/store";
import { Btn, IconBtn } from "@/components/ui/Btn";
import { Empty } from "@/components/ui/Empty";
import { Eyes } from "@/components/ui/Eyes";
import { Icon } from "@/components/ui/Icon";
import { useDialogFocus } from "@/components/ui/ModalFrame";
import { Thumb } from "@/components/ui/Thumb";
import {
  countText,
  folderCount,
  folderMeta,
  kindLabel,
  palFolders,
  palGroups,
  PLACEHOLDER,
  snippetSegments,
  thumbKind,
  type PalFolder,
  type PalRow,
  type Wall,
} from "./palette-logic";

/** How long typing must pause before the search runs (u5 §9). */
export const SEARCH_DEBOUNCE_MS = 200;
/** Load the next page of hits when the list is this close to its end. */
const MORE_PX = 120;

type SearchData = InfiniteData<ListPage<SearchHit>>;

/**
 * The search palette (u5 §6.3, §9) in #modal while the store's modal is "search". Cmd-K, Ctrl-K
 * and "/" open it (lib/keyboard.ts), as does `openPalette()` from a search button. Each opening
 * mounts it afresh, so it starts empty.
 */
export function Palette(): ReactElement | null {
  const open = useUi((s) => s.modal === "search");
  return open ? <PaletteDialog /> : null;
}

/** The wall folders, the other top-level folders and the wall folders' children. */
function usePalFolders(): { folders: PalFolder[]; wall: Wall | null } {
  const wall = useWorkspace().data?.wall ?? null;
  const top = useFolders(null);
  // With no wall yet each of these is the top-level query again, which React Query shares.
  const kit = useFolders(wall?.brandKit ?? null);
  const media = useFolders(wall?.media ?? null);
  const ads = useFolders(wall?.ads ?? null);
  const rivals = useFolders(wall?.competitors ?? null);
  const boards = useFolders(wall?.moodboards ?? null);
  const rules = useFolders(wall?.rules ?? null);
  const children = wall
    ? [kit, media, ads, rivals, boards, rules].flatMap((r) => itemsOf(r.data))
    : [];
  return { folders: palFolders(wall, itemsOf(top.data), children), wall };
}

/** Leaves at once, as the prototype's pal-go does: the next page should not wait on the fade. */
const closeNow = (): void =>
  setUi({ modal: null, modalArg: null, closing: false });

const plainClick = (e: MouseEvent): boolean =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function PaletteDialog(): ReactElement | null {
  const closing = useUi((s) => s.closing);
  const host = usePortalHost("modal");
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useDialogFocus(box, { evenOnTouch: true, active: host !== null });

  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  const [sel, setSel] = useState(0);
  const q = text.trim();
  useEffect(() => {
    const t = setTimeout(() => setTerm(q), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [q]);

  // A new term is a new query key: React Query cancels the request for the old one.
  const res = useSearch(q ? term : "");
  // While the next answer comes, the last one stays on screen (u5 §9 "Searching").
  const [last, setLast] = useState<SearchData | undefined>(undefined);
  if (res.data !== undefined && res.data !== last) setLast(res.data);
  // A cleared field forgets them, so the next word does not show hits for an old one.
  else if (!q && last !== undefined) setLast(undefined);
  const fresh = q !== "" && q === term;
  const searching = q !== "" && (!fresh || res.isFetching);
  const failed = fresh && res.isError && res.data === undefined;
  const data = q ? (res.data ?? last) : undefined;

  const { folders, wall } = usePalFolders();
  const { groups } = palGroups(q, folders, failed ? [] : itemsOf(data), wall);
  const rows = groups.flatMap((g) => g.rows);
  const cur = Math.max(0, Math.min(sel, rows.length - 1));
  const on = rows[cur];
  const showList = !failed && rows.length > 0;
  const starts = groups.map((_, i) =>
    groups.slice(0, i).reduce((n, g) => n + g.rows.length, 0),
  );
  const said = countText({ q, rows, searching, failed });
  useEffect(() => {
    say(said);
  }, [said]);

  const more = (): void => {
    if (fresh && res.hasNextPage && !res.isFetchingNextPage)
      void res.fetchNextPage();
  };
  const go = (row: PalRow): void => {
    closeNow();
    router.push(row.href);
  };
  const reveal = (k: number): void => {
    const el = list.current;
    if (!el) return;
    if (k === 0) el.scrollTop = 0;
    else el.querySelector(`#pal-o${k}`)?.scrollIntoView({ block: "nearest" });
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!showList) return;
      e.preventDefault();
      const n = rows.length;
      const k = (cur + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      setSel(k);
      reveal(k);
      if (k === n - 1) more();
    } else if (e.key === "Enter") {
      if (!showList || !on) return;
      e.preventDefault();
      go(on);
    }
  };
  const clear = (): void => {
    setText("");
    setTerm("");
    setSel(0);
    field.current?.focus();
  };

  if (!host) return null;
  let body: ReactNode;
  if (failed) {
    body = (
      <Empty
        critter="lizard"
        role="status"
        title="Search isn’t working right now"
      >
        <Btn label="Try again" icon="sync" onClick={() => void res.refetch()} />
      </Empty>
    );
  } else if (!rows.length && searching) {
    body = (
      <div className="wait" role="status">
        <Eyes />
        <p>Searching…</p>
      </div>
    );
  } else if (!rows.length) {
    body = (
      <Empty
        critter="mouse-sniff"
        role="status"
        title={`Nothing matches “${q}”`}
      >
        <Btn label="Clear the search" icon="x" onClick={clear} />
      </Empty>
    );
  } else {
    const ql = q.toLowerCase();
    body = (
      <div
        ref={list}
        className="pal__list"
        id="pal-list"
        role="listbox"
        aria-label="Results"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - MORE_PX)
            more();
        }}
      >
        {groups.map((g, gi) => (
          <div
            key={g.key}
            className="pal__grp"
            role="group"
            aria-labelledby={`pal-g${gi}`}
          >
            <div className="pal__h" id={`pal-g${gi}`}>
              {g.title}
            </div>
            {g.rows.map((row, ri) => {
              const k = (starts[gi] ?? 0) + ri;
              return (
                <Row
                  key={row.key}
                  row={row}
                  k={k}
                  on={k === cur}
                  q={ql}
                  onHover={setSel}
                />
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  return createPortal(
    <div
      className={cx("pal-overlay", closing && "is-out")}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        ref={box}
        className="pal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pal-t"
      >
        <h2 className="sr" id="pal-t">
          Search the Warehouse
        </h2>
        <div className="pal__top">
          <label htmlFor="pal-in" className="pal__lbl">
            <Icon name="search" />
            <span className="sr">Search every folder and file</span>
          </label>
          <input
            ref={field}
            id="pal-in"
            type="search"
            role="combobox"
            aria-expanded={showList}
            aria-controls="pal-list"
            aria-autocomplete="list"
            aria-describedby="pal-count"
            aria-activedescendant={showList ? `pal-o${cur}` : undefined}
            placeholder={PLACEHOLDER}
            // The search route takes at most 500 characters.
            maxLength={500}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              // An emptied field drops the old term at once, not after the pause.
              if (!e.target.value.trim()) setTerm("");
              setSel(0);
              if (list.current) list.current.scrollTop = 0;
            }}
            onKeyDown={onKey}
            data-autofocus=""
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          {searching ? <Eyes /> : null}
          <IconBtn icon="x" label="Close" onClick={closeModal} />
        </div>
        <div id="pal-body" className="pal__main">
          <p className="sr" id="pal-count">
            {said}
          </p>
          {body}
        </div>
      </div>
    </div>,
    host,
  );
}

/** Text with its marks. */
function Marks({ segs }: { segs: readonly HlSegment[] }): ReactElement {
  return (
    <>{segs.map((s, i) => (s.mark ? <mark key={i}>{s.text}</mark> : s.text))}</>
  );
}

const titleOf = (hit: SearchHit): string => hit.title?.trim() || "Untitled";

function Row({
  row,
  k,
  on,
  q,
  onHover,
}: {
  row: PalRow;
  k: number;
  on: boolean;
  q: string;
  onHover: (k: number) => void;
}): ReactElement {
  let th: ReactElement;
  let name: string;
  let meta: ReactNode;
  let end: string | null = null;
  if (row.kind === "page") {
    th = <Icon name={row.page.icon} />;
    name = row.page.name;
    meta = row.page.meta;
  } else if (row.kind === "folder") {
    const f = row.folder;
    th = <Icon name={f.icon} />;
    name = f.name;
    meta = folderMeta(f);
    end = folderCount(f);
  } else {
    const hit = row.hit;
    name = titleOf(hit);
    th = (
      <Thumb kind={thumbKind(hit)} name={name} img={hit.previewUrl ?? null} />
    );
    const snip = snippetSegments(hit.snippet, q);
    meta = (
      <>
        {kindLabel(hit)}
        {snip.length ? (
          <>
            {" · "}
            <Marks segs={snip} />
          </>
        ) : null}
        {hit.page != null ? ` · Page ${hit.page}` : null}
      </>
    );
  }
  return (
    <Link
      href={row.href}
      prefetch={false}
      id={`pal-o${k}`}
      className={cx("pal__row", on && "is-on")}
      role="option"
      aria-selected={on}
      tabIndex={-1}
      onMouseMove={() => onHover(k)}
      onClick={(e) => {
        if (plainClick(e)) closeNow();
      }}
    >
      <span className="pal__th">{th}</span>
      <span className="pal__text">
        <span className="pal__n">
          <Marks segs={hl(name, q)} />
        </span>
        {meta ? <span className="pal__m">{meta}</span> : null}
      </span>
      {end ? <span className="pal__end">{end}</span> : null}
    </Link>
  );
}
