import { afterEach, describe, expect, it, mock } from "bun:test";
import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from "@testing-library/react";
import { itemOfDoc, itemOfRef } from "@/components/folder/files";
import type { Doc, RefItem } from "@/lib/contract";
import { getUi, resetUi } from "@/lib/store";
import { DrawerState, DrawerView, type DrawerViewProps } from "./DrawerView";
import { metaRows } from "./logic";

const ref: RefItem = {
  id: "ref_7",
  folderId: "f_images",
  title: "Northwind Apparel parka",
  mediaType: "image",
  mime: "image/png",
  size: 512_000,
  approval: "approved",
  role: "reference",
  tags: ["winter", "no-ai"],
  aiUse: "forbidden",
  noAi: true,
  previewUrl: "https://cdn.example/parka.png",
  createdAt: "2026-12-15T09:00:00.000Z",
  createdBy: "user_lena",
  revision: 1,
};

const doc: Doc = {
  id: "doc_7",
  kind: "rule",
  title: "Tone",
  description: null,
  descriptionVersion: null,
  descriptionStale: false,
  body: "# Tone\n## Do\n- Say **plain** things\nUse `Harbor Home` <b>as is</b>",
  version: 3,
  folderId: "f_rules",
  tags: [],
  readFirst: false,
  noAi: false,
  updatedAt: "2026-12-15T09:00:00.000Z",
};

const noop = () => undefined;

/** What the foot's buttons are called, in order; an icon button by its aria-label. */
const footNames = (root: HTMLElement): (string | null)[] =>
  [
    ...root.querySelectorAll(
      '[role=group][aria-label="Actions for this file"] button',
    ),
  ].map((b) => b.getAttribute("aria-label") ?? b.textContent);

const markTrigger = (root: HTMLElement): HTMLButtonElement => {
  const b = root.querySelector<HTMLButtonElement>(
    'button[aria-haspopup="menu"][aria-label^="Mark: "]',
  );
  if (!b) throw new Error("no Mark button");
  return b;
};

const markItems = (root: HTMLElement): HTMLButtonElement[] => [
  ...root.querySelectorAll<HTMLButtonElement>(
    '[role=menu][aria-label="Mark"] [role^=menuitem]',
  ),
];

function props(
  over: Partial<DrawerViewProps> & Pick<DrawerViewProps, "item">,
): DrawerViewProps {
  return {
    rows: metaRows(
      over.item,
      "Media",
      over.item.noAi ? "Not sent: No AI use" : "Read in full",
    ),
    pos: "2 of 5",
    canPrev: true,
    canNext: false,
    busy: false,
    onStep: noop,
    onClose: noop,
    onRename: noop,
    onMove: noop,
    onCopyLink: noop,
    onDelete: noop,
    onMain: noop,
    ...over,
  };
}

afterEach(() => {
  cleanup();
  resetUi();
});

