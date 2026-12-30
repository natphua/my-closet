import type { ComponentProps } from "react";
import { label as format } from "@/lib/item";

// 16px text stops iOS Safari zooming in on focus.
const control =
  "block min-h-11 w-full min-w-0 border border-rule bg-transparent px-3 text-base normal-case tracking-normal text-foreground focus:border-foreground focus:outline-none";

function Label({
  text,
  className = "",
  children,
}: {
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`block text-xs font-semibold uppercase tracking-widest text-muted ${className}`}
    >
      <span className="mb-1 block">{text}</span>
      {children}
    </label>
  );
}

export function Input({
  label,
  className,
  ...props
}: ComponentProps<"input"> & { label: string }) {
  return (
    <Label text={label} className={className}>
      <input className={control} {...props} />
    </Label>
  );
}

export function TextArea({
  label,
  className,
  ...props
}: ComponentProps<"textarea"> & { label: string }) {
  return (
    <Label text={label} className={className}>
      <textarea className={`${control} py-2`} rows={3} {...props} />
    </Label>
  );
}

export function Select({
  label,
  options,
  blank,
  className,
  ...props
}: ComponentProps<"select"> & {
  label: string;
  options: readonly string[];
  blank?: string;
}) {
  return (
    <Label text={label} className={className}>
      <select className={control} {...props}>
        {blank !== undefined && <option value="">{blank}</option>}
        {options.map((value) => (
          <option key={value} value={value}>
            {value.length === 3 ? value : format(value)}
          </option>
        ))}
      </select>
    </Label>
  );
}
