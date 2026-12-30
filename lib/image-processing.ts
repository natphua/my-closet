// Browser only. Resizes while keeping transparency. Never produces JPEG.

const FULL_SIZE = 1600;
const THUMB_SIZE = 400;

const isHeic = (file: File) =>
  /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);

async function decode(file: File) {
  const url = URL.createObjectURL(file);
  try {
    // <img> applies EXIF rotation, and Safari can decode HEIC through it.
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new Error(
      isHeic(file)
        ? "This browser can’t open HEIC photos. Save it as PNG first, or upload from your iPhone."
        : "This file isn’t an image this browser can open.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn’t resize."))),
      type,
      0.9,
    ),
  );
}

async function resize(img: HTMLImageElement, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Couldn’t resize.");
  context.imageSmoothingQuality = "high";
  context.drawImage(img, 0, 0, canvas.width, canvas.height);

  // Safari ignores "image/webp" and returns something else, so check.
  const webp = await toBlob(canvas, "image/webp");
  const blob =
    webp.type === "image/webp" ? webp : await toBlob(canvas, "image/png");
  // Release canvas memory early; iOS has a low ceiling.
  canvas.width = canvas.height = 0;
  return blob;
}

export async function processImage(file: File) {
  const img = await decode(file);
  return {
    full: await resize(img, FULL_SIZE),
    thumb: await resize(img, THUMB_SIZE),
  };
}

/** True if any pixel is see-through, i.e. the background was removed. */
export function hasTransparency(img: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !canvas.width || !canvas.height) return true;
  context.drawImage(img, 0, 0);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
  return false;
}
