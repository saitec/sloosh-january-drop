"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { cx } from "@/lib/dom";
import { userError } from "@/lib/errors";
import { useWs } from "@/lib/hooks";
import { closeMenu, showToast } from "@/lib/store";
import { Badge } from "@/components/ui/Badge";
import { SkelLines } from "@/components/ui/SkelLines";
import { Btn } from "@/components/ui/Btn";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import {
  HasPop,
  Menu,
  MenuDivider,
  MenuItem,
  RadioMenu,
  useMenu,
} from "@/components/ui/Menu";
import {
  cancelInvite,
  failToast,
  invitePerson,
  removeMember,
  resendInvite,
  setMemberRole,
  settingsKeys,
  usePeople,
} from "./client";
import { EMAIL_MAX, type Person, type PersonRole } from "./contract";
import {
  checkInviteEmail,
  initials,
  inviteRoleLabel,
  NEW_ROW_MS,
  removeToast,
  ROLE_ITEMS,
  ROLE_LABEL,
  roleToast,
  whoOf,
} from "./logic";
import { Sec } from "./Sec";

export interface PersonRowProps {
  person: Person;
  /** Just invited: rises in (.is-new). */
  isNew?: boolean;
  /** A change to this row is on its way. */
  busy?: boolean;
  onRole: (person: Person, role: PersonRole) => void;
  onResend: (person: Person) => void;
  onRemove: (person: Person) => void;
}

/**
 * One person. A row the viewer may change gets the role
 * button and its menu (Owner, Can edit, then resend and cancel for an invite, or remove for a
 * member); any other row shows its role as text.
 */
export function PersonRow({
  person: p,
  isNew = false,
  busy = false,
  onRole,
  onResend,
  onRemove,
}: PersonRowProps): ReactElement {
  const menu = useMenu(`m:${p.id}`);
  const label = ROLE_LABEL[p.role];
  const act = (run: () => void) => () => {
    closeMenu();
    run();
  };
  return (
    <li
      className={cx("line line--2", isNew && "is-new", menu.open && "is-menu")}
    >
      <span className="avatar" aria-hidden="true">
        {p.name ? initials(p.name) : <Icon name="mail" />}
      </span>
      <span className="line__t">
        <b>{whoOf(p)}</b>
        {p.name ? <small>{p.email}</small> : null}
      </span>
      {p.you ? (
        <Badge tone="gray">You</Badge>
      ) : p.kind === "invite" ? (
        <Badge tone="gray">Invited</Badge>
      ) : null}
      {p.canEdit ? (
        <HasPop>
          <Btn
            label={label}
            icon="people"
            kind="tertiary"
            size="sm"
            after="chev"
            loading={busy}
            aria-expanded={menu.open}
            aria-haspopup="menu"
            aria-label={`${whoOf(p)}: ${label}`}
            onClick={() => {
              if (!busy) menu.toggle();
            }}
          />
          {menu.open ? (
            <Menu className="pop--right">
              {ROLE_ITEMS.map((it) => {
                const on = it.id === p.role;
                return (
                  <button
                    key={it.id}
                    type="button"
                    className={cx("menu__i", on && "is-selected")}
                    role="menuitemradio"
                    aria-checked={on}
                    onClick={act(() => onRole(p, it.id))}
                  >
                    <span>{it.name}</span>
                    {on ? <Icon name="tick" /> : null}
                  </button>
                );
              })}
              <MenuDivider />
              {p.kind === "invite" ? (
                <>
                  <MenuItem
                    icon="send"
                    label="Send the invite again"
                    onClick={act(() => onResend(p))}
                  />
                  <MenuItem
                    icon="x"
                    label="Cancel the invite"
                    danger
                    onClick={act(() => onRemove(p))}
                  />
                </>
              ) : (
                <MenuItem
                  icon="trash"
                  label="Remove from the Warehouse"
                  danger
                  onClick={act(() => onRemove(p))}
                />
              )}
            </Menu>
          ) : null}
        </HasPop>
      ) : (
        <span className="line__m">{label}</span>
      )}
    </li>
  );
}

/**
 * Settings > People: invite someone (owners only), then everyone in the brand and every pending
 * invite. Owner = org:admin, Can edit = org:member; the server checks every change again.
 */
