import { UserButton } from "@clerk/nextjs";
import { Tabs } from "@/components/Tabs";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="flex min-h-14 items-center justify-between gap-6 border-b border-rule px-4 pt-[env(safe-area-inset-top)] md:px-8">
        <span className="font-serif text-2xl">My Closet</span>
        <div className="flex items-center gap-8">
          <Tabs />
          <UserButton />
        </div>
      </header>
      <main className="px-4 pb-28 pt-6 md:px-8 md:pb-12">{children}</main>
    </>
  );
}
