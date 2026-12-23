"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Btn } from "@/components/ui/Btn";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { renameBrand } from "@/components/settings/client";
import { cx } from "@/lib/dom";
import { userError } from "@/lib/errors";
import { qk, readAlreadyRunning, useStartRead } from "@/lib/hooks";
import { showToast } from "@/lib/store";
import {
  checkBrand,
  EMPTY_BRAND,
  firstError,
  loadBrandForm,
  saveBrandForm,
  saveResearchOff,
  stepPath,
  type BrandErrors,
  type BrandField,
  type BrandForm,
} from "./setup-logic";
import { SetupShell } from "./SetupShell";

/** The brand's Clerk org: its id is the active workspace, its name the brand's name. */
export interface SetupOrg {
  id: string;
  name: string;
}

type Extra = Exclude<BrandField, "name" | "website">;

/** The sources a brand may add to its website. One field shows at a time. */
const EXTRAS: readonly {
  id: Extra;
  label: string;
  icon: string;
  placeholder: string;
}[] = [
  {
    id: "instagram",
    label: "Instagram",
    icon: "m-instagram",
    placeholder: "@yourbrand",
  },
  {
    id: "youtube",
    label: "YouTube",
    icon: "m-youtube",
    placeholder: "@yourbrand",
  },
  {
    id: "ads",
    label: "Meta ads",
    icon: "m-meta",
    placeholder: "facebook.com/ads/library/?view_all_page_id=…",
  },
];

/** Set-up step 1: the brand's name, its website and any other places to read. */
export function BrandStep({ org }: { org: SetupOrg }): ReactElement {
  const router = useRouter();
  const qc = useQueryClient();
  const startRead = useStartRead(org.id);
  const [form, setForm] = useState<BrandForm>(
    () => loadBrandForm(org.id) ?? { ...EMPTY_BRAND, name: org.name },
  );
  const [errors, setErrors] = useState<BrandErrors>({});
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<Extra | null>(null);
  const extra = EXTRAS.find((x) => x.id === picked);
  // False once the step is gone: the account menu can take staff elsewhere while the read is on
  // its way, and a late push must not pull them back to this brand's read step.
  const onScreen = useRef(true);
  useEffect(() => {
    onScreen.current = true;
    return () => {
      onScreen.current = false;
    };
  }, []);

  const set = (k: BrandField) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k])
      setErrors((e) => {
        const next = { ...e };
        delete next[k];
        return next;
      });
  };

  async function submit(e?: FormEvent): Promise<void> {
    e?.preventDefault();
    if (busy) return;
    const check = checkBrand(form);
    setErrors(check.errors);
    if (!check.input) {
      const k = firstError(check.errors);
      if (!k) return;
      if (k !== "name" && k !== "website") setPicked(k);
      // After the paint: the field may only just have come into view.
      requestAnimationFrame(() => document.getElementById(`in-${k}`)?.focus());
      return;
    }
    setBusy(true);
    try {
      const name = form.name.trim();
      if (name !== org.name) {
        await renameBrand(org.id, name);
        await qc.invalidateQueries({ queryKey: qk.me });
      }
      saveBrandForm(org.id, form);
      try {
        const started = await startRead.mutateAsync(check.input);
        saveResearchOff(org.id, started.research === null);
      } catch (err) {
        // A read is already on its way: the read step shows its progress.
        if (!readAlreadyRunning(err)) throw err;
      }
      if (onScreen.current) router.push(stepPath("read"));
    } catch (err) {
      showToast({ text: userError(err).text, tone: "error" });
      setBusy(false);
    }
  }

  const enter = () => void submit();
  return (
    <SetupShell
      step="brand"
      title={["Tell us about", "the brand"]}
      text="We read these and fill your Warehouse."
      foot={
        <Btn
          label="Read the brand"
          icon="spark"
          kind="primary"
          size="lg"
          loading={busy}
          disabled={busy}
          onClick={enter}
        />
      }
    >
      <form className="form" noValidate onSubmit={(e) => void submit(e)}>
        <Field
          id="name"
          label="Brand name"
          value={form.name}
          onChange={set("name")}
          placeholder="Your brand"
          autoFocus
          autoComplete="organization"
          error={errors.name}
          disabled={busy}
          onEnter={enter}
        />
        <Field
          id="website"
          label="Website"
          icon="globe"
          value={form.website}
          onChange={set("website")}
          inputMode="url"
          placeholder="yourbrand.com"
          error={errors.website}
          disabled={busy}
          onEnter={enter}
        />
        <div className="extras" role="group" aria-label="Add more places">
          {EXTRAS.map((x) => {
            const on = picked === x.id;
            return (
              <button
                key={x.id}
                type="button"
                className={cx("sl-pill sl-pill--choice", on && "is-on")}
                aria-pressed={on}
                disabled={busy}
                onClick={() => setPicked(on ? null : x.id)}
              >
                <Icon name={x.icon} />
                {x.label}
                <Icon
                  name={
                    errors[x.id] ? "warn" : form[x.id].trim() ? "tick" : "plus"
                  }
                />
              </button>
            );
          })}
        </div>
        {extra ? (
          <Field
            key={extra.id}
            id={extra.id}
            label={extra.label}
            icon={extra.icon}
            value={form[extra.id]}
            onChange={set(extra.id)}
            placeholder={extra.placeholder}
            optional
            error={errors[extra.id]}
            disabled={busy}
            onEnter={enter}
          />
        ) : null}
      </form>
    </SetupShell>
  );
}
