import { describe, expect, it } from "vitest";
import { itemSchema, missingForReady } from "./item";

const blank = {
  name: "",
  brand: "",
  size: "",
  type: "",
  category: "",
  location: "",
  city: "",
  country: "",
  cost: "",
  currency: "USD",
  purchasedAt: "2026-03-01",
  notes: "",
};

describe("itemSchema", () => {
  it("turns blank fields into null", () => {
    expect(itemSchema.parse(blank)).toMatchObject({
      name: null,
      type: null,
      cost: null,
    });
  });

  it.each([
    ["cost", "-1"],
    ["cost", "1.234"],
    ["type", "HATS"],
    ["currency", "XXX"],
    ["purchasedAt", "2026-02-30"],
  ])("rejects %s = %s", (field, value) => {
    expect(itemSchema.safeParse({ ...blank, [field]: value }).success).toBe(
      false,
    );
  });
});

describe("missingForReady", () => {
  it("lists everything missing", () => {
    expect(
      missingForReady({
        frontImage: "a",
        type: null,
        category: null,
        location: null,
      }),
    ).toEqual(["type", "category", "location"]);
  });

  it("is empty when complete", () => {
    expect(
      missingForReady({
        frontImage: "a",
        type: "JEANS",
        category: "CASUALWEAR",
        location: "BOSTON",
      }),
    ).toEqual([]);
  });
});
