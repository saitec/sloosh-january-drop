import type { ReactElement } from "react";
import { searchString } from "@/components/auth/logic";
import { SignUpScreen } from "@/components/auth/SignUpScreen";

/** /sign-up: Clerk invitation links land here with __clerk_ticket and __clerk_status. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<ReactElement> {
  return <SignUpScreen query={searchString(await searchParams)} />;
}
