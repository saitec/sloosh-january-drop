"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactElement,
} from "react";
import {
  AuthenticateWithRedirectCallback,
  useAuth,
  useSignIn,
  useSignUp,
} from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui/Btn";
import { Eyes } from "@/components/ui/Eyes";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Opening } from "@/components/ui/Opening";
import { cx } from "@/lib/dom";
import { showToast } from "@/lib/store";
import { AuthFrame } from "./AuthFrame";
import {
  CODE_LENGTH,
  cleanCode,
  clerkCode,
  clerkText,
  emailError,
  nextCell,
  NOT_FOUND_CODE,
  REDIRECT_PARAM,
  safeRedirect,
  ticketQuery,
} from "./logic";
import { useAutofocus } from "./useAutofocus";
import { useFinalizeTo } from "./useFinalizeTo";

/** Where Google sends the browser back to (app/(auth)/signin/[[...rest]]). */
export const SSO_CALLBACK_PATH = "/signin/sso-callback";
/** How long "New code sent" stays (app.js code-resend). */
export const RESENT_MS = 2400;

/** in: a known account signs in. up: an email Clerk does not know makes an account. */
type Flow = "in" | "up";
type Busy = "email" | "google" | "code" | null;

/** Clerk's bot check renders here when it needs to (a new account). */
const Captcha = (): ReactElement => <div id="clerk-captcha" />;

export interface SignInScreenProps {
  /** The page's query string ("?redirect_url=..." or ""). */
  query: string;
}

/**
 * Sign in (app.js viewSignin): email a code, or Google. An invitation link that lands here goes on
 * to /sign-up with its params. A signed-in visitor goes straight to where they were going.
 */
