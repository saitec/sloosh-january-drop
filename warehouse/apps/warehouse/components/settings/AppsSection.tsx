"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactElement } from "react";
import { userError } from "@/lib/errors";
import { useWs } from "@/lib/hooks";
import { showToast } from "@/lib/store";
import { openConnect } from "@/components/dialogs/subject";
import { Btn } from "@/components/ui/Btn";
import { AppMark } from "@/components/ui/AppMark";
import { CONNECT_APPS } from "@/components/ui/connect-steps";
import { Icon } from "@/components/ui/Icon";
import { HasPop, RadioMenu, useMenu } from "@/components/ui/Menu";
import {
  appRows,
  connectedAt,
  rowKey,
  type KnownAppRow,
  type OtherAppRow,
} from "./apps-logic";
import {
  disconnectAll,
  failToast,
  putPolicy,
  reauthorize,
  settingsKeys,
  useConnections,
  usePolicy,
} from "./client";
import type { Policy } from "./contract";
import {
  CAN_ITEMS,
  creditsOf,
  creditText,
  LIMIT_CHOICES,
  limitToast,
  policyFor,
  shortDate,
} from "./logic";
import { Sec } from "./Sec";

/** The name of a row for a connection appOf cannot name. */
export const OTHER_APP = "Other app";

const LIMIT_ITEMS = LIMIT_CHOICES.map((n) => ({
  id: String(n),
  name: `${creditText(n)} credits`,
}));

interface DisconnectBtnProps {
  /** The row's name, for the Disconnect button's label. */
  name: string;
  busy: boolean;
  onDisconnect: () => void;
}

/** Disconnect: the end of a connected row. */
function DisconnectBtn({
  name,
  busy,
  onDisconnect,
}: DisconnectBtnProps): ReactElement {
  return (
    <Btn
      label="Disconnect"
      icon="x"
      size="sm"
      kind="tertiary"
      loading={busy}
      aria-label={`Disconnect ${name}`}
      onClick={() => {
        if (!busy) onDisconnect();
      }}
    />
  );
}

export interface AppRowProps {
  row: KnownAppRow;
  busy?: boolean;
  onConnect: (row: KnownAppRow) => void;
  onDisconnect: (row: KnownAppRow) => void;
}

/**
 * One app: its mark and name, then "Connected {date}" (its
 * newest connection), the tick and Disconnect; or Connect.
 */
export function AppRow({
  row,
  busy = false,
  onConnect,
  onDisconnect,
}: AppRowProps): ReactElement {
  const name = CONNECT_APPS[row.app];
  const on = row.connections.length > 0;
  const at = connectedAt(row);
  return (
    <li className="line line--2" data-state={on ? "done" : undefined}>
      <AppMark app={row.app} />
      <span className="line__t">
        <b>{name}</b>
        {at ? <small>Connected {shortDate(at)}</small> : null}
      </span>
      {on ? (
        <span className="line__s">
          <Icon name="tick" />
        </span>
      ) : null}
      {on ? (
        <DisconnectBtn
          name={name}
          busy={busy}
          onDisconnect={() => onDisconnect(row)}
        />
      ) : (
        <Btn
          label="Connect"
          size="sm"
          icon="plug"
          loading={busy}
          aria-label={`Connect ${name}`}
          aria-haspopup="dialog"
          onClick={() => {
            if (!busy) onConnect(row);
          }}
        />
      )}
    </li>
  );
}

export interface OtherRowProps {
  row: OtherAppRow;
  busy?: boolean;
  onDisconnect: (row: OtherAppRow) => void;
}

/**
 * A connection appOf cannot name: "Other app", its connected date and the name the
 * app gave itself (self-declared, shown as text only), then Disconnect.
 */
export function OtherRow({
  row,
  busy = false,
  onDisconnect,
}: OtherRowProps): ReactElement {
  const { connection: c, name } = row;
  return (
    <li className="line line--2" data-state="done">
      <Icon name="plug" />
      <span className="line__t">
        <b>{OTHER_APP}</b>
        <small>
          Connected {shortDate(c.createdAt)}
          {name ? ` · ${name}` : ""}
        </small>
      </span>
      <span className="line__s">
        <Icon name="tick" />
      </span>
      <DisconnectBtn
        name={name ? `${OTHER_APP} ${name}` : OTHER_APP}
        busy={busy}
        onDisconnect={() => onDisconnect(row)}
      />
    </li>
  );
}

/** The daily limit sentence (u5 §10: "Connected apps can spend…"). */
export function LimitText({ policy }: { policy: Policy }): ReactElement {
  if (!policy.configured)
    return <p>Apps can’t spend credits until you set a limit.</p>;
  return (
    <p>
      Apps can spend{" "}
      <b>{creditText(creditsOf(policy.dailyLimitUnits))} credits</b> a day.
    </p>
  );
}

