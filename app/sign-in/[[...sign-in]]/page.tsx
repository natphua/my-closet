import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <SignIn />
      </Suspense>
    </main>
  );
}
