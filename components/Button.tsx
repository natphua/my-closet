import type { ComponentProps } from "react";

const variants = {
  primary: "bg-foreground text-background hover:bg-foreground/85",
  secondary: "border border-rule hover:border-foreground",
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 px-5 text-xs font-semibold uppercase tracking-widest disabled:cursor-default disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
