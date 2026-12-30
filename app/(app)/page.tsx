import { EmptyState, PageTitle } from "@/components/Page";
import { requireOwner } from "@/lib/owner";

export default async function ClosetPage() {
  await requireOwner();

  return (
    <>
      <PageTitle>Closet</PageTitle>
      <div className="mt-6">
        <EmptyState>Nothing in your closet yet.</EmptyState>
      </div>
    </>
  );
}
