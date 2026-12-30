import { Suspense } from "react";
import { PageTitle } from "@/components/Page";
import { ReviewQueue } from "@/components/upload/ReviewQueue";
import { Uploader } from "@/components/upload/Uploader";
import { prisma } from "@/lib/db";
import type { Draft } from "@/lib/item";
import { requireOwner } from "@/lib/owner";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle>Upload</PageTitle>
      <Uploader />
      <Suspense
        fallback={
          <p role="status" className="mt-10 py-16 text-center text-muted">
            Loading…
          </p>
        }
      >
        <Drafts />
      </Suspense>
    </div>
  );
}

async function Drafts() {
  await requireOwner();

  const rows = await prisma.clothing.findMany({
    where: { status: "DRAFT" },
    orderBy: { createdAt: "asc" },
  });
  // Plain values only: Decimal and Date can't cross to the client.
  const drafts: Draft[] = rows.map((d) => ({
    id: d.id,
    frontImage: d.frontImage,
    frontThumb: d.frontThumb,
    backThumb: d.backThumb,
    name: d.name,
    brand: d.brand,
    size: d.size,
    type: d.type,
    category: d.category,
    location: d.location,
    city: d.city,
    country: d.country,
    cost: d.cost?.toFixed(2) ?? null,
    currency: d.currency,
    purchasedAt: d.purchasedAt.toISOString().slice(0, 10),
    notes: d.notes,
  }));

  return <ReviewQueue drafts={drafts} />;
}
