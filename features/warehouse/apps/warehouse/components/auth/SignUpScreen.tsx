"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { useAuth, useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui/Btn";
import { AuthFrame, GateError } from "./AuthFrame";
import {
  clerkCode,
  STATUS_PARAM,
  TICKET_PARAM,
  ticketAction,
  ticketErrorText,
  ticketQuery,
} from "./logic";
import { SigningIn } from "./SignInScreen";
import { useFinalizeTo } from "./useFinalizeTo";

export interface SignUpScreenProps {
  /** The page's query string: an invitation has __clerk_ticket and __clerk_status. */
  query: string;
}

/** Why the invitation did not open: Clerk refused the ticket, or the call itself failed. */
interface Failure {
  text: string;
  refused: boolean;
}

/**
 * /sign-up: where Clerk's invitation links land. sign_up makes the account with the ticket,
 * sign_in signs the invited account in with it, complete (already accepted) goes on to the brand
 * pick. Without an invitation this page has nothing to do and goes to /signin (or home).
 */
export function SignUpScreen({ query }: SignUpScreenProps): ReactElement {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const finalizeTo = useFinalizeTo();
  /** Set once the ticket call starts, so a re-render never sends it twice. */
  const started = useRef(false);
  /** True once Clerk has the ticket: a session that appears after this is ours, not an old one. */
  const [used, setUsed] = useState(false);
  const [failed, setFailed] = useState<Failure | null>(null);

  const params = new URLSearchParams(query);
  const ticket = params.get(TICKET_PARAM);
  const action = ticketAction(params.get(STATUS_PARAM));
  const usable =
    ticket !== null && (action === "sign-up" || action === "sign-in");

  useEffect(() => {
    if (!isLoaded || failed || started.current) return;
    if (!usable || ticket === null) {
      router.replace(isSignedIn ? "/" : "/signin");
      return;
    }
    // Signed in already: the card below asks before signing out.
    if (isSignedIn) return;
    started.current = true;
    void (async () => {
      let failure: unknown = null;
      let refused = false;
      try {
        const res =
          action === "sign-up"
            ? await signUp.ticket({ ticket })
            : await signIn.ticket({ ticket });
        setUsed(true);
        if (res.error) {
          failure = res.error;
          refused = true;
        } else {
          const done =
            action === "sign-up"
              ? signUp.status === "complete"
              : signIn.status === "complete";
          if (!done) failure = new Error("invitation not complete");
          else {
            const navigate = finalizeTo("/");
            const fin =
              action === "sign-up"
                ? await signUp.finalize({ navigate })
                : await signIn.finalize({ navigate });
            failure = fin.error;
          }
        }
      } catch (e) {
        failure = e;
      }
      if (failure)
        setFailed({
          text: ticketErrorText(refused ? clerkCode(failure) : null),
          refused,
        });
    })();
  }, [
    failed,
    isLoaded,
    isSignedIn,
    usable,
    ticket,
    action,
    signIn,
    signUp,
    finalizeTo,
    router,
  ]);

  if (failed)
    return (
      <GateError
        title={["This invitation", "didn’t work"]}
        text={failed.text}
        onRetry={() => {
          // A refused ticket fails the same way again: start over at sign-in.
          if (failed.refused) {
            router.replace("/signin");
            return;
          }
          started.current = false;
          setUsed(false);
          setFailed(null);
        }}
      />
    );
  if (isLoaded && isSignedIn && usable && !used)
    return <SignedInAlready invite={ticketQuery(query)} />;
  return <SigningIn />;
}

/**
 * An invitation opened by someone already signed in. Clerk takes a ticket only when signed out, so
 * the way to use it is to sign out and come back to the same link.
 */
function SignedInAlready({ invite }: { invite: string }): ReactElement {
  const { signOut } = useClerk();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <AuthFrame
      k="signed-in"
      critter="bird-preen"
      title={["You’re already", "signed in"]}
      text="Sign out first. We’ll bring you back to the invitation."
    >
      <div className="row">
        <Btn
          label="Sign out and accept"
          icon="logout"
          kind="primary"
          size="lg"
          loading={busy}
          disabled={busy}
          onClick={() => {
            setBusy(true);
            signOut({ redirectUrl: `/sign-up${invite}` }).catch(() =>
              setBusy(false),
            );
          }}
        />
        <Btn
          label="Stay signed in"
          icon="left"
          kind="tertiary"
          size="lg"
          disabled={busy}
          onClick={() => router.replace("/")}
        />
      </div>
    </AuthFrame>
  );
}
