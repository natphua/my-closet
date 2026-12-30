import { afterEach, describe, expect, it, vi } from "vitest";
import { auth } from "@clerk/nextjs/server";
import { isOwner } from "./owner";

vi.mock("@clerk/nextjs/server", () => ({ auth: vi.fn() }));

function signedInAs(userId: string | null) {
  vi.mocked(auth).mockResolvedValue({ userId } as Awaited<
    ReturnType<typeof auth>
  >);
}

afterEach(() => vi.unstubAllEnvs());

describe("isOwner", () => {
  it("accepts the owner", async () => {
    vi.stubEnv("OWNER_USER_ID", "user_owner");
    signedInAs("user_owner");
    expect(await isOwner()).toBe(true);
  });

  it("refuses another account", async () => {
    vi.stubEnv("OWNER_USER_ID", "user_owner");
    signedInAs("user_other");
    expect(await isOwner()).toBe(false);
  });

  it("refuses signed-out visitors", async () => {
    vi.stubEnv("OWNER_USER_ID", "user_owner");
    signedInAs(null);
    expect(await isOwner()).toBe(false);
  });

  it("refuses everyone when OWNER_USER_ID is unset", async () => {
    vi.stubEnv("OWNER_USER_ID", undefined);
    signedInAs("user_owner");
    expect(await isOwner()).toBe(false);
  });
});
