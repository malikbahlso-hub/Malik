"use client";

import { useTransition } from "react";
import { respondToQuoteAsCustomer } from "@/app/(dashboard)/quotes/actions";
import { QuoteStatus } from "@/generated/prisma/enums";

export function QuoteResponseButtons({ quoteId }: { quoteId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => respondToQuoteAsCustomer(quoteId, QuoteStatus.ANGENOMMEN))}
        className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-60"
      >
        Annehmen
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => startTransition(() => respondToQuoteAsCustomer(quoteId, QuoteStatus.ABGELEHNT))}
        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-400"
      >
        Ablehnen
      </button>
    </div>
  );
}
