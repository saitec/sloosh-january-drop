"use client";

import { useState, type ReactElement } from "react";
import { useBoardPics } from "@/components/folder/data";
import { AppMark } from "@/components/ui/AppMark";
import { Btn } from "@/components/ui/Btn";
import {
  CONNECT_APP_IDS,
  CONNECT_APPS,
  type ConnectApp,
} from "@/components/ui/connect-steps";
import { useContinue } from "@/components/ui/Continue";
import { FolderArt } from "@/components/ui/FolderArt";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ModalFrame } from "@/components/ui/ModalFrame";
import { cx } from "@/lib/dom";
import { useKit, useMe, useWorkspace } from "@/lib/hooks";
import { closeModal } from "@/lib/store";
import { openConnect } from "./subject";

// "How it works": the whole product as three small pictures of itself. Put the brand in, connect an
// agent, ask for anything. The pictures use the brand's own media and never claim to be results.

/** The active brand's name, for copy. */
export function useBrandName(): string {
  const me = useMe().data;
  return me?.orgs.find((o) => o.id === me.activeOrgId)?.name ?? "Your brand";
}

/** What people ask for. Each `ask` works in any agent and never names the brand. */
const MAKE = [
  {
    id: "ads",
    emoji: "📣",
    label: "Make ads",
    ask: "Look at our winning ads in Sloosh and make three new ones.",
    pics: true,
  },
  {
    id: "captions",
    emoji: "✍️",
    label: "Write captions",
    ask: "Write three captions in our brand voice from Sloosh.",
    pics: false,
  },
  {
    id: "photos",
    emoji: "📸",
    label: "Shoot products",
    ask: "Make a new product photo that matches our Media folder in Sloosh.",
    pics: true,
  },
  {
    id: "reel",
    emoji: "🎬",
    label: "Script a reel",
    ask: "Write a 20 second reel script that follows our rules in Sloosh.",
    pics: false,
  },
  {
    id: "emails",
    emoji: "✉️",
    label: "Write emails",
    ask: "Write a launch email in our brand voice from Sloosh.",
    pics: false,
  },
  {
    id: "page",
    emoji: "🖥️",
    label: "Build a page",
    ask: "Read our DESIGN.md in Sloosh and build a landing page in our style.",
    pics: true,
  },
] as const;
type Make = (typeof MAKE)[number];

function usePics(): readonly string[] {
  const media = useWorkspace().data?.wall?.mediaImages;
  const boards = useBoardPics(media ? [media] : []);
  return (media && boards.get(media)) || [];
}

/** One: files drop into a folder. */
function PutIn({ pics }: { pics: readonly string[] }): ReactElement {
  return (
    <div className="mock mock--in" aria-hidden="true">
      <span className="mock__chip">🖼️ logo.svg</span>
      <span className="mock__chip">⭐ reviews.csv</span>
      <span className="mock__chip">🔗 a link</span>
      <FolderArt pics={pics} />
    </div>
  );
}

