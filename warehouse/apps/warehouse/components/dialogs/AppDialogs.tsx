"use client";

import { useState, type ReactElement } from "react";
import { errorToast } from "@/components/folder/ops";
import { loadBrandForm } from "@/components/setup/setup-logic";
import { useConnectCheck } from "@/components/setup/useConnectCheck";
import { Btn } from "@/components/ui/Btn";
import { ConnectBody } from "@/components/ui/ConnectBody";
import type { ConnectApp } from "@/components/ui/connect-steps";
import { Field } from "@/components/ui/Field";
import { ModalFrame } from "@/components/ui/ModalFrame";
import { MCP_URL } from "@/lib/config";
import { useStartRead, useWs } from "@/lib/hooks";
import { say } from "@/lib/live";
import { closeModal, showToast } from "@/lib/store";
import { checkRefresh, type RefreshForm } from "./logic";
import { useBrandName } from "./ReadmeDialog";

// ---- connect (app.js:1414) ----

/**
 * "Connect your agent": a tile per agent with its steps, and a check that it showed up.
 * Opens on `app` (openConnect), else on Claude.
 */
export function ConnectDialog({
  app: initial,
}: {
  app?: ConnectApp;
}): ReactElement {
  const { app, state, connected, onApp, onCheck } = useConnectCheck(initial);

  return (
    <ModalFrame size="lg" title="Connect your agent">
      <ConnectBody
        app={app}
        onApp={onApp}
        connected={connected}
        state={state}
        onCheck={() => void onCheck()}
        onDone={closeModal}
        inModal
        url={MCP_URL}
      />
    </ModalFrame>
  );
}

// ---- kit refresh (u5 5.10 "Read the brand again") ----

/**
 * Reads the brand again; the new kit replaces the one there now. GET /onboarding/read keeps no
 * addresses, so the website (and Instagram) come from this tab's set-up answers when it has them.
 */
export function KitRefreshDialog(): ReactElement {
  const ws = useWs();
  const brand = useBrandName();
  const start = useStartRead();
  const [form, setForm] = useState<RefreshForm>(() => {
    const saved = ws ? loadBrandForm(ws) : null;
    return { website: saved?.website ?? "", instagram: saved?.instagram ?? "" };
  });
  const [errors, setErrors] = useState<{
    website?: string;
    instagram?: string;
  }>({});

  const set = (k: keyof RefreshForm) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  function save(): void {
    if (start.isPending) return;
    const { errors: e, input } = checkRefresh(form);
    setErrors(e);
    if (!input) return;
    start.mutate(input, {
      onSuccess: () => {
        const text = `Reading ${brand} again. The brand kit updates when it’s done.`;
        say(text);
        showToast(text);
        closeModal();
      },
      onError: errorToast,
    });
  }

  return (
    <ModalFrame
      title="Read the brand again?"
      sub="This replaces your brand kit. It takes a few minutes and uses credits."
      footer={
        <>
          <Btn label="Cancel" icon="x" kind="tertiary" onClick={closeModal} />
          <Btn
            label="Read it again"
            icon="sync"
            kind="primary"
            loading={start.isPending}
            onClick={save}
          />
        </>
      }
    >
      <form noValidate className="form" onSubmit={(e) => e.preventDefault()}>
        <Field
          id="kweb"
          label="Website"
          value={form.website}
          onChange={set("website")}
          type="url"
          inputMode="url"
          placeholder="yourbrand.com"
          icon="globe"
          error={errors.website}
          autoFocus
          onEnter={save}
        />
        <Field
          id="kig"
          label="Instagram"
          value={form.instagram}
          onChange={set("instagram")}
          placeholder="@yourbrand"
          icon="at"
          optional
          error={errors.instagram}
          onEnter={save}
        />
      </form>
    </ModalFrame>
  );
}
