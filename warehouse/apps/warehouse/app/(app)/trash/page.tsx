import type { Metadata } from "next";
import { TrashView } from "@/components/trash/TrashView";

export const metadata: Metadata = { title: "Trash · Warehouse" };

/** Deleted files, documents and folders, with Restore (u5 §8). */
export default function Page() {
  return <TrashView />;
}
