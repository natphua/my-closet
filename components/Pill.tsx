import type { ComponentProps } from "react";

export function Pill({
  active = false,
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border px-4 text-sm ${
        active
          ? "border-foreground bg-foreground text-background"
          : "border-rule hover:border-foreground"
      } ${className}`}
      {...props}
    />
  );
}
