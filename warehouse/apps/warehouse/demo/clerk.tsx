"use client";

// Demo mode only: stands in for @clerk/nextjs (next.config.ts aliases it when WAREHOUSE_DEMO=1).
// No network, no real accounts: any email and any six digits sign in.

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { installBackend, renameOrg, orgName } from "./backend";
import {
  getSession,
  SCENES,
  serverSession,
  setSession,
  subscribeSession,
  type DemoSession,
} from "./session";

if (typeof window !== "undefined") installBackend();

const useSession = (): DemoSession =>
  useSyncExternalStore(subscribeSession, getSession, serverSession);
const noSub = (): (() => void) => () => {};
/** False on the server and during hydration, as Clerk is. */
const useLoaded = (): boolean =>
  useSyncExternalStore(
    noSub,
    () => true,
    () => false,
  );
const wait = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));

function DemoPill(): ReactElement | null {
  const [open, setOpen] = useState(false);
  const loaded = useLoaded();
  const s = useSession();
  if (!loaded || new URLSearchParams(location.search).has("shot")) return null;
  if (sessionStorage.getItem("wh-demo-shot") === "1") return null;
  const go = (q: string): void => {
    location.href = q === "setup" ? "/setup/brand?demo=setup" : `/?demo=${q}`;
  };
  return (
    <div
      style={{
        position: "fixed",
        left: 12,
        bottom: 12,
        zIndex: 999,
        font: "600 12px/1.3 system-ui",
      }}
    >
      {open ? (
        <div
          style={{
            background: "#FAFAFA",
            color: "#0A0A0A",
            borderRadius: 12,
            padding: 6,
            marginBottom: 8,
            display: "grid",
            boxShadow: "0 0 0 1px #D4D4D4",
          }}
        >
          {[["signedout", "Signed out"] as const, ...SCENES].map(([id, n]) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              style={{
                font: "inherit",
                textAlign: "left",
                padding: "7px 10px",
                border: 0,
                borderRadius: 8,
                cursor: "pointer",
                color: "inherit",
                background: s.scene === id ? "#FECC15" : "transparent",
              }}
            >
              {n}
            </button>
          ))}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          font: "inherit",
          padding: "7px 10px",
          border: 0,
          borderRadius: 8,
          cursor: "pointer",
          background: "#FAFAFA",
          color: "#0A0A0A",
          boxShadow: "0 0 0 1px #D4D4D4",
        }}
      >
        Demo data
      </button>
    </div>
  );
}

export function ClerkProvider({
  children,
}: {
  children: ReactNode;
  signInUrl?: string;
  signUpUrl?: string;
  afterSignOutUrl?: string;
}): ReactElement {
  return (
    <>
      {children}
      <DemoPill />
    </>
  );
}

export function useAuth(_?: unknown) {
  const s = useSession();
  const isLoaded = useLoaded();
  return useMemo(
    () => ({
      isLoaded,
      isSignedIn: isLoaded ? s.signedIn : undefined,
      userId: isLoaded ? (s.signedIn ? "user_mira" : null) : undefined,
      sessionId: s.signedIn ? "sess_demo" : null,
      orgId: s.signedIn ? s.orgId : null,
      getToken: async (_o?: unknown) => "demo",
    }),
    [isLoaded, s],
  );
}

export function useClerk() {
  const router = useRouter();
  return useMemo(
    () => ({
      setActive: async ({ organization }: { organization: string }) => {
        await wait(350);
        setSession({ orgId: organization });
      },
      signOut: async ({ redirectUrl }: { redirectUrl: string }) => {
        await wait(200);
        setSession({ signedIn: false });
        router.push(redirectUrl);
      },
    }),
    [router],
  );
}

export function useUser() {
  const s = useSession();
  return useMemo(() => {
    const [firstName = "", ...rest] = s.name.split(" ");
    return {
      user: s.signedIn
        ? {
            fullName: s.name,
            firstName,
            lastName: rest.join(" "),
            primaryEmailAddress: { emailAddress: "mira@northwind.com" },
            update: async (p: { firstName?: string; lastName?: string }) => {
              await wait(300);
              setSession({
                name: `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim(),
              });
            },
          }
        : null,
    };
  }, [s]);
}

export function useOrganization() {
  const s = useSession();
  const [, bump] = useState(0);
  return {
    organization: s.orgId
      ? {
          id: s.orgId,
          name: orgName(s.orgId),
          reload: async () => bump((n) => n + 1),
        }
      : null,
  };
}
export { renameOrg };

const ok = { error: null };
type Finalize = {
  navigate: (a: { decorateUrl: (u: string) => string }) => void;
};
const flow = {
  status: "complete" as const,
  create: async (_: unknown) => (await wait(600), ok),
  emailCode: {
    sendCode: async () => (await wait(200), ok),
    verifyCode: async ({ code }: { code: string }) => {
      await wait(900);
      return code === "000000"
        ? { error: { errors: [{ code: "form_code_incorrect" }] } }
        : ok;
    },
  },
  verifications: {
    sendEmailCode: async () => ok,
    verifyEmailCode: async (_: unknown) => ok,
  },
  ticket: async (_: unknown) => (await wait(600), ok),
  sso: async (_: unknown) => {
    await wait(700);
    setSession({ signedIn: true });
    location.href = "/";
    return ok;
  },
  finalize: async ({ navigate }: Finalize) => {
    setSession({ signedIn: true });
    navigate({ decorateUrl: (u) => u });
    return ok;
  },
};
export const useSignIn = () => ({ signIn: flow });
export const useSignUp = () => ({ signUp: flow });

export function AuthenticateWithRedirectCallback(_: unknown): null {
  const router = useRouter();
  useEffect(() => router.replace("/"), [router]);
  return null;
}
