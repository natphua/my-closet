"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { createDraft, discardUploads } from "@/app/(app)/upload/actions";
import { Button } from "@/components/Button";
import { processImage } from "@/lib/image-processing";
import { createLimiter } from "@/lib/limit";
import { newImagePathnames } from "@/lib/pathnames";

type Side = { image: string; thumb: string };

type Job = {
  key: string;
  files: File[]; // [front] or [front, back]
  status: string;
  error?: string;
};

const limit = createLimiter(3);

async function uploadSide(file: File, onProgress: (percent: number) => void) {
  const { full, thumb } = await processImage(file);
  const paths = newImagePathnames(full.type, thumb.type);
  const send = (path: string, blob: Blob, report?: typeof onProgress) =>
    upload(path, blob, {
      access: "private",
      handleUploadUrl: "/api/upload",
      contentType: blob.type,
      onUploadProgress: (e) => report?.(e.percentage),
    });
  await send(paths.image, full, onProgress);
  try {
    await send(paths.thumb, thumb);
  } catch (e) {
    // A retry uses new pathnames, so drop the half that did upload.
    void discardUploads([paths.image]);
    throw e;
  }
  return paths;
}

export function Uploader() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pair, setPair] = useState<File[] | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  // Sides already in Blob, so a retry doesn't upload (and pay for) them again.
  const uploaded = useRef(new Map<string, Side[]>());

  const busy = jobs.some((job) => !job.error);
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  const update = (key: string, changes: Partial<Job>) =>
    setJobs((all) =>
      all.map((job) => (job.key === key ? { ...job, ...changes } : job)),
    );

  function start(job: Job) {
    update(job.key, { status: "Waiting…", error: undefined });
    limit(async () => {
      const sides = uploaded.current.get(job.key) ?? [];
      uploaded.current.set(job.key, sides);
      for (let i = sides.length; i < job.files.length; i++) {
        const which = job.files.length > 1 ? (i ? " back" : " front") : "";
        update(job.key, { status: `Preparing${which}…` });
        sides.push(
          await uploadSide(job.files[i], (percent) =>
            update(job.key, {
              status: `Uploading${which} ${Math.round(percent)}%`,
            }),
          ),
        );
      }
      update(job.key, { status: "Saving…" });
      const { error } = await createDraft({
        front: sides[0],
        back: sides[1],
        // The browser's local date, so it doesn't shift by a day.
        purchasedAt: new Date().toLocaleDateString("en-CA"),
      });
      if (error) throw new Error(error);
      uploaded.current.delete(job.key);
      setJobs((all) => all.filter((j) => j.key !== job.key));
    }).catch((e: unknown) =>
      update(job.key, {
        error: e instanceof Error ? e.message : "Upload failed.",
      }),
    );
  }

  function enqueue(groups: File[][]) {
    const added = groups.map((files) => ({
      key: crypto.randomUUID(),
      files,
      status: "Waiting…",
    }));
    setJobs((all) => [...all, ...added]);
    added.forEach(start);
  }

  function choose(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length === 2) setPair(files);
    else enqueue(files.map((file) => [file]));
  }

  function dismiss(job: Job) {
    const sides = uploaded.current.get(job.key) ?? [];
    uploaded.current.delete(job.key);
    setJobs((all) => all.filter((j) => j.key !== job.key));
    const paths = sides.flatMap((s) => [s.image, s.thumb]);
    if (paths.length) void discardUploads(paths);
  }

  function answerPair(together: boolean) {
    if (!pair) return;
    enqueue(together ? [pair] : pair.map((file) => [file]));
    setPair(null);
  }

  return (
    <section className="mt-6">
      <div
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          choose(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center gap-3 border border-dashed px-4 py-10 text-center ${
          dragging ? "border-foreground" : "border-rule"
        }`}
      >
        <Button onClick={() => input.current?.click()}>Add photos</Button>
        <p className="text-sm text-muted">
          <span className="hidden md:inline">Or drop images here. </span>
          Remove backgrounds first.
        </p>
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            choose(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {pair && (
        <div className="mt-4 flex flex-wrap items-center gap-3 border border-foreground p-4">
          <p className="w-full">
            Are these the front and back of one item? “{pair[0].name}” will be
            the front. You can swap them later.
          </p>
          <Button onClick={() => answerPair(true)}>Yes, one item</Button>
          <Button variant="secondary" onClick={() => answerPair(false)}>
            No, two items
          </Button>
        </div>
      )}

      <ul aria-live="polite">
        {jobs.map((job) => (
          <li
            key={job.key}
            className="flex flex-wrap items-center gap-3 border-b border-rule py-3 text-sm"
          >
            <span className="min-w-0 flex-1 truncate">
              {job.files.map((f) => f.name).join(" + ")}
            </span>
            {job.error ? (
              <>
                <span role="alert" className="w-full text-danger">
                  {job.error}
                </span>
                <Button onClick={() => start(job)}>Retry</Button>
                <Button variant="secondary" onClick={() => dismiss(job)}>
                  Remove
                </Button>
              </>
            ) : (
              <span className="text-muted">{job.status}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
