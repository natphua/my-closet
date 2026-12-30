import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export async function isOwner() {
  const { userId } = await auth();
  return !!userId && userId === process.env.OWNER_USER_ID;
}

/** For pages. Server actions and API routes use isOwner() and return 403. */
export async function requireOwner() {
  if (!(await isOwner())) redirect("/forbidden");
}
