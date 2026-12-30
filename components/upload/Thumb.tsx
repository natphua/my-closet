"use client";

import { useCallback, useState } from "react";
import { hasTransparency } from "@/lib/image-processing";
import { imageUrl } from "@/lib/pathnames";

/** A square cutout that says so if its background wasn't removed. */
export function Thumb({ pathname, alt }: { pathname: string; alt: string }) {
  const [state, setState] = useState<"ok" | "opaque" | "failed">("ok");

  // A ref, not onLoad: a cached image can load before React hydrates.
  const check = useCallback((img: HTMLImageElement | null) => {
    if (!img) return;
    const inspect = () => setState(hasTransparency(img) ? "ok" : "opaque");
    if (img.complete && img.naturalWidth) inspect();
    else img.addEventListener("load", inspect, { once: true });
  }, []);

  return (
    <figure className="min-w-0 flex-1">
      {/* next/image can't send the sign-in cookie to our private route. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={check}
        src={imageUrl(pathname)}
        alt={alt}
        loading="lazy"
        draggable={false}
        onError={() => setState("failed")}
        className="aspect-square w-full object-contain"
      />
      <figcaption className="text-center text-xs text-muted">
        {alt}
        {state === "opaque" && (
          <span className="block text-danger">Background not removed</span>
        )}
        {state === "failed" && (
          <span className="block text-danger">Couldn’t load</span>
        )}
      </figcaption>
    </figure>
  );
}
