import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { quoteStatusLabels } from "@/lib/labels";
import { calculateQuoteTotal } from "@/lib/quote-total";

export default async function QuotesPage() {
  const user = await requireRole([Role.GESCHAEFTSFUEHRER, Role.PARTNER]);

  const quotes = await prisma.quote.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { createdAt: "desc" },
    include: { lead: true, items: true },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Angebote</h1>
        <Link
          href="/quotes/new"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Neues Angebot
        </Link>
      </div>

      {quotes.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Noch keine Angebote erstellt.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Nummer</th>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Gesamt</th>
                <th className="px-4 py-3">Gültig bis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {quotes.map((quote) => (
                <tr key={quote.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900">
                  <td className="px-4 py-3">
                    <Link
                      href={`/quotes/${quote.id}`}
                      className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
                    >
                      {quote.quoteNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {quote.lead.title}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {quoteStatusLabels[quote.status]}
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {calculateQuoteTotal(quote.items).toLocaleString("de-DE", {
                      minimumFractionDigits: 2,
                    })}{" "}
                    €
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {quote.validUntil ? quote.validUntil.toLocaleDateString("de-DE") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
