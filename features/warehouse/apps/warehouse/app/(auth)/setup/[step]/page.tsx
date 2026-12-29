import type { ReactElement } from "react";
import { SetupPage } from "@/components/setup/SetupPage";

/** /setup/brand, /setup/read, /setup/import, /setup/connect, and staff "Set up a brand" at /setup/new. */
export default async function Page({
  params,
}: {
  params: Promise<{ step: string }>;
}): Promise<ReactElement> {
  const { step } = await params;
  return <SetupPage step={step} />;
}
