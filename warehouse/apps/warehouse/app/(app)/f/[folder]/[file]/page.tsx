import type { ReactElement } from "react";
import { FileDrawer } from "@/components/drawer/FileDrawer";

// /f/{folder}/{file}[?type=ref|doc]: the file drawer over its folder (u5 §6.1). The folder page
// is the layout around it; the drawer portals into #panel.

interface FilePageProps {
  params: Promise<{ folder: string; file: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function Page({
  params,
  searchParams,
}: FilePageProps): Promise<ReactElement> {
  const [{ folder, file }, query] = await Promise.all([params, searchParams]);
  const type = typeof query.type === "string" ? query.type : null;
  return (
    <FileDrawer
      folder={decodeURIComponent(folder)}
      file={decodeURIComponent(file)}
      type={type}
    />
  );
}
