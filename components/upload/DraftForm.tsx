"use client";

import { useState, useTransition } from "react";
import { Category, ClothingType, Location } from "@/app/generated/prisma/enums";
import { saveDraft } from "@/app/(app)/upload/actions";
import { Button } from "@/components/Button";
import { Input, Select, TextArea } from "@/components/Field";
import { CURRENCIES, type Draft } from "@/lib/item";

export function DraftForm({
  draft,
  onSaved,
}: {
  draft: Draft;
  onSaved: () => void;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  // onSubmit, not `action`: React resets the form after an action, losing input.
  function submit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const markReady = e.nativeEvent.submitter?.getAttribute("value") === "ready";
    const fields = Object.fromEntries(
      new FormData(e.currentTarget),
    ) as Record<string, string>;
    setError(undefined);
    startTransition(async () => {
      const result = await saveDraft(draft.id, fields, markReady);
      if (result.error) setError(result.error);
      else onSaved();
    });
  }

  const value = (v: string | null) => v ?? "";

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-4">
      <Input
        label="Name"
        name="name"
        defaultValue={value(draft.name)}
        className="col-span-2"
      />
      <Select
        label="Type *"
        name="type"
        blank="Choose…"
        options={Object.values(ClothingType)}
        defaultValue={value(draft.type)}
      />
      <Select
        label="Category *"
        name="category"
        blank="Choose…"
        options={Object.values(Category)}
        defaultValue={value(draft.category)}
      />
      <Select
        label="Location *"
        name="location"
        blank="Choose…"
        options={Object.values(Location)}
        defaultValue={value(draft.location)}
      />
      <Input label="Brand" name="brand" defaultValue={value(draft.brand)} />
      <Input label="Size" name="size" defaultValue={value(draft.size)} />
      <Input
        label="Purchased"
        name="purchasedAt"
        type="date"
        required
        defaultValue={draft.purchasedAt}
      />
      <Input
        label="Cost"
        name="cost"
        inputMode="decimal"
        defaultValue={value(draft.cost)}
      />
      <Select
        label="Currency"
        name="currency"
        options={CURRENCIES}
        defaultValue={draft.currency}
      />
      <Input label="City bought" name="city" defaultValue={value(draft.city)} />
      <Input
        label="Country"
        name="country"
        defaultValue={value(draft.country)}
      />
      <TextArea
        label="Notes"
        name="notes"
        defaultValue={value(draft.notes)}
        className="col-span-2"
      />
      {error && (
        <p role="alert" className="col-span-2 text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" value="draft" variant="secondary" disabled={pending}>
        Save draft
      </Button>
      <Button type="submit" value="ready" disabled={pending}>
        {pending ? "Saving…" : "Mark ready"}
      </Button>
    </form>
  );
}
