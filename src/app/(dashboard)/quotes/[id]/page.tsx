import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { QuoteForm } from "../quote-form";
import { QuoteStatusSelect } from "../quote-status-select";
import { updateQuote, deleteQuote } from "../actions";
import { DeleteButton } from "@/components/ui/delete-button";
import { toDateInputValue } from "@/lib/format";

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const quote = await prisma.quote.findFirst({
    where: { id, tenantId: user.tenantId },
    include: { lead: true, items: { orderBy: { position: "asc" } } },
  });

  if (!quote) notFound();

  const boundUpdate = updateQuote.bind(null, quote.id);
  const boundDelete = deleteQuote.bind(null, quote.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {quote.quoteNumber}
          </h1>
          <Link
            href={`/leads/${quote.leadId}`}
            className="text-sm text-zinc-500 hover:underline dark:text-zinc-400"
          >
            {quote.lead.title}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <QuoteStatusSelect quoteId={quote.id} status={quote.status} />
          <Link
            href={`/quotes/${quote.id}/print`}
            target="_blank"
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Drucken / PDF
          </Link>
          <DeleteButton action={boundDelete} confirmText="Angebot wirklich löschen?" />
        </div>
      </div>

      <QuoteForm
        action={boundUpdate}
        leads={[]}
        fixedLeadId={quote.leadId}
        defaultValidUntil={toDateInputValue(quote.validUntil)}
        defaultItems={quote.items.map((item) => ({
          description: item.description,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
        }))}
      />
    </div>
  );
}
