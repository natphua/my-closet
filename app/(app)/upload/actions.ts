"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { deleteImages } from "@/lib/blob";
import { prisma } from "@/lib/db";
import { bulkSchema, itemSchema, missingForReady } from "@/lib/item";
import { isOwner } from "@/lib/owner";
import { isImagePathname } from "@/lib/pathnames";

export type Result = { error?: string };

const id = z.string().min(1).max(40);
const pathname = z.string().refine(isImagePathname);
const side = z.object({ image: pathname, thumb: pathname });
const newDraft = z.object({
  front: side,
  back: side.optional(),
  purchasedAt: z.iso.date(),
});

/** Every action goes through here: owner check first, then refresh the page. */
async function run(work: () => Promise<string | void>): Promise<Result> {
  if (!(await isOwner())) return { error: "Forbidden" };
  try {
    const error = await work();
    if (error) return { error };
  } catch (e) {
    console.error(e);
    return {
      error:
        e instanceof z.ZodError
          ? e.issues[0].message
          : "Something went wrong. Please try again.",
    };
  }
  refresh();
  return {};
}

const findDraft = (draftId: string) =>
  prisma.clothing.findFirst({
    where: { id: id.parse(draftId), status: "DRAFT" },
  });

const GONE = "That draft no longer exists.";

export async function createDraft(input: z.input<typeof newDraft>) {
  return run(async () => {
    const { front, back, purchasedAt } = newDraft.parse(input);
    // A retry after a lost response must not create a second row.
    const existing = await prisma.clothing.findFirst({
      where: { frontImage: front.image },
    });
    if (existing) return;
    await prisma.clothing.create({
      data: {
        frontImage: front.image,
        frontThumb: front.thumb,
        backImage: back?.image,
        backThumb: back?.thumb,
        purchasedAt: new Date(purchasedAt),
      },
    });
  });
}

/** Removes uploads that never became a draft, so they don't use up storage. */
export async function discardUploads(pathnames: string[]) {
  return run(async () => {
    const list = z.array(pathname).max(4).parse(pathnames);
    const used = await prisma.clothing.count({
      where: {
        OR: [{ frontImage: { in: list } }, { backImage: { in: list } }],
      },
    });
    if (!used) await deleteImages(list);
  });
}

export async function saveDraft(
  draftId: string,
  fields: Record<string, string>,
  markReady: boolean,
) {
  return run(async () => {
    const draft = await findDraft(draftId);
    if (!draft) return GONE;
    const data = itemSchema.parse(fields);
    const missing = missingForReady({
      ...data,
      frontImage: draft.frontImage,
    });
    await prisma.clothing.update({
      where: { id: draft.id },
      data: {
        ...data,
        purchasedAt: new Date(data.purchasedAt),
        status: markReady && !missing.length ? "READY" : "DRAFT",
      },
    });
    if (markReady && missing.length) {
      return `Saved as draft. Still needed: ${missing.join(", ")}.`;
    }
  });
}

export async function applyToAll(input: z.input<typeof bulkSchema>) {
  return run(async () => {
    const { purchasedAt, ...rest } = bulkSchema.parse(input);
    await prisma.clothing.updateMany({
      where: { status: "DRAFT" },
      data: {
        ...rest,
        purchasedAt: purchasedAt ? new Date(purchasedAt) : undefined,
      },
    });
  });
}

/** Turns draft `sourceId` into the back of draft `targetId`. */
export async function addAsBack(targetId: string, sourceId: string) {
  return run(async () => {
    if (id.parse(targetId) === id.parse(sourceId)) {
      return "Pick a different draft.";
    }
    return prisma.$transaction(async (tx) => {
      const where = { status: "DRAFT", backImage: null } as const;
      const source = await tx.clothing.findFirst({
        where: { id: sourceId, ...where },
      });
      if (!source) return "That draft already has a back, or is gone.";
      const { count } = await tx.clothing.updateMany({
        where: { id: targetId, ...where },
        data: { backImage: source.frontImage, backThumb: source.frontThumb },
      });
      if (!count) return "That draft already has a back, or is gone.";
      // The images now belong to the target, so only the row is removed.
      await tx.clothing.delete({ where: { id: source.id } });
    });
  });
}

export async function swapSides(draftId: string) {
  return run(async () => {
    const d = await findDraft(draftId);
    if (!d?.backImage || !d.backThumb) return GONE;
    await prisma.clothing.update({
      where: { id: d.id },
      data: {
        frontImage: d.backImage,
        frontThumb: d.backThumb,
        backImage: d.frontImage,
        backThumb: d.frontThumb,
      },
    });
  });
}

export async function removeBack(draftId: string) {
  return run(async () => {
    const d = await findDraft(draftId);
    if (!d) return GONE;
    await prisma.clothing.update({
      where: { id: d.id },
      data: { backImage: null, backThumb: null },
    });
    await deleteImages([d.backImage, d.backThumb]);
  });
}

export async function deleteDraft(draftId: string) {
  return run(async () => {
    const d = await findDraft(draftId);
    if (!d) return;
    await prisma.clothing.delete({ where: { id: d.id } });
    await deleteImages([d.frontImage, d.frontThumb, d.backImage, d.backThumb]);
  });
}
