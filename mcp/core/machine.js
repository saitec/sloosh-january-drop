// The one definition of every state and every move.
// The diagrams draw it, the harness obeys it and the tests walk it.
// state: [id, label, look, card, col, row]   look = one of the six Warehouse states, or "none"
// move:  [from, to, label, who, route?]      who = you | agent | sloosh | clock

export const LOOKS = {
  ask: "Needs you", work: "Working", done: "Done", stop: "Blocked", fail: "Failed", idle: "Resting", none: "No card",
};
export const WHO = { you: "You", agent: "Your agent", sloosh: "Sloosh", clock: "Time" };

export const FLOWS = [
  {
    id: "all", name: "Everything", line: "How the flows join. Pick one to see its card.",
    start: "connect",
    states: [
      ["connect", "Connect", "stop", "signin", 0, 0, "connect"],
      ["home", "What to make", "done", "home", 1, 0],
      ["look", "Look first", "work", "look", 2, 0, "taste"],
      ["make", "Make", "work", "making", 3, 0, "make"],
      ["research", "Research", "work", "researchrun", 1, 1, "research"],
      ["credits", "Credits", "done", "ok", 3, 1, "credits"],
      ["brand", "Warehouse", "ask", "rule", 2, 1, "brand"],
    ],
    moves: [
      ["connect", "home", "signed in", "you"],
      ["home", "look", "ask for one", "you"],
      ["look", "make", "OK above box", "you"],
      ["home", "research", "study a rival", "you"],
      ["research", "home", "pick a play", "you"],
      ["make", "credits", "won't fit", "sloosh"],
      ["credits", "make", "topped up", "you"],
      ["make", "brand", "keep a rule", "you"],
      ["brand", "look", "next job", "agent"],
    ],
    note: "Delete and Publish can start from any card.",
  },
  {
    id: "taste", name: "Look first", line: "Five places, before any model runs.",
    start: "look",
    states: [
      ["look", "Looking", "work", "look", 0, 0],
      ["board", "What we found", "done", "board", 1, 0],
      ["ask", "Pick and OK", "ask", "ask", 2, 0],
      ["making", "Making", "work", "making", 3, 0],
      ["thin", "Too thin", "stop", "thin", 0, 1],
    ],
    moves: [
      ["look", "board", "5 of 5", "sloosh"],
      ["look", "thin", "nothing good", "sloosh"],
      ["thin", "look", "share a link", "you"],
      ["board", "ask", "make it", "agent"],
      ["board", "look", "look again", "you", "over"],
      ["ask", "making", "you say yes", "you"],
    ],
  },
  {
    id: "connect", name: "Connect", line: "From no Sloosh to ready.",
    start: "off",
    states: [
      ["off", "Not connected", "none", "off", 0, 0],
      ["signin", "Sign in", "stop", "signin", 1, 0],
      ["limit", "Set a limit", "stop", "limit", 2, 0],
      ["ready", "Ready", "done", "ready", 3, 0],
      ["denied", "Declined", "idle", "denied", 1, 1],
      ["expired", "Signed out", "stop", "expired", 3, 1],
    ],
    moves: [
      ["off", "signin", "add Sloosh", "you"],
      ["signin", "limit", "approve", "you"],
      ["limit", "ready", "set or skip", "you"],
      ["signin", "denied", "decline", "you"],
      ["denied", "signin", "try again", "you"],
      ["ready", "expired", "session ends", "clock"],
      ["expired", "ready", "reconnect", "you"],
    ],
  },
  {
    id: "credits", name: "Credits", line: "What's left, and what to do about it.",
    start: "first",
    states: [
      ["first", "First run on us", "done", "first", 0, 0],
      ["ok", "Plenty left", "done", "ok", 1, 0],
      ["low", "Running low", "stop", "low", 2, 0],
      ["out", "Out of credits", "stop", "out", 3, 0],
      ["day", "Limit reached", "stop", "day", 1, 1],
      ["cap", "Team cap", "stop", "cap", 2, 1],
    ],
    moves: [
      ["first", "ok", "pass used", "sloosh"],
      ["ok", "low", "15% left", "sloosh"],
      ["low", "out", "all spent", "sloosh"],
      ["out", "ok", "top up", "you", "over"],
      ["ok", "day", "day is spent", "sloosh"],
      ["day", "ok", "midnight UTC", "clock"],
      ["low", "cap", "cap is spent", "sloosh"],
      ["cap", "low", "admin raises", "you"],
    ],
  },
  {
    id: "make", name: "Make", line: "Every paid job takes this road.",
    start: "check",
    states: [
      ["check", "Checking", "work", "check", 0, 0],
      ["ask", "Needs your OK", "ask", "ask", 1, 0],
      ["making", "Making", "work", "making", 2, 0],
      ["done", "Done", "done", "done", 3, 0],
      ["blocked", "Won't fit", "stop", "blocked", 0, 1],
      ["old", "Ask got old", "idle", "old", 1, 1],
      ["stopped", "Stopped", "idle", "stopped", 2, 1],
      ["partial", "Some landed", "done", "partial", 3, 1],
      ["failed", "Failed", "fail", "failed", 3, 2],
    ],
    moves: [
      ["check", "making", "free or small", "sloosh", "over"],
      ["check", "ask", "over ask limit", "sloosh"],
      ["check", "blocked", "won't fit", "sloosh"],
      ["blocked", "check", "fix, or fewer", "you"],
      ["ask", "making", "press Make", "you"],
      ["ask", "old", "24 hours", "clock"],
      ["old", "ask", "ask again", "you"],
      ["making", "done", "all landed", "sloosh"],
      ["making", "stopped", "press Stop", "you"],
      ["making", "partial", "some landed", "sloosh"],
      ["making", "failed", "none landed", "sloosh"],
    ],
    note: "Every ending can start a new ask.",
  },
  {
    id: "research", name: "Growth research", line: "How a brand grows, and what to copy.",
    start: "site",
    states: [
      ["site", "Which site?", "ask", "researchsite", 0, 0],
      ["ask", "Needs your OK", "ask", "researchask", 1, 0],
      ["run", "Ten steps", "work", "researchrun", 2, 0],
      ["done", "Report", "done", "teardown", 3, 0],
      ["no", "Not started", "idle", "declined", 1, 1],
      ["some", "One step empty", "done", "researchsome", 2, 1],
    ],
    moves: [
      ["site", "ask", "pick a site", "you"],
      ["ask", "run", "you say yes", "you"],
      ["ask", "no", "not now", "you"],
      ["run", "done", "all ten in", "sloosh"],
      ["run", "some", "one fails", "sloosh"],
      ["some", "run", "retry, no ask", "you"],
    ],
  },
  {
    id: "ad", name: "Ad breakdown", line: "One ad in. Its structure out.",
    start: "reading",
    states: [
      ["reading", "Watching it", "work", "adreading", 0, 0],
      ["recipe", "Five beats", "done", "recipe", 1, 0],
      ["ask", "Needs your OK", "ask", "ask", 2, 0],
      ["making", "Making yours", "work", "making", 3, 0],
      ["bad", "Can't open it", "fail", "adbad", 0, 1],
    ],
    moves: [
      ["reading", "recipe", "taken apart", "sloosh"],
      ["reading", "bad", "link is shut", "sloosh"],
      ["bad", "reading", "upload it", "you"],
      ["recipe", "ask", "make mine", "you"],
      ["ask", "making", "you say yes", "you"],
    ],
  },
  {
    id: "drama", name: "Short drama", line: "One story, same faces, many episodes.",
    start: "plan",
    states: [
      ["plan", "The story", "ask", "series", 0, 0],
      ["board", "Storyboard", "ask", "storyboard", 1, 0],
      ["ask", "Needs your OK", "ask", "episodeask", 2, 0],
      ["clips", "Filming", "work", "clips", 3, 0],
      ["cut", "Episode ready", "done", "episode", 3, 1],
    ],
    moves: [
      ["plan", "board", "you like it", "you"],
      ["board", "ask", "shots are good", "you"],
      ["ask", "clips", "you say yes", "you"],
      ["clips", "cut", "all shots in", "sloosh"],
      ["cut", "board", "next episode", "you"],
    ],
  },
  {
    id: "draft", name: "Video draft", line: "Look cheap first, then pay for the real one.",
    start: "making",
    states: [
      ["making", "Making draft", "work", "drafting", 0, 0],
      ["draft", "Draft ready", "ask", "draft", 1, 0],
      ["final", "Rendering", "work", "rendering", 2, 0],
      ["done", "Done", "done", "video", 3, 0],
      ["gone", "Draft expired", "idle", "draftgone", 1, 1],
    ],
    moves: [
      ["making", "draft", "draft lands", "sloosh"],
      ["draft", "final", "Render final", "you"],
      ["final", "done", "video lands", "sloosh"],
      ["draft", "gone", "24 hours", "clock"],
      ["gone", "making", "draft again", "you"],
    ],
  },
  {
    id: "space", name: "Space run", line: "Many steps, one card.",
    start: "form",
    states: [
      ["form", "Needs a photo", "ask", "spaceform", 0, 0],
      ["ask", "Needs your OK", "ask", "spaceask", 1, 0],
      ["run", "Step by step", "work", "spacerun", 2, 0],
      ["done", "Done", "done", "spacedone", 3, 0],
      ["stopped", "Stopped", "idle", "stopped", 1, 1],
      ["pick", "Pick a look", "ask", "spacepick", 2, 1],
      ["failed", "Failed", "fail", "failed", 3, 1],
    ],
    moves: [
      ["form", "ask", "add a photo", "you"],
      ["ask", "run", "press Run", "you"],
      ["run", "done", "last step", "sloosh"],
      ["run", "pick", "checkpoint", "sloosh"],
      ["pick", "run", "choose one", "you"],
      ["pick", "stopped", "stop here", "you"],
      ["run", "failed", "a step breaks", "sloosh"],
    ],
  },
  {
    id: "files", name: "Files", line: "Your photos, into the chat.",
    start: "terms",
    states: [
      ["terms", "Media terms", "ask", "terms", 0, 0],
      ["pick", "Pick files", "ask", "pick", 1, 0],
      ["up", "Uploading", "work", "uploading", 2, 0],
      ["added", "Added", "done", "added", 3, 0],
      ["bad", "Check one", "fail", "badfile", 2, 1],
    ],
    moves: [
      ["terms", "pick", "agree", "you"],
      ["pick", "up", "drop files", "you"],
      ["up", "added", "all in", "sloosh"],
      ["up", "bad", "one too big", "sloosh"],
      ["bad", "up", "swap it", "you"],
      ["bad", "added", "use the rest", "you"],
    ],
  },
  {
    id: "risk", name: "Delete", line: "Nothing goes without a press.",
    start: "ask",
    states: [
      ["ask", "Needs your OK", "ask", "delete", 1, 0],
      ["gone", "Deleted", "done", "deleted", 2, 0],
      ["kept", "Kept", "idle", "kept", 0, 0],
      ["old", "Ask got old", "idle", "deleteold", 1, 1],
    ],
    moves: [
      ["ask", "gone", "press Delete", "you"],
      ["ask", "kept", "press Keep", "you"],
      ["ask", "old", "24 hours", "clock"],
      ["old", "ask", "ask again", "you"],
    ],
  },
  {
    id: "publish", name: "Publish", line: "Private until you say so.",
    start: "gaps",
    states: [
      ["gaps", "Fill the gaps", "stop", "gaps", 0, 0],
      ["ask", "Needs your OK", "ask", "publish", 1, 0],
      ["live", "Live", "done", "live", 2, 0],
      ["private", "Kept private", "idle", "private", 1, 1],
    ],
    moves: [
      ["gaps", "ask", "all filled", "agent"],
      ["ask", "live", "press Publish", "you"],
      ["ask", "private", "keep private", "you"],
    ],
  },
  {
    id: "brand", name: "Warehouse", line: "Start with the brand. End by teaching it.",
    start: "none",
    states: [
      ["none", "No brand yet", "idle", "nobrand", 0, 0],
      ["reading", "Reading site", "work", "reading", 1, 0],
      ["ready", "Brand ready", "done", "brand", 2, 0],
      ["rule", "Keep this rule?", "ask", "rule", 3, 0],
      ["blocked", "Site blocked us", "fail", "siteblocked", 1, 1],
      ["saved", "Rule saved", "done", "saved", 3, 1],
    ],
    moves: [
      ["none", "reading", "give a website", "you"],
      ["reading", "ready", "kit is in", "sloosh"],
      ["reading", "blocked", "can't read it", "sloosh"],
      ["blocked", "reading", "another site", "you"],
      ["ready", "rule", "you like one", "you"],
      ["rule", "saved", "press Keep", "you"],
      ["saved", "ready", "next job", "agent"],
    ],
  },
  {
    id: "card", name: "The card itself", line: "What the card does while the chat goes on.",
    start: "skeleton",
    states: [
      ["skeleton", "Skeleton", "work", "check", 0, 0],
      ["shown", "Shown", "ask", "ask", 1, 0],
      ["following", "Following", "work", "making", 2, 0],
      ["settled", "Settled", "done", "done", 3, 0],
      ["text", "Plain text", "none", "text", 0, 1],
      ["older", "Older copy", "idle", "older", 1, 1],
      ["offline", "Lost touch", "idle", "offline", 2, 1],
    ],
    moves: [
      ["skeleton", "shown", "result lands", "sloosh"],
      ["skeleton", "text", "no card host", "sloosh"],
      ["shown", "following", "you press", "you"],
      ["shown", "older", "newer card", "agent"],
      ["following", "settled", "job ends", "sloosh"],
      ["following", "offline", "3 misses", "clock"],
      ["offline", "following", "back online", "sloosh"],
    ],
  },
];

