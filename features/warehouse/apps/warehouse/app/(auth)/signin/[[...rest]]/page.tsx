import type { ReactElement } from "react";
import { searchString } from "@/components/auth/logic";
import { SignInScreen, SsoCallback } from "@/components/auth/SignInScreen";

/** /signin, and /signin/sso-callback where Google sends the browser back. */
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ rest?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<ReactElement> {
  const [{ rest }, sp] = await Promise.all([params, searchParams]);
  if (rest?.[0] === "sso-callback") return <SsoCallback />;
  return <SignInScreen query={searchString(sp)} />;
}
