import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// First line of defence. Pages, actions and API routes still check isOwner().
export default clerkMiddleware(
  async (auth, req) => {
    const { pathname } = req.nextUrl;
    if (pathname === "/sign-in" || pathname.startsWith("/sign-in/")) return;

    const isApi = pathname.startsWith("/api/");
    const { userId, redirectToSignIn } = await auth();

    if (!userId) {
      return isApi
        ? new NextResponse("Unauthorized", { status: 401 })
        : redirectToSignIn();
    }
    if (userId !== process.env.OWNER_USER_ID) {
      return isApi
        ? new NextResponse("Forbidden", { status: 403 })
        : NextResponse.rewrite(new URL("/forbidden", req.url), { status: 403 });
    }
  },
  { signInUrl: "/sign-in" },
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // API routes always run, even when the path ends in a file extension.
    "/(api|trpc)(.*)",
  ],
};
