"use client";

import { useEffect, useId, useRef } from "react";

/** Full-screen on phones, centred modal from `md` up. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open) dialog?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // `close` also fires when we close it ourselves; only report user closes.
      onClose={() => open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-background text-foreground backdrop:bg-foreground/40 md:m-auto md:h-fit md:max-h-[85dvh] md:max-w-3xl"
    >
      <div className="flex min-h-full flex-col px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] md:px-8 md:pb-8">
        <div className="flex items-center justify-between gap-4 border-b border-rule py-2">
          <h2 id={titleId} className="font-serif text-2xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="size-11 cursor-pointer text-2xl"
          >
            ×
          </button>
        </div>
        <div className="flex-1 pt-4">{children}</div>
      </div>
    </dialog>
  );
}