/**
 * Settings > Apps: one row per app (Claude, ChatGPT, Claude Code, Cursor, Codex) with this
 * person's connections in this brand, then an "Other app" row per connection we cannot name;
 * what the AI can do; and their daily limit here.
 */
export function AppsSection(): ReactElement {
  const ws = useWs();
  const qc = useQueryClient();
  const conns = useConnections();
  const policy = usePolicy();
  const limitMenu = useMenu("limit");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const rows = appRows(conns.data?.connections ?? []);

  /** Revokes every id of one row, then says "{name} disconnected" or why it failed. */
  const revoke = async (
    key: string,
    name: string,
    ids: readonly string[],
  ): Promise<void> => {
    if (!ws || busyKey || ids.length === 0) return;
    const brand = ws;
    setBusyKey(key);
    try {
      const failed = await disconnectAll(brand, ids);
      await qc.invalidateQueries({ queryKey: settingsKeys.connections(brand) });
      if (failed) failToast(failed.error);
      else showToast(`${name} disconnected`);
    } finally {
      setBusyKey(null);
    }
  };

  /**
   * Opens the connect dialog on the app's tab. A disconnected app is first allowed to sign in
   * again: its newest revoked connection is reauthorized, and the list is read again. If that
   * fails, the toast says why and the dialog stays shut, as the app could not sign in.
   */
  const connect = async (key: string, row: KnownAppRow): Promise<void> => {
    if (!ws || !row.revoked) {
      openConnect(row.app);
      return;
    }
    if (busyKey) return;
    const brand = ws;
    setBusyKey(key);
    try {
      const failed = await reauthorize(brand, row.revoked.id);
      await qc.invalidateQueries({ queryKey: settingsKeys.connections(brand) });
      if (failed) failToast(failed.error);
      else openConnect(row.app);
    } finally {
      setBusyKey(null);
    }
  };

  const onLimit = async (id: string): Promise<void> => {
    const credits = Number(id);
    if (!ws || saving || !Number.isFinite(credits)) return;
    const current = policy.data;
    if (
      current?.configured &&
      current.dailyLimitUnits === policyFor(credits, current).dailyLimitUnits
    )
      return;
    const brand = ws;
    setSaving(true);
    try {
      const next = await putPolicy(brand, policyFor(credits, current));
      qc.setQueryData(settingsKeys.policy(brand), next);
      showToast(limitToast(credits));
    } catch (e) {
      failToast(e);
    } finally {
      setSaving(false);
    }
  };

  const picked =
    policy.data?.configured === true
      ? String(creditsOf(policy.data.dailyLimitUnits))
      : "";

  return (
    <>
      <Sec title="Apps">
        {conns.isError ? (
          <p>{userError(conns.error).text}</p>
        ) : conns.data ? (
          <ul className="lines">
            {rows.map((row) => {
              const key = rowKey(row);
              return row.kind === "app" ? (
                <AppRow
                  key={key}
                  row={row}
                  busy={busyKey === key}
                  onConnect={(r) => void connect(key, r)}
                  onDisconnect={(r) =>
                    void revoke(
                      key,
                      CONNECT_APPS[r.app],
                      r.connections.map((c) => c.id),
                    )
                  }
                />
              ) : (
                <OtherRow
                  key={key}
                  row={row}
                  busy={busyKey === key}
                  onDisconnect={(r) =>
                    void revoke(key, OTHER_APP, [r.connection.id])
                  }
                />
              );
            })}
            <li className="line">
              <Icon name="plug" />
              <span className="line__t">
                <b>Any other agent</b>
              </span>
              <Btn
                label="Connect"
                size="sm"
                icon="plug"
                aria-label="Connect any other agent"
                aria-haspopup="dialog"
                onClick={() => openConnect("muse")}
              />
            </li>
          </ul>
        ) : null}
      </Sec>
      <Sec title="What they can do">
        <ul className="can">
          {CAN_ITEMS.map((it) => (
            <li key={it.text} data-can={it.icon === "tick"}>
              <Icon name={it.icon} />
              {it.text}
            </li>
          ))}
        </ul>
      </Sec>
      <Sec title="Daily limit">
        {policy.isError ? (
          <p>{userError(policy.error).text}</p>
        ) : policy.data ? (
          <>
            <LimitText policy={policy.data} />
            <div className="row">
              <HasPop>
                <Btn
                  label="Change the limit"
                  icon="edit"
                  after="chev"
                  loading={saving}
                  aria-expanded={limitMenu.open}
                  aria-haspopup="menu"
                  onClick={() => {
                    if (!saving) limitMenu.toggle();
                  }}
                />
                {limitMenu.open ? (
                  <RadioMenu
                    items={LIMIT_ITEMS}
                    value={picked}
                    onPick={(id) => void onLimit(id)}
                  />
                ) : null}
              </HasPop>
            </div>
          </>
        ) : null}
      </Sec>
    </>
  );
}
