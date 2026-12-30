import { SignOutButton } from "@clerk/nextjs";
import { Button } from "@/components/Button";

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="font-serif text-4xl">Private closet</h1>
      <p className="text-muted">This account doesn’t have access.</p>
      <SignOutButton redirectUrl="/sign-in">
        <Button>Sign out</Button>
      </SignOutButton>
    </main>
  );
}