/** Two: the agents tick on, one after another. */
function PlugIn(): ReactElement {
  return (
    <div className="mock mock--plug" aria-hidden="true">
      <Logo />
      <ul>
        {CONNECT_APP_IDS.slice(0, 10).map((id: ConnectApp) => (
          <li key={id} title={CONNECT_APPS[id]}>
            <AppMark app={id} />
            <Icon name="tick" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Three: a chat that reads the Warehouse, then makes the thing. */
function AskFor({
  make,
  pics,
}: {
  make: Make;
  pics: readonly string[];
}): ReactElement {
  return (
    <div className="mock mock--chat" aria-hidden="true" key={make.id}>
      <p className="mock__me">{make.ask}</p>
      <p className="mock__read">
        <Icon name="tick" /> Read your Warehouse
      </p>
      {make.pics ? (
        <div className="mock__pics">
          {[0, 1, 2].map((i) => (
            <span key={i}>
              {pics[i] ? (
                // eslint-disable-next-line @next/next/no-img-element -- a signed preview URL
                <img src={pics[i]} alt="" />
              ) : null}
              {make.id === "photos" ? null : <i />}
            </span>
          ))}
        </div>
      ) : (
        <div className="mock__words">
          {[0, 1, 2].map((i) => (
            <span key={i}>
              <i />
              <i />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const STEPS = [
  {
    title: "Put your brand in",
    text: "Files, links, rules and looks you like.",
  },
  { title: "Connect your agent", text: "One link. It works in all of them." },
  { title: "Ask for anything", text: "It reads your Warehouse first." },
] as const;

export function ReadmeDialog(): ReactElement {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [make, setMake] = useState<Make>(MAKE[0]);
  const pics = usePics();
  const go = useContinue();
  const now = STEPS[step];
  return (
    <ModalFrame
      size="lg"
      title="How it works"
      footer={
        <>
          {step === 1 ? (
            <Btn
              label="Connect an agent"
              icon="plug"
              onClick={() => openConnect()}
            />
          ) : null}
          {step === 2 ? (
            <Btn
              label="Try it in Claude"
              icon="m-claude"
              kind="primary"
              onClick={() => go(make.ask)}
            />
          ) : (
            <Btn
              label="Next"
              icon="right"
              kind="primary"
              onClick={() => setStep(step === 0 ? 1 : 2)}
            />
          )}
        </>
      }
    >
      <div className="tour">
        <div className="sl-seg" role="tablist" aria-label="Steps">
          {STEPS.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === step}
              aria-label={s.title}
              className={cx(i === step && "is-on")}
              data-sound="tap"
              onClick={() => setStep(i as 0 | 1 | 2)}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="tour__say" key={step}>
          <h4>{now.title}</h4>
          <p>{now.text}</p>
        </div>
        {step === 0 ? (
          <PutIn pics={pics} />
        ) : step === 1 ? (
          <PlugIn />
        ) : (
          <>
            <AskFor make={make} pics={pics} />
            <div className="tour__asks">
              {MAKE.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={cx("sl-pill", m === make && "is-on")}
                  aria-pressed={m === make}
                  data-sound="tap"
                  onClick={() => setMake(m)}
                >
                  <span aria-hidden="true">{m.emoji}</span> {m.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </ModalFrame>
  );
}

// ---- what's new ----

/** The skill file itself: one copy, served as it is. */
export const SKILL_HREF = "/skills/synthesized/SKILL.md";

/** Works with the skill added or not: the words are the ones it answers to. */
const ASK_NEW =
  "Read our brand in Sloosh, then suggest new skills, workflows and options for us. Name the files behind each one.";

const FINDS = [
  ["⚡", "Skills"],
  ["🔁", "Workflows"],
  ["🎨", "Options"],
] as const;

/** "What's new": the /synthesized skill. It runs in a chat, not here. */
export function NewsDialog(): ReactElement {
  const go = useContinue();
  const brand = useKit().data?.name;
  return (
    <ModalFrame
      size="lg"
      title="What’s new"
      footer={
        <>
          <a className="sl-btn" href={SKILL_HREF} download="SKILL.md">
            <Icon name="download" />
            <span>Get the skill</span>
          </a>
          <Btn
            icon="m-claude"
            label="Run in Claude"
            kind="primary"
            onClick={() => go(ASK_NEW)}
          />
        </>
      }
    >
      <div className="tour">
        <div className="tour__say">
          <h4>/synthesized</h4>
          <p>
            It finds what {brand ?? "your brand"} does well, then turns it into:
          </p>
        </div>
        <div className="mock mock--chat" aria-hidden="true">
          <p className="mock__me mock__me--code">/synthesized</p>
          <p className="mock__read">
            <Icon name="tick" /> Read your Warehouse
          </p>
          <ol className="mock__finds">
            {FINDS.map(([emoji, name]) => (
              <li key={name}>
                {emoji} <b>{name}</b>
                <i />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </ModalFrame>
  );
}
