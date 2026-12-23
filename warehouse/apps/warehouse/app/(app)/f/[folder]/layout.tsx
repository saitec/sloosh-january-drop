import type { ReactNode } from "react";
import { FolderView } from "@/components/folder/FolderView";

// A folder's page (u5 §5.9). The layout draws the folder, so it stays put while the open file's
// drawer (the [file] child route) comes and goes beside it.
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ folder: string }>;
}) {
  const { folder } = await params;
  return (
    <>
      <FolderView segment={decodeURIComponent(folder)} />
      {children}
    </>
  );
}