describe("DrawerView", () => {
  it("shows a ref's picture, name, tags, note, details and actions", () => {
    const { container, getByRole, getByText, queryByRole } = render(
      <DrawerView {...props({ item: itemOfRef(ref, "images") })} />,
    );
    const aside = container.querySelector("aside.drawer");
    expect(aside?.getAttribute("aria-label")).toBe("File details");
    expect(container.querySelector(".drawer__bar .num")?.textContent).toBe(
      "2 of 5",
    );
    expect(
      getByRole("button", { name: "Previous file" }).hasAttribute("disabled"),
    ).toBe(false);
    expect(
      getByRole("button", { name: "Next file" }).hasAttribute("disabled"),
    ).toBe(true);
    const pic = container.querySelector(".drawer__pic.drawer__pic--image img");
    expect(pic?.getAttribute("src")).toBe("https://cdn.example/parka.png");
    expect(container.querySelector(".drawer__name h2")?.textContent).toBe(
      "Northwind Apparel parka",
    );
    const tags = [...container.querySelectorAll(".tags .sl-chip")].map(
      (t) => t.textContent,
    );
    expect(tags).toEqual(["winter", "No AI use"]);
    expect(container.querySelector(".note")?.textContent).toBe(
      "For people only. AI sees its name but never opens it.",
    );
    expect(container.querySelector(".doc")).toBeNull();
    expect(getByText("Not sent: No AI use")).toBeTruthy();
    // A member sees the note, never the switch; a ref has no description.
    expect(container.querySelector("[role=switch]")).toBeNull();
    expect(queryByRole("button", { name: "Edit description" })).toBeNull();
    expect(getByText("500 KB")).toBeTruthy();
    expect(footNames(container)).toEqual([
      "Download",
      "Copy link",
      "Move",
      "Delete",
    ]);
    expect(getByRole("button", { name: "Delete" }).className).toContain(
      "is-danger",
    );
    expect(getByRole("button", { name: "Download" }).className).toContain(
      "sl-btn--primary",
    );
  });

  it("shows a doc's text as safe Markdown, with no picture", () => {
    const { container, queryByText } = render(
      <DrawerView {...props({ item: itemOfDoc(doc, "playbook") })} />,
    );
    expect(container.querySelector(".drawer__pic")).toBeNull();
    const body = container.querySelector(".doc");
    expect(body?.querySelector("h3")?.textContent).toBe("Tone");
    expect(body?.querySelector("h4")?.textContent).toBe("Do");
    expect(body?.querySelector("p.li b")?.textContent).toBe("plain");
    expect(body?.querySelector("code")?.textContent).toBe("Harbor Home");
    // Raw HTML in a doc is text, never markup.
    expect(body?.querySelector("p:last-child b")).toBeNull();
    expect(body?.textContent).toContain("<b>as is</b>");
    expect(container.querySelector(".note")).toBeNull();
    expect(container.querySelector(".tags")).toBeNull();
    expect(queryByText("Read in full")).toBeTruthy();
  });

  it("gives an owner the No AI use switch", () => {
    const set = mock((_on: boolean) => undefined);
    const { container, getByRole, rerender } = render(
      <DrawerView
        {...props({
          item: itemOfRef(ref, "images"),
          canSetNoAi: true,
          onSetNoAi: set,
        })}
      />,
    );
    const sw = getByRole("switch", { name: /^No AI use/ });
    expect(sw.getAttribute("aria-checked")).toBe("true");
    expect(sw.hasAttribute("disabled")).toBe(false);
    fireEvent.click(sw);
    expect(set).toHaveBeenCalledWith(false);

    // Without the switch to show for: a plain file is off and can be marked.
    rerender(
      <DrawerView
        {...props({
          item: itemOfRef(
            { ...ref, tags: [], noAi: false, aiUse: "unknown" },
            "images",
          ),
          canSetNoAi: true,
          onSetNoAi: set,
        })}
      />,
    );
    const off = getByRole("switch", { name: /^No AI use/ });
    expect(off.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(off);
    expect(set).toHaveBeenLastCalledWith(true);
    expect(container.querySelector(".note")).toBeNull();
  });

  it("gives an owner the Mark menu, with the current mark ticked", () => {
    const onMark = mock((_: unknown) => undefined);
    const { container, rerender } = render(
      <DrawerView
        {...props({
          item: itemOfRef(ref, "images"),
          canMark: true,
          onMark,
        })}
      />,
    );
    const trigger = markTrigger(container);
    expect(trigger.getAttribute("aria-label")).toBe("Mark: No mark");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("[role=menu]")).toBeNull();

    fireEvent.click(trigger);
    const items = markItems(container);
    expect(items.map((b) => b.textContent?.trim())).toEqual([
      "Mark as a good example",
      "Mark as a bad example",
      "Mark as a winner",
      "Clear the mark",
    ]);
    expect(items.map((b) => b.getAttribute("aria-checked"))).toEqual([
      "false",
      "false",
      "false",
      null,
    ]);
    // Nothing to clear yet.
    expect(items[3]?.disabled).toBe(true);
    fireEvent.click(items[2] as HTMLButtonElement);
    expect(onMark).toHaveBeenCalledWith("winner");
    // Picking closes the menu.
    expect(container.querySelector("[role=menu]")).toBeNull();

    // A winner: its item is ticked, and Clear the mark sends null.
    rerender(
      <DrawerView
        {...props({
          item: itemOfRef(
            {
              ...ref,
              role: "good",
              tags: ["ss27", "winner", "tier:winner", "started:2026-11-01"],
            },
            "images",
          ),
          canMark: true,
          onMark,
        })}
      />,
    );
    const winner = markTrigger(container);
    expect(winner.getAttribute("aria-label")).toBe("Mark: Winner");
    fireEvent.click(winner);
    const ticked = markItems(container);
    expect(ticked.map((b) => b.getAttribute("aria-checked"))).toEqual([
      "false",
      "false",
      "true",
      null,
    ]);
    expect(ticked[3]?.disabled).toBe(false);
    fireEvent.click(ticked[3] as HTMLButtonElement);
    expect(onMark).toHaveBeenLastCalledWith(null);
    // The mark and research's tags are not chips; the brand's own tag is.
    expect(
      [...container.querySelectorAll(".tags .sl-chip")].map(
        (b) => b.textContent,
      ),
    ).toEqual(["ss27"]);
  });

  it("closes the Mark menu when the drawer steps to another file", () => {
    const { container, rerender } = render(
      <DrawerView
        {...props({
          item: itemOfRef(ref, "images"),
          canMark: true,
          onMark: noop,
        })}
      />,
    );
    fireEvent.click(markTrigger(container));
    expect(getUi().menu).toBe("drawer:mark");
    act(() =>
      rerender(
        <DrawerView
          {...props({
            item: itemOfRef({ ...ref, id: "ref_8" }, "images"),
            canMark: true,
            onMark: noop,
          })}
        />,
      ),
    );
    expect(getUi().menu).toBeNull();
    expect(container.querySelector("[role=menu]")).toBeNull();

    // Stepping to a doc takes the Mark row away, and its menu with it.
    fireEvent.click(markTrigger(container));
    expect(getUi().menu).toBe("drawer:mark");
    act(() =>
      rerender(
        <DrawerView
          {...props({
            item: itemOfDoc(doc, "rules"),
            canMark: true,
            onMark: noop,
          })}
        />,
      ),
    );
    expect(getUi().menu).toBeNull();
  });

  it("shows a member the mark as a badge, with no menu", () => {
    const { container, queryByText, rerender } = render(
      <DrawerView
        {...props({
          item: itemOfRef({ ...ref, role: "good", tags: ["winner"] }, "images"),
        })}
      />,
    );
    expect(queryByText("Mark")?.nextElementSibling?.textContent).toBe("Winner");
    expect(container.querySelector('[aria-haspopup="menu"]')).toBeNull();

    // A research rank alone is no mark: no bar.
    rerender(
      <DrawerView
        {...props({
          item: itemOfRef(
            { ...ref, role: "reference", tags: ["tier:winner"] },
            "images",
          ),
        })}
      />,
    );
    expect(queryByText("Mark")).toBeNull();

    // A doc has no mark.
    rerender(
      <DrawerView
        {...props({
          item: itemOfDoc(doc, "rules"),
          canMark: true,
          onMark: noop,
        })}
      />,
    );
    expect(queryByText("Mark")).toBeNull();
    expect(container.querySelector('[aria-haspopup="menu"]')).toBeNull();
  });

  it("keeps the switch on when the licence forbids AI use", () => {
    const { getByRole } = render(
      <DrawerView
        {...props({
          item: itemOfRef({ ...ref, tags: ["winter"] }, "images"),
          canSetNoAi: true,
          onSetNoAi: noop,
        })}
      />,
    );
    const sw = getByRole("switch", { name: /^No AI use/ });
    expect(sw.getAttribute("aria-checked")).toBe("true");
    expect(sw.hasAttribute("disabled")).toBe(true);
    expect(sw.parentElement?.querySelector("small")?.textContent).toBe(
      "Its licence keeps it from AI use.",
    );
  });

  it("lets an editor write a doc's description, checked the way memory-service checks it", async () => {
    const saved: (string | null)[] = [];
    const onSave = mock((text: string | null) => {
      saved.push(text);
      return Promise.resolve(true);
    });
    const { container, getByRole } = render(
      <DrawerView
        {...props({
          item: itemOfDoc(doc, "playbook"),
          description: null,
          onSaveDescription: onSave,
        })}
      />,
    );
    expect(container.querySelector(".desc p")?.textContent).toBe(
      "No description yet.",
    );
    fireEvent.click(getByRole("button", { name: "Edit description" }));
    const field = container.querySelector<HTMLInputElement>("#in-desc");
    expect(field).not.toBeNull();
    expect(getByRole("textbox").id).toBe("in-desc");
    expect(container.querySelector('label[for="in-desc"]')?.textContent).toBe(
      "What the AI reads about this file",
    );
    expect(field?.maxLength).toBe(200);
    expect(document.activeElement).toBe(field);

    fireEvent.change(field as HTMLInputElement, {
      target: { value: "Use <b>bold</b>" },
    });
    fireEvent.click(getByRole("button", { name: "Save" }));
    expect(container.textContent).toContain(
      "Use one plain line, without < or >.",
    );
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(field as HTMLInputElement, {
      target: { value: "  Tone rules for Harbor Home  " },
    });
    fireEvent.click(getByRole("button", { name: "Save" }));
    await waitFor(() => expect(container.querySelector("#in-desc")).toBeNull());
    expect(saved).toEqual(["Tone rules for Harbor Home"]);

    // An empty line clears it.
    fireEvent.click(getByRole("button", { name: "Edit description" }));
    fireEvent.change(container.querySelector("#in-desc") as HTMLInputElement, {
      target: { value: "   " },
    });
    fireEvent.click(getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(saved).toEqual(["Tone rules for Harbor Home", null]),
    );
  });

  it("flags an old description, keeps the field open when the save fails, and Cancel drops the draft", async () => {
    const onSave = mock((_t: string | null) => Promise.resolve(false));
    const { container, getByRole } = render(
      <DrawerView
        {...props({
          item: itemOfDoc(doc, "playbook"),
          description: "Tone for Juniper Kids",
          descriptionStale: true,
          onSaveDescription: onSave,
        })}
      />,
    );
    expect(container.querySelector(".desc p")?.textContent).toBe(
      "Tone for Juniper Kids (written for an older version)",
    );
    fireEvent.click(getByRole("button", { name: "Edit description" }));
    const field = container.querySelector<HTMLInputElement>("#in-desc");
    expect(field?.value).toBe("Tone for Juniper Kids");
    fireEvent.click(getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(container.querySelector("#in-desc")).not.toBeNull();
    fireEvent.click(getByRole("button", { name: "Cancel" }));
    expect(container.querySelector("#in-desc")).toBeNull();
    expect(container.querySelector(".desc p")?.textContent).toBe(
      "Tone for Juniper Kids (written for an older version)",
    );
  });

  it("calls back for each action", () => {
    const calls: string[] = [];
    const on = (name: string) => () => {
      calls.push(name);
    };
    const step = mock((dir: 1 | -1) => {
      calls.push(`step ${dir}`);
    });
    const { getByRole } = render(
      <DrawerView
        {...props({
          item: itemOfRef(ref, "images"),
          canNext: true,
          onStep: step,
          onClose: on("close"),
          onRename: on("rename"),
          onMove: on("move"),
          onCopyLink: on("copy"),
          onDelete: on("delete"),
          onMain: on("main"),
        })}
      />,
    );
    for (const name of [
      "Previous file",
      "Next file",
      "Rename",
      "Move",
      "Copy link",
      "Delete",
      "Download",
      "Close",
    ])
      fireEvent.click(getByRole("button", { name }));
    expect(calls).toEqual([
      "step -1",
      "step 1",
      "rename",
      "move",
      "copy",
      "delete",
      "main",
      "close",
    ]);
  });

  it("leads a rule's actions with Edit when it can be edited", () => {
    const onEdit = mock(noop);
    const item = itemOfDoc(doc, "playbook");
    const { container, getByRole, rerender } = render(
      <DrawerView {...props({ item, onEdit })} />,
    );
    const labels = () => footNames(container);
    expect(labels()).toEqual([
      "Edit",
      "Copy link",
      "Download",
      "Move",
      "Delete",
    ]);
    const edit = getByRole("button", { name: "Edit" });
    expect(edit.className).toContain("sl-btn--primary");
    expect(edit.querySelector("[data-icon=pencil]")).toBeTruthy();
    expect(getByRole("button", { name: "Download" }).className).not.toContain(
      "sl-btn--primary",
    );
    fireEvent.click(edit);
    expect(onEdit).toHaveBeenCalledTimes(1);

    // A write is running: Edit waits too.
    rerender(<DrawerView {...props({ item, onEdit, busy: true })} />);
    expect(getByRole("button", { name: "Edit" }).hasAttribute("disabled")).toBe(
      true,
    );

    // Without onEdit (a member on a protected rule) there is no Edit.
    rerender(<DrawerView {...props({ item })} />);
    expect(labels()).toEqual(["Download", "Copy link", "Move", "Delete"]);
    expect(getByRole("button", { name: "Download" }).className).toContain(
      "sl-btn--primary",
    );
  });

  it("hides Move and Delete when they are not passed: a member on a protected doc", () => {
    const item = itemOfDoc({ ...doc, protected: true }, "playbook");
    const { container, getByRole } = render(
      <DrawerView
        {...props({ item, onMove: undefined, onDelete: undefined })}
      />,
    );
    expect(footNames(container)).toEqual(["Download", "Copy link"]);
    // Rename stays: titles stay open to every editor.
    expect(getByRole("button", { name: "Rename" })).toBeTruthy();
  });

  it("opens a saved link's site", () => {
    const link = itemOfDoc(
      {
        ...doc,
        kind: "note",
        title: null,
        body: "harborhome.com/linen",
        tags: ["link"],
      },
      "inspiration",
    );
    const { container, getByRole } = render(
      <DrawerView {...props({ item: link })} />,
    );
    expect(
      container.querySelector(".drawer__pic--link .th--link b")?.textContent,
    ).toBe("harborhome.com/linen");
    expect(getByRole("button", { name: "Open the site" })).toBeTruthy();
    expect(container.querySelector(".tags")).toBeNull();
  });
});

describe("DrawerState", () => {
  it("says the file is gone and offers a way back", () => {
    const back = mock(noop);
    const { getByRole, getByText, queryByRole } = render(
      <DrawerState
        title="This file is gone"
        text="It may have been deleted or moved."
        action="Back to the folder"
        icon="left"
        critter="cat-yawn"
        onAction={back}
        onClose={noop}
      />,
    );
    expect(getByText("This file is gone")).toBeTruthy();
    expect(queryByRole("button", { name: "Next file" })).toBeNull();
    fireEvent.click(getByRole("button", { name: "Back to the folder" }));
    expect(back).toHaveBeenCalledTimes(1);
  });
});
