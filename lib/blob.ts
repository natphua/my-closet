import { del, get } from "@vercel/blob";

// Passed explicitly: otherwise the SDK prefers VERCEL_OIDC_TOKEN, which expires
// within hours when pulled to a local machine.
const token = () => process.env.BLOB_READ_WRITE_TOKEN;

export const getImage = (pathname: string) =>
  get(pathname, { access: "private", token: token() });

export async function deleteImages(pathnames: (string | null)[]) {
  const existing = pathnames.filter((p) => p !== null);
  if (existing.length) await del(existing, { token: token() });
}
