"use client";

import { useEffect, type ReactElement } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { rowFiles } from "@/components/setup/setup-logic";
import { qk, useRead, useReadUnderWay, useWs } from "@/lib/hooks";
import { Icon } from "./Icon";

/**
 * "Reading the brand", while the server reads it. The read runs on the server, so it carries on
 * after set-up. Each time it files more, the folders are fetched again and their counts move.
 */
export function ReadPill(): ReactElement | null {
  const ws = useWs();
  const qc = useQueryClient();
  const read = useRead();
  const live = useReadUnderWay(read);
  const files = (read.data?.rows ?? []).reduce((n, r) => n + rowFiles(r), 0);
  useEffect(() => {
    if (!ws || !live) return;
    void qc.invalidateQueries({ queryKey: [...qk.all(ws), "folders"] });
    void qc.invalidateQueries({ queryKey: [...qk.all(ws), "board-pics"] });
  }, [ws, live, files, qc]);
  if (!live) return null;
  return (
    <span className="sl-state sl-state--work" role="status">
      <Icon name="loader" />
      Reading the brand
      {files ? <span className="num">{files}</span> : null}
    </span>
  );
}
