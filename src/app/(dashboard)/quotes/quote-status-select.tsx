"use client";

import { useTransition } from "react";
import { setQuoteStatus } from "./actions";
import { quoteStatusLabels } from "@/lib/labels";
import { QuoteStatus } from "@/generated/prisma/enums";

export function QuoteStatusSelect({ quoteId, status }: { quoteId: string; status: QuoteStatus }) {
  const [isPending, startTransition] = useTransition();

  return (
    <select
      defaultValue={status}
      disabled={isPending}
      onChange={(e) => {
        const next = e.target.value as QuoteStatus;
        startTransition(() => setQuoteStatus(quoteId, next));
      }}
      className="rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-900 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
    >
      {Object.values(QuoteStatus).map((s) => (
        <option key={s} value={s}>
          {quoteStatusLabels[s]}
        </option>
      ))}
    </select>
  );
}