export function PeopleSection(): ReactElement {
  const ws = useWs();
  const qc = useQueryClient();
  const q = usePeople();
  const inviteMenu = useMenu("inv-role");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<PersonRole>("member");
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const newTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(newTimer.current), []);

  const people = q.data?.people ?? [];
  const canManage = q.data?.viewer.canManage ?? false;

  const refresh = (brand: string): Promise<void> =>
    qc.invalidateQueries({ queryKey: settingsKeys.people(brand) });

  const flashNew = (id: string): void => {
    setNewId(id);
    clearTimeout(newTimer.current);
    newTimer.current = setTimeout(() => setNewId(null), NEW_ROW_MS);
  };

  /** Runs a row change with the row busy; failures become a toast. */
  const rowChange = async (
    p: Person,
    run: (brand: string) => Promise<void>,
  ): Promise<void> => {
    if (!ws || busyId) return;
    setBusyId(p.id);
    try {
      await run(ws);
    } catch (e) {
      failToast(e);
    } finally {
      setBusyId(null);
    }
  };

  const reinvite = async (
    brand: string,
    to: string,
    as: PersonRole,
  ): Promise<void> => {
    try {
      const inv = await invitePerson(brand, { email: to, role: as });
      await refresh(brand);
      flashNew(inv.id);
      showToast(`Invite sent to ${to}`);
    } catch (e) {
      failToast(e);
    }
  };

  const send = async (): Promise<void> => {
    if (!ws || sending) return;
    const bad = checkInviteEmail(email, people);
    if (bad) {
      setErr(bad);
      return;
    }
    const to = email.trim().toLowerCase();
    const brand = ws;
    setSending(true);
    try {
      const inv = await invitePerson(brand, { email: to, role });
      setEmail("");
      setErr(null);
      await refresh(brand);
      flashNew(inv.id);
      showToast({
        text: `Invite sent to ${to}`,
        action: {
          label: "Undo",
          run: () =>
            void cancelInvite(brand, inv.id)
              .then(() => refresh(brand))
              .then(() => showToast(`Invite to ${to} cancelled`))
              .catch(failToast),
        },
      });
    } catch (e) {
      const u = userError(e);
      if (u.kind === "invalid" || u.kind === "seats") setErr(u.text);
      else failToast(e);
    } finally {
      setSending(false);
    }
  };

  const onRole = (p: Person, next: PersonRole): void => {
    if (p.role === next) return;
    void rowChange(p, async (brand) => {
      if (p.kind === "invite") await resendInvite(brand, p.id, next);
      else await setMemberRole(brand, p.id, next);
      await refresh(brand);
      showToast({
        text: roleToast(p, next),
        // An invite's role change makes a new invite, so only a member's change can go back.
        action:
          p.kind === "member"
            ? {
                label: "Undo",
                run: () =>
                  void setMemberRole(brand, p.id, p.role)
                    .then(() => refresh(brand))
                    .catch(failToast),
              }
            : null,
      });
    });
  };

  const onResend = (p: Person): void => {
    void rowChange(p, async (brand) => {
      await resendInvite(brand, p.id);
      await refresh(brand);
      showToast(`Invite sent again to ${p.email}`);
    });
  };

  const onRemove = (p: Person): void => {
    void rowChange(p, async (brand) => {
      if (p.kind === "invite") await cancelInvite(brand, p.id);
      else await removeMember(brand, p.id);
      await refresh(brand);
      showToast({
        text: removeToast(p),
        // A cancelled invite can be sent again; a removed member has to be invited again.
        action:
          p.kind === "invite"
            ? {
                label: "Undo",
                run: () => void reinvite(brand, p.email, p.role),
              }
            : null,
      });
    });
  };

  // Whether you may invite comes with the list, so both arrive at once and nothing is pushed down.
  if (q.isPending) return <SkelLines label="Loading people" />;
  return (
    <>
      {canManage ? (
        <Sec title="Invite someone">
          <form
            className="inline"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <Field
              id="inv"
              label="Email"
              value={email}
              onChange={(v) => {
                setEmail(v);
                if (err) setErr(null);
              }}
              type="email"
              inputMode="email"
              placeholder="name@brand.com"
              icon="mail"
              error={err}
              maxLength={EMAIL_MAX}
              onEnter={() => void send()}
            />
            <HasPop>
              <Btn
                label={ROLE_LABEL[role]}
                icon="people"
                after="chev"
                aria-expanded={inviteMenu.open}
                aria-haspopup="menu"
                aria-label={inviteRoleLabel(role)}
                onClick={inviteMenu.toggle}
              />
              {inviteMenu.open ? (
                <RadioMenu
                  items={ROLE_ITEMS}
                  value={role}
                  onPick={setRole}
                  className="pop--right"
                />
              ) : null}
            </HasPop>
            <Btn
              label="Send invite"
              kind="primary"
              icon="invite"
              loading={sending}
              onClick={() => void send()}
            />
          </form>
        </Sec>
      ) : null}
      <Sec title="People" n={q.data ? people.length : null}>
        {q.isError ? (
          <p className="none">{userError(q.error).text}</p>
        ) : (
          <ul className="lines">
            {people.map((p) => (
              <PersonRow
                key={p.id}
                person={p}
                isNew={p.id === newId}
                busy={p.id === busyId}
                onRole={onRole}
                onResend={onResend}
                onRemove={onRemove}
              />
            ))}
          </ul>
        )}
      </Sec>
    </>
  );
}
