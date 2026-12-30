"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Closet" },
  { href: "/upload", label: "Upload" },
  { href: "/style", label: "Style" },
  { href: "/plan", label: "Plan" },
];

/** Bottom bar on phones, part of the top bar from `md` up. */
export function Tabs() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-rule bg-background pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:pb-0">
      <ul className="flex md:gap-6">
        {tabs.map(({ href, label }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 items-center justify-center border-t-2 text-xs font-semibold uppercase tracking-widest md:border-b-2 md:border-t-0 md:px-1 ${
                  active
                    ? "border-foreground"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
