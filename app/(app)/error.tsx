"use client";

import { Button } from "@/components/Button";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16">
      <p>Something went wrong.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
