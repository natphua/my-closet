import { getImage } from "@/lib/blob";
import { isOwner } from "@/lib/owner";
import { isImagePathname } from "@/lib/pathnames";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pathname: string[] }> },
) {
  if (!(await isOwner())) return new Response("Forbidden", { status: 403 });

  const pathname = (await params).pathname.join("/");
  if (!isImagePathname(pathname)) {
    return new Response("Not found", { status: 404 });
  }

  const result = await getImage(pathname);
  if (result?.statusCode !== 200) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType,
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
