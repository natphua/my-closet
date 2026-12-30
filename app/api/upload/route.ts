import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isOwner } from "@/lib/owner";
import { isImagePathname } from "@/lib/pathnames";

/** Issues short-lived tokens so the browser can upload straight to Blob. */
export async function POST(request: Request) {
  if (!(await isOwner())) return new Response("Forbidden", { status: 403 });

  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      onBeforeGenerateToken: async (pathname) => {
        if (!isImagePathname(pathname)) throw new Error("Bad pathname");
        return {
          allowedContentTypes: ["image/webp", "image/png"],
          maximumSizeInBytes: 12 * 1024 * 1024,
          addRandomSuffix: false,
        };
      },
    });
    return Response.json(result);
  } catch {
    return Response.json({ error: "Upload not allowed" }, { status: 400 });
  }
}
