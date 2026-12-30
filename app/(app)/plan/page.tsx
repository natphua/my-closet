import { EmptyState, PageTitle } from "@/components/Page";
import { requireOwner } from "@/lib/owner";

export default async function PlanPage() {
  await requireOwner();

  return (
    <>
      <PageTitle>Plan</PageTitle>
      <div className="mt-6">
        <EmptyState>No trips yet.</EmptyState>
      </div>
    </>
  );
}
