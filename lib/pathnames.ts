const PATHNAME = /^clothing\/[0-9a-f-]{36}(-thumb)?\.(webp|png)$/;

export const isImagePathname = (value: string) => PATHNAME.test(value);

export const imageUrl = (pathname: string) => `/api/images/${pathname}`;

/** A fresh pathname for every upload, so cached images never go stale. */
export function newImagePathnames(fullType: string, thumbType: string) {
  const id = crypto.randomUUID();
  const ext = (type: string) => (type === "image/webp" ? "webp" : "png");
  return {
    image: `clothing/${id}.${ext(fullType)}`,
    thumb: `clothing/${id}-thumb.${ext(thumbType)}`,
  };
}
