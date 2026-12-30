import { EmptyState, PageTitle } from "@/components/Page";
import { requireOwner } from "@/lib/owner";

export default async function StylePage() {
  await requireOwner();

  return (
    <>
      <PageTitle>Style</PageTitle>
      <div className="mt-6">
        <EmptyState>No saved looks yet.</EmptyState>
      </div>
    </>
  );
}
