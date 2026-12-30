import { auth } from "@clerk/nextjs/server";

export async function isOwner() {
  const { userId } = await auth();
  return !!userId && userId === process.env.OWNER_USER_ID;
}
