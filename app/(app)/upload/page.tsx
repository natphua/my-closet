import { EmptyState, PageTitle } from "@/components/Page";
import { requireOwner } from "@/lib/owner";

export default async function UploadPage() {
  await requireOwner();

  return (
    <>
      <PageTitle>Upload</PageTitle>
      <div className="mt-6">
        <EmptyState>Uploading arrives in the next phase.</EmptyState>
      </div>
    </>
  );
}