export function SignInScreen({ query }: SignInScreenProps): ReactElement {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const finalizeTo = useFinalizeTo();
  const card = useRef<HTMLFormElement>(null);
  const resentTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [email, setEmail] = useState("");
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [flow, setFlow] = useState<Flow>("in");
  const [code, setCode] = useState("");
  const [codeErr, setCodeErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);

  const k = sent ? "sent" : "form";
  useAutofocus(card, k);

  const invite = ticketQuery(query);
  const leaving = invite !== "" || (isLoaded && isSignedIn && busy === null);

  useEffect(() => {
    if (invite) router.replace(`/sign-up${invite}`);
    else if (isLoaded && isSignedIn && busy === null)
      router.replace(destination(query));
  }, [invite, isLoaded, isSignedIn, busy, query, router]);

  useEffect(
    () => () => {
      if (resentTimer.current) clearTimeout(resentTimer.current);
    },
    [],
  );

  // Back from Google can restore this page from the back/forward cache with the Google button
  // still busy: clear it, so the person can try again.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent): void => {
      if (e.persisted) setBusy((b) => (b === "google" ? null : b));
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function sendCode(): Promise<void> {
    if (busy !== null || !isLoaded) return;
    const err = emailError(email);
    setEmailErr(err);
    if (err) {
      document.getElementById("in-email")?.focus();
      return;
    }
    setBusy("email");
    const addr = email.trim();
    let next: Flow = "in";
    let failure: unknown = null;
    try {
      const made = await signIn.create({ identifier: addr });
      failure = made.error;
      if (!made.error) failure = (await signIn.emailCode.sendCode()).error;
      else if (clerkCode(made.error) === NOT_FOUND_CODE) {
        // Not an account yet: the same code makes one. With no brand it lands on "No Warehouse yet".
        next = "up";
        const up = await signUp.create({ emailAddress: addr });
        failure =
          up.error ?? (await signUp.verifications.sendEmailCode()).error;
      }
    } catch (e) {
      failure = e;
    }
    setBusy(null);
    if (failure) {
      setEmailErr(clerkText(clerkCode(failure)));
      return;
    }
    setFlow(next);
    setCode("");
    setCodeErr(null);
    setResent(false);
    setSent(true);
  }

  async function verify(value: string): Promise<void> {
    if (busy !== null) return;
    setBusy("code");
    let failure: unknown = null;
    try {
      const checked =
        flow === "in"
          ? await signIn.emailCode.verifyCode({ code: value })
          : await signUp.verifications.verifyEmailCode({ code: value });
      if (checked.error) failure = checked.error;
      else {
        const done =
          flow === "in"
            ? signIn.status === "complete"
            : signUp.status === "complete";
        if (!done) failure = new Error("sign-in not complete");
        else {
          const navigate = finalizeTo(destination(query));
          const fin =
            flow === "in"
              ? await signIn.finalize({ navigate })
              : await signUp.finalize({ navigate });
          failure = fin.error;
        }
      }
    } catch (e) {
      failure = e;
    }
    if (failure) {
      setBusy(null);
      setCodeErr(clerkText(clerkCode(failure)));
    }
  }

  async function resend(): Promise<void> {
    if (busy !== null || resending) return;
    setResending(true);
    setCode("");
    setCodeErr(null);
    let failure: unknown = null;
    try {
      failure =
        flow === "in"
          ? (await signIn.emailCode.sendCode()).error
          : (await signUp.verifications.sendEmailCode()).error;
    } catch (e) {
      failure = e;
    }
    setResending(false);
    if (failure) {
      setCodeErr(clerkText(clerkCode(failure)));
      return;
    }
    setResent(true);
    if (resentTimer.current) clearTimeout(resentTimer.current);
    resentTimer.current = setTimeout(() => setResent(false), RESENT_MS);
    document.getElementById("in-code")?.focus();
  }

  async function google(): Promise<void> {
    if (busy !== null || !isLoaded) return;
    setBusy("google");
    let failure: unknown = null;
    try {
      // On success the browser leaves for Google, so busy stays on.
      failure = (
        await signIn.sso({
          strategy: "oauth_google",
          redirectUrl: destination(query),
          redirectCallbackUrl: SSO_CALLBACK_PATH,
        })
      ).error;
    } catch (e) {
      failure = e;
    }
    if (failure) {
      setBusy(null);
      showToast({ text: clerkText(clerkCode(failure)), tone: "error" });
    }
  }

  function onCode(e: ChangeEvent<HTMLInputElement>): void {
    const v = cleanCode(e.currentTarget.value);
    setCode(v);
    if (codeErr) setCodeErr(null);
    if (v.length === CODE_LENGTH) void verify(v);
  }

  function back(): void {
    setSent(false);
    setCode("");
    setCodeErr(null);
    setResent(false);
  }

  function onSubmit(e: FormEvent): void {
    e.preventDefault();
    if (!sent) void sendCode();
  }

  if (leaving) return <Opening text="Opening your Warehouse" />;

  return (
    <AuthFrame
      k={k}
      critter={sent ? "mouse-sniff" : "bird-tilt"}
      title={sent ? ["Check", "your inbox"] : ["Sign in to", "Warehouse"]}
      text={
        sent ? (
          <>
            We sent a code to <b>{email.trim()}</b>.
          </>
        ) : null
      }
    >
      <form ref={card} className="form" noValidate onSubmit={onSubmit}>
        {sent ? (
          <>
            <label
              className={cx(
                "otp",
                codeErr && "is-error",
                busy === "code" && "is-busy",
              )}
              htmlFor="in-code"
            >
              <input
                id="in-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                maxLength={CODE_LENGTH}
                value={code}
                aria-label="Sign-in code"
                data-otp=""
                data-autofocus=""
                disabled={busy === "code"}
                aria-invalid={codeErr ? true : undefined}
                aria-describedby={codeErr ? "note-code" : undefined}
                onChange={onCode}
              />
              {Array.from({ length: CODE_LENGTH }, (_, i) => (
                <span
                  key={i}
                  className={cx("otp__c", i === nextCell(code) && "is-next")}
                >
                  {code[i] ?? ""}
                </span>
              ))}
            </label>
            {codeErr ? (
              <p className="otp__note is-error" id="note-code" role="alert">
                {codeErr}
              </p>
            ) : (
              <p className="otp__note" aria-live="polite">
                {busy === "code" ? (
                  <>
                    <Eyes />
                    Signing in…
                  </>
                ) : resent ? (
                  <>
                    <Icon name="tick" />
                    New code sent
                  </>
                ) : null}
              </p>
            )}
            <div className="row">
              <Btn
                label="Send a new code"
                icon="sync"
                loading={resending}
                disabled={busy === "code" || resending || resent}
                onClick={() => void resend()}
              />
              <Btn
                label="Use a different email"
                icon="left"
                kind="tertiary"
                disabled={busy === "code"}
                onClick={back}
              />
            </div>
          </>
        ) : (
          <>
            <Field
              id="email"
              label="Work email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@brand.com"
              icon="mail"
              value={email}
              onChange={(v) => {
                setEmail(v);
                if (emailErr) setEmailErr(null);
              }}
              error={emailErr}
              autoFocus
              onEnter={() => void sendCode()}
            />
            <Btn
              label={busy === "email" ? "Sending the code" : "Email me a code"}
              icon="send"
              kind="primary"
              size="lg"
              block
              loading={busy === "email"}
              disabled={!isLoaded || (busy !== null && busy !== "email")}
              onClick={() => void sendCode()}
            />
            <Btn
              label="Continue with Google"
              size="lg"
              block
              icon="m-google"
              loading={busy === "google"}
              disabled={!isLoaded || (busy !== null && busy !== "google")}
              onClick={() => void google()}
            />
            <Captcha />
          </>
        )}
      </form>
    </AuthFrame>
  );
}

/** Where to go once signed in: the page asked for (redirect_url), on this site only. */
function destination(query: string): string {
  const asked = new URLSearchParams(query).get(REDIRECT_PARAM);
  return safeRedirect(asked, window.location.origin);
}

/** A short wait while Clerk finishes a sign-in that happened elsewhere (Google, an invitation). */
export function SigningIn(): ReactElement {
  return (
    <AuthFrame k="busy" critter="dog-wag" title={["Signing", "you in"]}>
      <p className="otp__note" role="status">
        <Eyes />
        One moment…
      </p>
      <Captcha />
    </AuthFrame>
  );
}

/**
 * /signin/sso-callback: Google sends the browser back here. Clerk finishes the sign-in (or makes
 * the account) and goes on to the redirectUrl given to signIn.sso().
 */
export function SsoCallback(): ReactElement {
  return (
    <>
      <SigningIn />
      <AuthenticateWithRedirectCallback
        signInUrl="/signin"
        signUpUrl="/sign-up"
      />
    </>
  );
}