/** One turn of the harness, start to start. Drawn on the page the same way. */
export const LOOP = {
  id: "loop", name: "The loop", line: "One job, start to start.", start: "read",
  states: [
    ["read", "Look first", "work", "look", 0, 0], ["price", "Get the price", "work", "check", 1, 0],
    ["gate", "Check the gate", "stop", "blocked", 2, 0], ["ask", "Ask above box", "ask", "ask", 3, 0],
    ["keep", "Keep the rule", "ask", "rule", 0, 1], ["show", "Show it once", "done", "done", 2, 1], ["run", "Run it", "work", "making", 3, 1],
  ],
  moves: [
    ["read", "price", "finds in", "agent"], ["price", "gate", "real quote", "sloosh"], ["gate", "ask", "over limit", "sloosh"],
    ["ask", "run", "you press", "you"], ["run", "show", "it lands", "sloosh"], ["show", "keep", "you like one", "you"], ["keep", "read", "next job", "agent"],
  ],
  note: "Small and free jobs skip the ask.",
};

export const flow = (id) => FLOWS.find((f) => f.id === id);

/** The job road as a lookup, so the harness can refuse an illegal move. */
export function canMove(flowId, from, to) {
  return flow(flowId).moves.some((m) => m[0] === from && m[1] === to);
}
