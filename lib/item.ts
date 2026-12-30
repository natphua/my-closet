import { z } from "zod";
import { Category, ClothingType, Location } from "@/app/generated/prisma/enums";

export const CURRENCIES = ["USD", "TWD", "EUR", "GBP", "JPY", "CAD"] as const;

/** "WINTER_COAT" -> "Winter coat" */
export const label = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replaceAll("_", " ");

const blankToNull = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? null : v;

const text = (max: number) =>
  z.preprocess(blankToNull, z.string().trim().max(max).nullable());

const choice = <T extends Record<string, string>>(values: T) =>
  z.preprocess(blankToNull, z.enum(values).nullable());

const date = z.iso.date("Enter a valid date");
const currency = z.enum(CURRENCIES);

export const itemSchema = z.object({
  name: text(100),
  brand: text(100),
  size: text(30),
  type: choice(ClothingType),
  category: choice(Category),
  location: choice(Location),
  city: text(100),
  country: text(100),
  cost: z.preprocess(
    blankToNull,
    z
      .string()
      .trim()
      .regex(/^\d{1,8}(\.\d{1,2})?$/, "Cost must be a number like 24.99")
      .nullable(),
  ),
  currency,
  purchasedAt: date,
  notes: text(5000),
});

export type ItemFields = z.infer<typeof itemSchema>;

/** Values applied to every draft at once. Blank fields are left alone. */
export const bulkSchema = z.object({
  location: z.enum(Location).optional(),
  category: z.enum(Category).optional(),
  purchasedAt: date.optional(),
  currency: currency.optional(),
});

/** What still stops an item from being marked ready. */
export function missingForReady(item: {
  frontImage: string | null;
  type: string | null;
  category: string | null;
  location: string | null;
}) {
  return [
    !item.frontImage && "front image",
    !item.type && "type",
    !item.category && "category",
    !item.location && "location",
  ].filter((v) => v !== false);
}

/** A draft as the browser sees it: plain strings only. */
export type Draft = {
  [K in keyof ItemFields]: K extends "currency" ? string : ItemFields[K];
} & {
  id: string;
  frontImage: string;
  frontThumb: string;
  backThumb: string | null;
};
