import { afterEach, describe, expect, it } from "bun:test";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { getUi, openMenu, resetUi, showToast } from "@/lib/store";
import { Btn, IconBtn } from "./Btn";
import { ConnectBody } from "./ConnectBody";
import {
  CONNECT_APP_IDS,
  CONNECT_APPS,
  type ConnectApp,
} from "./connect-steps";
import { Field } from "./Field";
import { FolderArt } from "./FolderArt";
import { Icon } from "./Icon";
import { Menu, MenuItem, RadioMenu } from "./Menu";
import { ModalFrame } from "./ModalFrame";
import { Segs } from "./Segs";
import { Thumb } from "./Thumb";
import { ToastHost } from "./ToastHost";

afterEach(() => {
  cleanup();
  act(() => resetUi());
  document.getElementById("modal")?.remove();
});

describe("Btn and Icon", () => {
  it("renders a real button, icon first, with its kind and size", () => {
    const { container } = render(
      <Btn label="Upload" kind="primary" size="sm" icon="upload" />,
    );
    const b = container.querySelector("button");
    expect(b?.className).toBe("sl-btn sl-btn--primary sl-btn--28");
    expect(b?.getAttribute("type")).toBe("button");
    expect(b?.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(b?.querySelector("span")?.textContent).toBe("Upload");
  });
  it("swaps its icon for the loader while loading", () => {
    const { container } = render(<Btn label="Save" icon="tick" loading />);
    const b = container.querySelector("button");
    expect(b?.getAttribute("aria-busy")).toBe("true");
    expect(
      [...(b?.querySelectorAll("svg") ?? [])].map((x) =>
        x.getAttribute("data-icon"),
      ),
    ).toEqual(["loader"]);
  });
  it("gives an icon button its label", () => {
    const { getByRole } = render(<IconBtn icon="more" label="More" />);
    const b = getByRole("button", { name: "More" });
    expect(b.getAttribute("title")).toBe("More");
    expect(b.querySelector("svg")).not.toBeNull();
  });
  it("renders nothing for an unknown icon", () => {
    const { container } = render(<Icon name="nope" />);
    expect(container.innerHTML).toBe("");
  });
  it("gives each Instagram mark its own gradient id", () => {
    const { container } = render(
      <>
        <Icon name="m-instagram" />
        <Icon name="m-instagram" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("Field", () => {
  it("links the label, the error and Enter", () => {
    let value = "";
    let entered = 0;
    const { getByLabelText, getByRole } = render(
      <Field
        id="brand"
        label="Brand name"
        value=""
        onChange={(v) => (value = v)}
        error="Enter a name."
        onEnter={() => (entered += 1)}
      />,
    );
    const input = getByLabelText("Brand name");
    expect(input.id).toBe("in-brand");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe("note-brand");
    expect(getByRole("alert").textContent).toBe("Enter a name.");
    fireEvent.change(input, { target: { value: "Juniper Kids" } });
    expect(value).toBe("Juniper Kids");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(entered).toBe(1);
  });
});

describe("Segs", () => {
  it("marks the open tab and reports a pick", () => {
    let picked = "";
    const { getAllByRole } = render(
      <Segs
        label="Show"
        items={[
          { id: "all", name: "All", count: 4 },
          { id: "video", name: "Videos" },
        ]}
        value="all"
        onChange={(id) => (picked = id)}
      />,
    );
    const tabs = getAllByRole("tab");
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
    ]);
    expect(tabs[0]?.querySelector(".tab__n")?.textContent).toBe("4");
    const second = tabs[1];
    if (second) fireEvent.click(second);
    expect(picked).toBe("video");
  });
});

describe("Menu", () => {
  it("focuses its first item and picks a radio", () => {
    act(() => openMenu("sort"));
    let picked = "";
    const { getAllByRole } = render(
      <Menu label="Sort">
        <MenuItem label="Rename" icon="edit" />
        <RadioMenu
          items={[
            { id: "recent", name: "Newest" },
            { id: "name", name: "Name" },
          ]}
          value="recent"
          onPick={(id) => (picked = id)}
        />
      </Menu>,
    );
    expect(document.activeElement?.textContent).toBe("Rename");
    const radios = getAllByRole("menuitemradio");
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
    ]);
    const nameItem = radios[1];
    if (nameItem) fireEvent.click(nameItem);
    expect(picked).toBe("name");
    expect(getUi().menu).toBeNull();
  });
});

describe("ModalFrame", () => {
  it("portals into #modal with the dialog markup", () => {
    const host = document.createElement("div");
    host.id = "modal";
    document.body.append(host);
    render(
      <ModalFrame
        title="Rename"
        sub="Harbor Home"
        footer={<Btn label="Save" icon="tick" />}
      />,
    );
    const dialog = host.querySelector("[role=dialog]");
    expect(dialog?.getAttribute("role")).toBe("dialog");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.getAttribute("aria-labelledby")).toBe("mt");
    expect(host.querySelector("#mt")?.textContent).toBe("Rename");
    expect(dialog?.querySelector("header p")?.textContent).toBe("Harbor Home");
    expect(dialog?.querySelector("footer button")?.textContent).toBe("Save");
  });
});

describe("ToastHost", () => {
  it("shows the toast and runs its action", () => {
    let undone = 0;
    const { getByRole } = render(<ToastHost />);
    act(() => {
      showToast({
        text: "Moved to Trash",
        action: { label: "Undo", run: () => (undone += 1) },
      });
    });
    expect(getByRole("status").textContent).toContain("Moved to Trash");
    fireEvent.click(getByRole("button", { name: "Undo" }));
    expect(undone).toBe(1);
    expect(getByRole("status").className).toContain("is-leaving");
  });
});

describe("Thumb", () => {
  it("draws each kind its own way", () => {
    const cls = (el: ReturnType<typeof Thumb>) =>
      render(el).container.firstElementChild?.className;
    expect(cls(<Thumb kind="image" name="a.png" img="/x.png" />)).toBe(
      "th th--pic",
    );
    expect(cls(<Thumb kind="image" name="a.png" />)).toBe("th th--blank");
    expect(cls(<Thumb kind="audio" name="a.mp3" />)).toBe("th th--audio");
    expect(cls(<Thumb kind="doc" name="Voice" text={"# Voice\nWarm"} />)).toBe(
      "th th--doc",
    );
    // A moodboard is a folder with its pictures in it.
    const board = render(
      <Thumb
        kind="board"
        name="Mood"
        board={[{ src: "/a.png" }, { link: true }]}
      />,
    ).container;
    expect(
      [...board.querySelectorAll("img")].map((x) => x.getAttribute("src")),
    ).toEqual(["/a.png"]);
  });
  it("draws the guide cover (app.js:482) when a doc has one", () => {
    const { container } = render(
      <Thumb
        kind="doc"
        name="DESIGN.md"
        text={"---\nname: Juniper Kids\n---"}
        guide={{ word: "juniper", ground: "#2E5E4E", ink: "#F6F1E7" }}
      />,
    );
    const paper = container.querySelector(".th.th--doc > .th__paper");
    expect(paper?.className).toBe("th__paper th__paper--brand");
    expect(paper?.querySelector("b.th__word")?.textContent).toBe("juniper");
    expect(paper?.querySelector("span")?.textContent).toBe("Brand guidelines");
    const style = (paper as HTMLElement | null)?.style;
    expect(style?.background.toLowerCase()).toContain("#2e5e4e");
    expect(style?.color.toLowerCase()).toContain("#f6f1e7");
  });
});

describe("FolderArt", () => {
  const prints = (el: ReturnType<typeof FolderArt>) => [
    ...render(el).container.querySelectorAll(".print"),
  ];
  it("shows three pictures at most, with the first one in front", () => {
    const shown = prints(
      <FolderArt pics={["/a.png", "/b.png", "/c.png", "/d.png"]} />,
    );
    // The last one drawn is the front one.
    expect(
      shown.map((p) => p.querySelector("img")?.getAttribute("src")),
    ).toEqual(["/c.png", "/b.png", "/a.png"]);
  });
  it("shows one outline for an empty folder", () => {
    const shown = prints(<FolderArt pics={[]} empty />);
    expect(shown.map((p) => p.className)).toEqual(["print print--empty"]);
  });
  it("holds the place with blank prints while the pictures come", () => {
    const shown = prints(<FolderArt pics={[]} waiting />);
    expect(shown.map((p) => [p.className, p.innerHTML])).toEqual([
      ["print", ""],
      ["print", ""],
      ["print", ""],
    ]);
  });
});

describe("ConnectBody", () => {
  it("walks the check states", () => {
    let checks = 0;
    const props = {
      app: "claude" as const,
      onApp: () => undefined,
      connected: [] as const,
      onCheck: () => (checks += 1),
      url: "https://mcp.example.test/mcp",
    };
    const { getByRole, rerender } = render(
      <ConnectBody {...props} state="idle" />,
    );
    fireEvent.click(getByRole("button", { name: "Check the connection" }));
    expect(checks).toBe(1);
    rerender(<ConnectBody {...props} state="fail" />);
    expect(getByRole("status").textContent).toContain(
      "We can’t see Claude yet.",
    );
    expect(getByRole("button", { name: "Check again" })).toBeDefined();
    rerender(
      <ConnectBody
        {...props}
        app="chatgpt"
        state="ok"
        connected={["chatgpt"]}
        inModal
        onDone={() => undefined}
      />,
    );
    expect(getByRole("status").textContent).toContain("ChatGPT is connected");
    expect(getByRole("button", { name: "Done" })).toBeDefined();
    expect(getByRole("img", { name: "connected" })).toBeDefined();
  });

  const LINK = "https://mcp.example.test/mcp";
  const body = (app: ConnectApp, url = LINK) =>
    render(
      <ConnectBody
        app={app}
        onApp={() => undefined}
        connected={[]}
        state="idle"
        onCheck={() => undefined}
        url={url}
      />,
    );
  const codes = (root: HTMLElement) =>
    Array.from(root.querySelectorAll(".copyrow code")).map(
      (c) => c.textContent,
    );

  it("shows every agent as a tab, in order, with its mark", () => {
    const picked: ConnectApp[] = [];
    const { getAllByRole } = render(
      <ConnectBody
        app="cursor"
        onApp={(a) => picked.push(a)}
        connected={["claude-code"]}
        state="idle"
        onCheck={() => undefined}
        url={LINK}
      />,
    );
    const tabs = getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(Object.values(CONNECT_APPS));
    const which = (test: (t: HTMLElement) => boolean) =>
      CONNECT_APP_IDS.filter((_, i) => test(tabs[i] as HTMLElement));
    expect(which((t) => t.getAttribute("aria-selected") === "true")).toEqual([
      "cursor",
    ]);
    expect(which((t) => t.querySelector(".mark, svg") === null)).toEqual([]);
    expect(
      which((t) => t.querySelector("[aria-label=connected]") !== null),
    ).toEqual(["claude-code"]);
    fireEvent.click(tabs.at(-1) as HTMLElement);
    expect(picked).toEqual(["other"]);
  });

  it("offers one click only where the agent has a link for it", () => {
    const { container } = body("claude");
    const one = container.querySelector<HTMLAnchorElement>("a.conn__one");
    expect(one?.textContent).toBe("Add to Claude");
    expect(one?.target).toBe("_blank");
    cleanup();
    expect(body("muse").container.querySelector("a.conn__one")).toBeNull();
    cleanup();
    expect(
      body("claude", "").container.querySelector("a.conn__one"),
    ).toBeNull();
  });

  it("gives each app its own steps", () => {
    const claude = body("claude");
    expect(codes(claude.container)).toEqual([LINK]);
    expect(claude.container.textContent).toContain(
      "In Claude, open Customize › Connectors › Add custom connector",
    );
    expect(claude.container.textContent).toContain(
      "Paste the link and sign in.",
    );
    cleanup();

    const code = body("claude-code");
    expect(code.container.textContent).toContain("Run this in your terminal");
    expect(codes(code.container)).toEqual([
      `claude mcp add --transport http sloosh ${LINK}`,
    ]);
    expect(code.container.textContent).toContain(
      "In Claude Code, run /mcp, pick sloosh and sign in.",
    );
    expect(code.container.textContent).not.toContain("Paste the link");
    cleanup();

    const cursor = body("cursor");
    expect(codes(cursor.container)).toEqual([
      `{"mcpServers":{"sloosh":{"url":"${LINK}"}}}`,
    ]);
    cleanup();

    const codex = body("codex");
    expect(codex.container.textContent).toContain("Run these in your terminal");
    expect(codes(codex.container)).toEqual([
      `codex mcp add sloosh --url ${LINK}`,
      "codex mcp login sloosh --scopes spacelab:read,spacelab:author,spacelab:execute,user:org:read,offline_access",
    ]);
    expect(codex.container.textContent).toContain(
      "Sign in when the browser opens, then pick your brand.",
    );
    // A long command is cut to one line; hover shows it whole.
    expect(
      [...codex.container.querySelectorAll(".copyrow")].map((b) =>
        b.getAttribute("title"),
      ),
    ).toEqual(codes(codex.container));
    expect(codex.container.textContent?.toLowerCase()).not.toContain(
      "warehouse",
    );
  });

  it("shows a plain error and no command when there is no link", () => {
    const { container, getByRole } = body("codex", "");
    expect(container.querySelector(".copyrow")).toBeNull();
    expect(getByRole("alert").textContent).toBe(
      "We can’t show the connector link right now. Try again later.",
    );
    // The check button stays, so a person can still check a connection.
    expect(getByRole("button", { name: "Check the connection" })).toBeDefined();
  });
});
