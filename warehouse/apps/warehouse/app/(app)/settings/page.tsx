import { redirect } from "next/navigation";

/** /settings opens People (u5 §9 guard 3). */
export default function Page(): never {
  redirect("/settings/people");
}
