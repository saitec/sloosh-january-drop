import type { CSSProperties, ReactElement } from "react";
import type { ConnectApp } from "./connect-steps";
import { Icon } from "./Icon";

/** The picture files in public/brand/apps. `mono` ones take the colour of the text around them. */
const FILES: Partial<Record<ConnectApp, { file: string; mono?: boolean }>> = {
  muse: { file: "muse.svg" },
  grok: { file: "grok.svg", mono: true },
  instinct: { file: "instinct.svg", mono: true },
  codex: { file: "codex.webp" },
  cursor: { file: "cursor.webp" },
  vscode: { file: "vscode.webp" },
  gemini: { file: "gemini.svg", mono: true },
  windsurf: { file: "windsurf.svg", mono: true },
  lmstudio: { file: "lmstudio.svg", mono: true },
};

/** An agent's own mark. */
export function AppMark({ app }: { app: ConnectApp }): ReactElement {
  const f = FILES[app];
  if (!f)
    return (
      <Icon
        name={
          app === "other"
            ? "plug"
            : app === "chatgpt"
              ? "m-chatgpt"
              : "m-claude"
        }
      />
    );
  const src = `/brand/apps/${f.file}`;
  return f.mono ? (
    <i
      className="mark mark--mono"
      data-app={app}
      style={{ "--mark": `url("${src}")` } as CSSProperties}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- a tiny fixed-size mark
    <img
      className="mark mark--pale"
      data-app={app}
      src={src}
      alt=""
      decoding="async"
    />
  );
}
