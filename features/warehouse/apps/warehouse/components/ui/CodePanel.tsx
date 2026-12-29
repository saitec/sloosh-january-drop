"use client";

import { useEffect, useState, type ReactElement } from "react";
import { saveText } from "@/lib/dom";
import { say } from "@/lib/live";
import { IconBtn } from "./Btn";
import { Continue } from "./Continue";
import { COPIED_MS, copyText } from "./CopyRow";
import { Segs } from "./Segs";

export interface CodeFile {
  id: string;
  /** The tab. */
  name: string;
  /** What it is called when it is saved. */
  file: string;
  text: string;
  /** The chat "Continue with Claude" starts from this file. */
  ask: string;
}

const HEX = /(#[0-9a-f]{6})\b/i;

/** One line of the file, with a dot of the colour it names. */
function Line({ text }: { text: string }): ReactElement {
  const hex = HEX.exec(text)?.[1];
  return (
    <span className="code__l" data-h={text.startsWith("#") || undefined}>
      {hex ? <i style={{ background: hex }} /> : null}
      {text || " "}
      {"\n"}
    </span>
  );
}

/** Files to take away: the brand's design files. */
export function CodePanel({
  label,
  files,
}: {
  label: string;
  files: readonly CodeFile[];
}): ReactElement | null {
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), COPIED_MS);
    return () => clearTimeout(t);
  }, [done]);
  const now = files.find((f) => f.id === picked) ?? files[0];
  if (!now) return null;
  const copy = async (): Promise<void> => {
    const ok = await copyText(now.text);
    setDone(ok);
    say(ok ? `Copied ${now.file}` : `Couldn’t copy ${now.file}`);
  };
  return (
    <section className="code" aria-label={label}>
      <div className="code__top">
        <Segs
          label={label}
          items={files}
          value={now.id}
          onChange={(id) => {
            setPicked(id);
            setDone(false);
          }}
        />
        <span className="grow" />
        <IconBtn
          icon="download"
          label={`Download ${now.file}`}
          onClick={() => saveText(now.file, now.text)}
        />
        <IconBtn
          icon={done ? "tick" : "copy"}
          label={done ? "Copied" : `Copy ${now.file}`}
          onClick={() => void copy()}
        />
      </div>
      <pre key={now.id} className="code__text" tabIndex={0}>
        <code>
          {now.text
            .trimEnd()
            .split("\n")
            .map((l, i) => (
              <Line key={i} text={l} />
            ))}
        </code>
      </pre>
      <Continue ask={now.ask} kind="primary" size="lg" up />
    </section>
  );
}
