"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui/Btn";
import { Field } from "@/components/ui/Field";
import { isApiError } from "@/lib/api";
import { qk } from "@/lib/hooks";
import { AuthFrame } from "./AuthFrame";
import { createBrand, orgErrorText, syncOnce, type BrandMade } from "./client";
import { BRAND_NAME_MAX, brandNameError, SETUP_START_PATH } from "./logic";
import { useAutofocus } from "./useAutofocus";

/**
 * After a create that timed out (504), pro-backend may still be making the brand. Try again
 * waits this long, so it finds and reuses that brand instead of making a second one.
 */
export const CREATE_HOLD_MS = 60_000;

/**
 * Staff "Set up a brand" (/setup/new): makes a Sloosh org, makes it active and
 * opens set-up. Only staff reach it (SetupPage and /api/orgs both check). `onCancel` shows a
 * Cancel button; SetupPage passes it only when there is a brand to go back to.
 */
export function SetupBrandScreen({
  onCancel,
}: {
  onCancel?: () => void;
} = {}): ReactElement {
  const { sessionId, getToken } = useAuth({ treatPendingAsSignedOut: false });
  const { setActive } = useClerk();
  const router = useRouter();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  useEffect(() => () => clearTimeout(holdTimer.current), []);
  const root = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // The brand a failed submit already made, by the name typed, so Try again does not make another.
  const made = useRef<{ typed: string; brand: BrandMade } | null>(null);
  useAutofocus(root, "new-brand");

  async function submit(e?: FormEvent): Promise<void> {
    e?.preventDefault();
    if (busy || held) return;
    const bad = brandNameError(name);
    setError(bad);
    if (bad) {
      input.current?.focus();
      return;
    }
    setBusy(true);
    const typed = name.trim();
    try {
      let brand = made.current?.typed === typed ? made.current.brand : null;
      if (!brand) {
        // pro-backend makes the brand for a user it knows.
        if (sessionId) await syncOnce(sessionId);
        brand = await createBrand(typed);
        made.current = { typed, brand };
      }
      await setActive({ organization: brand.id });
      // A fresh token carries the new org, so the next calls see it.
      await getToken({ skipCache: true });
      await qc.invalidateQueries({ queryKey: qk.me });
      router.push(SETUP_START_PATH);
    } catch (err) {
      setError(orgErrorText(err));
      setBusy(false);
      if (isApiError(err) && err.status === 504) {
        setHeld(true);
        clearTimeout(holdTimer.current);
        holdTimer.current = setTimeout(() => setHeld(false), CREATE_HOLD_MS);
      }
    }
  }

  return (
    <AuthFrame k="new-brand" critter="hen" title={["Set up", "a new brand"]}>
      <form
        ref={root}
        className="form"
        noValidate
        onSubmit={(e) => void submit(e)}
      >
        <Field
          id="brand"
          label="Brand name"
          value={name}
          onChange={(v) => {
            setName(v);
            if (error) setError(null);
          }}
          placeholder="Your brand"
          autoComplete="organization"
          maxLength={BRAND_NAME_MAX + 20}
          error={error}
          autoFocus
          disabled={busy}
          inputRef={input}
          onEnter={() => void submit()}
        />
        <div className="row">
          <Btn
            type="submit"
            label={busy ? "Setting up the brand" : "Set up the brand"}
            icon="right"
            kind="primary"
            size="lg"
            loading={busy}
            disabled={busy || held}
          />
          {onCancel ? (
            <Btn
              label="Cancel"
              icon="x"
              kind="tertiary"
              size="lg"
              disabled={busy}
              onClick={onCancel}
            />
          ) : null}
        </div>
      </form>
    </AuthFrame>
  );
}
