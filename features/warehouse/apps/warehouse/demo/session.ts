// Demo mode only (WAREHOUSE_DEMO=1). Who is signed in and which scenario the fake backend plays.

export const SCENES = [
  ["full", "A brand in use"],
  ["empty", "A new, empty Warehouse"],
  ["worst", "The worst data"],
  ["member", "Signed in as a member"],
  ["reading", "The brand is still being read"],
  ["loading", "Everything is loading"],
  ["error", "The service is down"],
  ["notready", "Set-up not finished"],
  ["none", "No workspace yet"],
  ["setup", "Set up a brand"],
] as const;
export type Scene = (typeof SCENES)[number][0];

export interface DemoSession {
  signedIn: boolean;
  orgId: string | null;
  name: string;
  scene: Scene;
}

const KEY = "wh-demo-session";
const START: DemoSession = {
  signedIn: true,
  orgId: "org_northwind",
  name: "Mira Shah",
  scene: "full",
};

const isScene = (v: unknown): v is Scene => SCENES.some(([id]) => id === v);

function load(): DemoSession {
  if (typeof window === "undefined") return START;
  let s = START;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) s = { ...START, ...(JSON.parse(raw) as Partial<DemoSession>) };
  } catch {
    // private mode: every load starts fresh
  }
  const q = new URLSearchParams(window.location.search);
  const scene = q.get("demo");
  if (isScene(scene)) s = { ...START, scene };
  if (q.get("demo") === "signedout") s = { ...START, signedIn: false };
  return s;
}

let state = load();
const subs = new Set<() => void>();
const save = (): void => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // private mode
  }
};
if (typeof window !== "undefined") save();

export const getSession = (): DemoSession => state;
export const serverSession = (): DemoSession => START;
export function setSession(next: Partial<DemoSession>): void {
  state = { ...state, ...next };
  save();
  for (const fn of subs) fn();
}
export function subscribeSession(fn: () => void): () => void {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
