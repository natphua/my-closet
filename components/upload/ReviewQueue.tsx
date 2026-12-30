"use client";

import { useState, useTransition } from "react";
import { Category, Location } from "@/app/generated/prisma/enums";
import {
  addAsBack,
  applyToAll,
  deleteDraft,
  removeBack,
  swapSides,
  type Result,
} from "@/app/(app)/upload/actions";
import { Button } from "@/components/Button";
import { Input, Select } from "@/components/Field";
import { EmptyState } from "@/components/Page";
import { Sheet } from "@/components/Sheet";
import { DraftForm } from "@/components/upload/DraftForm";
import { Thumb } from "@/components/upload/Thumb";
import { CURRENCIES, label, missingForReady, type Draft } from "@/lib/item";
import { imageUrl } from "@/lib/pathnames";

const DRAG_TYPE = "application/x-draft-id";

type Open = { kind: "edit" | "back"; id: string } | { kind: "all" } | null;

export function ReviewQueue({ drafts }: { drafts: Draft[] }) {
  const [open, setOpen] = useState<Open>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const close = () => setOpen(null);
  const run = (action: () => Promise<Result>) => {
    setError(undefined);
    close();
    startTransition(async () => {
      const result = await action().catch(() => ({
        error: "Couldn’t reach the server.",
      }));
      setError(result.error);
    });
  };

  const selected =
    open && open.kind !== "all"
      ? drafts.find((d) => d.id === open.id)
      : undefined;

  return (
    <section className="mt-10" aria-busy={pending}>
      <div className="flex items-center justify-between gap-4 pb-2">
        <h2 className="font-serif text-2xl">
          To review <span className="text-base text-muted">{drafts.length}</span>
        </h2>
        {drafts.length > 1 && (
          <Button variant="secondary" onClick={() => setOpen({ kind: "all" })}>
            Apply to all
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="py-2 text-sm text-danger">
          {error}
        </p>
      )}

      {drafts.length === 0 ? (
        <EmptyState>Nothing waiting for review.</EmptyState>
      ) : (
        <ul
          className={`grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 ${pending ? "opacity-60" : ""}`}
        >
          {drafts.map((draft) => {
            const missing = missingForReady(draft);
            return (
              <li
                key={draft.id}
                draggable={!draft.backThumb}
                onDragStart={(e) =>
                  e.dataTransfer.setData(DRAG_TYPE, draft.id)
                }
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes(DRAG_TYPE)) {
                    e.preventDefault();
                  }
                }}
                onDrop={(e) => {
                  const source = e.dataTransfer.getData(DRAG_TYPE);
                  if (!source || source === draft.id) return;
                  e.preventDefault();
                  run(() => addAsBack(draft.id, source));
                }}
                className="flex flex-col gap-3 border-t border-rule py-4"
              >
                <div className="flex gap-3">
                  <Thumb
                    key={draft.frontImage}
                    pathname={draft.frontThumb}
                    alt="Front"
                  />
                  {draft.backThumb ? (
                    <Thumb
                      key={draft.backThumb}
                      pathname={draft.backThumb}
                      alt="Back"
                    />
                  ) : (
                    <div className="flex-1" />
                  )}
                </div>
                <div>
                  <p>{draft.name ?? "Untitled"}</p>
                  <p className="text-sm text-muted">
                    {missing.length
                      ? `Needs ${missing.join(", ")}`
                      : `${label(draft.type!)} · ${label(draft.location!)}`}
                  </p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button
                    onClick={() => setOpen({ kind: "edit", id: draft.id })}
                  >
                    Details
                  </Button>
                  {draft.backThumb ? (
                    <>
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() => run(() => swapSides(draft.id))}
                      >
                        Swap
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() => {
                          if (confirm("Delete the back photo?")) {
                            run(() => removeBack(draft.id));
                          }
                        }}
                      >
                        Remove back
                      </Button>
                    </>
                  ) : (
                    drafts.length > 1 && (
                      <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={() => setOpen({ kind: "back", id: draft.id })}
                      >
                        Add as back of…
                      </Button>
                    )
                  )}
                  <Button
                    variant="secondary"
                    disabled={pending}
                    onClick={() => {
                      if (confirm("Delete this draft and its photos?")) {
                        run(() => deleteDraft(draft.id));
                      }
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {open?.kind === "edit" && selected && (
        <Sheet open onClose={close} title="Details">
          <DraftForm draft={selected} onSaved={close} />
        </Sheet>
      )}

      {open?.kind === "back" && selected && (
        <Sheet open onClose={close} title="Add as back of…">
          <ul className="grid grid-cols-3 gap-3 md:grid-cols-4">
            {drafts
              .filter((d) => d.id !== selected.id && !d.backThumb)
              .map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => run(() => addAsBack(d.id, selected.id))}
                    className="w-full cursor-pointer border border-transparent p-1 hover:border-foreground"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl(d.frontThumb)}
                      alt={d.name ?? "Untitled draft"}
                      className="aspect-square w-full object-contain"
                    />
                  </button>
                </li>
              ))}
          </ul>
        </Sheet>
      )}

      {open?.kind === "all" && (
        <Sheet open onClose={close} title="Apply to all">
          <form
            className="grid grid-cols-2 gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const filled = [...new FormData(e.currentTarget)].filter(
                ([, v]) => v !== "",
              );
              run(() => applyToAll(Object.fromEntries(filled)));
            }}
          >
            <p className="col-span-2 text-sm text-muted">
              Changes all {drafts.length} drafts. Blank fields stay as they are.
            </p>
            <Select
              label="Location"
              name="location"
              blank="Keep"
              options={Object.values(Location)}
            />
            <Select
              label="Category"
              name="category"
              blank="Keep"
              options={Object.values(Category)}
            />
            <Input label="Purchased" name="purchasedAt" type="date" />
            <Select
              label="Currency"
              name="currency"
              blank="Keep"
              options={CURRENCIES}
            />
            <Button type="submit" className="col-span-2">
              Apply
            </Button>
          </form>
        </Sheet>
      )}
    </section>
  );
}
